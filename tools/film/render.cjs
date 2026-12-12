/* Run from the project root. Only the offline render visits ?film=1. */
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '../..')
process.chdir(root)
const tmp = process.env.FILM_CACHE || path.join(require('node:os').tmpdir(), 'btb-4k')
fs.mkdirSync(tmp, {recursive:true})
const file = name => path.join(tmp, name)
const ff = process.env.FFMPEG || 'ffmpeg'
const chrome = process.env.CHROME || path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe')
const mode = process.argv[2] || 'render'
const preview = mode === 'preview'
const width = preview ? 640 : 3840, height = width*9/16
let browser, parts
const mime = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.png':'image/png'}
const server = http.createServer(async(req,res)=>{
  const url = new URL(req.url, 'http://localhost')
  const name = url.pathname.slice(1)
  if (req.method === 'POST' && name === 'frame' && req.headers.origin === origin && parts) {
    for await (const b of req) parts.push(b)
    res.end('ok')
    return
  }
  if (!/^(index\.html|ui\.(css|js)|audio\.js|(?:src|artwork|tools\/film)\/[\w.-]+\.(js|mjs|bin|png))$/.test(name) || !fs.existsSync(name)) {
    res.writeHead(404).end()
    return
  }
  res.setHeader('Content-Type', mime[path.extname(name)] || 'application/octet-stream')
  fs.createReadStream(name).pipe(res)
})
let origin
async function runFF(args) {
  const p=spawn(ff,['-loglevel','error','-y',...args], {stdio:'inherit',windowsHide:true})
  if((await once(p,'close'))[0]) throw Error('FFmpeg failed')
}
async function main(){
  const {cuts} = await import(pathToFileURL(path.join(__dirname,'timeline.mjs')))
  const count = cuts.length-1
  const start = Number(process.argv[3] || 0), end = Number(process.argv[4] || count)
  if(mode !== 'mux'){
    server.listen(0,'127.0.0.1')
    await once(server,'listening')
    origin = 'http://127.0.0.1:'+server.address().port
    browser = await chromium.launch({executablePath:fs.existsSync(chrome)?chrome:undefined,
      args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
    const page = await browser.newPage({viewport:{width,height}})
    page.on('pageerror', e=>console.error(e))
    page.on('console', m=>{if(m.type()==='error'||m.type()==='log')console.log(m.text().slice(0,600))})
    await page.goto(origin+'/index.html?film=1&still=1&clean=1&quality=high')
    await page.waitForFunction(()=>window.renderFilm!==undefined,null,{timeout:120000})
    console.log(await page.evaluate(()=>{
      const canvas = document.querySelector('#world'), gl = canvas.getContext('webgl2')
      if(canvas.width!==innerWidth || canvas.height!==innerHeight) throw Error('Incorrect render resolution')
      window.capture = async ([a,b])=>{
        const {frameAt,composite}=await import('/tools/film/timeline.mjs')
        let error, count=0
        const blocks=[]
        const enc=new VideoEncoder({
          error:e=>{error=e},
          output:chunk=>{
            const bytes=new Uint8Array(chunk.byteLength)
            chunk.copyTo(bytes)
            blocks.push(bytes)
            count++
          }
        })
        enc.configure({codec:'avc1.640033',width:3840,height:2160,framerate:30,
          bitrate:46000000,latencyMode:'realtime',hardwareAcceleration:'prefer-hardware',avc:{format:'annexb'}})
        for(let f=a;f<b;f++){
          if(error)throw error
          renderFilm(frameAt(f))
          if(gl.isContextLost())throw Error('Lost GPU context')
          const image = new VideoFrame(composite(canvas,f)||canvas,{timestamp:Math.round((f-a)*1e6/30)})
          enc.encode(image,{keyFrame:(f-a)%60===0})
          image.close()
          if((f-a)%12===11 || f===b-1){
            await enc.flush()
            if(error)throw error
            const res=await fetch('/frame',{method:'POST',body:new Blob(blocks)})
            if(!res.ok)throw Error('Frame transfer failed')
            blocks.length=0
          }
        }
        enc.close()
        if(count!==b-a) throw Error('Encoder returned '+count+' / '+(b-a)+' frames')
      }
      return [canvas.width,canvas.height,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
    }))
    if(preview){
      for (let i=start;i<end;i++){
        const a=cuts[i], b=cuts[i+1]
        for (const f of [a||40,(a+b)>>1,i===28?2240:b-1]){
          const url = await page.evaluate(async f=>{
            const {frameAt, composite}=await import('/tools/film/timeline.mjs')
            renderFilm(frameAt(f))
            const c=document.querySelector('#world')
            return (composite(c,f)||c).toDataURL('image/jpeg',.96)
          }, f)
          fs.writeFileSync(file('p'+f+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
        }
        console.log('Preview',i)
      }
      return
    }
    for (let i=start;i<end;i++) {
      const a=cuts[i], b=mode==='test'?a+30:cuts[i+1]
      const now=Date.now()
      parts=[]
      await page.evaluate(range=>capture(range),[a,b])
      fs.writeFileSync(file(mode==='test'?'test.h264':'shot'+i+'.h264'),Buffer.concat(parts))
      parts=null
      console.log('Shot',i,b-a,'frames',((Date.now()-now)/1000).toFixed(1)+'s')
    }
    if (start || end!==count || mode==='test') return
  }
  const movie=file('picture.h264')
  fs.writeFileSync(movie,'')
  for(let i=0;i<count;i++)fs.appendFileSync(movie,fs.readFileSync(file('shot'+i+'.h264')))
  await runFF(['-r','30','-i',movie,'-map','0:v','-c:v','copy',
    '-bsf:v','setts=pts=N:dts=N:duration=1',
    '-metadata','title=Beyond the Blue · 向着更远的地方 · 4K',
    '-movflags','+faststart',file('picture.mp4')])
}
main().catch(e=>{ console.error(e);process.exitCode=1 }).finally(async()=>{
  await browser?.close()
  server.close()
})
