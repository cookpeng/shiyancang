import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),radians=Math.PI/180
// Studio reflections on the actual bevels, aligned with the projected ray paths.
export function glass(){
  const shape=new T.Shape(),w=290*Math.tan(25.5*radians)
  shape.moveTo(-w+3,-118);shape.lineTo(w-3,-118);shape.lineTo(0,166);shape.closePath()
  const geometry=new T.ExtrudeGeometry(shape,{depth:176,bevelSize:1.9,bevelThickness:2,bevelSegments:4})
  geometry.translate(0,0,-88)
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec3 N,P;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      N=normalMatrix*normal;P=p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`varying vec3 N,P;
    float ribbon(float x,float w){return exp(-abs(x)/w);}
    void main(){
      vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
      float grazing=pow(1.-max(dot(n,v),0.),3.);
      float a=r.x+.32*r.y+.17*r.z;
      vec3 lights=vec3(.3,.64,1.)*(.045+.47*grazing);
      lights+=vec3(.38,.7,1.)*(ribbon(a-.7,.064)*.52+ribbon(a+.38,.2)*.27);
      lights+=vec3(1.)*(ribbon(a-.68,.008)+ribbon(r.y+.7,.018)*.7);
      lights+=vec3(.5,.28,.97)*ribbon(r.y-.57,.06)*.27;
      gl_FragColor=vec4(lights,.78);
    }`})
  return new T.Mesh(geometry,material)
}
function parts(){
  const list=[]
  const ball=(a,r,color)=>list.push({a,r,color})
  const rod=(a,b,r,color)=>list.push({a,b,r,color})
  const link=(a,b,r,color)=>{rod(a,b,r,color);ball(a,r,color);ball(b,r,color)}
  return {list,ball,rod,link}
}
export function water(){
  const {list,ball,rod}=parts(),O=V(0,-84,0)
  const b=52.25*radians
  const red='#f5284c',pearl='#ecf8ff'
  ball(O,70,red)
  for(const side of [-1,1]){
    const axis=V(side*Math.sin(b),Math.cos(b),0)
    const h=O.clone().addScaledVector(axis,107)
    const next=O.clone().addScaledVector(axis,269)
    rod(O,h,13,'#eeaccc');ball(h,39,pearl);ball(next,66,red)
    for(let j=0;j<5;j++){
      const a=O.clone().addScaledVector(axis,154+j*10.6)
      rod(a,a.clone().addScaledVector(axis,5.5),2.8,'#8ce8ff')
    }
    const normal=V(.16*side,.36,side*.85).normalize()
    const dir=V(.97*side,.23,-.1)
    dir.addScaledVector(normal,-normal.dot(dir)).normalize()
    for(const j of [-1,1]){
      const arm=dir.clone().applyAxisAngle(normal,b*j)
      const H=next.clone().addScaledVector(arm,103)
      ball(H,38,pearl);rod(next,H,13,'#eeaccc')
    }
  }
  return list
}
export function dna(){
  const {list,ball,link,rod}=parts()
  const colors=['#f8c36c','#ff777b','#8894ff','#4ae4c4']
  const bases=[1,0,2,2,3,1,2,0,3,1,3,0,2,3,0,0,3,2,1,3,0,1]
  const p=(i,j)=>{
    const phase=i*2*Math.PI/10.5+j*2.62
    return V(80*Math.cos(phase),(i-10.5)*26,-80*Math.sin(phase))
  }
  for(let i=0;i<22;i++){
    for(let j=0;j<2;j++){
      const c=j?'#63abfa':'#4aebc6'
      if(i<21)for(let k=0;k<4;k++){
        let a=p(i+k/4,j),b=p(i+(k+1)/4,j)
        rod(a,b,8.3,c);if(k)ball(a,8.3,c)
      }
      ball(p(i,j),12.5,j?'#94d7ff':'#96ffe0')
    }
    const a=p(i,0),b=p(i,1),base=bases[i]
    const along=k=>a.clone().lerp(b,k)
    link(along(.065),along(.418),7.7,colors[base])
    link(along(.582),along(.935),7.7,colors[base^1])
    const n=base<2?2:3
    for(let j=0;j<n;j++){
      const offset=V(0,4.6*(j-(n-1)/2),0)
      rod(along(.45).add(offset),along(.55).add(offset),1.1,'#e5ffff')
    }
  }
  return list
}
// Instance each primitive family once per model.
export function solids(parts){
  const group=new T.Group(),up=V(0,1,0),tmp=new T.Object3D()
  const mat=new T.ShaderMaterial({
    vertexShader:`varying vec3 N,P,C;
    void main(){
      vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
      P=p.xyz;N=normalize(normalMatrix*mat3(instanceMatrix)*normal);
      C=instanceColor;gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`varying vec3 N,P,C;
    float gauss(float a,float w){return exp(-a*a/w);}
    void main(){
      vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
      float rim=pow(1.-max(0.,dot(n,v)),2.3);
      float key=max(0.,dot(n,normalize(vec3(-.6,.78,.55))));
      float fill=max(0.,dot(n,normalize(vec3(.7,-.35,.6))));
      float strip=gauss(r.y-.72+r.x*.2,.012)*smoothstep(-.4,.5,r.z);
      float soft=gauss(r.y-.7,.19)*gauss(r.x+.35,.34);
      float edge=gauss(r.x-.8,.017)*smoothstep(-.15,.2,-r.z);
      vec3 col=C*(.056+key*.82+fill*fill*.16+.27*soft);
      col+=vec3(.68,.86,1.)*(rim*.64+soft*.18+edge*.62);
      col+=vec3(1.,.94,.97)*(strip*.42+pow(max(dot(r,normalize(vec3(-.55,.38,.84))),0.),68.)*.9);
      col+=vec3(.26,.57,1.)*gauss(r.y+.86,.025)*.26;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`})
  for(const rods of [false,true]){
    const items=parts.filter(p=>!!p.b===rods)
    const mesh=new T.InstancedMesh(rods?new T.CylinderGeometry(1,1,1,16):new T.SphereGeometry(1,32,22),mat,items.length)
    items.forEach(({a,b,r,color},i)=>{
      tmp.position.copy(a);tmp.scale.setScalar(r);tmp.quaternion.identity()
      if(b){
        tmp.position.lerp(b,.5);tmp.scale.y=b.distanceTo(a)
        tmp.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
      }
      tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(color))
    })
    group.add(mesh)
  }
  return group
}
export function software(ctx,list,root,cam){
  const matrix=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(root.matrixWorld)
  const project=p=>{const v=p.clone().applyMatrix4(matrix);return [(v.x+1)*400,(1-v.y)*300,v.z]}
  const flat=list.map(({a,b,r,color})=>({p:project(a),q:b?project(b):null,r,color})).sort((a,b)=>b.p[2]-a.p[2])
  ctx.save();ctx.lineCap='round'
  for(let {p:[x,y],q,r,color} of flat){
    if(q){
      ctx.strokeStyle=color;ctx.lineWidth=r*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q[0],q[1]);ctx.stroke()
      ctx.strokeStyle='#ffffff5a';ctx.lineWidth=r*.5;ctx.stroke();continue
    }
    const grad=ctx.createRadialGradient(x-r*.27,y-r*.3,r*.01,x,y,r)
    grad.addColorStop(0,'white');grad.addColorStop(.32,color);grad.addColorStop(.88,'#253751');grad.addColorStop(1,color)
    ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
}

