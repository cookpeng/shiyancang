const equations=[
  'E = mc²','∑ F = ma','pV = nRT','λ = v/f','s = ½ at²','H₂O','a² + b² = c²','∫ sin x dx',
  'F = G|m₁m₂|r²','ΔG = ΔH − TΔS','C₆H₁₂O₆','sin²θ + cos²θ = 1','v = |Δx|Δt','∮ E · dA = |Q|ε₀','ρ = |m|V',
  'E = ½ kx²','F = −kx','Q = cmΔT','2H₂ + O₂ → 2H₂O','A = πr²','U = IR','E = hν','T = 2π√(ℓ/g)',
  'n₁ sin θ₁ = n₂ sin θ₂','P = |W|t','Δp = FΔt','cos θ','Eₖ = ½ mv²','F = qvB sin θ','NH₃','m = ρV','ΔE = hν','Na⁺ + Cl⁻','y = A sin(ωt)','c = λν','p = ρgh','Q = I²Rt','p = mv','ω = |2π|T','∇ · B = 0','V = ⁴⁄₃ πr³','pH = −lg[H⁺]','W = Fs cos θ','τ = rF sin θ'
]
export function nightSky(el:HTMLCanvasElement){
  const c=el.getContext('2d')!
  let w=0,h=0,x=0,y=0,mx=0,my=0,dirty=true
  let list:{x:number,y:number,z:number,name:string,r:number,a:number}[]=[]
  function size(){
    const d=Math.min(devicePixelRatio,1.65)
    w=el.clientWidth;h=el.clientHeight;el.width=w*d;el.height=h*d;c.setTransform(d,0,0,d,0,0)
    let seed=233
    const random=()=> (seed=seed*16807%2147483647)/2147483647
    list=[]
    const cols=Math.ceil(w/211),rows=Math.ceil(h/130)
    for(let i=0;i<rows*cols;i++){
      list.push({x:(i%cols+.17+random()*.47)*w/cols,y:(Math.floor(i/cols)+random()*.55+.22)*h/rows,z:random(),name:equations[i*17%equations.length],r:(random()-.5)*.46,a:random()*6.28})
    }
    for(let i=0;i<w*h/2200;i++)list.push({x:random()*w,y:random()*h,z:random(),name:'',r:random()**4*1.3+.28,a:random()*6})
    dirty=true
  }
  const pointer=(e:PointerEvent)=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}
  const ro=new ResizeObserver(size);ro.observe(el);size()
  window.addEventListener('pointermove',pointer)
  let t=0
  return {
    draw(dt:number){
      if(!dt&&!dirty)return
      t+=dt;dirty=false
      x+=(mx-x)*.07;y+=(my-y)*.07;c.clearRect(0,0,w,h)
      for(const item of list){
        const {z,a,r,name}=item
        const px=item.x+18*Math.sin(t*.17+a)+x*z*26
        const py=(item.y+60-t*(3+z*5)+Math.cos(a+t*.2)*13+y*z*20)%(h+120)
        const cy=(py<0?py+h+120:py)-60
        c.fillStyle=z>.64?'#8ecfff':'#abd0ff'
        if(!name){
          c.globalAlpha=(.16+.29*z)*(.7+.3*Math.sin(a+t*1.7))
          c.beginPath();c.arc(px,cy,r,0,Math.PI*2);c.fill();continue
        }
        const f=(14+z*15)*(w<600?.72:1)
        c.save();c.translate(px,cy);c.rotate(r+.05*Math.cos(t*.15+a))
        const dist=Math.hypot((px/w-.67)*3.6,(cy/h-.38)*3.9)
        c.globalAlpha=(.062+.145*z)*(w>760?Math.min(1,.35+Math.max(0,dist-.58)*1.3):1)
        if(z<.23)c.filter='blur(1px)'
        c.font='italic '+f+'px "Times New Roman",serif'
        const [s,top,bot]=name.split('|')
        c.textBaseline='middle';c.textAlign='left';c.fillText(s,0,0)
        if(top){
          const dx=c.measureText(s).width+2
          c.font='italic '+(f*.8)+'px "Times New Roman",serif'
          const len=Math.max(c.measureText(top).width,c.measureText(bot).width)+4
          c.fillRect(dx,0,len,1.1);c.textAlign='center'
          c.fillText(top,dx+len*.5,-f*.47);c.fillText(bot,dx+len*.5,f*.48)
        }
        c.restore()
      }
    },
    dispose(){ro.disconnect();window.removeEventListener('pointermove',pointer)}
  }
}
