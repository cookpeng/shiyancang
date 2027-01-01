import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 book2:'M5 5Q5 3 7 3H19V21H7Q5 21 5 19ZM3 8H7M3 12H7M3 16H7M11 8H15M11 12H15',
 muted:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
 fs:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
 exit:'M4 9H9V4M15 4V9H20M20 15H15V20M9 20V15H4',
 target:'M20.8 10a9 9 0 1 1-7-6.8M17 12a5 5 0 1 1-5-5M12 12l6-6V3l2 1 1 2h-3',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
 cube:'M12 2 21 7V17L12 22 3 17V7ZM3 7l9 5 9-5M12 12V22',
 front:'M3 4H21V20H3ZM7.5 16l4.5-8 4.5 8Z',
 focus:'M4 8V4H8M16 4H20V8M20 16V20H16M8 20H4V16M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 power:'M12 2V11M6.5 5.5a8.5 8.5 0 1 0 11 0',
 prism:'M2 19 10 4l8 15ZM10 4l4 1 8 12-4 2',
 screen:'M3 4h18v13H3ZM12 17v4M8 21h8M7 7v7M7 9H9M7 12H9',
 tag:'M3 4h9l9 9-8 8-10-10ZM9 8.5a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 1 1 2.4 0',
 undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
 reset:'M3.5 5v6h6M4 10a8.5 8.5 0 1 1 .8 6',
 plus:'M5 12h14M12 5v14',
 mouse:'M5 10Q5 2 12 2T19 10V14Q19 22 12 22T5 14ZM12 6v4',
 x:'M6 6l12 12M6 18 18 6',save:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
 more:'M4 12h1m6 0h1m6 0h1'};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
$$('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.07,160),stage=$('#stage'),cv=$('#world');
let renderer;
try{renderer=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',alpha:false})}
catch(e){
 stage.classList.add('unavailable');
 $('#loading').textContent='当前环境无法启动 WebGL 2，请使用开启硬件加速的浏览器打开。';
 throw e
}
const orb=new OrbitControls(camera,cv);
orb.enablePan=false;orb.enableDamping=true;orb.dampingFactor=.17;orb.minPolarAngle=.42;orb.maxPolarAngle=Math.PI*.494;orb.minDistance=4;
orb.minAzimuthAngle=-1.36;orb.maxAzimuthAngle=1.33;orb.rotateSpeed=.58;

const PI=Math.PI,D=PI/180,{sin,cos,tan,asin,abs,max,min,sqrt}=Math,V=(...a)=>new T.Vector3(...a),C=n=>new T.Color(n);
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0){let o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o}
function box(g,w,h,d,m,x=0,y=0,z=0,r=0){return mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function cyl(g,r,h,m,x=0,y=0,z=0,n=80){return mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)}
function pipe(g,a,b,r,m,n=16){let d=b.clone().sub(a),o=cyl(g,r,d.length(),m,...a.clone().lerp(b,.5).toArray(),n);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function texture(w,h,f){let e=document.createElement('canvas');e.width=w;e.height=h;let c=e.getContext('2d');f(c,w,h);let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const env=texture(1024,512,(c,w,h)=>{c.fillStyle='#121a28';c.fillRect(0,0,w,h);for(let [x,y,a,b,color] of [[0,216,1024,115,'#243452'],[15,250,85,180,'#badfff'],[142,169,25,210,'#fff'],[190,224,48,111,'#829bbe'],[340,90,120,200,'#aac1e0'],[464,90,7,200,'#fff'],[507,190,12,176,'#d7edff'],[590,180,130,105,'#ffffff'],[771,140,44,225,'#a4d0ff'],[840,154,8,181,'#fff'],[920,245,44,184,'#738eb6'],[0,375,1024,137,'#070e19']]){c.fillStyle=color;c.fillRect(x,y,a,b)}});
env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=1.25;
scene.add(new T.HemisphereLight(0xc9e1ff,0x4c6a97,.74));
function sun(x,y,z,col,k){let light=new T.DirectionalLight(col,k);light.position.set(x,y,z);scene.add(light)}
sun(-4,8,4,0xe2edff,2.1);sun(4,3,-5,0x71abff,3.4);
const mat=(color,metalness=.65,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness}),flat=(color,props={})=>new T.MeshBasicMaterial({color,...props});
const dark=mat(0x222b38,.73,.32),rubber=mat(0x0b1018,.2,.58),alu=mat(0x8592a0,.9,.23),silver=mat(0xd9e2ef,.97,.17),blue=mat(0x227dac,.75,.24),aqua=flat(0x62dcff),ink=flat(0x94b2cc);
const glowTex=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [x,a] of [[0,1],[.15,.68],[.45,.19],[.75,.04],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)});
const add={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
function patch(g,x,y,z,w,h,color,opacity,shadow=false){
let p=mesh(g,new T.PlaneGeometry(w,h),flat(color,{...add,blending:shadow?T.NormalBlending:T.AdditiveBlending,map:glowTex,opacity}),x,y,z);p.rotation.x=-PI/2;return p}

// The distant room shares the optical camera. Filter it separately to keep the bench in focus.
const room=new T.Scene(),back=new T.WebGLRenderTarget(480,288);
back.texture.colorSpace=T.SRGBColorSpace;
const lastCamera=new T.Matrix4();let roomChanged=true;
room.background=C(0x0c182b);
const roomCache=new Map();
function paint(c){if(!roomCache.has(c))roomCache.set(c,flat(c));return roomCache.get(c)}
function block(g,c,x,y,z,w,h,d){return box(g,w,h,d,paint(c),x,y,z)}
function haze(g,x,y,z,w,h,c,a){
 let s=new T.Sprite(new T.SpriteMaterial({...add,map:glowTex,color:c,opacity:a}));s.position.set(x,y,z);s.scale.set(w,h,1);g.add(s)
}
function roomWall(x,z,rot){
 const wall=group(room,x,0,z);wall.rotation.y=rot;
 block(wall,0x111e31,0,4,-.55,39,24,.4);
 for(let j=-4;j<=4;j++){
   let u=j*4;
   block(wall,0x1b2b41,u,3,-.25,3.93,10,.24);
   block(wall,0x0a1221,u-1.97,3,.12,.12,10,.58);
   block(wall,0x0e1725,u,-.34,1,3.98,3.1,1.6);
   block(wall,0x293749,u,1.28,1,4,.17,1.87);
   block(wall,0x45617e,u,1.38,1,4,.045,1.86);
   for(let d=0;d<3;d++)for(let k of [-1,1]){
     block(wall,0x17263b,u+k,.78-d*.94,1.82,1.94,.9,.04);
     block(wall,0x30425a,u+k,1-d*.94,1.88,.64,.055,.08)
   }
   if(j===-1||j===-2||j===2||j===4){
     block(wall,0x35547a,u,5.3,-.05,3.8,7.1,.16);
     for(let k=0;k<20;k++)block(wall,0x203652,u,1.91+k*.338,.07,3.82,.156,.12);
     block(wall,0x547ba2,u+1.83,5.2,.06,.064,7.32,.1);
     block(wall,0x121e33,u+.21,5.2,.18,.122,7.32,.14);
     haze(wall,u,4.45,.4,6,8,0x508bd4,.52);
   }else{
     block(wall,0x101e32,u,5,.38,3.93,3.86,.68);
     for(let k of [-1,1]){
       block(wall,0x192c44,u+k*.95,5,.75,1.83,3.59,.12);
       block(wall,0x435a72,u+k*.19,4.42,.83,.052,.48,.1)
     }
     block(wall,0x6196c7,u,3.02,.67,3.44,.052,.22);
     haze(wall,u,2.9,1,6,1.9,0x4688cc,.52);
   }
 }
 return wall
}
const rear=roomWall(0,-11,0);roomWall(-17,-1,Math.PI/2);roomWall(17,-1,-Math.PI/2);
function reagent(x,z,h,c){
 const g=group(rear,x,1.4,z),r=h*.214;
 cyl(g,r,h*.68,paint(c),0,h*.34,0,18);
 mesh(g,new T.CylinderGeometry(r*.5,r,h*.1,18),paint(c),0,h*.73);
 cyl(g,r*.5,h*.2,paint(c),0,h*.87,0,18);
 cyl(g,r*.58,h*.1,paint(0x122032),0,h,0,18);
 block(g,0x55718b,-r*.58,h*.395,r*.8,.042,h*.49,.015);
 block(g,0x3b4f67,r*.2,h*.38,r*.98,r,h*.26,.025);
}
for(let i=0;i<9;i++)reagent(-.9+i*.38,1.45,.55+.8*(.5+.5*sin(i*4)),i%3?0x243b57:0x624438);
for(let i=0;i<6;i++)reagent(9+i*.49,1.32,.83+.3*cos(i),0x15253b);
function scope(x,y,z){
 const g=group(rear,x,y,z);
 block(g,0x334963,0,0,0,2.5,1.51,1.2);
 block(g,0x0c1a2c,0,0,.65,2.32,1.36,.12);
 block(g,0x0a324b,-.35,0,.75,1.35,.97,.08);
 for(let j=0;j<21;j++)block(g,0x41c5e3,-.96+j*.06,.19*sin(j*.84),.81,.061,.033,.023);
 for(let u=0;u<3;u++)for(let v=0;v<4;v++)block(g,v===0?(u?0x428aff:0xfed082):0x59718b,.54+u*.216,.41-.262*v,.807,.125,.124,.08);
 haze(g,-.1,.1,.9,2.55,2,0x3db5ff,.22)
}
scope(-4.66,2.19,1.37);scope(12.2,2.19,1.34);
function taskLight(x,y,z){
 const base=group(rear,x,y,z);
 cyl(base,.51,.1,paint(0x101925));let joint=V(1.08,1.76,0),top=V(-.22,2.45,0);
 for(let o of [0,.14]){
   let ofs=V(o,0,0);pipe(base,ofs,joint.clone().add(ofs),.045,paint(0x0d1624));
   pipe(base,top.clone().add(ofs),joint.clone().add(ofs),.045,paint(0x0d1624));
 }
 const head=group(base,...top.toArray());head.rotation.z=-.5;
 mesh(head,new T.CylinderGeometry(.215,.58,.58,24),paint(0x141d29),0,-.28);
 cyl(head,.56,.071,paint(0xffd899),0,-.59);
 haze(head,0,-.67,.32,3.1,2.4,0xffae63,.47);
 haze(base,-.68,.7,.52,4.5,2,0xe09158,.21);
}
taskLight(8.60,1.42,1.44);
for(let x of [-10,-2,5,13]){
 block(rear,0x090e17,x,7,3,6,.25,1.2);
 block(rear,0x78a6cf,x,6.85,3,5.9,.046,1);
 haze(rear,x,6.85,3.6,8,.9,0x5485b8,.44)
}
const backdrop=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthTest:false,depthWrite:false,uniforms:{tex:{value:back.texture},stepUV:{value:new T.Vector2()}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D tex;uniform vec2 stepUV;
 void main(){
 vec3 c=vec3(0.);
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
 vec2 d=vec2(i,j);c+=texture2D(tex,v+d*stepUV).rgb*exp(-.45*dot(d,d));}
 c=c*.073+vec3(.0007,.0012,.0024);
 c*=.52+.55*smoothstep(.40,.90,v.y);
 c*=1.-.36*exp(-8.*abs(v.x-.52));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}));backdrop.frustumCulled=false;backdrop.renderOrder=-100;
// Brushed optical table, projected defocused reflection and drilled grid
const desk=new Reflector(new T.PlaneGeometry(48,17),{textureWidth:560,textureHeight:336,multisample:0,shader:{
 name:'OpticalBench',uniforms:{tDiffuse:{value:null},textureMatrix:{value:null},color:{value:null},screenX:{value:3.8}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 m;varying vec3 p;
 void main(){m=textureMatrix*vec4(position,1.);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float screenX;varying vec4 m;varying vec3 p;
 float rnd(vec2 co){vec3 p3=fract(co.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float gauss(vec2 v){return exp(-dot(v,v));}
 void main(){
 vec2 q=p.xz;vec2 uv=m.xy/m.w;
 float grain=rnd(gl_FragCoord.xy),noise=rnd(floor(q*vec2(54.,650.)));
 vec3 reflection=vec3(0.);
 for(int i=0;i<14;i++){
 float phi=float(i)*2.39996+grain*.8;
 vec2 dx=vec2(cos(phi),sin(phi))*vec2(.012,.043)*sqrt((float(i)+.5)/14.);
 reflection+=min(texture2D(tDiffuse,uv+dx).rgb,vec3(.46));
 }
 vec3 c=vec3(.008,.013,.022);
 c+=vec3(.023,.052,.095)*gauss((q-vec2(-4.,-3.))/vec2(6.,3.3));
 c+=vec3(.023,.044,.082)*gauss((q-vec2(4.,-2.3))/vec2(4.,4.3));
 c+=vec3(.013,.02,.036)*gauss(q/vec2(4.1,4.4));
 c+=reflection*(.132/14.);
 c*=.91+.095*grain+.085*noise;
 vec2 u=q/.48;
 vec2 r=fract(u+.5)-.5;
 float f=clamp(length(fwidth(u))*.33,.004,.2);
 float cover=1.-smoothstep(.08,.17,f);
 float hole=(1.-smoothstep(.048-f,.048+f,length(r)))*cover;
 float rim=(1.-smoothstep(.058-f,.058+f,length(r-vec2(.0,.012))))*cover;
 c+=rim*vec3(.042,.056,.071);
 c*=1.-hole*.93;
 vec2 grid=abs(fract((u-.5)/5.+.5)-.5);
 float gc=1.-smoothstep(0.,.003+f*.20,min(grid.x,grid.y));
 c+=gc*cover*vec3(.004,.006,.008);
 c*=1.-.86*gauss(q/vec2(1.45,1.32));
 c*=1.-.78*gauss((q-vec2(-4.16,0.))/vec2(1.12,.88));
 c*=1.-.77*gauss((q-vec2(screenX,0.))/vec2(1.18,.86));
 float edge=smoothstep(-4.5,-4.46,q.y)-smoothstep(-4.46,-4.39,q.y);
 c+=edge*vec3(.04,.057,.09);
 c*=1.-.69*gauss((q-vec2(-4.24,.51))/vec2(1.05,.58));
 c*=1.-.68*gauss((q-vec2(screenX-.2,.47))/vec2(1.09,.76));
 c*=1.-.62*gauss((q-vec2(.07,.96))/vec2(1.47,.66));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}});
if(!renderer.extensions.has('EXT_color_buffer_float'))desk.getRenderTarget().texture.type=T.UnsignedByteType;
desk.rotation.x=-PI/2;desk.position.z=4;scene.add(desk);
const brass=mat(0xd4a460,.86,.26),graphite=mat(0x263343,.82,.29),anodized=mat(0x18212d,.83,.28);
scene.environmentIntensity=.8;
sun(5,6,1,0xffe3c6,.77);

function base(g,w,d){patch(g,0,.007,0,w*2.6,d*2.9,0x000000,1,true);patch(g,0,.01,0,w*1.9,d*1.75,0x000000,1,true);
box(g,w-.08,.09,d-.08,rubber,0,.065,0,.04);box(g,w,.128,d,dark,0,.164,0,.045);box(g,w-.1,.018,d-.1,graphite,0,.221,0,.008);
for(let x of [-1,1])for(let z of [-1,1]){cyl(g,.052,.022,alu,x*(w*.5-.17),.238,z*(d*.5-.17));cyl(g,.026,.025,rubber,x*(w*.5-.17),.24,z*(d*.5-.17),6)}}
function post(g,h){for(let [r,y,len,ma]of [[.29,.276,.09,dark],[.245,.34,.04,silver],[.195,.46,.21,dark],[.2,.55,.035,alu],[.14,(.55+h)/2,h-.55,silver],[.18,h-.065,.13,dark],[.19,h-.12,.03,blue]])cyl(g,r,len,ma,0,y);pipe(g,V(0,.45,.16),V(0,.45,.31),.068,dark)}
const lamp=group(scene,-4.16,0,0),prism=group(scene),screen=group(scene,3.8,0,0);
const lightY=x=>3.16+(x+.74)*tan(30*D);
base(lamp,1.67,1.37);post(lamp,lightY(-4.16)-.24);
const barrel=group(lamp,0,lightY(-4.16));barrel.rotation.z=-60*D;
for(let [r,y,len,m] of [[.415,-.18,1.14,dark],[.394,-.76,.08,alu],[.38,-.815,.042,rubber],[.423,-.67,.024,silver],[.427,.3,.072,brass],[.43,.36,.03,silver],[.34,.51,.32,dark],[.346,.68,.046,alu],[.29,.712,.044,rubber],[.23,.74,.04,silver],[.218,.77,.037,dark]])cyl(barrel,r,len,m,0,y);
for(let j=0;j<8;j++)cyl(barrel,.454,.035,graphite,0,-.58+j*.062);
for(let j=0;j<5;j++)cyl(barrel,.363,.02,graphite,0,.436+j*.045);
const lit=flat(0xffffff);cyl(barrel,.147,.024,lit,0,.798);cyl(barrel,.42,.019,lit,0,.21);
const origin=V();barrel.localToWorld(origin.set(0,.815,0));
let spot=new T.PointLight(0xc4eaff,1.3,3);spot.position.copy(origin).add(V(.2,.15,0));scene.add(spot);
const lampGlow=patch(lamp,.88,.014,0,3.8,2.2,0x76bbff,.18);
const centerY=3.32,baseY=2.29,H=2.35,A=H/sqrt(3),Z=.74;
patch(prism,0,.01,0,5.5,4.5,0,1,true);
for(let [r,y,h,m] of [[1.13,.07,.115,rubber],[1.19,.183,.145,dark],[1.2,.243,.02,alu],[1.16,.28,.06,rubber],[1.16,.322,.026,brass],[1.12,.371,.085,dark],[1.13,.42,.015,silver],[1.09,.444,.035,dark],[.69,.49,.057,alu],[.58,.556,.095,dark],[.41,.64,.08,silver],[.305,1.26,1.22,alu],[.325,.994,.63,dark],[.34,1.31,.06,brass],[.352,1.359,.03,silver],[.346,1.915,.2,dark],[.412,2.009,.065,silver]])cyl(prism,r,h,m,0,y,0,112);
function ticks(g,n,r,y){let geo=new T.BoxGeometry(.009,.012,1),o=new T.InstancedMesh(geo,ink,n),m=new T.Object3D();
for(let j=0;j<n;j++){let a=2*PI*j/n,len=j%10?j%5?.061:.11:.18;m.position.set(sin(a)*(r-len/2),y,cos(a)*(r-len/2));m.rotation.y=a;m.scale.z=len;m.updateMatrix();o.setMatrixAt(j,m.matrix)}g.add(o)}
ticks(prism,180,1.063,.465);
pipe(prism,V(0,1.14,.29),V(0,1.14,.56),.082,silver);pipe(prism,V(0,1.14,.47),V(0,1.14,.67),.145,dark);pipe(prism,V(0,1.14,.67),V(0,1.14,.686),.108,brass);
const turn=group(prism,0,centerY),dy=baseY-centerY;
box(turn,2.88,.11,1.67,dark,0,dy-.081,0,.032);box(turn,2.81,.03,1.6,alu,0,dy-.023,0,.013);box(turn,2.85,.02,1.68,brass,0,dy-.104,0,.008);
cyl(turn,.15,.52,dark,0,dy-.219).rotation.x=PI/2;
const P=[V(-A,dy,Z),V(A,dy,Z),V(0,dy+H,Z),V(-A,dy,-Z),V(A,dy,-Z),V(0,dy+H,-Z)];
const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute([0,1,2,5,4,3,0,2,5,5,3,0,2,1,4,4,5,2,1,0,3,3,4,1].flatMap(i=>P[i].toArray()),3));geometry.computeVertexNormals();

// Five glass planes. Trace the internal view ray and reflect it at the critical angle.
const glass=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{light:{value:1}},
 vertexShader:`varying vec3 q,n,eye;varying mat3 orientation;
 void main(){
 orientation=mat3(modelMatrix); q=position;n=normal;
 eye=(cameraPosition-modelMatrix[3].xyz)*orientation;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec3 q,n,eye;varying mat3 orientation;uniform float light;
 const vec3 planes[5]=vec3[5](vec3(-.8660254,.5,0.),vec3(.8660254,.5,0.),vec3(0.,-1.,0.),vec3(0.,0.,-1.),vec3(0.,0.,1.));
 const float offsets[5]=float[5](.66,.66,1.03,.74,.74);
 float distToEdge(vec3 pt,vec3 surf){
 float edge=10.;
 for(int k=0;k<5;k++)if(dot(planes[k],surf)<.9)edge=min(edge,abs(offsets[k]-dot(pt,planes[k])));
 return edge;
 }
 vec3 studio(vec3 p,vec3 d){
 d=orientation*d;
 vec3 col=mix(vec3(.004,.017,.035),vec3(.14,.24,.42),smoothstep(-.8,.9,d.y));
 vec2 x=d.xy/(.42+abs(d.z))+.12*p.xy;
 float band=x.x-.29*x.y;
 col+=vec3(.2,.44,.76)*smoothstep(.31,.325,band)*(1.-smoothstep(.41,.49,band));
 col+=vec3(.54,.86,1.)*exp(-abs(band+.51)*75.);
 col+=vec3(.14,.23,.34)*exp(-abs(band-.64)*10.);
 col+=vec3(.75,.89,1.)*smoothstep(.68,.71,x.y)*(1.-smoothstep(.85,.88,x.y));
 col+=vec3(.45,.62,.86)*exp(-abs(x.y+.34)*110.);
 col+=vec3(.27,.42,.62)*smoothstep(-.56,-.55,band)*(1.-smoothstep(-.5,-.49,band));
 return col;
 }
 void main(){
 vec3 N=normalize(n),I=normalize(q-eye);
 float eta=1.57,edge=distToEdge(q,N);
 float f=.06+.78*pow(1.-abs(dot(N,I)),4.);
 vec3 color=studio(q,reflect(I,N))*f;
 vec3 p=q,r=refract(I,N,1./eta);
 float weight=1.-f;
 for(int j=0;j<4;j++){
 float t=100.; vec3 normalHit=vec3(0.);
 for(int k=0;k<5;k++){
 float facing=dot(r,planes[k]);
 if(facing>.0001){
 float d=(offsets[k]-dot(p,planes[k]))/facing;
 if(d>.00001 && d<t){t=d;normalHit=planes[k];}
 }}
 p+=t*r;
 color+=weight*vec3(.38,.7,1.)*exp(-distToEdge(p,normalHit)*105.);
 vec3 outRay=refract(r,-normalHit,eta);
 if(dot(outRay,outRay)>.01){
 float fres=.05+.78*pow(1.-abs(dot(normalHit,r)),4.);
 color+=weight*(1.-fres)*studio(p,outRay)*.64;
 weight*=fres;
 }else{color+=weight*.058*vec3(.6,1.,1.5);}
 r=reflect(r,normalHit);
 }
 float bevel=exp(-edge*95.)+.38*exp(-abs(edge-.023)*160.);
 color+=bevel*vec3(.54,.82,1.1);
 color+=vec3(.038,.07,.13)*exp(-abs(q.x+q.y*.49+.6)*7.);
 color+=vec3(.051,.089,.14)*exp(-abs(q.x+q.y*.49-.29)*27.);
 color+=.027*light*vec3(.3,.6,1.)*exp(-abs(q.y+.19)*3.);
 color+=vec3(.035,.05,.055)*smoothstep(.1,1.,q.y);
 gl_FragColor=vec4(color,clamp(.77+f+.17*bevel+length(color)*.12,.73,.99));
 #include <colorspace_fragment>
 }`});
const gem=mesh(turn,geometry,glass);
gem.renderOrder=3;
const gleam=flat(0xc4eaff,{transparent:true,opacity:.72,depthWrite:false});
for(let [i,j] of [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]]){
 const edge=pipe(turn,P[i],P[j],.007,gleam,6);edge.renderOrder=4
}
const cord=new T.CatmullRomCurve3([V(-4.82,.81,.01),V(-5.23,.57,.025),V(-5.58,.128,.12),V(-6.08,.052,.33),V(-6.65,.052,.14),V(-6.91,.053,-.38),V(-7.88,.053,-.75),V(-10,.053,0)]);
mesh(scene,new T.TubeGeometry(cord,92,.054,12),rubber);
cyl(barrel,.139,.25,anodized,0,-.94);
for(let i=0;i<4;i++)cyl(barrel,.12,.031,rubber,0,-1.054-i*.045);
cyl(barrel,.425,.018,brass,0,-.691);
cyl(barrel,.367,.02,brass,0,.633);
cyl(barrel,.172,.036,silver,0,.781);
cyl(barrel,.245,.015,brass,0,.755);
for(let i=0;i<2;i++)cyl(barrel,.44,.009,rubber,0,.179-i*.066);
function decal(g,text,x,y,z,w,h,fg='#d9eaff'){
 let tx=texture(512,96,(c,W,H)=>{c.fillStyle=fg;c.font='bold 58px Consolas';c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H/2)});
 return mesh(g,new T.PlaneGeometry(w,h),flat(0xffffff,{map:tx,transparent:true,depthWrite:false}),x,y,z)
}
decal(barrel,'LS • 01',0,.013,.417,.313,.072).rotation.z=PI/2;
box(lamp,.42,.065,.16,anodized,-.38,.24,.39,.018);
box(lamp,.235,.012,.05,lit,-.38,.275,.39,.005);
function faced(g,rad,len,ma,x,y,z,n=48){let o=cyl(g,rad,len,ma,x,y,z,n);o.rotation.x=PI/2;return o}
faced(prism,.152,.02,brass,0,1.14,.486);
faced(prism,.069,.022,anodized,0,1.14,.698,6);
for(let j=0;j<4;j++)faced(prism,.147,.011,graphite,0,1.14,.535+j*.032);
for(let j=0;j<4;j++)cyl(prism,.33,.022,graphite,0,.785+j*.061);
for(let s of [-1,1]){
 box(turn,.106,.06,1.58,alu,1.37*s,dy-.004,0,.017);
 box(turn,.045,.049,1.53,rubber,1.39*s,dy+.029,0,.007);
}
let dialTex=texture(1024,1024,(c,w,h)=>{
 c.translate(w*.5,h*.5);c.fillStyle='#c1d8e8';c.font='bold 29px Consolas';c.textAlign='center';
 for(let i=0;i<18;i++){c.fillText((i*20).toString(),0,424);c.rotate(PI/9)}
});
let dial=mesh(prism,new T.CircleGeometry(1.06,100),flat(0xffffff,{map:dialTex,transparent:true}),0,.466,0);
dial.rotation.x=-PI/2;
faced(prism,.091,.277,silver,.47,.259,1.083);
faced(prism,.147,.29,anodized,.47,.259,1.315);
faced(prism,.151,.025,brass,.47,.259,1.45);
faced(prism,.129,.018,graphite,.47,.259,1.471);
for(let k=0;k<6;k++)faced(prism,.153,.011,graphite,.47,.259,1.22+k*.035);
const face=group(screen);face.rotation.y=-42*D;
base(face,1.73,1.29);
box(face,2.085,3.194,.166,graphite,0,1.842,-.117,.067);
box(face,2.024,3.121,.066,alu,0,1.842,-.058,.028);
box(face,1.985,3.088,.048,rubber,0,1.842,-.031,.022);
box(face,.84,.168,.49,anodized,0,.303,-.035,.035);
box(face,.638,.01,.272,brass,0,.381,.064);
box(face,.37,2.22,.175,dark,0,1.18,-.245,.045);
const scaleTex=texture(768,1200,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'#abc0d4');g.addColorStop(.32,'#8197ad');g.addColorStop(.72,'#516379');g.addColorStop(1,'#303f53');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#effaff23';for(let i=0;i<=30;i++)c.fillRect(0,i*40,w,1.7);
 c.fillStyle='#15253533';c.fillRect(0,0,124,h);
 c.font='28px Consolas';c.fillStyle='#eff8ff';c.textAlign='right';c.fillText('cm',w-32,57);
 for(let j=1;j<150;j++){let y=h-j*8;c.fillStyle=j%5?'#c7d8ea9c':'#f3faff';c.fillRect(0,y,j%5?21:j%25?41:60,2);if(j%25===0)c.fillText(j/5,110,y+9)}
 c.fillStyle='#f1f9ff73';for(let i=0;i<60;i++)c.fillRect(w/2,i*20,2,8);
 c.font='bold 21px Consolas';c.fillText('S – 30',w-29,h-28);
});
const panel=mesh(face,new T.PlaneGeometry(1.896,3),flat(0xffffff,{map:scaleTex}),0,1.842,0);
const screenLight=new T.PointLight(0x4385ff,1.3,3.1);face.add(screenLight);screenLight.position.set(0,.88,.37);
const reflection=patch(screen,0,.012,0,3.4,2.65,0x385dff,.37);

const beams=group(scene),hits=group(face);
function sprite(g,x,y,z,w,h,color,op){
let s=new T.Sprite(new T.SpriteMaterial({...add,map:glowTex,color,opacity:op}));s.scale.set(w,h,1);s.position.set(x,y,z);s.renderOrder=7;g.add(s);return s}
const track=new T.CylinderGeometry(1,1,1,20,1,true);
function beamPart(){return [.83,.64,.49,.36,.26,.19,.135,.086,.043].map((d,i)=>{let o=mesh(beams,track,flat(0xffffff,{...add,opacity:[.005,.007,.01,.017,.028,.048,.095,.38,.99][i]}));o.renderOrder=6;o.userData.w=d;return o})}
function rayPath(parts,a,b,color,k=1){let v=b.clone().sub(a);for(let o of parts){o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());o.material.color.copy(color);let w=o.userData.w*k*.46;o.scale.set(w,v.length(),w)}}
const primary=beamPart(),inside=beamPart(),outgoing=beamPart(),flares=Array.from({length:3},()=>[sprite(beams,0,0,0,1.77,1.77,0xe6f6ff,.49),sprite(beams,0,0,0,.37,.37,0xffffff,1),sprite(beams,0,0,0,1.3,.045,0xffffff,.61)]);
const palette=['#ff1d18','#ff5c15','#ff9900','#ffde00','#afff08','#33ff25','#04f599','#00dfff','#0999ff','#2652ff','#5a23ff','#8c24ff','#a337ff'];
function spectrum(t){let a=t*(palette.length-1),i=Math.min(palette.length-2,Math.floor(a));return C(palette[i]).lerp(C(palette[i+1]),a-i)}
const steps=100;
function sheet(g,shader,order){
let geom=new T.BufferGeometry(),idx=[],uv=[];for(let i=0;i<=steps;i++){let j=2*i;if(i<steps)idx.push(j,j+1,j+2,j+1,j+3,j+2);uv.push(0,i/steps,1,i/steps)}
geom.setAttribute('position',new T.BufferAttribute(new Float32Array((steps+1)*6),3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);
let o=mesh(g,geom,new T.ShaderMaterial({...add,side:T.DoubleSide,uniforms:{single:{value:0},tint:{value:C(0xffffff)}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float single;uniform vec3 tint;varying vec2 v;void main(){float t=v.y;vec3 col=vec3(0.);
`+palette.map((p,i)=>'col+=vec3('+C(p).toArray().map(f=>f.toFixed(5)).join(',')+')*max(0.,1.-abs(t*12.-'+i+'.));').join('')+`
float a=1.;`+shader+`
gl_FragColor=vec4(col,a);
#include <colorspace_fragment>
}`}));
o.material.forceSinglePass=true;o.renderOrder=order;o.frustumCulled=false;return o}
let fan=sheet(beams,'a=(.71+.18*sin(v.x*3.14))*(.34+.66*smoothstep(.0,.06,min(t,1.-t)));col+=vec3(.25)*pow(1.-v.x,10.);',5),inner=sheet(beams,'a=.52;col+=.12;',5);
let projection=sheet(hits,'float d=abs(v.x-.5);a=1.-smoothstep(.24,.45,d);if(single>.5){col=tint;a*=1.-smoothstep(.09,.48,abs(t-.5));}col*=1.03;',6);
projection.material.blending=T.NormalBlending;
let bloom=sheet(hits,'float d=abs(v.x-.5);a=.36*exp(-d*5.7);if(single>.5){col=tint;a*=1.-smoothstep(.06,.5,abs(t-.5));}',5);
let colors=Array.from({length:17},(_,i)=>spectrum(i/16));
const glowRays=colors.map((color,j)=>{let p=mesh(beams,track,flat(color,{...add,opacity:.028}));p.renderOrder=5;return p});
const frame=colors.map(color=>sprite(beams,0,0,0,.72,.35,color,.08));
const initial=group(beams);const endSpot=sprite(initial,0,0,0,1.1,.6,0xffffff,.68);
function setStrip(strip,i,p,q){let a=strip.geometry.attributes.position;a.setXYZ(i*2,...p.toArray());a.setXYZ(i*2+1,...q.toArray());if(i===steps)a.needsUpdate=true}
let power=true,mode=0,view=0,showTags=true,split=0,lo=0,hi=0,angle=0,dist=3.8;
const angleInput=$('#angle'),distInput=$('#dist'),buttons=$$('.switches button');
function pressed(e,v){e.setAttribute('aria-pressed',''+v)}
function calc(rot,dist){
const a=rot*D,x0=-1.32*sin(a),y0=centerY+1.32*cos(a),slope=tan(30*D),left=tan(60*D+a),right=tan(-60*D+a);
const x1=(y0-x0*left-origin.y+origin.x*slope)/(slope-left),y1=lightY(x1),hit=V(x1,y1,0);
function trace(u){
const n=1.59+.18*u,r=asin(sin((60-rot)*D)/n),k=tan(a-30*D+r),x2=(y0-x0*right-y1+x1*k)/(k-right),y2=y1+(x2-x1)*k,exit=a+30*D-asin(n*sin(60*D-r));
return [V(x2,y2,0),V(dist,y2+(dist-x2)*tan(exit),0)]}
return {hit,trace}}
const bracket=group(face),silverLine=flat(0xc8edff),rule=box(bracket,.009,1,.004,silverLine,.582,0,.019),tickHi=box(bracket,.15,.01,.004,silverLine,.51,0,.019),tickLo=box(bracket,.15,.01,.004,silverLine,.51,0,.019);
function update(){
angle=+angleInput.value;dist=+distInput.value/10;turn.rotation.z=angle*D;screen.position.x=dist;
const {hit,trace}=calc(angle,dist),u=[.5,0,.48,.776][mode],[e,p]=trace(u),tint=mode?spectrum(u):C(0xf2fbff);
hi=trace(0)[1].y;lo=trace(1)[1].y;split=(hi-lo)*10;
rule.scale.y=hi-lo;rule.position.y=(hi+lo)/2;tickHi.position.y=hi;tickLo.position.y=lo;bracket.visible=!mode&&power&&showTags;
beams.visible=power&&view!==2;hits.visible=power;glass.uniforms.light.value=power?1:0;
lit.color.copy(power?tint:C(0x273245));spot.color.copy(tint);spot.visible=lampGlow.visible=power;screenLight.visible=reflection.visible=power;
lampGlow.material.color.copy(tint);reflection.material.color.copy(mode?tint:C(0x476fff));screenLight.color.copy(reflection.material.color);
rayPath(primary,origin,hit,tint);rayPath(inside,hit,e,tint,.7);rayPath(outgoing,e,p,tint,.76);outgoing.forEach(o=>o.visible=!!mode);
fan.visible=inner.visible=!mode;
for(let i=0;i<=steps;i++){
let [a,b]=trace(i/steps);setStrip(fan,i,a,b);setStrip(inner,i,hit,a);
let h=mode?p.y+(.5-i/steps)*.091:b.y;
setStrip(projection,i,V(-.34,h,.008),V(.34,h,.008));
setStrip(bloom,i,V(-.94,h,.006),V(.94,h,.006))}
for(let o of [projection,bloom]){o.material.uniforms.single.value=mode;o.material.uniforms.tint.value.copy(tint)}
colors.forEach((_,i)=>{let [a,b]=trace(i/16),v=b.clone().sub(a),o=glowRays[i];o.visible=frame[i].visible=!mode;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());o.scale.set(.117,v.length(),.117);frame[i].position.copy(b).add(V(-.025,0,.015))});
endSpot.visible=!!mode;endSpot.position.copy(p).add(V(-.03,0,.02));endSpot.material.color.copy(tint);
flares.forEach((a,i)=>a.forEach(o=>{o.position.copy([origin,hit,e][i]);o.material.color.copy(tint)}));
for(let el of [angleInput,distInput])el.style.setProperty('--v',100*(el.value-el.min)/(el.max-el.min)+'%');
$('#angleVal').textContent=angle.toFixed(1)+'°';$('#distVal').textContent=(dist*10).toFixed(1)+' cm';
$('#gap').textContent=power&&!mode?split.toFixed(1)+' cm':'—';
$('#lightname').textContent=power?buttons[mode].title:'已关闭';buttons.forEach((b,i)=>pressed(b,i===mode&&power));
pressed($('#power'),power);$('#power').title=power?'关闭光源':'打开光源';$('#power').setAttribute('aria-label',$('#power').title);

desk.material.uniforms.screenX.value=dist;
$('#degree').textContent=$('#angleVal').textContent;
$('#length').textContent=$('#distVal').textContent;
$('#dot').style.color=power?['white','#ff5c5c','#51ef9b','#548aff'][mode]:'#66798f';
$('#record').disabled=$('#record2').disabled=!power;
$('#tags').title=showTags?'隐藏标注':'显示标注';
pressed($('#tags'),showTags);$('#tags').setAttribute('aria-label',$('#tags').title);
if(view===2&&!transition){camera.position.x+=dist-orb.target.x;orb.target.x=dist}
invalidate()
}
const tags=$$('.tag'),views=$$('.views button'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let w,h,transition=null,raf=0,dirty=true,drag=null,small,compact,ready=false;
function invalidate(){dirty=true;if(!raf)raf=requestAnimationFrame(draw)}
function preset(idx,animate=true,intro=false){
 view=idx;
 let portrait=w<=620&&w<h;
 const top=portrait?198:h<520?63:h<=650?84:135,bottom=portrait?144:h<=550?61:small?137:h<=650?83:134;
 const usable=max(h*.46,h-top-bottom),height=idx===2?3.9:idx===1?5.65:6.18;
 let width=idx===2?3.4:portrait?11.1:idx===1?11.75:11.54;
 let range=max(width*h/w,height*h/usable)/(2*tan(camera.fov*.5*D));
 let target=idx===2?V(dist,1.84,0):idx===1?V(-.14,2.21,0):V(-.13,2.26,0);
 let dir=(idx===2?V(-sin(42*D),.01,cos(42*D)):idx===1?V(0,.003,1):V(-.38,.309,1)).normalize();
 target.y+=(top-bottom)*range*tan(camera.fov*.5*D)/h;
 let dest=target.clone().addScaledVector(dir,range);
 orb.maxDistance=max(42,range*1.65);
 if(intro){orb.target.copy(target);camera.position.copy(target).addScaledVector(V(-.61,.4,1).normalize(),range*1.1);orb.update()}
 if(animate&&!reduced){
 transition={dest,target,from:camera.position.clone(),initial:orb.target.clone(),time:performance.now(),duration:intro?1240:820};
 }else{transition=null;orb.target.copy(target);camera.position.copy(dest);orb.update()}
 controlsState();update()
}
function controlsState(){
 views.forEach((b,i)=>pressed(b,i===view));$('#labels').hidden=!showTags||view===2;
}
function resize(){
 w=stage.clientWidth;h=stage.clientHeight;small=w<=815;compact=h<550;
 const dpr=min(2,window.devicePixelRatio||1,Math.sqrt(3500000/(w*h)));
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();
 const k=min(.39,580/max(w,h));back.setSize(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));roomChanged=true;
 backdrop.material.uniforms.stepUV.value.set(3.3/w,3.3/h);
 preset(view,!ready,!ready);ready=true;
}
function labels(){
 if(!showTags||view===2)return;
 let anchors=[V(-4.19,1.68,.09),V(-1.32*sin(angle*D),centerY+1.32*cos(angle*D)+.065,0),V(dist,3.5,0)];
 const rect=$('.mission').getBoundingClientRect(),viewsR=$('.views').getBoundingClientRect();
 anchors.forEach((p,i)=>{
 p.project(camera);
 let x=(p.x*.5+.5)*w,y=(.5-p.y*.5)*h,el=tags[i];
 let tail=compact?10:small?17:i===0?39:27,top=y-tail;
 el.style.left=x+'px';el.style.top=top+'px';el.style.setProperty('--tail',tail+'px');
 el.hidden=p.z>1||x<33||x>w-33||top<parseInt(getComputedStyle(stage).getPropertyValue('--bar'))+30||top>h-110||x<rect.right+40&&top<rect.bottom+31||x>viewsR.left-34&&top<viewsR.bottom+31;
 })
}
function draw(now){
 raf=0;if(document.hidden)return;
 if(transition){
 let a=transition;if(view===2){a.dest.x+=dist-a.target.x;a.target.x=dist}
 let t=min(1,max(0,(now-a.time)/a.duration)),k=t*t*(3-2*t);
 let A=a.from.clone().sub(a.initial),B=a.dest.clone().sub(a.target);
 let q=new T.Quaternion().setFromUnitVectors(A.clone().normalize(),B.clone().normalize());
 let direction=A.clone().applyQuaternion(new T.Quaternion().slerp(q,k)).setLength(A.length()*(1-k)+B.length()*k);
 orb.target.lerpVectors(a.initial,a.target,k);camera.position.copy(orb.target).add(direction);
 if(t>=1)transition=null;
 dirty=true;
 }
 let moved=orb.update();
 if(moved||dirty){
 camera.updateMatrixWorld();
 if(roomChanged||!camera.matrixWorld.equals(lastCamera)){
 renderer.setRenderTarget(back);renderer.render(room,camera);renderer.setRenderTarget(null);
 lastCamera.copy(camera.matrixWorld);roomChanged=false;
 }
 renderer.render(scene,camera);labels();dirty=false;
 if(!cv.classList.contains('on')){cv.classList.add('on');$('#loading').hidden=true}
 }
 if((moved||transition)&&!raf)raf=requestAnimationFrame(draw);
}
orb.addEventListener('change',invalidate);
orb.addEventListener('start',()=>{transition=null;closeMenu()});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',invalidate);
cv.addEventListener('webglcontextrestored',()=>{roomChanged=true;invalidate()});
resize();
$('#step').textContent='拖动光屏，观察色带宽度的变化。';


// Common state for direct manipulation, keyboard and numerical controls
const historyStack=[],clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
let pop=null,timer=0,enabledAudio=false,ctx;
function tick(hz=760){
 if(!enabledAudio)return;
 try{
 ctx??=new AudioContext();
 if(ctx.state==='suspended')ctx.resume();
 let osc=ctx.createOscillator(),amp=ctx.createGain();
 let t=ctx.currentTime;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*.56,t+.035);
 amp.gain.setValueAtTime(.044,t);amp.gain.exponentialRampToValueAtTime(.0001,t+.062);
 osc.connect(amp);amp.connect(ctx.destination);osc.start();osc.stop(t+.064)
 }catch{enabledAudio=false}
}
function notify(msg){
 $('#hint').textContent=msg;$('#hint').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#hint').hidden=true,1960)
}
function snap(){return [power,mode,+angleInput.value,+distInput.value]}
function remember(previous){
 if(snap().join()===previous.join())return;
 if(historyStack.length>59)historyStack.shift();historyStack.push(previous);$('#undo').disabled=false
}
function apply(s){
 power=s[0];mode=s[1];angleInput.value=s[2];distInput.value=s[3];update()
}
let tasks=[false,false,false];
function mission(){
 const idx=tasks.indexOf(false);
 $('#progress').textContent=idx<0?'已完成':'0'+(idx+1)+' / 03';
 $('#step').textContent=idx<0?'三项探究已完成，可以继续自由实验。':[
  '拖动光屏，观察色带宽度的变化。',
  '转动三棱镜，观察色带的位置。',
  '切换到单色光，和白光做对比。'
 ][idx];
 invalidate()
}
function observe(what){
 if(!power)return;
 if(!mode&&what==='dist')tasks[0]=true;
 if(!mode&&what==='angle')tasks[1]=true;
 if(mode&&what==='light')tasks[2]=true;
 mission()
}
function closeMenu(){
 if(pop){$('#'+pop).hidden=true;pop=null}
 $$('[data-menu]').forEach(e=>e.setAttribute('aria-expanded','false'))
}
function menu(id){
 let prev=pop;closeMenu();
 if(prev===id)return;
 pop=id;$('#'+id).hidden=false;
 $('[data-menu="'+id+'"]').setAttribute('aria-expanded','true');tick();
}
for(let b of $$('[data-menu]')){
 b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',b.dataset.menu);
 b.onclick=()=>menu(b.dataset.menu);
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.popover,[data-menu]'))closeMenu()
},true);
function changeLamp(){
 const s=snap();power=!power;update();remember(s);tick(power?1050:530)
}
$('#power').onclick=changeLamp;
buttons.forEach((b,i)=>b.onclick=()=>{
 const s=snap();power=true;mode=i;update();remember(s);closeMenu();observe('light');tick(860)
});
for(let range of [angleInput,distInput]){
 let before;
 range.addEventListener('pointerdown',()=>{before=snap()});
 range.addEventListener('keydown',()=>{before=snap()});
 range.oninput=()=>{
 if(!before)before=[power,mode,angle,dist*10];
 update();observe(range.id);
 };
 range.onchange=()=>{if(before)remember(before);before=null;tick(660)}
}
$('#missionBtn').onclick=()=>{
 let open=$('#step').hidden;$('#step').hidden=!open;$('#missionBtn').setAttribute('aria-expanded',String(open));invalidate()
};
views.forEach((b,i)=>b.onclick=()=>{preset(i);tick()});
$('#tags').onclick=()=>{showTags=!showTags;controlsState();update();tick()};
function undo(){
 let s=historyStack.pop();
 if(s){apply(s);tick(600);notify('已撤销上一次调节')}
 $('#undo').disabled=!historyStack.length
}
$('#undo').onclick=undo;
$('#reset').onclick=()=>{
 const prior=snap();apply([true,0,0,38]);remember(prior);showTags=true;tasks.fill(false);mission();preset(0);tick(530);notify('实验已重置，记录已保留')
};
$('#audio').onclick=()=>{
 enabledAudio=!enabledAudio;$('#audio b').innerHTML=icon(enabledAudio?'sound':'muted');
 $('#audio').title=enabledAudio?'关闭操作音效':'开启操作音效';$('#audio').setAttribute('aria-label',$('#audio').title);tick()
};
$('#fs').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch(e){notify('当前窗口不支持全屏，可在独立浏览器中打开')}
};
document.addEventListener('fullscreenchange',()=>{
 $('#fs b').innerHTML=icon(document.fullscreenElement?'exit':'fs');
 $('#fs').title=document.fullscreenElement?'退出全屏':'全屏';$('#fs').setAttribute('aria-label',$('#fs').title)
});
document.addEventListener('keydown',e=>{
 if($('dialog[open]'))return;
 if(e.key==='Escape')closeMenu();
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();undo()}
});
const caster=new T.Raycaster(),selectables=[lamp,prism,screen];
let hover=-1;
function identify(obj){
 for(let i=0;i<3;i++)if(obj===selectables[i])return i;
 return obj.parent?identify(obj.parent):-1
}
function pick(e){
 const tag=e.target.closest('.tag');if(tag)return +tag.dataset.obj;
 caster.setFromCamera(new T.Vector2(e.clientX/w*2-1,1-e.clientY/h*2),camera);
 const intersection=caster.intersectObjects(view===2?[screen]:selectables,true)
 .find(v=>v.object.isMesh&&v.object.visible&&!(v.object.material.map===glowTex)&&!(v.object.material.isShaderMaterial&&v.object!==gem));
 return intersection?identify(intersection.object):-1
}
function highlight(id){
 if(id===hover)return;
 hover=id;tags.forEach((t,i)=>t.classList.toggle('hot',id===i));cv.style.cursor=['pointer','ew-resize','ew-resize'][id]||'grab';
}
function balloon(e,text){
 let el=$('#balloon');el.hidden=false;
 el.style.left=clamp(e.clientX,100,w-100)+'px';el.style.top=clamp(e.clientY-25,120,h-46)+'px';el.textContent=text
}
function grab(e){
 if(e.button!==0||drag)return;
 let id=pick(e);if(id<0){highlight(-1);return}
 e.stopImmediatePropagation();e.preventDefault();transition=null;closeMenu();orb.enabled=false;
 e.currentTarget.setPointerCapture(e.pointerId);highlight(id);
 const pt=V(dist,1.8,0).project(camera),px=V(dist+.1,1.8,0).project(camera);
 const scale=view===2?max(4,w/27):max(3.3,abs(px.x-pt.x)*w/2);
 drag={id,startX:e.clientX,startY:e.clientY,orig:snap(),pointer:e.pointerId,scale,moved:false,el:e.currentTarget};
 if(id>0)balloon(e,id===1?'左右拖动调节转角':'左右拖动调节距离');
 tick(550)
}
function move(e){
 if(!drag){
 if(!e.buttons&&e.pointerType==='mouse'&&e.target===cv)highlight(pick(e));
 return
 }
 if(drag.pointer!==e.pointerId)return;
 e.stopImmediatePropagation();
 const {id,startX,startY,orig,scale}=drag,dx=e.clientX-startX,dy=e.clientY-startY;
 if(Math.hypot(dx,dy)<3&&!drag.moved)return;
 drag.moved=true;
 if(!id)return;
 const range=id===1?angleInput:distInput;
 const v=id===1?orig[2]-(dx+.4*dy)/max(10,w/67):orig[3]+dx/scale;
 let last=Math.round(+range.value);
 range.value=clamp(v,+range.min,+range.max).toFixed(1);
 if(last!==Math.round(+range.value))tick(980);
 update();
 balloon(e,id===1?'转角  '+$('#angleVal').textContent:'距离  '+$('#distVal').textContent)
}
function release(e){
 if(!drag||e.pointerId!==drag.pointer)return;
 e.stopImmediatePropagation();
 const {el,id,orig,moved}=drag;drag=null;orb.enabled=true;
 if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
 $('#balloon').hidden=true;highlight(-1);
 if(e.type==='pointercancel'){apply(orig);return}
 if(!moved){
 if(id===0)changeLamp();else menu(id===1?'rotation':'distance')
 }else{
 if(orig.join()!==snap().join()){remember(orig);observe(id===1?'angle':'dist')}
 }
}
[cv,...tags].forEach(el=>{
 el.addEventListener('pointerdown',grab,true);el.addEventListener('pointermove',move,true);
 el.addEventListener('pointerup',release,true);el.addEventListener('pointercancel',release,true);
 el.addEventListener('pointerleave',()=>{if(!drag)highlight(-1)});
});
tags.forEach((b,i)=>b.onclick=e=>{if(e.detail===0)menu(['light','rotation','distance'][i])});
$('#world').addEventListener('dblclick',e=>{if(pick(e)<0)preset(0)});
// Notebook stays local, including when opened as a file.
const key='lab-optics-dispersion-records-v1';
let rows=[];
try{let data=JSON.parse(localStorage.getItem(key)||'[]');
if(Array.isArray(data))rows=data.filter(r=>Array.isArray(r)&&r.length===4&&r.every(k=>typeof k==='string'))}catch{}
function refresh(persist=false){
 let tbody=$('tbody');tbody.replaceChildren();
 rows.forEach((r,i)=>{
 let tr=tbody.insertRow();
 r.forEach(v=>tr.insertCell().textContent=v);
 let button=document.createElement('button');button.innerHTML=icon('x');button.title='删除此条记录';button.setAttribute('aria-label','删除第'+(i+1)+'条记录');
 button.onclick=()=>{rows.splice(i,1);refresh(true);tick(420)};
 tr.insertCell().append(button)
 });
 $('#counter').textContent=rows.length;$('#counter').hidden=!rows.length;
 $('.empty').hidden=!!rows.length;$('.log').hidden=!rows.length;$('#csv').disabled=!rows.length;
 if(persist)try{localStorage.setItem(key,JSON.stringify(rows))}catch{return false}
 return true
}
function record(){
 if(!power)return;
 rows.unshift([buttons[mode].title,angle.toFixed(1)+'°',(dist*10).toFixed(1)+' cm',mode?'—':split.toFixed(1)+' cm']);
 const ok=refresh(true);tick(1120);
 $('.log').scrollTop=0;
 if(!$('#notes').open)notify(ok?'已保存至实验记录 · 第 '+rows.length+' 条':'已记录，本次仅保留到关闭页面')
}
$('#record').onclick=$('#record2').onclick=record;
$('#csv').onclick=()=>{
 let data=[['光源','棱镜转角 (°)','光屏距离 (cm)','红紫间距 (cm)'],...rows.slice().reverse().map(r=>r.map((v,i)=>i?v.replace(/°| cm/g,''):v))];
 const csv='\uFEFF'+data.map(r=>r.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
 const a=document.createElement('a');a.href=url;a.download='光的色散-实验记录.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
};
$$('[data-open]').forEach(el=>el.onclick=()=>{closeMenu();$('#'+el.dataset.open).showModal();tick()});
$$('dialog').forEach(d=>{
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',e=>{
 if(e.target!==d)return;
 let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()
 })
});
$$('button[title]').forEach(b=>{if(!b.textContent.trim()&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',b.title)});
refresh();mission();
