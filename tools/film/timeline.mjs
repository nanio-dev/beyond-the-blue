export const cuts = [0,90,145,201,256,367,408,464,575,699,810,865,976,1059,1142,1212,1239,1302,1350,1461,1516,1572,1627,1682,1779,1890,1945,2001,2056,2333]
const ramp = (x,a,b) => {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

// Positions are metres. The train's two local coordinate systems move independently on bends.
export function frameAt(f){
  const i=cuts.findIndex(k=>k>f)-1
  const t=(f-cuts[i])/30, u=(f-cuts[i])/(cuts[i+1]-cuts[i]-1)
  const m=(a,b)=>a+(b-a)*u
  const shot=(station, pose, view='free', time=8+t, dusk=0)=>({station,pose,view,time,dusk})
  const world=(a,b,fov,options)=>({THREE})=>({
    eye:new THREE.Vector3(...a),look:new THREE.Vector3(...b),fov,...options
  })
  const local=(a,b,fov,options,car=0)=>({THREE,train})=>({
    eye:train.cars[car].localToWorld(new THREE.Vector3(...a)),
    look:train.cars[car].localToWorld(new THREE.Vector3(...b)),fov,...options
  })
  const rail=(a,b,fov,options)=>({routeOffset:r})=>({eye:r(...a),look:r(...b),fov,...options})
  let s
  switch(i){
    case 0: {
      const tilt=m(1.42,.46)
      return shot(88,world([-39+4*t,m(3.5,2.6),29],[-38+4*t,m(3.5,2.6)-Math.tan(tilt),29],51,{glass:.06}))
    }
    case 1: return shot(790,({THREE,terrainHeight:h})=>{
      const x=-701.86+.38*u,z=64.32-.54*u
      const eye=new THREE.Vector3(x,h(x,z)+1.01+.13*u,z)
      return {eye,look:eye.clone().add(new THREE.Vector3(.17,m(-.51,-.26),-1)),fov:54}
    })
    case 2: return shot(863+6*t,world([m(-941.11,-940.78),27.40,m(101.68,101.74)],[-939.40,27.84,101.822+.067*u],43))
    case 3: return shot(m(896,913),world([m(-944.13,-942.49),26.98,101.74],[-929,26.3,100.25],54))
    case 4:
      s=m(-17,12)
      return shot(s,rail([s+m(78,63),m(40,32),m(10,8)], [s-10,15,2.3],41),'coast')
    case 5: return shot(6+6*t,local([-1.45,1.93,3.99],[m(-.86,-.23),1.78,1.51],50),'train')
    case 6:
      s=m(-146,-121)
      return shot(s,rail([s+m(37,41),m(14,15),m(3.5,4.4)],[s-1,m(1,.0),1.5],39),'train')
    case 7: return shot(m(-26,10),local([m(-2.46,-2.39),m(2.495,2.45),m(-.66,-.75)],[-2.141,m(2.367,2.425),-1.185],m(47,43),{focusDistance:.6,blur:.12}),'cabin')
    case 8: return shot(m(-5,52),local([m(-2.76,-2.62),2.665,m(-.29,-.45)],[m(-1.05,-.93),m(2.12,2.27),-5.2],m(63,56),{focusDistance:1.25,blur:.12}),'cabin',12+t)
    case 9: {
      const a=m(3.52,2.74)
      return shot(76+6*t,world([198+49*Math.cos(a),m(11,16),91+49*Math.sin(a)],[196,11.4,92],49))
    }
    case 10: return shot(921+7*t,world([m(-881,-901),m(5.8,4.55),m(-21,-18.5)],[-922,3.4,m(1.8,-5)],54))
    case 11: return shot(899+8*t,world([m(-967,-953),m(18.2,13),m(-51,-38)],[-911,4,9],58))
    case 12: return shot(610+9*t,world([m(-727,-742),m(92,82),m(206,199)],[-782,63,156],51))
    case 13: return shot(735,world([m(-781,-724),m(166,172),m(161,176)],[m(-958,-1160),181,538],51))
    case 14: return shot(m(756,778),world([m(-808,-795),m(37,33),m(47,50)],[-780,25,82],48))
    case 15: return shot(38+7*t,local([m(-2.99,2.85),2.8,3.94],[m(-2.70,3.14),2.85,1.51],48),'train')
    case 16: return shot(-85+11*t,local([-.76,2.69,-.88],[m(3.23,2.31),2.72,-3.57],58,{focusDistance:1.7,blur:.12}),'cabin')
    case 17: {
      const a=1.56*u, dir=.534+.091*a
      const x=-37+69*(Math.sin(.534)-Math.sin(dir)), z=39+69*(Math.cos(dir)-Math.cos(.534))
      const y=19+2.75*Math.sin(.091*a*2.6)
      const eye=[x-m(4.25,5.05),y+m(-1.95,2.56),z+m(3.06,3.67)]
      return shot(325,world(eye,[x,y+m(.36,1.13),z+m(1.89,2.14)],43),'free',8+a)
    }
    case 18:
      s=m(-46,-3)
      return shot(s,rail([s+m(70,151),m(40,141),m(15,79)],[s+m(-12,-97),m(10,11),m(2,5)],47,{glass:.61}),'aerial')
    case 19:
      s=m(39,58)
      return shot(s,rail([s+m(61,49),m(24,20),-5.55],[s-7,12,-2.15],47),'bridge')
    case 20:
      s=m(-124,-97)
      return shot(s,rail([s+m(34,32),m(13,14),m(2.37,4.1)],[s-2,m(-7.45,-9.1),1.85],m(31.5,29)),'train')
    case 21: {
      s=m(-135,-101)
      const up=ramp(u,.35,1)
      return shot(s,rail([s+21.35,0,2.46+4*up],[s+85,0,3.48+21*up],50),'cab')
    }
    case 22: return shot(0,world([260-80*u,265,70],[310,280+15*u,-108],32))
    case 23: {
      s=m(-1,31)
      const angle=m(.27,-.14)
      return shot(s,world([-s+72*Math.sin(angle),m(29,38),72*Math.cos(angle)],[-s,12,0],47,{glass:.85}),'aerial')
    }
    case 24:
      s=m(686,732)
      return shot(s,({routeOffset:r,terrainHeight:h})=>{
        const eye=r(s+35,14,.5)
        eye.y=h(eye.x,eye.z)+1.12
        return {eye,look:r(s-6,-2.3,1.55),fov:46,focusDistance:24,blur:.54}
      },'field')
    case 25: return shot(87+11*t,local([m(-6.07,-3.96),2.64,-.21],[m(.55,1.27),2.57,m(-2.57,-3.12)],65,{blur:.15,focusDistance:2.1},1),'salon')
    case 26: return shot(m(26,51),local([m(-2.7,-2.57),2.56,m(-.31,-.45)],[m(-1.07,-1.23),2.42,-5.2],m(56,49),{solar:-1.13,focusDistance:1.15,blur:.1}),'cabin',12+t,m(.28,.54))
    case 27: return shot(122+8*t,world([m(182,184),m(20.8,23.4),m(97,101)],[198.5,22,91.8],46,{solar:.53}), 'free', 16+t,1)
    case 28:
      s=m(-10,24)
      return shot(s,rail([s+m(64,99),m(34,60),m(6,14)],[s-6,m(17,30),m(4,12)],40,{solar:.011,glass:.48}),'coast',8+t,1)
  }
}
// Typeset at output resolution, including the wave mark from the railcar.
let output
export function composite(canvas,f){
  if(f>=90 && f<2056)return
  if(!output){
    output=document.createElement('canvas')
    output.width=canvas.width
    output.height=canvas.height
  }
  const c=output.getContext('2d',{alpha:false})
  c.save()
  c.drawImage(canvas,0,0)
  const scale=canvas.width/1280
  c.scale(scale,scale)
  const tint=(color,opacity)=>{
    c.save()
    c.globalAlpha=opacity
    c.fillStyle=color
    c.fillRect(0,0,1280,720)
    c.restore()
  }
  const line=(text,font,width,y)=>{
    c.save()
    c.font=font
    c.textAlign='center'
    c.translate(640,y)
    c.scale(width/c.measureText(text).width,1)
    c.fillText(text,0,0)
    c.restore()
  }
  c.fillStyle='#fffbe9'
  c.shadowColor='#031c33b0'
  c.shadowBlur=6*scale
  c.shadowOffsetY=3*scale
  if(f<90){
    c.globalAlpha=ramp(f,10,37)*(1-ramp(f,64,88))
    c.fillStyle='#ffde90'
    c.beginPath()
    c.arc(640,293,8.3,0,Math.PI*2)
    c.fill()
    c.strokeStyle=c.fillStyle='#fffdf1'
    c.lineWidth=2.1
    for(let j=0;j<3;j++){
      const w=34-j*5,y=310+j*7.7
      c.beginPath()
      c.moveTo(640-w,y)
      c.bezierCurveTo(640-w*.3,y-6,640+w*.4,y+6,640+w,y)
      c.stroke()
    }
    line('海 上 列 车','42px SimSun,serif',222,388)
    line('B E Y O N D   T H E   B L U E','15px Georgia,serif',215,432)
    tint('#001621',1-ramp(f,0,46))
  }else{
    tint('#101a3e',.35*ramp(f,2152,2190))
    c.globalAlpha=ramp(f,2156,2187)
    line('Beyond the Blue','italic 98px Georgia,serif',718,259)
    line('向 着 更 远 的 地 方','27px SimSun,serif',263,336)
    c.globalAlpha=ramp(f,2189,2218)
    line('M U S I C       /       老 人 と 海       ·       ヨ ル シ カ','18px "Microsoft YaHei",sans-serif',394,661)
    tint('#001622',.98*ramp(f,2264,2332))
  }
  c.restore()
  return output
}
