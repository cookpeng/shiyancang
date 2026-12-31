import * as T from 'three'
import {prism} from './prism'
import {water,dna,glass,solids,software} from './models'

const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
function atmosphere(ctx,t,slide){
  const wash=(x,y,w,h,color)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(w,h)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,'transparent')
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  const hue=slide===1?'#fa4285':'#36ffd2'
  wash(405,242,368,211,hue+'2b')
  wash(412,450,247,25,hue+'38')
  wash(389,452,260,6,'#76cfff28')
  for(let i=0;i<165;i++){
    const x=400+360*Math.sin(i*617.32+t*.03),y=238+200*Math.sin(i*13.28+t*.07)
    const size=.4+Math.pow(Math.sin(i*4.38),8)*1.3
    ctx.globalAlpha=.4+.35*Math.sin(t*.9+i)
    ctx.fillStyle=i%3?'#bcddff':hue
    ctx.beginPath();ctx.arc(x,y,size,0,6.29);ctx.fill()
    if(size>1.4)wash(x,y,9,9,hue+'66')
  }
  ctx.globalAlpha=1
}

export function mountShowcase(el,bg,change){
  const stage=el.parentElement,ctx=bg.getContext('2d')
  const gl=el.getContext('webgl2',{alpha:true,antialias:true})
  const renderer=gl?new T.WebGLRenderer({canvas:el,context:gl,alpha:true,antialias:true}):null
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,4/3,10,4000)
  const root=new T.Group()
  scene.add(root);cam.position.z=1420;cam.updateMatrixWorld()
  const models=[],parts=[]
  let actionsHover=false,slide=-1,age=0,clock=0,drag=null,dx=0,dy=0,hover=false,pointer=0,light=0,dirty=true,visible=true,hold=0,focus=false,prev=0
  function resize(){
    const w=Math.max(400,Math.min(1520,Math.ceil(el.clientWidth*Math.max(1.35,devicePixelRatio)/4)*4))
    bg.width=w;bg.height=w*.75;ctx.setTransform(w/800,0,0,w/800,0,0)
    renderer?.setSize(w,w*.75,false);dirty=true
  }
  const ro=new ResizeObserver(resize);ro.observe(stage);resize()
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;prev=0},{threshold:0})
  io.observe(stage)
  const reset=()=>{dx=dy=0;dirty=true}
  const select=(n,manual=true)=>{
    if(manual)hold=performance.now()+4000
    age=0;stage.style.setProperty('--progress','0')
    if(n===slide)return
    root.clear();reset();pointer=light=0
    if(!models[n]){
      if(n===0)models[n]=renderer?glass():new T.Group()
      else{
        parts[n]=n===1?water():dna()
        models[n]=renderer?solids(parts[n]):new T.Group()
      }
    }
    root.add(models[n]);root.scale.setScalar(n===1?.91:n===2?.96:1)
    const f=n?1420:1562
    cam.fov=2*Math.atan(300/f)*180/Math.PI
    cam.setViewOffset(800,600,n?0:42,n===1?30:n===2?41:43,800,600)
    cam.updateProjectionMatrix()
    if(slide!==-1&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      for(const canvas of [el,bg])canvas.animate([{opacity:.08,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'})
    }
    slide=n;change(n)
  }
  select(0,false)
  const ac=new AbortController()
  const on=(node,key,fn)=>node.addEventListener(key,fn,{signal:ac.signal})
  const actions=stage.parentElement.querySelector('.actions')
  on(actions,'pointerenter',e=>{if(e.pointerType==='mouse')actionsHover=true})
  on(actions,'pointerleave',()=>{actionsHover=false})
  on(actions,'pointerdown',()=>{hold=performance.now()+4000})
  on(stage,'pointerenter',e=>{if(e.pointerType==='mouse')hover=true})
  on(stage,'pointerleave',()=>{hover=false;pointer=0})
  on(stage,'focusin',e=>{focus=e.target.matches(':focus-visible')})
  on(stage,'focusout',()=>{focus=false})
  on(stage,'keydown',()=>{focus=true})
  on(stage,'pointerdown',()=>{focus=false;hold=performance.now()+4000})
  on(el,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,dx,dy};el.setPointerCapture(e.pointerId)
  })
  on(el,'pointermove',e=>{
    const rect=el.getBoundingClientRect()
    if(e.pointerType==='mouse')pointer=clamp((e.clientY-rect.top)/rect.height-.5,-.5,.5)
    if(!drag||e.pointerId!==drag.id)return
    dx=drag.dx+(e.clientX-drag.x)/rect.width
    dy=drag.dy+(e.pointerType==='touch'?0:(e.clientY-drag.y)/rect.width)
    if(!slide){dx=clamp(dx,-.47,.32);dy=clamp(dy,-.21,.21)}
    else dy=clamp(dy,-.27,.27)
    dirty=true
  })
  function release(e){if(drag?.id===e.pointerId){drag=null;hold=performance.now()+3900;if(age>7)age=7}}
  on(el,'lostpointercapture',release);on(el,'pointerup',release);on(el,'pointercancel',release)
  on(el,'dblclick',reset)
  on(el,'keydown',e=>{
    if(e.key==='Home')reset()
    else if(e.key==='ArrowRight')dx+=.045
    else if(e.key==='ArrowLeft')dx-=.045
    else if(e.key==='ArrowUp')dy-=.04
    else if(e.key==='ArrowDown')dy+=.04
    else return
    if(!slide)dx=clamp(dx,-.47,.32)
    dy=clamp(dy,-.21,.21);dirty=true;e.preventDefault()
  })
  return {select,paint(dt){
    const now=performance.now(),delta=prev?Math.min(.28,(now-prev)/1000):0;prev=now
    if(!visible||(!dt&&!dirty))return
    if(dt&&!actionsHover&&!actions.querySelector(":focus-visible")&&!hover&&!drag&&!focus&&now>=hold){
      age+=delta
      if(age>=9)select((slide+1)%3,false)
      stage.style.setProperty('--progress',String(age/9))
    }
    dirty=false
    if(!drag)clock+=dt
    const t=clock
    light+=(pointer-light)*(1-Math.exp(-dt*5))
    ctx.clearRect(0,0,800,600)
    if(!slide){
      const yaw=24+dx*87+Math.sin(t*.54)*6
      const tilt=.19+dy*.75+Math.sin(t*.72)*.024
      const angle=42+2.3*Math.sin(t*.73)+light*8
      prism(ctx,t,yaw,tilt,angle)
      root.rotation.set(tilt,-yaw*Math.PI/180,0,'XYZ')
    }else{
      atmosphere(ctx,t,slide)
      if(slide===1)root.rotation.set(.12+dy*2.1+.12*Math.sin(t*.6),dx*5.7+.42*Math.sin(t*.51),-.075+.04*Math.cos(t*.6),'ZXY')
      else root.rotation.set(.07+dy*1.75,dx*6+t*.44,-1.07+.04*Math.sin(t*.55),'ZXY')
      root.updateMatrixWorld()
      if(!renderer)software(ctx,parts[slide],root,cam)
    }
    renderer?.render(scene,cam)
  },dispose(){
    ac.abort();ro.disconnect();io.disconnect()
    for(const model of models)model?.traverse(m=>{m.geometry?.dispose();m.material?.dispose();m.dispose?.()})
    renderer?.dispose()
  }}
}

