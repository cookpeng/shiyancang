const PI=Math.PI,D=PI/180,TAU=2*PI,{sin,cos,sqrt,atan2,abs,tan,asin}=Math;
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,k)=>a+(b-a)*k,lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
function stops(g,cs){cs.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(cs.length-1),s));return g}
const lin=(a,b,...cs)=>stops(c.createLinearGradient(...a,...b),cs);
function rad(x,y,r,...cs){return stops(c.createRadialGradient(x,y,0,x,y,r),cs)}
function paint(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke()}}
function poly(pts,f,s,w,open=false){c.beginPath();for(let i=0;i<pts.length;i++)c[i?'lineTo':'moveTo'](...pts[i]);if(!open)c.closePath();paint(f,s,w)}
function line(a,b,s,w){poly([a,b],null,s,w,true)}
function oval(x,y,a,b,f,s,w,t=0){c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);paint(f,s,w)}
function halo(x,y,w,h,clr,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(w,h);c.fillStyle=rad(0,0,1,clr,'transparent');c.fillRect(-1,-1,2,2);c.restore()}
function add(fn){c.save();c.globalCompositeOperation='lighter';fn();c.restore()}
function streak(p,q,col,w=1){let angle=atan2(q[1]-p[1],q[0]-p[0]),ctr=lerp(p,q,.5),len=Math.hypot(q[0]-p[0],q[1]-p[1]);halo(...ctr,len*.54,w,col,angle)}
function flare(p,k,col='#b3d8ff'){add(()=>{halo(...p,54*k,48*k,col+'38');halo(...p,22*k,20*k,col+'a0');halo(...p,78*k,1.5*k,col+'87');halo(...p,4*k,11*k,'#fff9',.42);halo(...p,6*k,6*k,'white')})}
let seed=107;function rng(){seed=(seed*16807)%2147483647;return seed/2147483647}

let c,mouseX=0,mouseY=0;

function cradle(t,f,two=false,start=.2){
let phase=(t*2.28+start)%TAU, swing=sin(phase)*(.68+f*.14),y=40,h=89;
halo(130,108,125,97,'#436ab140');halo(131,174,128,22,'#000b');
function metal(a,b,w){
let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),o=w*.5/l;
line(a,b,lin([a[0]-dy*o,a[1]+dx*o],[a[0]+dy*o,a[1]-dx*o],'#38476b','#cdeaff','#667eac','#172340','#83b9ed'),w)}
c.lineCap='round';
poly([[40,164],[190,164],[218,151],[218,160],[191,177],[40,177]],'#080d1e','#44629a',.85);
poly([[40,165],[191,165],[218,151],[68,151]],lin([43,151],[180,177],'#496e9c','#132138','#687990','#273b5a'),'#b6d8ff');
line([42,168],[189,168],'#7baaff',.75);streak([42,169],[189,169],'#598aff77',3);
function frame(xx,yy){
metal([55+xx,160+yy],[55+xx,44+yy],5.5);metal([197+xx,160+yy],[197+xx,44+yy],5.5);
for(let [x,m] of [[55,1],[197,-1]]){
c.beginPath();c.moveTo(x+xx,44+yy);c.quadraticCurveTo(x+xx,34+yy,x+xx+11*m,34+yy);paint(null,'#819ec1',5.5);
oval(x+xx,160+yy,6,2.5,'#6c96c2','#b8d5ff',.7)}
metal([65+xx,34+yy],[187+xx,34+yy],5.5)
}
frame(15,-5);frame(-11,8);
for(let j=0;j<5;j++){
let x=128+(j-2)*23.6,a=j<=(two?1:0)?Math.min(0,swing):j>=(two?3:4)?Math.max(0,swing):0;
let X=x+sin(a)*h,Y=y+cos(a)*h,R=11.8;
halo(X,157,19,3,'#010718cf');
for(let r of [-1,1]){let p=[x+13*r,r<0?43:30];line(p,[X,Y-6],r<0?'#d1e5ffc4':'#7dadd99c',.8);oval(...p,1.7,2.8,'#c1e9ff','#557190',.7)}
oval(X,Y-R,2.3,2,'#8490b1');
oval(X,Y,R,R,lin([X,Y-R],[X,Y+R],'#244166','#6c99c7','#f0fbff','#87a1c6','#13203d','#050917','#334c74','#c1ddff','#274b79'),'#a0c5f7',.6);
oval(X,Y,R,R,rad(X-4,Y-3,16,'#fff0','#24365510','#020b28af','#b5d7ff50'));
oval(X-4,Y-5,3.1,1.7,'#fffffff2',null,0,-.55);
oval(X+7,Y+4,1.3,3.6,'#a5d7ff8a',null,0,.5);
streak([X-8,Y+6],[X+6,Y+11],'#92baff',1.6);
if(abs(swing)<.12)halo(X,Y,26,26,'rgba(143,208,255,'+(.32*(1-abs(swing)/.12))+')')}
}
function flask(t,f,prog){
let p=prog??((t/3.8+.04)%1),fall=clamp((p-.08)/.2),a=clamp((p-.274)*2.7)*clamp((1-p)*6),wave=clamp(1-abs(p-.34)*4);
c.save();c.translate(120,0);
halo(0,133,121,96,'rgba(255,58,143,'+(.066+.18*a)+')');halo(2,177,94,15,'#0009');halo(2,175,86,8,'rgba(255,86,157,'+(.23+.49*a)+')');
const glass=lin([-67,0],[67,0],'#fff9','#b0d5fe66','#665d8444','#e0eaff32','#d9f3ff08','#74729925','#fff2','#656b9a66','#e8f3ff99');
function jar(){
c.beginPath();c.moveTo(-17,52);c.lineTo(-17,79);c.bezierCurveTo(-17,88,-49,124,-64,151);c.bezierCurveTo(-75,172,-55,177,0,177);c.bezierCurveTo(55,177,75,172,64,151);c.bezierCurveTo(49,124,17,88,17,79);c.lineTo(17,52);c.closePath()}
jar();paint(glass,'#dedbffb5',1.4);
oval(0,163,63,10,'#cde1ff35','#e7dbff86',1);
c.save();jar();c.clip();
let fill=lin([0,116],[0,175],'#b0e3f977','#5e85b86b','#3764aa8c','#dae4ffc9');
function water(g){c.beginPath();c.moveTo(-47,122);c.quadraticCurveTo(-20,131+wave*4*sin(t*20),0,129-wave*5);c.quadraticCurveTo(20,129,47,122);c.lineTo(70,164);c.quadraticCurveTo(0,178,-70,164);c.closePath();paint(g)}
water(fill);
c.globalAlpha=a;water(lin([0,124],[0,174],'#ff82d9','#fa3686','#c80960','#831148','#ff77c1'));c.globalAlpha=1;
let u=clamp((p-.25)*2.5);
seed=881;
if(p>.25){
c.save();water();c.clip();
for(let j=0;j<42;j++){let d=rng(),v=rng(),xx=(v-.5)*u*(50+80*d)+8*sin(9*u+9*d),yy=121+(10+36*d)*u;
halo(xx,yy,6+u*15,9+u*9,'rgba(255,'+(j%2?22:111)+',155,'+clamp((1-p)*4)*.58+')')}
c.restore()}
oval(0,122,43,7,'rgba(226,227,255,.38)','#f5eeffba',.9);oval(0,122,42,6,'rgba(255,90,180,'+a*.86+')');
if(wave>0)oval(0,122,5+(p-.1)*67,3,null,'rgba(255,255,255,'+wave+')',1.2);
for(let j=0;j<20;j++){let x=(rng()-.5)*88,y=165-((t*8+rng()*35)%35);oval(x,y,.3+rng(),.65,'#fff8')}
for(let j=0;j<4;j++)line([28+j*6,101+j*9],[18+j*6,102+j*9],'#fff9',1);
poly([[-16,49],[-9,49],[-10,81],[-53,157],[-64,160],[-17,81]],lin([-10,54],[-41,163],'#fff2','#fffc','#fff5','#fffa','#fff0'));
poly([[10,52],[13,51],[14,82],[58,152],[54,156],[10,84]],'#fffd');
streak([-14,86],[-57,151],'#fff8',5);streak([16,82],[60,152],'#fff9',5);
streak([-36,166],[36,170],'#ffdef9db',2);c.restore();
oval(0,52,21,5,'#667ca466','#e9f0ff',1.5);oval(0,52,17,3.2,'#14182d','#bcc5d8',.75);streak([-19,52],[-6,56],'white',2);
let offset=sin(t*1.65)*2.5+f*4;
c.save();c.translate(0,28+offset);c.rotate(.44);
poly([[-8,-65],[8,-65],[8,-19],[3,1],[-3,1],[-8,-19]],lin([-8,0],[8,0],'#fff7','#e3eeffdb','#8794bc3d','#ffffffa6','#454b6b'),'#cee4ff',.85);
poly([[-5.6,-36],[5.6,-36],[5.6,-19],[1.5,0],[-1.5,0],[-5.6,-19]],'#d8efff75');line([-6,-39],[-6,-21],'#ffffffbd',1);c.restore();
if(p<.28){let y=30+offset+85*fall*fall,r=clamp(.52+p*9)*4.35;
oval(0,y,r,r*(1.22+.45*fall),rad(-1.3,y-2,7,'#fff','#c5e7fca6','#669fdfa6','#e7faff'),'#eafaff',.8);halo(0,y,13,13,'#abd5ff60')}
c.restore()}
const cells=[];
seed=214;
for(let j=-2;j<=2;j++){let x=-210+rng()*70;while(x<150){let w=85+60*rng();
cells.push([x,j*51-25,w,51,rng(),Array.from({length:Math.floor(w*.26)},()=>[rng(),rng(),rng()])]);x+=w}}
function leaf(t,f){
c.save();c.translate(132,102);
halo(0,0,125,123,'#6aca7952');
oval(0,0,94,94,lin([-85,-75],[63,86],'#96cdba','#325344','#17322d','#101d21','#648b72','#253731'),'#75a781',.7);
oval(0,0,91,91,'#091619','#101a17',1.5);
c.save();oval(0,0,85,85);c.clip();c.fillStyle='#54845c';c.fillRect(-90,-90,180,180);
c.rotate(-.48);c.scale(1+f*.23,1+f*.23);c.translate(sin(.53*t)*5+mouseX*f*5,cos(.6*t)*4+mouseY*f*5);
for(let [x,y,w,h,a,nodes] of cells){
if(y>118||x>124||x+w< -125)continue;
c.save();c.translate(x,y);
function cell(r){c.beginPath();c.roundRect(r,r,w-2*r,h-2*r,8)}
cell(.6);paint(lin([0,0],[w,h],'#639245','#daf8a6','#99c960','#9fdd70'),'#e5ffb3',1.2);
cell(2.2);paint(rad(w*.57,26,54,'#c9ec80','#85be51','#3a8b47','#2a6f3d'),'#255b2a',1.6);
cell(4);paint(null,'#c4ef8ea6',.9);
oval(w*.45,26,w*.37,13,'#d6ff9936','#dcff8b4d',.8);
let nw=w-15,nh=h-16,len=2*(nw+nh);
for(let k=0;k<nodes.length;k++){let [b,d,e]=nodes[k],s=((k+b*.6)/nodes.length+t*(a>.5?1:-1)*(.041+.015*a)+a+10)%1;if(s<0)s++;
let pos=s*len,X=pos<nw?pos:pos<nw+nh?nw:pos<2*nw+nh?2*nw+nh-pos:0,Y=pos<nw?0:pos<nw+nh?pos-nw:pos<2*nw+nh?nh:len-pos;
let z=3.3+e*1.9;X+=7.5+(d-.5)*4;Y+=8+(b-.5)*4;
let angle=e*1.7-.8+(X<12||X>w-12?1.57:0);
oval(X+.6,Y+1.1,z+.6,z*.7,'#23560980',null,0,angle);
oval(X,Y,z,z*.66,rad(X-1,Y-1,z*1.26,'#b2ee43','#55b61a','#17732a','#144508'),'#285e0d',.5,angle);
oval(X-1,Y-1,1,.46,'#efffa9a6',null,0,angle)}
c.restore()}
seed=241;for(let j=0;j<980;j++){c.fillStyle=j%2?'#356f292e':'#e1ffa437';c.fillRect(rng()*204-102,rng()*204-102,1.2,.85)}
c.restore();
oval(0,0,85,85,rad(0,0,86,'#042f2300',[.67,'#0c391705'],[.93,'#041a1d6c'],'#020d11ef'),'#85d6aa73',1);
for(let i=0;i<120;i++){let a=i*TAU/120;if(i%30<8||i%30>22)line([86*sin(a),86*cos(a)],[(i%5?88:90)*sin(a),(i%5?88:90)*cos(a)],'#daf6ddbd',.7)}
c.restore()}


export function draw(ctx,i,time,f,x=0,y=0){
  c=ctx;mouseX=x;mouseY=y
  c.save();[cradle,flask,leaf][i](time,f);c.restore()
}

export function drawPreview(ctx,i,time,two,zoom){
  c=ctx;mouseX=mouseY=0
  c.clearRect(0,0,564,400)
  c.save();c.setTransform(2,0,0,2,22,0)
  if(i===0)cradle(time,0,two,-Math.PI/2)
  if(i===1)flask(time,0,time/3.8)
  if(i===2)leaf(time,zoom*4)
  c.restore()
}
