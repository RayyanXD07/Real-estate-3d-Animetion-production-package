// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{ShaderPass}from'three/addons/postprocessing/ShaderPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
export async function direct({r,sc,key,hemi,rim,lamp,T,lip,boy,P}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,rad=PI/180,{sin,cos,abs,min,max,floor,exp,tan}=Math;
const cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,seg=(u,a,b)=>cl((u-a)/(b-a));
const mod=(a,b)=>a>=0?a%b:(a%b+b)%b,back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2},out=x=>1-(1-cl(x))**4,bell=(u,a,b)=>sin(seg(u,a,b)*PI);

// ---------- camera: key frames around a point, always floating, with a small zoom bump on every beat (.5 s).
// h is how much height the picture shows at that point. So a change of fov alone keeps the people the same size while everything behind them grows
const cam=new THREE.PerspectiveCamera(40,1080/1920,.3,3000),CH=['x','y','z','yaw','pitch','h','roll','fov'];
const CE={sm,lin:x=>x,out:x=>sm(x**.74),io:x=>x*x*x*(x*(6*x-15)+10),in:x=>x**2.3,back:x=>sm(x)+.13*x*sin(PI*x)**2};
function track(u,K){let a=null,p={fov:34,roll:0,yaw:0,pitch:0};for(const[t,v,e]of K){const n={...p,...v};if(!a||t<=u+1e-6){a=[t,n];p=n;continue}const q=CE[e||'sm'](seg(u,a[0],t)),o={};for(const c of CH)o[c]=lerp(a[1][c],n[c],q);return o}return a[1]}
function shoot(t,u,K,{shake=[],beat=.045,drift=1,low=.5}={}){
  const c=track(u,K),bt=mod(t,.5),p=min(1,bt/.06)*exp(-max(0,bt-.06)*8),d=c.h*(1-beat*p)/2/tan(c.fov*rad/2),k=drift*min(1,c.fov/36);
  const yaw=(c.yaw+k*2.4*sin(t*1.9))*rad,pit=(c.pitch+k*1.2*sin(t*2.7+1))*rad;let sx=0,sy=0,sr=0;
  for(const[a,g,l,v=1]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=.42*g*(1-(u-a)/l)**1.5;if(v<1){const w=u-a;sx+=q*sin(w*97*v+.9);sy+=q*cos(w*83*v+.5);sr+=q*3*sin(w*71*v+.6)}else{sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}}      // 4th number under 1: a heavy, slower swing for the big hits. At full speed a big jolt flips from picture to picture and looks like flicker
  cam.fov=c.fov;cam.aspect=1080/1920;cam.position.set(c.x+sin(yaw)*cos(pit)*d,max(low,c.y+sin(pit)*d),c.z+cos(yaw)*cos(pit)*d);
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*c.h*.085);cam.translateY(sy*c.h*.085);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.userData.d=max(2,d)}

// ---------- gravity: one pull for everything (he is about 1.2 m tall, so 50 units per second squared feels like the real one)
const GR=50;
// height at time t of something let go at height h (v = speed upwards at the start). It bounces and loses speed every time
function drop(t,h,{g=GR,e=.38,v=0}={}){if(t<=0)return h;const a=(v+Math.sqrt(v*v+2*g*max(0,h)))/g;if(t<a)return h+v*t-g*t*t/2;let w=e*(g*a-v);t-=a;for(let i=0;i<5;i++){const T=2*w/g;if(t<T)return w*t-g*t*t/2;t-=T;w*=e}return 0}
const land=(h,v=0,g=GR)=>(v+Math.sqrt(v*v+2*g*h))/g;      // when it touches the ground for the first time
const air=h=>2*Math.sqrt(2*h/GR),wob=(w,f=20,d=8)=>w>0?exp(-d*w)*sin(f*w):0;      // time in the air for a jump of height h; a spring that calms down
let J=0;
// ---------- helpers for acting
const ST=n=>T.lines[n][0],LEN=n=>T.lines[n][1],WD=(n,i)=>ST(n)+T.words[n][i],END=n=>ST(n)+LEN(n),CUT=T.cuts,names=Object.keys(CUT),DUR=T.dur;
let tf=0;const env=(...n)=>max(0,...n.map(k=>lip[k][Math.round((tf-ST(k))*30)]||0));
const gaze=(Q,v)=>{Q.head.updateWorldMatrix(true,false);const q=Q.head.worldToLocal(v.clone()).normalize(),c=x=>max(-.85,min(.85,x));return{lookX:c(q.x/max(.35,q.z)*1.1),lookY:c(q.y/max(.35,q.z)*1.1)}},atCam=Q=>gaze(Q,cam.position);
const blink=(u,...at)=>max(0,...at.map(b=>1-abs(u-b)/.08)),show=(...a)=>a.forEach(o=>o.visible=true);
const shoulder=(Q,H)=>V((H===Q.L?-1:1)*Q.sx,Q.sy,0),toL=(Q,p)=>{Q.g.updateMatrixWorld(true);return Q.g.worldToLocal(p.clone())};
function reach(Q,H,p,pole,rot,st=false){const s=shoulder(Q,H),d=toL(Q,p).sub(s),n=max(.25,d.length()-.2);d.normalize();s.addScaledVector(d,n);H.to(s.x,s.y,s.z,pole,rot,st)}
function pointAt(Q,H,p,len=1.5,pole){const s=shoulder(Q,H),d=toL(Q,p).sub(s).normalize();s.addScaledVector(d,len);H.to(s.x,s.y,s.z,pole);H.end.quaternion.setFromUnitVectors(V(0,0,1),d);H.pose(1,0)}
const SL=Math.sign(boy.L.end.scale.x)||1;
function pointL(x,y,z,d,K=1.5){boy.L.end.scale.set(SL*K,K,K);boy.L.to(x,y,z,[-1,-.8,-.2]);boy.L.end.quaternion.setFromUnitVectors(V(0,0,1),V(...d).normalize());boy.L.pose(1,0,1,1)}      // his left hand points past the camera, to where the zombie is
const PRAY=[[-PI/2,0,PI/2],[-PI/2,0,-PI/2]],pray=(Q,y=.55,z=1.0,x=.1)=>{Q.L.to(-x,y,z,[-1,-.5,0],PRAY[0]);Q.R.to(x,y,z,[1,-.5,0],PRAY[1]);Q.L.pose(0);Q.R.pose(0)};
const hip=(Q,H)=>{const x=H===Q.L?-1:1;H.to(x*.78,-.12,.42,[x,-.1,-.35],[.3,x*1.2,0]);H.pose(.7)},hand=(Q,H)=>{Q.g.updateMatrixWorld(true);return V().setFromMatrixPosition(H.end.matrixWorld)};
const headOf=Q=>Q.head.getWorldPosition(V()),on=(Q,x,y,z)=>{Q.g.updateMatrixWorld(true);return Q.head.localToWorld(V(x,y,z))};
const put=(Q,x,z,ry=0,dy=0)=>{Q.g.visible=true;Q.g.position.set(x,3.15+dy,z);Q.g.rotation.set(0,ry,0)};
function plant(w=.42,z=boy.g.position.z){const gy=.29+boy.g.position.y-3.15-J+.94*max(0,J);boy.g.updateMatrixWorld(true);const x=boy.g.position.x,a=boy.g.rotation.y,c=w*cos(a),d=w*sin(a),l=boy.g.worldToLocal(V(x-c,gy,z+d)),q=boy.g.worldToLocal(V(x+c,gy,z-d)),e=-boy.g.rotation.x;boy.FL.to(l.x,l.y,l.z,undefined,[e,0,0]);boy.FR.to(q.x,q.y,q.z,undefined,[e,0,0])}
const kick=(t,k=1)=>{for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*22+(x>0?PI:0);H.to(x*.42,-2.86+.75*k*max(0,sin(a)),.5*k*cos(a))}};
const aim=(Q,H,f,u)=>{const z=V(...f).normalize(),x=V(...u).cross(z).normalize(),y=z.clone().cross(x);Q.g.updateMatrixWorld(true);H.end.quaternion.copy(Q.g.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))))};      // exact direction of a hand: f = where the fingers point, u = where the back of the hand looks
// ---------- light: clean blue morning, orange evening, deep blue night with one warm lamp
boy.g.rotation.order='YXZ';
const{sky,home,col,clothes,dup,chA,chB,smoke,soot,steam,magic,cooker,nood,chips,plates,water,tub,ladle,toys,sock,star,ssock}=P;let LOOK='day';
function light(k,f=[0,4,2],size=16,hr=7){LOOK=k;const h=sky.to(k);sc.fog.color.copy(h);home.mode(k,hr);const q={day:['#fff3e0',2.0,'#d8e9ff','#b09a86',1.0,'#e6f0ff',.9,0,.42],dusk:['#ffc08a',1.8,'#c9b4ff','#7a4a60',.95,'#ff9ad0',1.3,40,.3],night:['#b9c2ff',1.15,'#8b98f5','#4a3f7a',1.15,'#7fa8ff',1.5,13,.16]}[k];
  key.color.set(q[0]);key.intensity=q[1];hemi.color.set(q[2]);hemi.groundColor.set(q[3]);hemi.intensity=q[4];rim.color.set(q[5]);rim.intensity=q[6];lamp.intensity=q[7];lamp.decay=k==='night'?1.1:1.5;if(k==='night')lamp.position.set(-5.5,7,1.5);else lamp.position.set(f[0]-5,f[1]+7,f[2]+7);sc.environmentIntensity=q[8];
  key.target.position.set(...f);const D=size*2.2+20;key.position.set(f[0]-.30*D,f[1]+.78*D,f[2]+.62*D);rim.target.position.set(...f);rim.position.set(f[0]+20,f[1]+14,f[2]-30);const s=key.shadow.camera;s.left=s.bottom=-size;s.right=s.top=size;s.near=1;s.far=D*2.4;s.updateProjectionMatrix();sc.fog.near=240;sc.fog.far=950}
const HID=['clothes','dup','chA','chB','smoke','soot','steam','magic','cooker','nood','chips','plates','water','tub','ladle','toys','sock','star'];
function reset(){J=0;P.dust.g.visible=false;GR_={};for(const k of HID)P[k].g.visible=false;home.front.visible=home.ceil.visible=false;home.doors.forEach(d=>d.rotation.y=0);home.cush.forEach(c=>c.position.y=1.75);home.fire.forEach(f=>f.visible=false);ssock.visible=true;ssock.position.set(-.80,.98,.10);ssock.rotation.set(0,-.15,.16);nood.hat.visible=false;if(nood.hat.parent!==boy.head)boy.head.add(nood.hat);
  for(const k of['chA','chB','sock'])P[k].g.rotation.set(0,0,0);cooker.g.rotation.set(0,0,0);cooker.g.position.set(-16.9,4.3,-5.6);cooker.lid.position.set(0,1.5,0);cooker.lid.rotation.set(0,0,0);cooker.wt.position.y=.66;tub.g.rotation.set(0,0,0);
  boy.g.visible=true;boy.g.scale.setScalar(1);boy.g.rotation.set(0,0,0);boy.head.rotation.set(0,0,0);boy.head.scale.setScalar(1);boy.X.puff(0);boy.X.flush(0);boy.X.earTo(0);boy.L.end.scale.set(SL,1,1);boy.L.pose(.3);boy.R.pose(.3);sky.m.position.copy(cam.position)}
const legs=(w=.42)=>plant(w);
const rest=t=>{for(const[H,x]of[[boy.L,-1],[boy.R,1]])H.to(x*1.05,-.42+.04*sin(t*3),.25,[x,-.4,-.4],[1.2,0,0])};
const headGrab=t=>{for(const[H,x]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,x*(1.12+.03*sin(t*20)),.28,.18),[x,-.6,0],[0,0,0],true);aim(boy,H,[-x*.25,1,0],[x,0,.2]);H.pose(.12)}};
const face_=(o,...l)=>{const m=l.length?env(...l):0;boy.face({wide:.95,smile:.2,lid:.04,brow:0,browY:0,...o,open:max(o.open||0,m*.72)})};
const armsUp=(t,y=1.75)=>{for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*1.2,y+.14*sin(t*14+x),.15,[x,-.2,0],[-1.2,0,0]);H.pose(.05)}};
// a jump: knees bend first, then a true throw (up fast, slow at the top, down fast), then the legs catch him
function jump(u,a,h=.5){const q=u-a,T=air(h);let y=0;if(q<0)y=q>-.12?-.2*sin(PI*(q+.12)/.24)*min(1,h*2.2):0;else if(q<T)y=-.2*min(1,h*2.2)*max(0,1-q/.05)+max(0,Math.sqrt(2*GR*h)*q-GR*q*q/2);else y=-.34*min(1,h*1.8)*wob(q-T,19,9);J+=y;return y}
const puff=(w,x,y,z,k=1)=>{if(w>0&&w<.55){P.dust.g.visible=true;P.dust.to(w,x,y,z,k)}};
const run=(t,k=1)=>{kick(t,k);J+=.16*abs(sin(t*22))};
// Mummy's place in the kitchen: her two chappals stay, the dupatta falls, the ladle clatters down
const MX=-14.6,MZ=-1.6;
function empty(q){chA.g.visible=chB.g.visible=dup.g.visible=true;const k=wob(q-.05,22,6);chA.g.position.set(MX-.55,.14+.5*max(0,k),MZ+1.1);chA.g.rotation.set(0,.15+.3*k,0);chB.g.position.set(MX+.55,.14+.35*max(0,wob(q-.1,19,6)),MZ+1.1);chB.g.rotation.set(0,-.12-.2*k,0);dup.fall(max(0,q),MX,MZ+1.9,5.0,1.7)}

// ---------- colour grade: every time of the day has its own look. A shot can change it with GR_
let GR_={};const LOOKS={day:{sat:1.13,con:1.10,sh:[-.010,.004,.022],hi:[.022,.010,-.010],lift:0,vig:.15},dusk:{sat:1.16,con:1.12,sh:[.010,-.014,.032],hi:[.050,.006,-.042],lift:0,vig:.24},night:{sat:1.10,con:1.12,sh:[-.016,.006,.042],hi:[.040,.014,-.026],lift:.012,vig:.34}};
const gradeOf=()=>({...LOOKS[LOOK],...GR_});
// ---------- the shots
const HOOK0={x:-12.6,y:4.6,z:0,yaw:-9,pitch:11,h:20.5,fov:48,roll:-3},BX=-9.6,BZ=2.6;
const SHOT={
 // 7 AM. He shouts for his sock; POOF, there is only a dupatta in the air and two empty chappals
 hook(t,u,len){const b=.22,q=u-b,a=ST('agar'),g=WD('agar',2);light('day',[-13,4,1],lerp(15,90,sm((u-g)/1.2)),7);empty(q);
  ladle.g.visible=true;{const w=q,h=4.6,y=.35+drop(w,h-.35,{v:4,e:.3}),s=exp(-max(0,w-land(h-.35,4))*4);ladle.g.position.set(MX+1.5+.9*min(1,max(0,w)*2),y+1.35*(1-min(1,max(0,w)*2.2)),MZ+.6);ladle.g.rotation.set(0,0,lerp(.5,PI/2,min(1,max(0,w)*2))+max(0,w)*9*(w<land(h-.35,4)?1:0)*0+.25*s*sin(w*22))}
  magic.puff(u+.10,MX,3.5,MZ-.3,3.0,1.0);smoke.puff(q,MX,3.0,MZ,2.7,.95);star.g.visible=q>0&&q<.5;star.g.position.set(MX,4.4,MZ+2);star.g.scale.setScalar(3.4*bell(q,0,.5)+.01);star.g.rotation.z=q*5;
  const r=sm((u-1.55)/.55),x=lerp(BX,MX+3.0,r),z=lerp(BZ,2.3,r),run_=u>1.55&&u<2.1,look=u>2.1;
  shoot(t,u,[[0,HOOK0],[.55,{x:-12.2,y:4.5,h:17.4,yaw:-4,roll:1},'out'],[1.5,{x:-11.8,h:16,yaw:3,roll:-1}],[2.15,{x:-13.4,y:4.0,z:1.5,yaw:-7,pitch:15,h:12.0,roll:2},'io'],[a+.55,{x:-12.9,h:11.8,yaw:6,y:3.7}],[g,{y:4.2,h:13.6,yaw:10,pitch:20,roll:-2}],[g+1.15,{x:-4,y:3,z:0,yaw:-16,pitch:40,h:66,roll:4,fov:52},'io'],[len,{x:0,yaw:-34,pitch:35,h:150,roll:-2}]],{shake:[[b,.5,.35,.35]],beat:.035});
  put(boy,x,z,run_?-PI/2+.3:lerp(-.75,-.95,r),jump(u,b+.3,.35));
  if(run_)run(t);
  const sh=u<1.5;if(sh){const w=.05*sin(t*18);for(const[H,s]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,s*(.66+w),-.42,1.12),[s,-.7,.1],[0,0,0],true);aim(boy,H,[-s*.35,.9,.25],[0,-.2,1]);H.pose(.1)}boy.head.rotation.set(-.10,-.10+.06*sin(u*9),.07*sin(u*8));face_({smile:.1,brow:.25,browY:.45,lookX:-.35},'moza')}
  else if(run_){rest(t);face_({open:.3,browY:.7,lookX:-.2},'moza')}
  else{const l=sm((u-2.1)/.2);if(u>a+.9){headGrab(t)}else{boy.L.to(-1.2,.1,.8,[-1,-.6,0],[-.3,0,.3]);boy.R.to(1.2,.1,.8,[1,-.6,0],[-.3,0,-.3]);boy.L.pose(.05);boy.R.pose(.05)}boy.head.rotation.set(.22*l*(1-sm((u-a-.9)/.3)),.5*sin(u*3.2)*sm((u-a-.9)/.3),0);face_({open:.42,wide:.8,smile:-.4,lid:blink(u,2.5,2.66),browY:.95,brow:-.45,pupil:.6,lookY:-.4*(1-sm((u-a-.9)/.3))},'moza')}
  if(!run_)legs();puff(u-2.1,x,0,z,.8)},
 // 8 AM. The best hour of his life
 azadi(t,u,len){light('day',[0,3,-1],17,8);const a=ST('azadi')-CUT.azadi,N=.5,T=air(1.7);
  shoot(t,u,[[0,{x:0,y:5.4,z:-3,yaw:22,pitch:16,h:24,fov:50,roll:4}],[.6,{y:6.6,yaw:9,pitch:7,h:15.5,roll:0},'out'],[a-.15,{y:7,yaw:-10,h:15,roll:-2}],[a+.2,{y:8.1,yaw:-2,pitch:0,h:13.2,roll:3},'io'],[len,{yaw:12,h:14.5,pitch:4,roll:-3}]],{shake:[[a,.3,.25,.4]]});
  // true jumps, one on every beat; the cushions sink under him
  const ph=mod(t,N),k=floor((t-CUT.azadi)/N+1e-6),q=(ph-.0),h=u>a-.05?2.3:1.4,y=max(0,4*h*q/N*(1-q/N)),sq=-.35*(exp(-q*14)+exp(-(N-q)*18));home.cush.forEach((c,i)=>c.position.y=1.75+min(0,sq)*.9);
  put(boy,1.1*sin(t*2.1),-3.6,.35*sin(t*3),2.15+y+sq*.5);boy.g.rotation.z=.10*sin(t*6.28);if(y<.25)plant(.5);else{const w=min(1,y/1.2);for(const[H,x]of[[boy.FL,-1],[boy.FR,1]])H.to(x*(.45+.45*w),-2.75+.75*w,.25*w)}
  armsUp(t,1.5+.3*min(1,y));if(u<a){boy.L.to(-1.1,1.3+.3*sin(t*12),.6,[-1,-.5,0],[-.5,0,.3]);boy.L.pose(.05)}boy.head.rotation.set(-.12,.15*sin(t*4),.12*sin(t*6.28));face_({open:.45,smile:1.2,browY:.7,lid:0},'azadi');
  chips.g.visible=true;chips.to(u+.1,0,5,-2,(x,z)=>z<-2.6&&abs(x)<4.6?2.35:.14);sock.g.visible=false;legs_=0},
 // 10 AM. One door too many
 kho(t,u,len){light('day',[17,4,1],16,10);const o=WD('kho',2)-CUT.kho,b=o+.28,q=u-b;clothes.g.visible=true;clothes.to(q<0?-10+min(0,q):q,17.5,-5.2);const k=sm((u-o)/.14),bd=q>0?1:0;home.doors[0].rotation.y=-(.18*k+2.0*back(q/.22)*bd);home.doors[1].rotation.y=.18*k+2.0*back(q/.22)*bd;
  const bul=q<0?.03*sin(t*60)*sm(u/o):0;home.alm.rotation.z=bul*.4;
  shoot(t,u,[[0,{x:17.2,y:5.4,z:-1,yaw:-20,pitch:9,h:17,fov:50,roll:3}],[o,{yaw:-9,pitch:6,h:13.4,roll:-1}],[b+.12,{z:0,yaw:-3,h:12.6}],[b+.6,{x:17.5,y:4.6,z:2,yaw:12,pitch:20,h:19,roll:-4},'out'],[b+1.05,{x:17.3,y:4.1,z:4.4,yaw:5,pitch:10,h:10.8,roll:2},'io'],[len,{h:9.4,yaw:-4}]],{shake:[[b,.8,.45,.35]]});
  const s=sm(q/.5),up=back((q-.72)/.25);if(q<.62){put(boy,16.6,lerp(-1.2,3.9,s),PI*.88*(1-sm(q/.25)),-.0+1.6*bell(q,0,.6)-2.6*sm((q-.25)/.3));boy.g.rotation.x=-.75*bell(q,.05,.62);if(q<0){const w=.06*sin(t*40)*sm(u/o);reach(boy,boy.L,V(16.9+w,4.6,-2.7),[-1,-.5,0],[0,0,0],true);reach(boy,boy.R,V(18.1+w,4.6,-2.7),[1,-.5,0],[0,0,0],true);boy.L.pose(.5);boy.R.pose(.5);boy.head.rotation.set(-.05,.15*sin(u*6),.06*sin(u*9));legs()}else{armsUp(t);kick(t);face_({open:.7,wide:.85,browY:.95,smile:-.3,lid:0,pupil:.6})}}
  else{put(boy,16.6,4.2,.0,lerp(-4.2,-1.15,min(1.05,up)));for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*1.35,.75+.10*sin(t*8+x),.7,[x,-.7,0],[-.35,x*.4,x*.3]);H.pose(.05,.05,.05,0,1)}boy.head.rotation.set(-.02,.38*sin((q-.9)*5.4),.06*sin(t*6));face_({open:.18,smile:-.5,brow:-.35,browY:.7,pupil:.85,lid:blink(q,1.05,1.2),lookX:.4*sin((q-.9)*5.4)})}},
 // 1 PM. It was only Maggi
 cook(t,u,len){const m=ST('maggi')-CUT.cook,b=floor((m-.95+CUT.cook)*30)/30-CUT.cook,q=u-b,cx=-16.9,cz=-5.6;light('day',[-16,4,-2],15,13);home.ceil.visible=q<1.2&&q>-.2;cooker.g.visible=true;home.fire.forEach((f,i)=>{f.visible=q<0;f.position.x=-16.9+.5*cos(i*PI/4);f.scale.y=1+.4*sin(t*30+i*2)});
  const p=sm(u/b),w=p*p;if(q<0){cooker.g.position.x=cx+.10*w*sin(t*83);cooker.g.rotation.z=.07*w*sin(t*71);cooker.g.position.y=4.3+.12*w*abs(sin(t*47));cooker.wt.position.y=.66+.28*w*abs(sin(t*53));steam.g.visible=true;steam.column(t,cx,6.5,cz,{h:5.5,k:.30*(.5+p),sp:1.1+1.5*p,r:.5,on:1});cooker.g.scale.setScalar(1+.12*w)}
  else{cooker.g.scale.setScalar(1);const v=34;cooker.lid.position.set(1.4*min(1,q*1.2),1.5+drop(q,6,{v,g:GR,e:.2})-6+0,2.6*min(1,q*1.2));cooker.lid.visible=q<.28;cooker.lid.rotation.x=q*19;soot.puff(q,cx+.3,6.2,cz+1,4.6,1.05);smoke.puff(q-.03,cx,5.6,cz+.5,3.1,.8);star.g.visible=q<.2;star.g.position.set(cx,6,cz+2.5);star.g.scale.setScalar(6.5*bell(q,-.02,.2)+.01);star.g.rotation.z=.3}
  if(q<0)cooker.lid.visible=true;nood.g.visible=false;nood.to(q,cx,6,cz+.6,10.9,1.05);nood.hat.visible=false;
  shoot(t,u,[[0,{x:-15.9,y:5.2,z:-4,yaw:18,pitch:8,h:12,fov:46,roll:-3}],[b*.55,{x:-15.6,h:12.8,yaw:5,roll:2}],[b-.08,{h:11.4,yaw:-2,roll:-3}],[b+.22,{x:-15.6,y:5.8,z:-2,yaw:-5,pitch:3,h:18,fov:52,roll:3},'out'],[b+.75,{x:-14.6,y:5.3,z:0,yaw:6,pitch:5,h:12.6,roll:-2},'io'],[m+.25,{x:-14.2,y:5.3,h:9.2,yaw:3}],[len,{h:8.1,yaw:-7,roll:2}]],{shake:[[b,1.1,.55,.3],[m-.12,.3,.25,.4]]});
  const H0=m-.12,hq=u-H0;put(boy,lerp(-14.3,-14.2,sm(q/.3)),lerp(-1.6,.2,sm(q/.35)),q<0?-.35:lerp(-.35,0,sm(q/.3)),jump(u,b,.9)+(hq>0?-.28*wob(hq,20,8):0));
  nood.hat.visible=hq>-.22;nood.hat.position.set(0,hq<0?1.02+GR/2*hq*hq*1.6:1.02,.0);nood.hat.scale.set(1+.25*wob(hq,22,8),1-.4*wob(hq,22,8),1+.25*wob(hq,22,8));
  if(q<0){for(const[H,x]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,x*1.12,-.02,.12),[x,-.7,0],[0,0,0],true);aim(boy,H,[-x*.35,.9,.1],[x,0,.2]);H.pose(.1)}boy.head.rotation.set(0,-.35,.05*sin(t*30)*p);face_({open:.15+.2*p,smile:-.5,brow:-.5,browY:.8,pupil:.7,lookX:-.6,lookY:.1})}
  else if(hq<0){armsUp(t,1.5);boy.head.rotation.set(-.3*sm((q-.4)/.2),0,0);face_({open:.6,wide:.85,smile:-.4,browY:.95,lid:0,pupil:.55,lookY:.6*sm((q-.4)/.2)})}
  else{for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*1.25,.45+.10*sin(t*9+x),.85,[x,-.7,0],[-.35,x*.4,x*.3]);H.pose(.05,.05,.05,0,1)}boy.head.rotation.set(-.02,.08*sin(u*6),.14*sin(u*4.6));face_({smile:-.2,brow:-.4,browY:.8,lid:blink(hq,.12,.3),...atCam(boy)},'maggi')}legs();puff(q-air(.9),boy.g.position.x,0,.2,1)},
 // 6 PM. The house gives up
 shaam(t,u,len){const g=WD('shaam',2)-CUT.shaam;light('dusk',[0,3,2],lerp(17,110,sm((u-g)/1)),18);home.front.visible=true;water.g.visible=plates.g.visible=toys.g.visible=tub.g.visible=ladle.g.visible=clothes.g.visible=true;const y=1.25;water.to(t,y);plates.to(t);toys.to(t,y,water.H);clothes.heap(-17,0,5.2,4.4,230);
  const X=.9*sin(t*1.3),Z=3.2,w=y+water.H(X,Z,t);tub.g.position.set(X,w+.25,Z);tub.g.rotation.set(.07*sin(t*2.6),.2*sin(t),.10*sin(t*3.1));
  shoot(t,u,[[0,{x:.3,y:4.6,z:2,yaw:-24,pitch:7,h:14.5,fov:50,roll:5}],[g-.25,{x:0,y:4.8,yaw:-5,pitch:9,h:11.4,roll:-3}],[g+.85,{y:3,z:0,yaw:14,pitch:42,h:78,roll:4,fov:54},'io'],[len,{yaw:46,pitch:37,h:235,roll:-2}]]);
  put(boy,X,Z,0,w-1.95+.25);boy.g.rotation.z=.10*sin(t*3.1);boy.g.rotation.x=.07*sin(t*2.6);for(const[H,x]of[[boy.FL,-1],[boy.FR,1]])H.to(x*.5,-1.55,.75);const r=t*5;const hp=V(X+1.75+.2*cos(r),w+2.9+.25*sin(r),Z+.7+.7*cos(r));ladle.g.position.copy(hp).add(V(.28,-.55,.1));ladle.g.rotation.set(.45*cos(r),0,.35);reach(boy,boy.R,hp,[1,-.6,0],[0,0,0],true);boy.R.pose(.85);reach(boy,boy.L,V(X-1.9,w+1.7,Z+.5),[-1,-.4,0],[0,0,0],true);boy.L.pose(.5);
  boy.head.rotation.set(-.04,.4*sin(u*3.4),.08*sin(u*4));face_({open:.3,smile:-.7,brow:-.55,browY:.85,pupil:.7,lookX:.4*sin(u*3.4)})},
 // 11:59 PM. He only wants her back
 raat(t,u,len){const d=ST('dhire')-CUT.raat,b=floor((END('dhire')+.45)*30)/30-CUT.raat,q=u-b,T0=.42;light('night',[0,4,-1],15,23.98);dup.g.visible=true;
  shoot(t,u,[[0,{x:0,y:5.2,z:-2,yaw:16,pitch:13,h:20,fov:48,roll:2}],[d-.1,{y:5.0,z:-3,yaw:6,pitch:6,h:11.5,roll:-1}],[b-.3,{h:8.9,yaw:-2,roll:0}],[b+.10,{y:5.2,h:10.6,yaw:-5,roll:4},'out'],[b+.62,{y:4.6,h:10.2,yaw:4,pitch:10,roll:0},'io'],[len,{y:4.9,h:8.0,yaw:-2,pitch:6}]],{shake:[[b,.7,.3,.3]],beat:.02});
  const z=-3.5,hit=q>0?wob(q,17,7):0;put(boy,0,z,0,.62);boy.g.rotation.x=.12*hit;boy.g.rotation.z=-.10*hit;for(const[H,x]of[[boy.FL,-1],[boy.FR,1]])H.to(x*.42,-1.95+.04*sin(t*3+x),1.5+.25*sin(t*3+x*1.2)*(q<0?1:.3));boy.g.updateMatrixWorld(true);dup.shawl(t,boy.g.matrixWorld);
  chA.g.visible=q>-T0;const h=on(boy,.25,.9,.75),S=V(-8,9,13);if(q<0){const k=1+q/T0,p=S.clone().lerp(h,k);chA.g.position.copy(p);chA.g.rotation.set(k*15,.4,k*11)}
  else{const Y0=h.y-.2,w=q,T=land(Y0,11),k=min(1,w/T),s=max(0,1-seg(w,T,T+.35));chA.g.position.set(h.x+2.6*k+.5*(1-s)*k,.2+drop(w,Y0,{v:11,e:.3}),h.z+2.6*k);chA.g.rotation.set(s*(k*12.57+.5*wob(w-T,24,6)),.6+k*1.2,s*.9*sin(k*PI))}
  star.g.visible=q>0&&q<.3;star.g.position.copy(h).add(V(0,.3,1));star.g.scale.setScalar(2.2*bell(q,-.02,.3)+.01);star.g.rotation.z=q*6;
  // the sock jumps off his shoulder, turns in the air and lands in his hand
  const c=.72,sq=q/c,hx=V(.75,4.35,-1.7);ssock.visible=q<0;sock.g.visible=q>=0;if(q>=0){const a=V(-.8,5.0,-3.3),k=min(1,sq),v=(hx.y-a.y+GR*.5*c*c)/c;if(k<1){const w=q;sock.g.position.set(lerp(a.x,hx.x,k),a.y+v*w-GR*w*w/2,lerp(a.z,hx.z+.3,k));sock.g.rotation.set(0,k*3,-.6+k*6.9)}else{sock.g.position.copy(hx).add(V(0,.55+.06*sin(t*5),.1));sock.g.rotation.set(0,0,.15*wob(q-c,14,4))}}
  if(u<d-.1||q<-.0){for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*.35,.02+.03*sin(t*2.4),1.02,[x,-.7,-.1],[-.2,-x*.9,0]);H.pose(.75)}const l=sm((u-d+.25)/.35);boy.head.rotation.set(lerp(.22,-.10,l),lerp(0,.10*sin(u*2),l),.10-.16*l);face_({smile:-.65,brow:-.85,browY:lerp(.3,.75,l),lid:lerp(.35,.05,l),pupil:1.05,wide:.95,lookY:lerp(-.5,.15,l),lookX:-.1},'dhire')}
  else{const k=sm((q-.25)/.3);reach(boy,boy.R,V(lerp(1.3,hx.x+.25,k),lerp(4.6,hx.y-.0,k),lerp(-2.4,hx.z,k)),[1,-.7,0],[0,0,0],true);boy.R.pose(q>c?.85:.1);if(q<c)headGrabL(t);else{boy.L.to(-1.2,.55,.75,[-1,-.6,0],[-.4,0,.3]);boy.L.pose(.05)}boy.head.rotation.set(.32*max(0,hit)+.05*k,.12*k,.12*hit);const g_=q>c?gaze(boy,sock.g.position):{};face_({open:q<.15?.3:.45,wide:.85,smile:q>c+.35?.8:-.2,lid:q<.14?.95:0,browY:.95,pupil:.7,...g_})}},
 // the next morning. What would you lose first?
 ask(t,u,len){const e=len-.42,b=len-.24;light('day',[-12,4,1],15,7);const n=u>e;if(n)empty(0);else if(0)empty(0);if(u>b-.06){magic.puff((u-b)*.42+.0,MX,3.5,MZ,3.2,1.15)}
  shoot(t,u,[[0,{x:-11.6,y:5.2,z:2,yaw:-20,pitch:6,h:13.5,fov:48,roll:3}],[.7,{x:-11.5,y:5.5,yaw:3,pitch:3,h:10.4,roll:-2},'out'],[len*.55,{h:11,yaw:-7,roll:2}],[e,{h:9.6,yaw:-3}],[len,HOOK0,'io']],{});
  put(boy,lerp(BX-1.7,BX,sm((u-e)/.35)),BZ,lerp(0,-.75,sm((u-e)/.35)),jump(u,len*.5,.3));if(u<e){ssock.visible=false;sock.g.visible=true;pointAt(boy,boy.R,cam.position,1.45,[1,-.8,0]);const w=.12*sin(t*9);boy.L.to(-1.25,1.15+w,.55,[-1,-.5,0],[-.5,0,.2]);boy.L.pose(.9);const p=hand(boy,boy.L);sock.g.position.copy(p).add(V(-.05,.75,.1));sock.g.rotation.set(0,0,.3*sin(t*9));boy.head.rotation.set(-.03,.05*sin(u*4),.09*sin(u*5));face_({open:.22+.1*sin(u*12),smile:1,brow:.1,browY:.55,lid:blink(u,1.2),...atCam(boy)})}
  else{const s=sm((u-e)/.3);for(const[H,x]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,x*.66,-.42,1.12),[x,-.7,.1],[0,0,0],true);aim(boy,H,[-x*.35,.9,.25],[0,-.2,1]);H.pose(.1)}boy.head.rotation.set(-.10,-.10,0);face_({open:.3*s,smile:.1,brow:.25,browY:.45,lookX:-.35})}legs();return{c:back((u-.35)/.25)*(1-sm((u-e)/.15))}}};
let legs_=0;const headGrabL=t=>{reach(boy,boy.L,on(boy,-.35,.95,.55),[-1,-.4,0],[0,0,0],true);aim(boy,boy.L,[.6,.6,.2],[-.4,.6,.5]);boy.L.pose(.15)};
const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
const shotPose=(t,q)=>{reset();const h=SHOT[q.s](t,t-CUT[q.s],q.len)||{};sky.m.position.copy(cam.position);return h};let pose=shotPose;

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
const hf={type:THREE.HalfFloatType},A4=new THREE.WebGLRenderTarget(1080,1920,{...hf,samples:4}),A1=new THREE.WebGLRenderTarget(1080,1920,hf),acc=new THREE.WebGLRenderTarget(1080,1920,hf);
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(5.))*k,1.);}',transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}),fs=new FullScreenQuad(addM);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,hf));comp.addPass(new TexturePass(acc.texture));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.13,.5,1.35));comp.addPass(new OutputPass());
// the colour grade comes last: contrast, colour strength, cool shadows and warm lights, softer corners, a breath of film grain
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},sat:{value:1},con:{value:1},lift:{value:0},vig:{value:.2},sh:{value:V()},hi:{value:V()},s:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 q;uniform sampler2D tDiffuse;uniform float sat,con,lift,vig,s;uniform vec3 sh,hi;
 void main(){vec3 c=clamp(texture2D(tDiffuse,q).rgb,0.,1.);float l=dot(c,vec3(.299,.587,.114));
 vec3 S=c*c*(3.-2.*c);c=mix(c,S,(con-1.)*2.6);l=dot(c,vec3(.299,.587,.114));
 c+=sh*(1.-smoothstep(0.,.55,l))+hi*smoothstep(.4,.95,l)*(1.-smoothstep(.93,1.,l)*.6);l=dot(c,vec3(.299,.587,.114));
 float m=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,1.+(sat-1.)*(sat>1.?1.-.7*m:1.));
 vec2 p=(q-.5)*vec2(.86,1.);c*=1.-vig*smoothstep(.30,.72,length(p));c+=lift;
 float n=fract(sin(dot(floor(q*vec2(540.,960.))+s,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(c+n*.014,1.);}`});comp.addPass(grade);
const setGrade=f=>{const g=gradeOf(),u=grade.uniforms;u.sat.value=g.sat;u.con.value=g.con;u.lift.value=g.lift;u.vig.value=g.vig;u.sh.value.set(...g.sh);u.hi.value.set(...g.hi);u.s.value=f%97};
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r-.5},SHUT=.3/30;
// how far does the picture move while the shutter is open: the space around the camera, plus every object big enough to notice
const pts=()=>[[0,0],[.35,.6],[-.35,.6],[.35,-.6],[-.35,-.6]].flatMap(([x,y])=>[.4,1].map(d=>V(x,y,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.userData.d*d).add(cam.position)));
const spots=()=>{sc.updateMatrixWorld(true);cam.updateMatrixWorld();const o=new Map();sc.traverseVisible(m=>{if(!m.isMesh||m.userData.skip||m.isInstancedMesh)return;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,R=g.boundingSphere.radius*.7;
  o.set(m,[[0,0,0],[R,0,0],[0,R,0]].map(([x,y,z])=>V(c.x+x,c.y+y,c.z+z).applyMatrix4(m.matrixWorld).project(cam)))});return o};
const seen=p=>p.z<1&&abs(p.x)<1.05&&abs(p.y)<1.05,gap=(a,b)=>Math.hypot((a.x-b.x)*540,(a.y-b.y)*960);
function moved(t,t1,q){const h=pose(t,q),a=pts().map(p=>[p,p.clone().project(cam)]),A=spots();pose(t1,q);let px=0,own=0;for(const[p,b]of a)px=max(px,gap(p.clone().project(cam),b));
  const B=spots();for(const[m,p]of A){const e=B.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<22)continue;for(let i=0;i<3;i++)if(seen(p[i])&&seen(e[i]))own=max(own,gap(p[i],e[i]))}return[max(px,own),h,px]}
const when=f=>f/30+1e-6,shut=t=>SHUT*(t<.02?.01:1);      // the first picture is perfectly sharp
window.motion=f=>{const t=when(f),q=at(t);tf=t;return moved(t,min(t+1/30,q.end-1e-4),q)[0]};      // pixels the picture moves in one frame
const samples=px=>px<4?1:min(20,1+Math.ceil(px/8));     // copies at most 8 px apart, so fast things smear instead of doubling
// biggest single jump inside one frame, in pixels, against the whole movement of that frame: a lonely jump means a double image
window.jumps=f=>{const t=when(f),q=at(t),t1=min(t+SHUT,q.end-1e-4),K=12;tf=t;let P=null,big=0,all=0;for(let i=0;i<=K;i++){pose(lerp(t,t1,i/K),q);const A=spots();if(P){const L=[];for(const[m,p]of P){const e=A.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<30||!seen(p[0])||!seen(e[0]))continue;L.push(gap(p[0],e[0]))}L.sort((a,b)=>b-a);const s=L[Math.floor(L.length*.3)]||0;big=max(big,s);all+=s}P=A}return[Math.round(big),Math.round(all)]};
window.plan=f=>{const t=when(f),q=at(t);tf=t;const[px,,c]=moved(t,min(t+shut(t),q.end-1e-4),q);return[Math.round(c),Math.round(px),samples(px)]};
function draw(t){const q=at(t),t1=min(t+shut(t),q.end-1e-4);tf=t;const[px]=window.FAST?[0]:moved(t,t1,q);
  const N=window.FAST?1:samples(px),T4=N<4?A4:A1;r.autoClear=true;r.setRenderTarget(acc);r.setClearColor(0,0);r.clear();
  for(let i=0;i<N;i++){pose(lerp(t,t1,N>1?i/(N-1):0),q);if(N>1)cam.setViewOffset(1080,1920,hal(i+1,2),hal(i+1,3),1080,1920);r.shadowMap.autoUpdate=!i;r.setRenderTarget(T4);r.clear();r.render(sc,cam);r.shadowMap.autoUpdate=true;      // mirror image and shadows once per frame: the copies are 10 ms apart, nobody sees the difference
    cam.clearViewOffset();addM.uniforms.t.value=T4.texture;addM.uniforms.k.value=1/N;r.autoClear=false;r.setRenderTarget(acc);fs.render(r);r.autoClear=true}
  setGrade(Math.round(t*30));r.setRenderTarget(null);comp.render();return{q,N,px}}
// ---------- captions and title
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),day=$('day'),blk=$('blk'),qa=$('qa'),qb=$('qb');$('who').style.display='none';
const CLOCK={hook:'☀️ 7:00 AM',azadi:'🎉 8:00 AM',kho:'👕 10:00 AM',cook:'🍜 1:00 PM',shaam:'🌇 6:00 PM',raat:'🌙 11:59 PM',ask:''};
window.FRAMES=Math.round(DUR*30);
function words(t,q,h={}){const{s,u}=q,c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';cap.style.top=s==='ask'?'318px':'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const T0=s!=='ask',loop=q.len-u<.2;cnt.innerHTML=T0||loop?'1 DIN <b>BINA MUMMY</b> 😱':'Comment karo 👇';cnt.style.transform=`translateX(-50%) scale(${T0||loop?1:max(.01,h.c||0).toFixed(3)})`;day.style.display=T0||loop?'':'none';day.textContent=CLOCK[loop&&!T0?'hook':s];day.style.transform=`translateX(-50%) scale(${(1+.08*exp(-mod(t,.5)*10)).toFixed(3)})`;blk.style.opacity=0;qa.style.display=qb.style.display='none'}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
// ---------- the cover: the empty chappals and the dupatta in the air, and a boy who just understood
function coverPose(t){reset();light('day',[-13,4,1],15,7);empty(.42);magic.puff(.20,MX-.2,5.0,MZ-1.6,2.3,1.15);put(boy,-11.7,3.0,-.25,0);shoot(0,.5,[[0,{x:-13.1,y:3.3,z:1,yaw:-3,pitch:10,h:16,fov:50,roll:-3}],[1,{h:16}]],{drift:0,beat:0});headGrab(0);boy.head.rotation.set(-.05,0,.06);face_({open:.6,wide:.85,smile:-.6,lid:0,brow:-.6,browY:.95,pupil:.5,...atCam(boy)});legs();return{}}
window.renderCover=()=>{const t=1,q=at(t);tf=t;pose=coverPose;draw(t);words(t,q,{});pose=shotPose;cap.innerHTML='';cnt.className='big';cnt.style.cssText='top:1440px;transform:translateX(-50%) scale(1.3)';cnt.innerHTML='MUMMY GAYAB<b>1 DIN ke liye?!</b>';day.style.display='none'};
window.ready=true}
