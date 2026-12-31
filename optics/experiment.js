import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',reset:'M3 5V11H9M3 11a9 9 0 1 1 2 7',full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',box:'M12 2L22 7.5V17L12 22L2 17V7.5ZM2 7.5L12 13L22 7.5M12 13V22',flat:'M3 4H21V20H3ZM7 15L12 7L17 15Z',focus:'M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',power:'M12 2V12M6.5 5.5A9 9 0 1 0 17.5 5.5',close:'M5 5L19 19M19 5L5 19',drag:'M3 12H21M7 8L3 12L7 16M17 8L21 12L17 16M12 3V21M8 7L12 3L16 7M8 17L12 21L16 17',tag:'M3 12Q12 -2 21 12Q12 26 3 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'};
function icon(k){return '<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
if(innerWidth<761)$('#gesture').textContent='拖动环视　·　双指缩放　·　拖动器材';
$$('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
$('#back').onclick=()=>{location.href='../index.html'};
$('#about').onclick=()=>$('dialog').showModal();$('dialog button').onclick=()=>$('dialog').close();
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#tip').textContent='当前浏览器不支持全屏，可用浏览器菜单全屏。'}};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.08,110),stage=$('#stage');
let renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){$('#alert').textContent='无法启动 WebGL 2，请在开启硬件加速的 Chrome 或 Edge 中打开。';throw e}
renderer.setClearColor(0,0);stage.prepend(renderer.domElement);
const cv=renderer.domElement,orb=new OrbitControls(camera,cv);orb.enablePan=false;orb.enableDamping=true;orb.dampingFactor=.105;orb.minDistance=3.6;orb.maxDistance=42;orb.maxPolarAngle=Math.PI*.51;orb.minPolarAngle=.12;orb.rotateSpeed=.63;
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
const dark=mat(0x1a2332,.68,.34),rubber=mat(0x0b1018,.2,.58),alu=mat(0x8592a0,.9,.23),silver=mat(0xd9e2ef,.97,.17),blue=mat(0x227dac,.75,.24),aqua=flat(0x62dcff),ink=flat(0x94b2cc);
const glowTex=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [x,a] of [[0,1],[.15,.68],[.45,.19],[.75,.04],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)});
const add={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
function patch(g,x,y,z,w,h,color,opacity,shadow=false){
let p=mesh(g,new T.PlaneGeometry(w,h),flat(color,{...add,blending:shadow?T.NormalBlending:T.AdditiveBlending,map:glowTex,opacity}),x,y,z);p.rotation.x=-PI/2;return p}
let table=texture(256,256,c=>{c.fillStyle='#18202e';c.fillRect(0,0,256,256);c.strokeStyle='#242d3d';c.lineWidth=1.8;c.strokeRect(0,0,256,256);for(let i=32;i<256;i+=64)for(let j=32;j<256;j+=64){c.beginPath();c.arc(i,j+1.6,4.1,0,2*PI);c.fillStyle='#38465b';c.fill();c.beginPath();c.arc(i,j,4.2,0,2*PI);c.fillStyle='#070d18';c.fill()}});
table.wrapS=table.wrapT=T.RepeatWrapping;table.repeat.set(42,42);
let floor=mesh(scene,new T.PlaneGeometry(84,84),new T.ShaderMaterial({uniforms:{tex:{value:table}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tex;varying vec2 v;
void main(){vec2 p=(v-.5)*84.;float a=length(p*vec2(.63,1.));vec3 col=texture2D(tex,v*42.).rgb*(1.38+.8*exp(-a*.48));col+=vec3(.008,.021,.048)*exp(-length((p-vec2(-.6,1.6))*vec2(.55,1.))*.48);gl_FragColor=vec4(mix(col,vec3(.00182,.00304,.00605),smoothstep(2.,10.,a)),1.);
#include <colorspace_fragment>
}`}));
floor.rotation.x=-PI/2;scene.background=C(0x060a12);
function base(g,w,d){patch(g,0,.007,0,w*2.6,d*2.9,0x000000,1,true);patch(g,0,.01,0,w*1.9,d*1.75,0x000000,1,true);
box(g,w-.08,.09,d-.08,rubber,0,.065,0,.04);box(g,w,.128,d,dark,0,.164,0,.045);box(g,w-.1,.018,d-.1,alu,0,.221,0,.008);
for(let x of [-1,1])for(let z of [-1,1]){cyl(g,.052,.022,alu,x*(w*.5-.17),.238,z*(d*.5-.17));cyl(g,.026,.025,rubber,x*(w*.5-.17),.24,z*(d*.5-.17),6)}}
function post(g,h){for(let [r,y,len,ma]of [[.29,.276,.09,dark],[.245,.34,.04,silver],[.195,.46,.21,dark],[.2,.55,.035,alu],[.14,(.55+h)/2,h-.55,silver],[.18,h-.065,.13,dark],[.19,h-.12,.03,blue]])cyl(g,r,len,ma,0,y);pipe(g,V(0,.45,.16),V(0,.45,.31),.068,dark)}
const lamp=group(scene,-4.16,0,0),prism=group(scene),screen=group(scene,3.8,0,0);
const lightY=x=>3.16+(x+.74)*tan(30*D);
base(lamp,1.49,1.18);post(lamp,lightY(-4.16)-.24);
const barrel=group(lamp,0,lightY(-4.16));barrel.rotation.z=-60*D;
for(let [r,y,len,m] of [[.415,-.18,1.14,dark],[.394,-.76,.08,alu],[.38,-.815,.042,rubber],[.423,-.67,.024,silver],[.427,.3,.072,blue],[.43,.36,.03,silver],[.34,.51,.32,dark],[.346,.68,.046,alu],[.29,.712,.044,rubber],[.23,.74,.04,silver],[.218,.77,.037,dark]])cyl(barrel,r,len,m,0,y);
for(let j=0;j<8;j++)cyl(barrel,.435,.034,rubber,0,-.58+j*.062);
for(let j=0;j<5;j++)cyl(barrel,.36,.018,alu,0,.436+j*.045);
const lit=flat(0xffffff);cyl(barrel,.147,.024,lit,0,.798);cyl(barrel,.42,.019,lit,0,.21);
const origin=V();barrel.localToWorld(origin.set(0,.815,0));
let spot=new T.PointLight(0xc4eaff,1.3,3);spot.position.copy(origin).add(V(.2,.15,0));scene.add(spot);
const lampGlow=patch(lamp,.88,.014,0,3.8,2.2,0x76bbff,.18);
const centerY=3.32,baseY=2.29,H=2.35,A=H/sqrt(3),Z=.74;
patch(prism,0,.01,0,5.5,4.5,0,1,true);
for(let [r,y,h,m] of [[1.13,.07,.115,rubber],[1.19,.183,.145,dark],[1.2,.243,.02,alu],[1.16,.28,.06,rubber],[1.16,.322,.026,blue],[1.12,.371,.085,dark],[1.13,.42,.015,silver],[1.09,.444,.035,dark],[.69,.49,.057,alu],[.58,.556,.095,dark],[.41,.64,.08,silver],[.305,1.26,1.22,alu],[.325,.994,.63,dark],[.34,1.31,.06,blue],[.352,1.359,.03,silver],[.346,1.915,.2,dark],[.412,2.009,.065,silver]])cyl(prism,r,h,m,0,y,0,112);
function ticks(g,n,r,y){let geo=new T.BoxGeometry(.009,.012,1),o=new T.InstancedMesh(geo,ink,n),m=new T.Object3D();
for(let j=0;j<n;j++){let a=2*PI*j/n,len=j%10?j%5?.061:.11:.18;m.position.set(sin(a)*(r-len/2),y,cos(a)*(r-len/2));m.rotation.y=a;m.scale.z=len;m.updateMatrix();o.setMatrixAt(j,m.matrix)}g.add(o)}
ticks(prism,180,1.063,.465);
pipe(prism,V(0,1.14,.29),V(0,1.14,.56),.082,silver);pipe(prism,V(0,1.14,.47),V(0,1.14,.67),.145,dark);pipe(prism,V(0,1.14,.67),V(0,1.14,.686),.093,blue);
const turn=group(prism,0,centerY),dy=baseY-centerY;
box(turn,2.88,.11,1.67,dark,0,dy-.081,0,.032);box(turn,2.81,.03,1.6,alu,0,dy-.023,0,.013);box(turn,2.85,.02,1.68,blue,0,dy-.104,0,.008);
cyl(turn,.15,.52,dark,0,dy-.219).rotation.x=PI/2;
const P=[V(-A,dy,Z),V(A,dy,Z),V(0,dy+H,Z),V(-A,dy,-Z),V(A,dy,-Z),V(0,dy+H,-Z)];
const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute([0,1,2,5,4,3,0,2,5,5,3,0,2,1,4,4,5,2,1,0,3,3,4,1].flatMap(i=>P[i].toArray()),3));geometry.computeVertexNormals();
const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{light:{value:1}},vertexShader:`varying vec3 pos,n,p;void main(){p=position;pos=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
fragmentShader:`varying vec3 pos,n,p;uniform float light;
float band(float x,float a,float b){return smoothstep(a,a+.025,x)*(1.-smoothstep(b,b+.014,x));}
void main(){vec3 N=normalize(n);vec3 v=normalize(cameraPosition-pos);vec3 r=reflect(-v,N);
float f=pow(1.-abs(dot(v,N)),2.6);float u=dot(p,vec3(.55,.31,.2))+r.x*.49+r.z*.31;
float s=band(u,-.62,-.47)*.48+band(u,-.457,-.45)*.64+band(u,.41,.69)*.37+band(u,.71,.74)*.62;
float d=min(min(1.32-p.y-abs(p.x)*1.732,p.y+1.03),20.);
if(abs(n.z)<.5)d=min(.74-abs(p.z),min(1.32-p.y,p.y+1.03));float b=exp(-max(0.,d)*13.);
vec3 col=mix(vec3(.021,.09,.26),vec3(.26,.52,.94),f+.2*(p.y+.65))+vec3(.53,.79,1.)*(s+b*.54)+vec3(.09,.2,.38)*light*exp(-abs(p.y+.19)*3.);
float alpha=.18+f*.41+s*.38+b*.26;
if(!gl_FrontFacing){alpha*=.67;col*=.7;}gl_FragColor=vec4(col,alpha);
#include <colorspace_fragment>
}`});let gem=mesh(turn,geometry,glass);gem.renderOrder=3;
const gleam=flat(0xb5ddff,{transparent:true,opacity:.81,depthWrite:false});
for(let [a,b] of [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[2,5],[1,4]]){let o=pipe(turn,P[a],P[b],.011,gleam);o.renderOrder=4}


base(screen,1.32,1.39);
const face=group(screen);face.rotation.y=-42*D;
box(face,1.99,3.08,.131,dark,0,1.842,-.091,.052);box(face,1.929,3.017,.042,alu,0,1.842,-.042,.018);
box(face,.72,.145,.27,dark,0,.279,-.08,.025);
const scaleTex=texture(768,1200,(c,w,h)=>{let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#617086');g.addColorStop(.5,'#35465e');g.addColorStop(1,'#182436');c.fillStyle=g;c.fillRect(0,0,w,h);
c.fillStyle='#ffffff0e';for(let i=0;i<=30;i++)c.fillRect(0,i*40,w,2);
c.font='26px Consolas';c.fillStyle='#d8e6fa';c.textAlign='right';c.fillText('cm',w-44,54);
for(let j=1;j<150;j++){let y=h-j*8;c.fillStyle=j%5?'#a9c0da99':'#dae8fc';c.fillRect(0,y,j%5?22:j%25?42:62,2);if(j%25===0)c.fillText(j/5,117,y+8)}
c.fillStyle='#c8dfff66';for(let i=0;i<60;i++)c.fillRect(w/2,i*20,2,9)});
const panel=mesh(face,new T.PlaneGeometry(1.896,3),flat(0xffffff,{map:scaleTex}),0,1.842,0);
const screenLight=new T.PointLight(0x4385ff,1.5,3.1);face.add(screenLight);screenLight.position.set(0,.88,.37);
const reflection=patch(screen,0,.012,0,3.4,2.65,0x385dff,.49);
const beams=group(scene),hits=group(face);
function sprite(g,x,y,z,w,h,color,op){
let s=new T.Sprite(new T.SpriteMaterial({...add,map:glowTex,color,opacity:op}));s.scale.set(w,h,1);s.position.set(x,y,z);s.renderOrder=7;g.add(s);return s}
const track=new T.CylinderGeometry(1,1,1,20,1,true);
function beamPart(){return [.83,.64,.49,.36,.26,.19,.135,.086,.043].map((d,i)=>{let o=mesh(beams,track,flat(0xffffff,{...add,opacity:[.005,.007,.01,.017,.028,.048,.095,.38,.99][i]}));o.renderOrder=6;o.userData.w=d;return o})}
function rayPath(parts,a,b,color,k=1){let v=b.clone().sub(a);for(let o of parts){o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());o.material.color.copy(color);let w=o.userData.w*k*.46;o.scale.set(w,v.length(),w)}}
const primary=beamPart(),inside=beamPart(),outgoing=beamPart(),flares=Array.from({length:3},()=>[sprite(beams,0,0,0,1.6,1.6,0xffffff,.45),sprite(beams,0,0,0,.37,.37,0xffffff,1),sprite(beams,0,0,0,1.3,.045,0xffffff,.61)]);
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
let fan=sheet(beams,'a=.78+.12*sin(v.x*3.14);col+=vec3(.34)*pow(1.-v.x,10.);',5),inner=sheet(beams,'a=.52;col+=.12;',5);
let projection=sheet(hits,'float d=abs(v.x-.5);a=1.-smoothstep(.24,.45,d);if(single>.5){col=tint;a*=1.-smoothstep(.09,.48,abs(t-.5));}col*=1.03;',6);
projection.material.blending=T.NormalBlending;
let bloom=sheet(hits,'float d=abs(v.x-.5);a=.36*exp(-d*5.7);if(single>.5){col=tint;a*=1.-smoothstep(.06,.5,abs(t-.5));}',5);
let colors=Array.from({length:17},(_,i)=>spectrum(i/16));
const glowRays=colors.map((color,j)=>{let p=mesh(beams,track,flat(color,{...add,opacity:.031}));p.renderOrder=5;return p});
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
let h=mode?p.y+(.5-i/steps)*.125:b.y;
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
$('#tip').textContent=!power?'打开光源，观察光通过棱镜的路径。':mode?buttons[mode].title+'只形成一条色带，切换白光进行对照。':'移动光屏，看看红光与紫光会相隔多远。';
if(view===2&&!transition){let dx=dist-orb.target.x;camera.position.x+=dx;orb.target.x=dist}
invalidate()}


const tags=$$('.tag'),views=$$('.views button'),clock=()=>performance.now();
let w=1,h=1,transition=null,dirty=true,raf=0,drag=null,offset=0,small=false;
function invalidate(){dirty=true;if(!raf)raf=requestAnimationFrame(draw)}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function preset(i,animate=true){
view=i;beams.visible=power&&view!==2;prism.visible=lamp.visible=view!==2;views.forEach((b,j)=>pressed(b,j===view));
let height=(i===2?4.2:i===1?5.85:6.45),width=i===2?3.35:small?10.7:11.7,usable=h-(small?224:h<580?125:173);
let range=max(width*h/w,height*h/max(h*.47,usable))/(2*tan(16*D));
let target=i===2?V(dist,1.82,0):V(-.23,2.13,0);
let dir=(i===2?V(-sin(42*D),0,cos(42*D)):i===1?V(0,.012,1):V(-.26,.295,1)).normalize();
let pos=target.clone().addScaledVector(dir,range);orb.maxDistance=max(35,range*2);
orb.enabled=false;orb.enableDamping=false;orb.update();orb.enableDamping=true;orb.enabled=true;
if(!animate||reduced){transition=null;camera.position.copy(pos);orb.target.copy(target);orb.update()}else{
transition={time:clock(),from:camera.position.clone(),dest:pos,initial:orb.target.clone(),target}}
invalidate()}
function resize(){w=stage.clientWidth;h=stage.clientHeight;small=w<=760&&h+120>w;
$('#gesture').innerHTML=icon('drag')+(w<=760?'拖动环视　·　双指缩放　·　拖动器材':'拖动空白处环视　·　滚轮缩放　·　拖动器材调节');renderer.setPixelRatio(min(devicePixelRatio,2,Math.sqrt(3100000/(w*h))));renderer.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';
offset=small?75:h<555?19:39;camera.aspect=w/h;camera.setViewOffset(w,h,0,-offset,w,h);camera.updateProjectionMatrix();preset(view,false)}
window.addEventListener('resize',resize);
function labels(){
let anchors=[V(-4.1,1.76,.02),V(-1.32*sin(angle*D),centerY+1.32*cos(angle*D)+.13,0),V(dist,3.5,0)];
tags.forEach((t,i)=>{let p=anchors[i].project(camera),x=(1+p.x)*w*.5,y=(1-p.y)*h*.5;
t.style.display=showTags&&view!==2&&abs(p.x)<.91&&p.z<1&&y> (small?247:143)&&y<h-38?'flex':'none';
t.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)'})}
function draw(now){raf=0;if(document.hidden)return;
if(transition){
let a=transition;if(view===2){a.dest.x+=dist-a.target.x;a.target.x=dist}
let t=min(1,max(0,(now-a.time)/820)),k=t*t*(3-2*t);
let startDir=a.from.clone().sub(a.initial),endDir=a.dest.clone().sub(a.target);
let q=new T.Quaternion().setFromUnitVectors(startDir.clone().normalize(),endDir.clone().normalize());
orb.target.lerpVectors(a.initial,a.target,k);
camera.position.copy(startDir).normalize().applyQuaternion(new T.Quaternion().slerp(q,k)).multiplyScalar(T.MathUtils.lerp(startDir.length(),endDir.length(),k)).add(orb.target);
if(t===1)transition=null;dirty=true}
let moved=orb.update();
if(dirty||moved){renderer.render(scene,camera);labels();dirty=false}
if(transition||moved)invalidate()}
document.addEventListener('visibilitychange',invalidate);
orb.addEventListener('change',invalidate);orb.addEventListener('start',()=>{transition=null;invalidate()});
views.forEach((b,i)=>b.onclick=()=>preset(i));
$('#tags').onclick=e=>{showTags=!showTags;pressed(e.currentTarget,showTags);e.currentTarget.innerHTML=icon('tag')+(showTags?'隐藏':'显示')+'标注';update()};
angleInput.oninput=distInput.oninput=update;
buttons.forEach((b,i)=>b.onclick=()=>{mode=i;power=true;update()});
function toggleLight(){power=!power;update()}
$('#power').onclick=toggleLight;
$('#reset').onclick=()=>{mode=0;power=true;angleInput.value=0;distInput.value=38;if(!showTags)$('#tags').click();update();preset(0)};
let caster=new T.Raycaster();
function pick(ev){let r=cv.getBoundingClientRect();caster.setFromCamera(new T.Vector2((ev.clientX-r.left)*2/w-1,1-(ev.clientY-r.top)*2/h),camera);
let hit=caster.intersectObjects(view===2?[panel]:[barrel,gem,panel],true)[0]?.object;
if(!hit)return null;return hit===panel?'screen':hit===gem?'prism':'lamp'}
cv.addEventListener('pointerdown',ev=>{
if(ev.button!==0||drag||!ev.isPrimary)return;let obj=pick(ev);if(!obj)return;
ev.stopImmediatePropagation();orb.enabled=false;cv.setPointerCapture(ev.pointerId);drag={obj,id:ev.pointerId,x:ev.clientX,y:ev.clientY,angle,dist};
cv.style.cursor=obj==='lamp'?'pointer':'ew-resize'
},true);
cv.addEventListener('pointermove',ev=>{if(!drag){if(ev.pointerType==='mouse'&&!ev.buttons){let p=pick(ev);cv.style.cursor=p==='lamp'?'pointer':p?'ew-resize':'grab'}return}
if(ev.pointerId!==drag.id)return;let dx=ev.clientX-drag.x;let sign=camera.position.z-orb.target.z>=0?1:-1;
if(drag.obj==='prism')angleInput.value=drag.angle-dx*sign*12/max(140,w*.21);
if(drag.obj==='screen')distInput.value=drag.dist*10+sign*dx*10*camera.position.distanceTo(orb.target)*.573/h;
update()},true);
function endDrag(e){if(!drag||drag.id!==e.pointerId)return;
if(e.type==='pointerup'&&drag.obj==='lamp'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)toggleLight();
drag=null;orb.enabled=true;cv.style.cursor='grab';invalidate()}
for(let e of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,endDrag,true);
resize();update();if(!reduced){camera.position.sub(orb.target).applyAxisAngle(V(0,1,0),-.24).multiplyScalar(1.09).add(orb.target);preset(0)}
renderer.render(scene,camera);$('#alert').hidden=true;
cv.addEventListener('webglcontextlost',()=>{$('#alert').textContent='显卡连接已中断，正在尝试恢复。';$('#alert').hidden=false});
cv.addEventListener('webglcontextrestored',()=>{$('#alert').hidden=true;invalidate()});
