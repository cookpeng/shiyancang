import {useEffect,useRef,useState} from 'react'
import {data} from './catalog'
import {drawPreview} from './subjects'

export const previewIds=[1,4,7]
const tips=['看另一端会弹起几颗钢球。','观察稀碱液中最先变色的位置。','选一颗绿色小粒，跟着它看。']

export function SubjectPreview({index,paused}:{index:number,paused:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const name=data[previewIds[index]][0]
  const [balls,setBalls]=useState(0)
  const [added,setAdded]=useState(false)
  const [playing,setPlaying]=useState(index===2&&!paused)
  const [enlarged,setEnlarged]=useState(false)
  const state=useRef({time:0,zoom:0})

  useEffect(()=>{
    const ctx=canvas.current!.getContext('2d')!
    const model=state.current
    const goal=enlarged?1:0
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)model.zoom=goal
    let last=performance.now(),raf=0
    function render(now:number){
      const dt=Math.min(.055,Math.max(0,now-last)/1000)
      last=now
      if(playing)model.time+=dt
      if(index===1)model.time=Math.min(model.time,2.5)
      model.zoom+=(goal-model.zoom)*(1-Math.exp(-8*dt))
      if(Math.abs(goal-model.zoom)<.002)model.zoom=goal
      drawPreview(ctx,index,model.time,balls===2,model.zoom)
      if((playing&&(index!==1||model.time<2.5))||model.zoom!==goal)raf=requestAnimationFrame(render)
    }
    render(last)
    return ()=>cancelAnimationFrame(raf)
  },[index,balls,playing,enlarged])

  function release(count:number){
    state.current.time=0
    setBalls(count)
    setPlaying(true)
  }
  function drop(value:boolean){
    state.current.time=0
    setAdded(value)
    setPlaying(value)
  }
  return <section className={'demo lab'+index} aria-label={name+'互动预览'}>
    <canvas ref={canvas} width={564} height={400} aria-label={name+'交互演示'}/>
    <div className="demoText">
      <strong>{name}</strong><small>{tips[index]}</small>
      <div className="miniBtns">
        {index===0&&<>
          <button aria-pressed={balls===1} onClick={()=>release(1)}>放开一颗</button>
          <button aria-pressed={balls===2} onClick={()=>release(2)}>放开两颗</button>
        </>}
        {index===1&&<>
          <button disabled={added} onClick={()=>drop(true)}>滴入酚酞</button>
          <button onClick={()=>drop(false)}>重置</button>
        </>}
        {index===2&&<>
          <button onClick={()=>setEnlarged(!enlarged)}>{enlarged?'缩小':'放大'}</button>
          <button onClick={()=>setPlaying(!playing)}>{playing?'暂停':'继续'}</button>
        </>}
      </div>
    </div>
  </section>
}
