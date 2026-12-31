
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
const dust=Array.from({length:130},()=>[rng()*900,rng()*390,rng(),rng()]);
let c,yaw,inc,tilt

const palette=[[255,29,26],[255,79,12],[255,157,2],[255,232,10],[151,255,4],[10,255,110],[0,244,233],[0,170,255],[34,79,255],[72,31,255],[128,27,255],[171,43,255]];
function spectral(u,a){let j=clamp(u)*10.999,i=Math.floor(j);return 'rgba('+palette[i].map((n,k)=>Math.round(mix(n,palette[i+1][k],j-i))).join(',')+','+a+')'}

export function prism(ctx,t,rotation,pitch,light){
c=ctx;yaw=rotation;tilt=pitch;inc=light
c.save()
c.translate(358,257);c.scale(1.1,1.1);c.translate(-450,-240)
const phi=yaw*D,cs=cos(phi),sn=sin(phi),H=290,L=H*tan(25.5*D),Z=90;
function P(x,y,z=0){let u=x*cs-z*sn,v=x*sn+z*cs,f=1420/(1420-v*cos(tilt)-(y-120)*sin(tilt));return [450+u*f,240+((120-y)*cos(tilt)+v*sin(tilt))*f]}
const tri=z=>[P(0,H,z),P(-L,0,z),P(L,0,z)],front=tri(Z),rear=tri(-Z),[A,B,C]=front,[F,G,J]=rear;
const hitY=153+(inc-42)*1.7,hitX=(hitY-H)*L/H,i=inc*D,theta=i-25.5*D,hit=P(hitX,hitY),source=P(hitX-325,hitY-325*tan(theta));
function trace(u){
const n=1.49+.236*u,r=asin(sin(i)/n),b=r-25.5*D,s=tan(b),x=(L-(hitY-s*hitX)*L/H)/(1+s*L/H),y=hitY+s*(x-hitX),out=25.5*D-asin(clamp(n*sin(51*D-r)));
return [P(x,y),P(x+510,y+510*tan(out))]}
const rays=Array.from({length:85},(_,i)=>trace(i/84)),red=rays[0],blue=rays[84],mid=rays[42];
halo(454,202,429,263,'#20397161');halo(470,163,255,195,'#32438237');halo(565,346,428,124,'#151e496e');
for(let [x,y,a,b] of dust){x+=19*sin(t*.38+a*23);y+=11*cos(t*.46+b*7);let op=(.53+.44*cos(t*1.4+a*20))*a*clamp(y/70);oval(x,y,b*1.15+.1,b*1.15+.1,'rgba(171,208,255,'+op*.55+')')}
const base=P(0,0),bx=base[0],by=base[1]+5;
halo(bx,by,424,84,'#3d68a75a');halo(bx,by+18,292,53,'#000d');
oval(bx,by+21,195,32,null,'#89baff27',.9)
oval(bx,by+21,210,35,null,'#89baff13',.7)
halo(bx,by+22,265,18,'#2889fc51')
halo(bx,by,205,36,'#080c19de');
add(()=>{halo(bx-100,by-8,160,21,'#3465b379');halo(bx+85,by,166,22,'#526aac8a');
for(let j=0;j<12;j++)streak([bx+25,by+8],[bx+190+j*9,by+32-j*4],spectral(j/11,.22),6)})
function pane(points,g){poly(points,g,'#8fb1ef79',1)}
pane(rear,lin(F,J,'#b2daff37','#284d8471','#17296a30','#4862c288','#152d59d6'));
pane([G,J,C,B],lin(G,C,'#78bfffad','#174590ab','#07162c','#98caff85','#e1d3ff9c'));
const side=yaw>=0?[A,F,J,C]:[A,F,G,B],U=side[2],V=side[3];
pane(side,lin(lerp(A,V,.46),lerp(F,U,.46),'#b4dfff91','#3d65be7a','#223068ad','#16295190','#84ceffa1'));

c.save();poly(side);c.clip();
let shine=.32+.16*sin(phi*3+t*.34);
let s1=lerp(A,V,shine),s2=lerp(A,V,shine+.22);
poly(side,lin(s1,s2,'#144fff00','#008cff66','#e6feffbb','#45aaf06a','#6a5bd063','#ff998677','#596dff00'));
poly(side,lin(lerp(A,V,.71),V,'#2d498f00','#8cc5ff42','#8fbcffc0','#1b4785af','#a3ddff9a'));
c.restore();
pane([A,F,yaw>=0?G:J,yaw>=0?B:C],lin(A,B,'#b8e6ff35','#275ab139','#1c3a9330','#3165e862'));
function rim(p,q,k){
let color=lin(p,q,'#ecfaff','#cfefff8c','#558cd2','#baf1ffcc','#6589d888','#fff');
line(p,q,'#2453a45a',k*8);line(p,q,'#8bbfff7a',k*3);line(p,q,color,k)
}
for(let j=0;j<3;j++){rim(rear[j],rear[(j+1)%3],1.05);rim(front[j],rear[j],1.45)}
function whiteLine(from,to,opacity=1){
add(()=>{c.globalAlpha=opacity;
let a=lerp(from,to,.62),core='#def2ff';
streak(a,to,core+'86',25);streak(from,to,core+'75',10);
for(let [w,al] of [[15,.055],[8,.12],[4,.42],[1.9,.94],[.85,1]]){
c.globalAlpha=opacity*al;line(from,to,lin(from,to,'transparent',core,'#fff'),w)}
let x=(t*.52)%1;streak(lerp(from,to,x-.08),lerp(from,to,x+.08),'#ffffffc0',4.5)})
}
whiteLine(source,hit);
function spectrum(count,inner=false){
add(()=>{
const pair=(j)=>inner?[hit,rays[j][0]]:rays[j];
let p=pair(0),q=pair(count);
c.globalCompositeOperation='source-over';
let [a,b]=p,[d,e]=q;
let dx=b[0]-a[0],dy=b[1]-a[1],ux=e[0]-d[0],uy=e[1]-d[1],
k=((d[0]-a[0])*uy-(d[1]-a[1])*ux)/(dx*uy-dy*ux),v=lerp(a,b,k);
let ang=atan2(dy,dx),delta=atan2(uy,ux)-ang;
let grad=c.createConicGradient(ang-.12,...v);
for(let j=0;j<=22;j++){let u=j/22;grad.addColorStop((.12+delta*u)/TAU,spectral(u,inner?.69:.83))}
poly([a,b,e,d],grad);
c.globalCompositeOperation='lighter';
for(let j=0;j<count;j+=3){let [a,b]=pair(j),u=j/count;
line(a,b,spectral(u,.016),inner?7:21);if(!inner)line(a,b,spectral(u,.016),39);
if(j%12===0){let x=((t*.38+j*.017)%1);streak(lerp(a,b,x-.08),lerp(a,b,x+.07),spectral(u,.45),2)}}
if(!inner){for(let [a,b,col] of [[...red,'#ff2118'],[...blue,'#621eff']]){for(let j=1;j<8;j++){c.globalAlpha=.09/j;line(a,b,col,6*j)}c.globalAlpha=1;streak(a,b,col+'88',39)}}
else{streak(hit,mid[0],'#e9f7ff96',9);line(hit,red[0],'#ffffffe8',1.5)}
})}
spectrum(84,true);spectrum(84);
c.save();poly(front);c.clip();
poly(front,lin(A,C,'#9ecfff38','#142a5d23','#718bde22','#2437740a','#4f76c934','#9cc9ff78'));
add(()=>{
let f=lerp(A,B,.18+.12*cos(t*.37+phi));
poly([A,lerp(B,C,.06),lerp(B,C,.23)],lin(A,B,'#91caff65','#358aff00','#4e9cff26'));
poly([B,lerp(A,C,.32),lerp(A,C,.42)],lin(B,F,'#81baff99','#2066ff00','#a9e6ff52'));
poly([C,lerp(A,B,.08),lerp(A,B,.24)],lin(C,A,'#a1caff66','#1a45ed00','#e2ffff32'));
streak(lerp(A,C,.14),B,'#3764ff4f',28);streak(B,lerp(A,C,.55),'#3faaff4d',25);
streak(f,lerp(C,B,.12),'#518aff22',12);
for(let j=0;j<12;j++){streak(lerp(B,C,.08),lerp(A,C,.20+j*.007),spectral(j/11,.11),2.5);streak(lerp(A,B,.68),lerp(B,C,.73+j*.008),spectral(j/11,.08),3)}
});
c.restore();
let center=P(0,96,Z);
for(let j=0;j<3;j++){
let p=front[j],q=front[(j+1)%3],pp=lerp(p,center,.057),qq=lerp(q,center,.057);
poly([p,q,qq,pp],lin(p,q,'#e3f6ffbd','#557fc366','#598fff63','#20489985','#b3e8ffa3'));
rim(p,q,1.2);line(pp,qq,lin(pp,qq,'#fffb','#8fcfff','#9dafff83','#fffd'),1.1);
line(lerp(p,center,.034),lerp(q,center,.034),'#001239a0',1.25);
add(()=>{streak(p,q,'#689aff77',7);let k=.36+.32*sin(t*.6+j*4+phi*2);streak(lerp(p,q,k-.21),lerp(p,q,k+.21),'#c2e6ffed',3.4)});
flare(p,.48);line(p,lerp(p,center,.067),'#fff9',1.3)}
flare(hit,.96+.06*sin(t*3),'#c4e4ff');flare(mid[0],.58,'#ffede3');
flare(lerp(A,B,.32+.21*sin(t*.63+phi)),.54);c.restore()
}


