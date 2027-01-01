import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {mountShowcase} from './hero'
import {nightSky} from './sky'
import {draw} from './subjects'
import {data,grades} from './catalog'
import {GitHubStars} from './GitHubStars'
import {SubjectPreview,previewIds} from './SubjectPreview'
const subjects=['物理','化学','生物学']
const icon={
  search:'M16.6 16.6 21 21M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  pause:'M9 5v14M15 5v14',play:'M6 4 19 12 6 20Z',arrow:'M3 12h17m-7-7 7 7-7 7',
  launch:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14M5 19 19 5',
  star:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4.5L5 21Z',
  drag:'M4 16C-2 10 5 7 12 7s14 3 8 9M4 12v4H0M20 12v4h4M12 3v18',
  back:'M20 12H4m7-7-7 7 7 7',
}
function I({id,size=20,fill=false}:{id:keyof typeof icon,size?:number,fill?:boolean}){return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill?'currentColor':'none'} stroke="currentColor" strokeWidth={id==='pause'?3:1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon[id]}/></svg>}
function Logo(){return <span className="brand"><svg width="39" height="37" viewBox="0 0 40 38" aria-hidden="true"><defs><linearGradient id="prism" x1="0" y1="0" x2="1" y2=".7"><stop stopColor="#56fff5"/><stop offset=".56" stopColor="#549dff"/><stop offset="1" stopColor="#ab78ff"/></linearGradient></defs><path fill="url(#prism)" d="M1 33 18 3q2-3 4 0l3 5-14 25ZM14 33 26.6 11 31 19 23 33ZM26 33 32.5 22 39 33Z"/></svg>实验仓</span>}
const displays=['光的色散','水分子与氢键','DNA 双螺旋']
const read=(key:string):number[]=>{try{return JSON.parse(localStorage.getItem('v4'+key)||'[]')}catch{return []}}
function store(key:string,ids:number[]){try{localStorage.setItem('v4'+key,JSON.stringify(ids))}catch{}}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
function Navigation({panel,open}:{panel:string,open:(name?:string)=>void}){
  const nav=useRef<HTMLElement>(null)
  const active=!panel?0:panel==='实验目录'?1:2
  const [hover,setHover]=useState<number|null>(null)
  const [focus,setFocus]=useState<number|null>(null)
  const target=panel?active:hover??focus??active
  useLayoutEffect(()=>{
    const el=nav.current!
    const button=el.querySelectorAll('button')[target]
    function place(){
      el.style.setProperty('--left',button.offsetLeft+'px')
      el.style.setProperty('--width',button.offsetWidth+'px')
    }
    place()
    const observer=new ResizeObserver(place)
    observer.observe(el)
    observer.observe(button)
    return ()=>observer.disconnect()
  },[target])
  return <nav ref={nav} aria-label="主导航" onPointerLeave={()=>setHover(null)}>
    {['首页','实验目录','我的记录'].map((text,i)=>
      <button key={text} aria-current={active===i?'page':undefined}
        onPointerEnter={e=>{if(e.pointerType!=='touch')setHover(i)}}
        onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setFocus(i)}}
        onBlur={()=>setFocus(null)}
        onClick={()=>{setHover(null);if(i===0)window.scrollTo(0,0);else open(i===1?'实验目录':'最近浏览')}}>{text}</button>)}
  </nav>
}

function App(){
  const [slide,setSlide]=useState(0)
  const show=useRef<ReturnType<typeof mountShowcase>|null>(null)
  const [pause,setPause]=useState(reduced),[panel,setPanel]=useState(''),[selected,select]=useState(-1)
  const [q,query]=useState(''),[subject,filter]=useState('全部'),[stage,grade]=useState('全部学段')
  const [saved,save]=useState(()=>read('saved')),[seen,visit]=useState(()=>read('seen'))
  const dialog=useRef<HTMLDialogElement>(null),search=useRef<HTMLInputElement>(null)
  const paused=useRef(pause);paused.current=pause||!!panel
  const toggle=(i:number)=>{const next=saved.includes(i)?saved.filter(x=>x!==i):[i,...saved];save(next);store('saved',next)}
  const record=(i:number)=>{const next=[i,...seen.filter(x=>x!==i)];visit(next);store('seen',next)}
  const open=(name='实验目录',s='全部')=>{setPanel(name);filter(s);grade('全部学段');query('');select(-1);dialog.current!.showModal();if(s==='全部'&&name==='实验目录')requestAnimationFrame(()=>search.current?.focus())}
  useEffect(()=>{
    function key(e:KeyboardEvent){if(e.key==='/'&&!dialog.current?.open){e.preventDefault();open()}}
    window.addEventListener('keydown',key)
    const sky=nightSky(document.querySelector('#sky')!)
    const demo=mountShowcase(document.querySelector('#display3d'),document.querySelector('#glow'),setSlide)
    show.current=demo
    const events=new AbortController()
    const options={signal:events.signal}
    const cards=Array.from(document.querySelectorAll<HTMLCanvasElement>('.card canvas')).map((el,i)=>{
      const ctx=el.getContext('2d')!;ctx.scale(2,2)
      const button=el.parentElement!
      const card={ctx,i,el,focus:0,x:0,y:0,start:0}
      function track(e:PointerEvent){
        if(e.pointerType==='touch')return
        const rect=button.getBoundingClientRect()
        const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
        card.x=1-2*x;card.y=1-2*y
        button.style.setProperty('--x',100*x+'%')
        button.style.setProperty('--y',100*y+'%')
        button.style.setProperty('--rx',card.y*6+'deg')
        button.style.setProperty('--ry',-card.x*5+'deg')
      }
      function restart(){if(i===1&&!paused.current)card.start=elapsed}
      button.addEventListener('pointerenter',e=>{restart();track(e)},options)
      button.addEventListener('focus',restart,options)
      button.addEventListener('pointermove',track,options)
      button.addEventListener('pointerleave',()=>{
        card.x=card.y=0
        for(const prop of ['--x','--y','--rx','--ry'])button.style.removeProperty(prop)
      },options)
      return card
    })
    let prev=0,elapsed=0,raf=0,frames=0,skyTime=0
    function frame(t:number){
      raf=requestAnimationFrame(frame)
      if(document.hidden||t-prev<1000/62)return
      const dt=paused.current?0:Math.min(.055,(t-prev)/1000);prev=t
      elapsed+=dt;skyTime+=dt;demo.paint(dt)
      if(frames++%2===0){
        sky.draw(skyTime);skyTime=0
        if(!dt&&frames>1)return
        for(const card of cards){
          const {ctx,i,el}=card
          if(frames>1&&el.getBoundingClientRect().top>innerHeight)continue
          card.focus+=((el.parentElement!.matches(':hover,:focus-visible')?1:0)-card.focus)*.13
          ctx.clearRect(0,0,240,200);draw(ctx,i,elapsed-card.start,card.focus,card.x,card.y)
        }
      }
    }
    raf=requestAnimationFrame(frame)
    return ()=>{events.abort();window.removeEventListener('keydown',key);cancelAnimationFrame(raf);sky.dispose();demo.dispose()}
  },[])
  const items=(panel==='我的收藏'?saved:panel==='最近浏览'?seen:data.map((_,i)=>i)).filter(i=>(subject==='全部'||data[i][1]===subject)&&(stage==='全部学段'||(stage==='高中')===(grades[i]==='高中'))&&(data[i].join('')+grades[i]).toLowerCase().includes(q.trim().toLowerCase()))
  const entry=(label:string,cls:string)=><a href="./optics/index.html" className={cls} onClick={()=>record(0)}><I id="play" fill size={15}/>{label}</a>
  const bookmark=(i:number)=><button aria-pressed={saved.includes(i)} title={saved.includes(i)?'取消收藏':'收藏'} aria-label={saved.includes(i)?'取消收藏':'收藏'} className="round" onClick={()=>toggle(i)}><I id="star" fill={saved.includes(i)} size={18}/></button>
  return <>
    <canvas id="sky" aria-hidden="true"/>
    <header><div className="wrap bar">
      <Logo/>
      <Navigation panel={panel} open={open}/>
      <div className="tools"><button className="search" aria-label="搜索实验" onClick={()=>open()}><I id="search" size={18}/><span>搜索实验或器材</span><kbd>/</kbd></button>
      <button className="round" title={pause?'继续动画':'暂停动画'} aria-label={pause?'继续动画':'暂停动画'} onClick={()=>setPause(!pause)}><I id={pause?'play':'pause'} size={16} fill={pause}/></button>
      <GitHubStars/></div>
    </div></header>
    <main className={pause?'wrap paused':'wrap'}>
      <section className="hero">
        <div className="copy">
          <div className="tag"><i/>人教版 <b>·</b> 初高中 3D 交互实验室</div>
          <h1>好奇心，<br/><span>永不下课。</span></h1>
          <p>从物理、化学到生物学，亲手验证每一个猜想。</p>
          <div className="actions"><button className="primary" onClick={()=>open()}>探索实验<I id="arrow"/></button>{slide===0?entry('体验光的色散','ghost'):<button className="ghost" onClick={()=>open('实验目录',subjects[slide])}><I id="launch" size={16}/>{slide===1?'查看化学实验':'查看生物实验'}</button>}</div>
        </div>
        <div className={'stage slide'+slide} role="region" aria-label="三科 3D 模型轮播">
          <canvas id="glow" aria-hidden="true"/>
          <canvas id="display3d" tabIndex={0} aria-label={displays[slide]+'，拖动或用方向键旋转，双击或按 Home 复位'}/>
          <div className="hint"><I id="drag" size={16}/>拖动旋转 · 双击复位</div>
          <div className="switcher">{subjects.map((s,i)=><button key={s} aria-label={'展示'+s+' · '+displays[i]} aria-pressed={i===slide} onClick={()=>show.current?.select(i)}><i/>{s}{i===slide&&<span> · {displays[i]}</span>}</button>)}</div>
        </div>
      </section>
      <section className="explore">
        <div className="section-title"><h2>按学科探索</h2><button onClick={()=>open()}>全部实验 <I id="arrow" size={17}/></button></div>
        <div className="cards">{subjects.map((s,i)=><button className={'card c'+i} key={s} onClick={()=>open('实验目录',s)}>
          <canvas width={480} height={400} aria-hidden="true"/><small>{['PHYSICS','CHEMISTRY','BIOLOGY'][i]}</small><strong>{s}</strong><span>{data[previewIds[i]][0]}</span><I id="launch" size={21}/>
        </button>)}</div>
      </section>
    </main>
    <dialog ref={dialog} aria-label="实验目录与记录" onClose={()=>{setPanel('');select(-1)}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="box">
        <div className="section-title"><h2>{selected>=0?<button onClick={()=>select(-1)}><I id="back"/>{panel}</button>:panel}</h2><button className="round" onClick={()=>dialog.current!.close()} aria-label="关闭"><I id="close"/></button></div>
        {selected>=0?<div className="detail">
          <small>{grades[selected]} · {data[selected][1]} · {data[selected][2]}</small>
          <h2>{data[selected][0]}</h2><p>{data[selected][4]}</p><p>实验器材　{data[selected][3]}</p>
          {previewIds.includes(selected)&&<SubjectPreview index={previewIds.indexOf(selected)} paused={pause}/>}
          <div className="actions">{selected===0?entry('进入 3D 实验','primary'):<span>{previewIds.includes(selected)?'互动预览':'目前仅提供实验简介'}</span>}{bookmark(selected)}</div>
        </div>:<>
          {panel==='实验目录'?<>
            <label><I id="search"/><input ref={search} value={q} onChange={e=>query(e.target.value)} placeholder="搜索实验、知识点或器材"/></label>
            <div className="filters">{['全部',...subjects].map(s=><button key={s} className={subject===s?'active':''} onClick={()=>filter(s)}>{s}</button>)}<select aria-label="学段" value={stage} onChange={e=>grade(e.target.value)}>{['全部学段','初中','高中'].map(s=><option key={s}>{s}</option>)}</select></div>
            {subject!=='全部'&&!q.trim()&&stage==='全部学段'&&<SubjectPreview key={subject} index={subjects.indexOf(subject)} paused={pause}/>}
          </>:<div className="filters">{['最近浏览','我的收藏'].map(s=><button key={s} className={panel===s?'active':''} onClick={()=>setPanel(s)}>{s}</button>)}</div>}
          <div className="list">{items.map(i=><div className="row" key={i}>
            <button onClick={()=>{select(i);record(i)}}><span>{data[i][0]}<small>{grades[i]} · {data[i][1]} · {data[i][2]}</small></span><em className={i===0?'ready':''}>{i===0?'3D 可操作':previewIds.includes(i)?'互动预览':'简介'}</em></button>{bookmark(i)}
          </div>)}{!items.length&&<p>{panel==='实验目录'?'没有找到匹配的实验，试试其他关键词或学段。':panel==='我的收藏'?'点击实验旁的书签即可收藏。':'浏览过的实验会出现在这里。'}</p>}</div>
        </>}
      </div>
    </dialog>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
