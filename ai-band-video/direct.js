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
// ---------- light. Day: a clean blue studio sky. Night: deep blue, with the screens and one warm lamp
for(const Q of[boy])Q.g.rotation.order='YXZ';
const{sky,city,face,ter,cars,auto,phone,spam,bank,desk,clouds,rip}=P;let LOOK='day';
function light(k,f=[0,4,10],size=14){LOOK=k;const h=sky.to(k);sc.fog.color.copy(h);city.mode(k,h);const q={day:['#fff3e0',1.95,'#d8e9ff','#a89a90',.95,'#e6f0ff',1.1,0,.42],dusk:['#ffc08a',1.7,'#c9b4ff','#7a4a60',.95,'#ff9ad0',1.5,60,.3],night:['#aebfff',1.1,'#8094ff','#352f70',1.1,'#7fd0ff',1.8,70,.3]}[k];
  key.color.set(q[0]);key.intensity=q[1];hemi.color.set(q[2]);hemi.groundColor.set(q[3]);hemi.intensity=q[4];rim.color.set(q[5]);rim.intensity=q[6];lamp.intensity=q[7];lamp.position.set(f[0]-5,f[1]+7,f[2]+7);sc.environmentIntensity=q[8];
  key.target.position.set(...f);const D=size*2.2+20;key.position.set(f[0]-.42*D,f[1]+.8*D,f[2]+.52*D);rim.target.position.set(...f);rim.position.set(f[0]+20,f[1]+14,f[2]-30);const s=key.shadow.camera;s.left=s.bottom=-size;s.right=s.top=size;s.near=1;s.far=D*2.4;s.updateProjectionMatrix();sc.fog.near=k==='day'?260:200;sc.fog.far=k==='day'?1050:900;city.u.fr.value.set(sc.fog.near,sc.fog.far)}
const level=y=>{city.g.position.y=y;ter.g.position.y=y+80;face.g.position.y=y+104};      // -80: we are up on the terrace. 0: down in the street
const screens=(t,R,A,B)=>{city.u.R.value=R;city.u.A.value=A;city.u.B.value=B;city.u.T.value=t};
function reset(){J=0;P.dust.g.visible=false;GR_={};auto.g.position.y=0;auto.g.rotation.z=0;level(-80);for(const k of['spam','desk','rip','phone'])P[k].g.visible=false;cars.g.visible=true;auto.g.visible=bank.g.visible=bank.card.visible=false;ter.g.visible=face.g.visible=clouds.g.visible=boy.g.visible=true;boy.g.scale.setScalar(1);boy.g.rotation.set(0,0,0);boy.head.rotation.set(0,0,0);boy.head.scale.setScalar(1);boy.X.puff(0);boy.X.flush(0);boy.X.earTo(0);boy.L.end.scale.set(SL,1,1);phone.light.intensity=0;boy.L.pose(.3);boy.R.pose(.3);sky.m.position.copy(cam.position);phone.g.scale.setScalar(1)}
const legs=(w=.42)=>plant(w);
const rest=(t,k=1)=>{for(const[H,x]of[[boy.L,-1],[boy.R,1]])H.to(x*1.05,-.42+.04*sin(t*3),.25,[x,-.4,-.4],[1.2,0,0])};
const headGrab=(t,k=1)=>{for(const[H,x]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,x*(1.12+.03*sin(t*20)),.28,.18),[x,-.6,0],[0,0,0],true);aim(boy,H,[-x*.25,1,0],[x,0,.2]);H.pose(.12)}};
const hold=(x,y,z,face_=1,tilt=0,both=0)=>{phone.g.visible=true;y+=.8*J;phone.g.position.set(x,y,z);phone.g.rotation.set(tilt,face_>0?PI:0,0);const s=face_>0?1:-1;reach(boy,boy.R,V(x-(.82),y-.55,z+.0),[1,-.8,-.1],[0,0,0],true);boy.R.pose(.55);if(both){reach(boy,boy.L,V(x+.82,y-.55,z),[-1,-.8,-.1],[0,0,0],true);boy.L.pose(.55)}};
const face_=(o,...l)=>{const m=l.length?env(...l):0;boy.face({open:max(o.open||0,m*.72),wide:.95,smile:.2,lid:.04,brow:0,browY:0,...o,open:max(o.open||0,m*.72)})};
// a jump: knees bend first, then a true throw (up fast, slow at the top, down fast), then the legs catch him
function jump(u,a,h=.5){const q=u-a,T=air(h);let y=0;if(q<0)y=q>-.12?-.2*sin(PI*(q+.12)/.24)*min(1,h*2.2):0;else if(q<T)y=-.2*min(1,h*2.2)*max(0,1-q/.05)+max(0,Math.sqrt(2*GR*h)*q-GR*q*q/2);else y=-.34*min(1,h*1.8)*wob(q-T,19,9);J+=y;return y}
// dust when something lands: puffs fly out, slow down, sink and shrink
const puff=(w,x,y,z,k=1)=>{if(w>0&&w<.55){P.dust.g.visible=true;P.dust.to(w,x,y,z,k)}};

// ---------- colour grade: every time of the day has its own look. A shot can change it with GR_
let GR_={};const LOOKS={day:{sat:1.13,con:1.10,sh:[-.012,.004,.026],hi:[.022,.010,-.010],lift:0,vig:.16},dusk:{sat:1.16,con:1.12,sh:[.010,-.014,.032],hi:[.050,.006,-.042],lift:0,vig:.24},night:{sat:1.14,con:1.13,sh:[-.016,.008,.040],hi:[.026,.012,-.008],lift:.006,vig:.28}};
const gradeOf=()=>({...LOOKS[LOOK],...GR_});
// ---------- the shots
const HOOK0={x:-1,y:13,z:-4,yaw:-20,pitch:21,h:62,fov:50,roll:-4};
const SHOT={
 // midnight. The drone falls out of the sky towards him; then every screen goes out in one wave
 hook(t,u,len){const b=WD('agar',7),q=t-b;light('night',[0,4,9],22);cars.to(t,.2);ter.to(t,q>.12?exp(-(q-.12)*2.2):0);if(q>=0){const k=sm(q/.35);GR_={sat:lerp(1.14,.84,k),con:lerp(1.13,1.2,k),sh:[-.022,.004,.05],hi:[lerp(.034,-.006,k),.006,lerp(-.022,.022,k)],vig:.34}}clouds.to(t,out(u/1.2)*.8);const R=q<0?0:q*300+30*q*q;screens(t,R,0,1);face.to({on:q<0?1:max(0,1-q/.16),smile:q<-.25?1:-.5,lid:q<-.12?0:.2,look:.1,ly:.6});
  rip.g.visible=q>0;rip.to(R,.75*(1-seg(q,.9,1.6)),'#ff5a4a',6);
  shoot(t,u,[[0,HOOK0],[.95,{x:0,y:8.2,z:4,yaw:-7,pitch:6,h:25,roll:2,fov:52},'io'],[b-.04,{y:7.8,z:5,yaw:4,pitch:3,h:20.5,roll:0,fov:54}],[b+.72,{y:-12,z:-20,yaw:24,pitch:25,h:210,roll:5,fov:56},'io'],[b+1.05,{yaw:29,pitch:27,h:236}],[len-.3,{y:5.4,z:9,yaw:7,pitch:5,h:12.5,fov:48,roll:-2},'io'],[len,{h:11.6,yaw:4}]],{low:-70,drift:.5,shake:[[b,.9,.4,.3]]});
  put(boy,0,10,0,jump(u,b,.7));boy.g.rotation.x=0;const s=sm(q/.2);if(q<0){hold(.55,3.55,11.4,1,.6);phone.show('spam',0);phone.light.color.set('#7fd0ff');phone.light.intensity=9;boy.L.to(-1.0,1.15+.35*sin(t*9),.55,[-1,-.5,0],[-.4,0,.3]);boy.L.pose(.05);boy.head.rotation.set(.1,.12*sin(t*3),.05*sin(t*5));face_({open:.32,smile:1.1,browY:.5,lookY:-.5})}
  else{headGrab(t);boy.head.rotation.set(-.12,.5*sin(q*6.5)*(1-seg(q,1.4,1.8)),0);face_({open:.62,wide:.8,smile:-.5,browY:.95,brow:-.55,pupil:.55,lid:0,lookX:.4*sin(q*6.5)*(1-seg(q,1.4,1.8))})}legs();puff(q-air(.7),0,0,10)},
 // morning. The phone does not know him
 phone(t,u,len){light('day',[0,4,11],13);screens(t,9999,0,1);face.to({on:0});cars.to(t,.2);ter.to(t);clouds.to(t,0);const a=ST('arre')-CUT.phone,f=.95*0+WD('chehra',5)-CUT.phone,bad=u>f;
  shoot(t,u,[[0,{x:.9,y:5.0,z:11.6,yaw:163,pitch:9,h:10.4,fov:46,roll:-4}],[.5,{x:1.1,y:5.1,z:12,yaw:170,pitch:6,h:7.4,roll:0},'out'],[f,{h:6.8,yaw:173}],[f+.16,{h:5.8,roll:4},'out'],[a-.25,{h:6.2,yaw:168,roll:1}],[a+.2,{x:0,y:5.0,z:10.6,yaw:12,pitch:4,h:9.2,fov:46,roll:-3},'io'],[a+1.1,{h:8.2,yaw:-4,roll:2}],[len,{h:9.8,yaw:-14,pitch:8}]],{shake:[[f,.6,.3,.3]]});
  const k=sm((u-a+.1)/.3);put(boy,0,10,0,jump(u,f,.3)+jump(u,a,.45));hold(lerp(1.45,1.25,k),lerp(5.15,3.5,k),lerp(12.1,11.5,k),1,lerp(0,.35,k),0);phone.show(bad?'fail':'scan',u);phone.light.color.set(bad?'#ff4a4a':'#6fd0ff');phone.light.intensity=bad?4.5:7;
  if(u<a){boy.L.to(-1.2,-.4,.05,[-1,0,-.3],[1.3,0,0]);boy.head.rotation.set(0,.45+.25*sin(u*7),.22*sin(u*7+.6));face_({open:.1,smile:.7,browY:.3,lookY:-.1})}
  else{const w=sin(t*13);reach(boy,boy.L,on(boy,-.62-.05*w,-.5,1.25),[-1,-.7,.1],[0,0,0],true);aim(boy,boy.L,[.5,.6,-.7],[-.3,.3,1]);boy.L.pose(.85,0);boy.head.rotation.set(-.03,.1*sin(u*5),.1*sin(u*6));face_({smile:-.5,brow:.5,browY:.2,pupil:.8,...gaze(boy,u-a<.55?V(.9,4,11.9):cam.position)},'arre')}legs();puff(u-a-air(.45),0,0,10,.8);if(bad&&u<a)GR_={hi:[.07,-.006,-.04],con:1.15}},
 // the drone climbs from his auto up over the full roads
 road(t,u,len){const X=32,Z=32,b=WD('map',10)-CUT.road,m=WD('map',4)-CUT.road;level(0);light('day',[X,4,Z],lerp(16,130,sm((u-m)/(b-m+.4))));screens(t,9999,0,1);face.to({on:0});ter.g.visible=clouds.g.visible=false;cars.to(t,1,[X,Z,8.4],u);auto.g.visible=true;const ld=u-b-air(.6),dip=-.42*wob(ld,17,6);auto.g.position.set(X,0,Z);auto.g.rotation.y=.25;auto.g.position.y=dip;auto.g.rotation.z=.05*wob(ld,14,5);
  shoot(t,u,[[0,{x:X,y:10.6,z:Z,yaw:-20,pitch:10,h:16,fov:50,roll:-3}],[m-.35,{yaw:-8,pitch:9,h:12.6,roll:1}],[m+.5,{y:8,yaw:3,pitch:32,h:42,roll:4},'io'],[b-.1,{y:6,yaw:-2,pitch:45,h:66,roll:-3}],[b+.5,{y:0,yaw:6,pitch:66,h:215,fov:54,roll:4},'io'],[len,{yaw:62,pitch:69,h:285,roll:0}]],{shake:[[b,.5,.3,.3]]});
  put(boy,X,Z,0,6.55+dip+jump(u,b,.6));boy.g.rotation.y=.1*sin(t*2)-.15+sm((u-m)/.4)*.5;hold(X+1.1,6.55+3.5,Z+1.45,1,.5);phone.g.rotation.y+=0;phone.show('map');boy.head.rotation.set(-.02,.55*sin(u*4.2),.08*sin(u*5));boy.L.to(-1.25,1.25+.12*sin(t*15),.35,[-1,-.6,0],[-.5,0,.5]);boy.L.pose(.05);face_({open:.4,smile:-.3,browY:.8,brow:-.4,pupil:.75,lookX:.5*sin(u*4.2)});plant(.42)},
 // nobody stops the fake messages any more
 spam(t,u,len){light('day',[0,3,9],16);screens(t,9999,0,1);face.to({on:0});cars.to(t,.2);ter.to(t);clouds.to(t,0);const l=ST('lottery')-CUT.spam,q=u-l+.12,up_=back(q/.26),bz=u<.5?sin(t*70)*.05:0;
  shoot(t,u,[[0,{x:.2,y:4.7,z:10.5,yaw:-16,pitch:5,h:9.4,fov:46,roll:3}],[.45,{h:8.2,yaw:-10}],[1.35,{y:4.4,yaw:18,pitch:25,h:22,roll:-4,fov:50},'io'],[l-.45,{y:3,yaw:74,pitch:50,h:31,roll:4}],[l+.1,{x:0,y:5.3,z:9.6,yaw:8,pitch:10,h:10.4,fov:46,roll:-3},'io'],[l+1.2,{h:8.8,yaw:-4,roll:2}],[len,{h:11,yaw:-12,pitch:14}]],{shake:[[.45,.6,.4,.4],[l-.05,.5,.3,.3]]});
  const hide=sm((u-l+.9)/.5)*(1-(q>0?min(1,up_):0)),dy=-2.7*hide+(q>0?.16*wob(q-.1,16,6):0);put(boy,0,9.6,0,dy);const p=V(1.2+bz,3.75,11.2);
  if(u<l-.4){hold(p.x,p.y,p.z,0,-.25,0);phone.g.rotation.z=bz*2;phone.show('spam',u);phone.light.color.set('#8fffc0');phone.light.intensity=6;boy.L.to(-.95,1.2+.25*sin(t*22),.7,[-1,-.6,0],[-.5,0,.3]);boy.L.pose(.05);boy.head.rotation.set(-.05,.12*sin(u*9),.08*sin(u*11));face_({open:.62,wide:.85,smile:-.4,lid:0,browY:.95,brow:-.45,pupil:.6,lookX:.5*sin(u*8),lookY:.3})}
  else{for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*1.3,.62+.12*sin(t*9+x),.75,[x,-.7,0],[-.35,x*.4,x*.3]);H.pose(.05,.05,.05,0,1)}boy.head.rotation.set(-.02,.1*sin(u*5),.16*sin(u*4.4));face_({smile:-.35,brow:-.35,browY:.75,pupil:.85,lid:blink(u,l+.02,l+.12),lookX:.1,lookY:.1},'lottery')}
  legs();spam.g.visible=true;spam.to(u-.4,p,l-1.35,0,9.6,q);ter.to(t,.5*exp(-max(0,q)*3)*(q>0?1:0))},
 // the bank machine sleeps, his payment is stuck
 bank(t,u,len){const b=floor(WD('bank',7)*30)/30-CUT.bank,q=u-b;level(0);light('day',[1,5,22],15);screens(t,9999,0,1);face.to({on:0});ter.g.visible=clouds.g.visible=false;cars.g.visible=false;bank.g.visible=bank.card.visible=true;bank.to(u,q>0?1:0);
  shoot(t,u,[[0,{x:1,y:6,z:21.5,yaw:30,pitch:40,h:25,fov:50,roll:-5}],[.8,{x:.6,y:6.4,z:21.5,yaw:13,pitch:9,h:17,roll:1},'io'],[b-.12,{x:1.2,y:6.4,yaw:5,pitch:6,h:13.6}],[b+.12,{x:1.75,y:6.7,z:22,yaw:-3,pitch:3,h:12.2,roll:3},'out'],[b+.5,{h:11.8,roll:1}],[b+.95,{x:-.5,y:5.6,z:23.8,yaw:-9,pitch:5,h:12.2,roll:-3},'io'],[len,{h:11,yaw:-14}]],{shake:[[b,.8,.35,.3]]});
  const f=sm((q-.1)/.3);put(boy,lerp(-.35,-1.2,f),lerp(24.3,25,f),lerp(2.2,.3,f),jump(u,b,.6)+(q<0?.12*abs(sin(u*9)):0));
  if(q<0){const k=.5+.5*sin(u*9);bank.card.position.set(1.0,4.7,23.15+.45*k);bank.card.rotation.set(-PI/2+.15,0,PI/2);reach(boy,boy.R,V(.75,4.7,24.0+.45*k),[0,-1,0],[0,0,0],true);boy.R.pose(.6);boy.L.to(-.9,-.2,.5,[-1,-.4,-.2],[1,0,0]);boy.head.rotation.set(-.12,.15,.05*sin(u*8));face_({open:.15,smile:.3,browY:.5,...gaze(boy,V(2.7,7.4,22))})}
  else{const g0=.5,w=q,T1=land(4.3,10.5),x=w<T1?5.4*w:5.4*T1+1.1*(1-exp(-(w-T1)*4)),y=g0+drop(w,4.3,{v:10.5,e:.34}),s=max(0,1-seg(w,T1,T1+.32));bank.card.position.set(1-x,y,23.5+.5*min(1,w/T1));bank.card.rotation.set(-PI/2+s*(w<T1?w/T1*-4*PI-.001:-.5*wob(w-T1,24,6)),s*(w<T1?.9*sin(w/T1*PI):.35*wob(w-T1,30,6)),PI/2+1.3*min(1,w/T1));puff(w-T1,1-x,.45,23.9,.6);headGrab(t);boy.head.rotation.set(-.04,.08*sin(q*9),.1*sin(q*7));face_({open:.6,wide:.85,smile:-.8,lid:0,brow:-.6,browY:.9,pupil:.6,...(q<.3?{}:atCam(boy))})}legs()},
 // evening. An empty page and too many books
 home(t,u,len){light('dusk',[0,4,9],16);screens(t,9999,0,1);face.to({on:0});cars.to(t,.2);ter.to(t);clouds.to(t,0);const m=WD('homework',3)-CUT.home;desk.g.visible=true;desk.g.position.set(0,0,10.6);desk.to(u-.2,u-m-.55);
  shoot(t,u,[[0,{x:0,y:4.2,z:10.4,yaw:0,pitch:48,h:8.6,fov:44,roll:5}],[.35,{h:7.8,pitch:44,roll:2}],[m-.35,{y:5,z:9.6,yaw:-15,pitch:15,h:13,fov:48,roll:-3},'io'],[m+.15,{y:5.4,z:9,yaw:-2,pitch:7,h:9.4,roll:2},'io'],[m+.7,{h:9,yaw:3}],[len,{y:8.6,yaw:15,pitch:16,h:27,roll:-4},'io']],{shake:[[m,.4,.3,.3]]});
  put(boy,0,8,0,.12+jump(u,m,.45));const pw=u-m+.08,pT=land(.85);if(pw<0){desk.pencil.position.set(.95,4.3,.75);desk.pencil.rotation.set(-.3,0,-.5+.12*sin(u*14))}else{const f=min(1,pw/pT),r=1-exp(-max(0,pw-pT)*2.6);desk.pencil.position.set(1.0+.5*f+1.1*r,3.45+drop(pw,.85,{e:.42}),.75+.45*f+.35*r);desk.pencil.rotation.set(lerp(-.3,0,f)+r*9,0,lerp(-.5,-PI/2,f)+.35*wob(pw-pT,26,7))}if(u<m-.1){reach(boy,boy.R,V(1.2,4.25,11.15),[1,-.6,0],[0,0,0],true);boy.R.pose(.7);reach(boy,boy.L,on(boy,-.75,-.72,.55),[-1,-.8,.2],[0,0,0],true);boy.L.pose(.6);boy.head.rotation.set(.16,0,.13+.03*sin(u*4));face_({smile:-.6,brow:-.5,browY:.5,...gaze(boy,V(0,3.5,11.2))},'homework')}
  else{reach(boy,boy.R,V(.32,4.35,9.5),[1,-.8,0],[0,0,0],true);aim(boy,boy.R,[-.8,.1,-.5],[0,.6,.8]);boy.R.pose(.95,0);boy.L.to(-1.25,.8+.1*sin(t*16),.75,[-1,-.6,0],[-.4,0,.4]);boy.L.pose(.05);boy.head.rotation.set(-.06,0,.1*sin(u*7));face_({smile:-.5,lid:0,brow:-.6,browY:.95,pupil:.55,...atCam(boy)},'homework')}legs()},
 // midnight again: all of it comes back
 back(t,u,len){const b=WD('raat',4)-CUT.back,q=u-b,R=q<0?0:q*260+40*q*q;light('night',[0,4,9],22);cars.to(t,.2);ter.to(t,q>.1?1.1*exp(-(q-.1)*2):0);clouds.to(t,.9);{const k=q<0?0:sm(q/.4);GR_={sat:lerp(.84,1.2,k),con:lerp(1.18,1.13,k),sh:[-.018,.006,.045],hi:[lerp(-.004,.036,k),.012,lerp(.02,-.02,k)]}}screens(t,R,1,0);face.to({on:q<.02?0:min(1,(q-.02)/.12),smile:1,lid:q<.45?.85-.85*sm((q-.2)/.25):0,ly:.7,look:0});rip.g.visible=q>0;rip.to(R,.8*(1-seg(q,1.1,1.9)),'#5fd8ff',6);
  shoot(t,u,[[0,{x:0,y:4.7,z:9,yaw:-22,pitch:7,h:13.5,fov:50,roll:3}],[b-.75,{y:5.6,yaw:-12,pitch:8,h:17}],[b-.1,{y:9,z:0,yaw:-4,pitch:13,h:42,roll:0},'io'],[b+.9,{y:-10,z:-24,yaw:26,pitch:24,h:215,fov:56,roll:-5},'io'],[len,{yaw:42,pitch:27,h:262,roll:-2}]],{low:-70,drift:.5,shake:[[b,.7,.4,.3]]});
  put(boy,0,10,PI*sm((u-b+.7)/.4)*.96,jump(u,b,.8));if(q<0){rest(t);boy.head.rotation.set(-.25,.2*sin(u*3),0);face_({smile:-.3,browY:.4,lookY:.6})}else{for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*1.15,1.75+.15*sin(t*14+x),.1,[x,-.2,0],[-1.2,0,0]);H.pose(.05)}boy.head.rotation.set(-.3,0,0);face_({open:.5,smile:1.1,browY:.9})}legs()},
 // his phone wakes up too 
 eye(t,u,len){light('night',[0,4,11],14);screens(t,9999,1,0);cars.to(t,.2);ter.to(t);clouds.to(t,1);const b=.95;if(u>b+.1)GR_={hi:[.085,-.016,-.04],sh:[.014,-.008,.03],con:1.18,vig:.36};face.to({on:1,smile:u>b?.35:1,lid:u>b?.3:0,ly:.95,look:0,red:u>b+.1?1:0});
  shoot(t,u,[[0,{x:.9,y:5.0,z:11.6,yaw:163,pitch:9,h:10,fov:46,roll:4}],[.35,{x:1.3,y:5.15,z:12,yaw:172,pitch:5,h:5.6,roll:0},'out'],[b-.12,{h:4.7,yaw:175}],[b+.16,{x:0,y:9.2,z:8,yaw:-5,pitch:3,h:22,fov:52,roll:-3},'io'],[len,{y:9.6,h:20,yaw:-1,roll:1}]],{shake:[[b,.5,.3,.3]]});
  const k=sm((u-b)/.2);put(boy,0,10,0,jump(u,b,.5));hold(lerp(1.45,.8,k),lerp(5.15,3.9,k),lerp(12.1,11.6,k),1,.3*k);phone.show('eye',u);phone.light.color.set('#4fb0ff');phone.light.intensity=10;const w=.05*sin(t*50)*k;boy.L.to(-.55+w,.35,.95,[-1,-.6,.1],[0,0,0]);boy.L.pose(.8);boy.head.rotation.set(-.04,w,.03);boy.g.position.x+=w*.6;face_({open:.35+.1*k,wide:.75,smile:-.6,lid:0,brow:-.65,browY:1,pupil:.5,...(k>.5?atCam(boy):gaze(boy,phone.g.position))});legs()},
 // could you do it?
 ask(t,u,len){light('night',[0,4,9],18);screens(t,9999,1,0);cars.to(t,.2);ter.to(t);clouds.to(t,.9*(1-sm((u-len+.6)/.6)));const l=ST('aap')-CUT.ask,a=END('aap')-CUT.ask-.55,b=a+.45,e=len-.42;face.to({on:1,smile:1,lid:blink(u,1.1),ly:.6,look:.5*sin(u*2.2)});
  shoot(t,u,[[0,{x:0,y:7.0,z:9,yaw:20,pitch:5,h:19,fov:50,roll:3}],[.9,{y:7.6,yaw:6,pitch:4,h:16.5,roll:-2},'out'],[a,{yaw:-10,h:17,roll:1}],[e,{yaw:-16,h:18}],[len,{...HOOK0,h:54},'in']],{low:-10});
  put(boy,0,10,0,jump(u,a,.4)+jump(u,b,.4));const A=u>a&&u<b,B=u>=b;if(A){const x=.1*sin(t*20);boy.L.to(-1.35,1.45+x,.2,[-1,-.3,0],[-1.2,0,0]);boy.R.to(1.35,1.45+x,.2,[1,-.3,0],[-1.2,0,0]);boy.L.pose(.95);boy.R.pose(.95);face_({open:.3,smile:1.1,brow:.35,browY:.3,...atCam(boy)})}else if(B){headGrab(t);face_({open:.5,wide:.85,smile:-1,brow:-.7,browY:.9,lid:.05,pupil:.8,...atCam(boy)})}
  else{pointAt(boy,boy.R,cam.position,1.5,[1,-.8,0]);hip(boy,boy.L);face_({open:.2,smile:.9,brow:.1,browY:.55,...atCam(boy)})}boy.head.rotation.set(-.03,.05*sin(u*4),(A?-.1:B?.1:.06*sin(u*5)));legs();return{a:back((u-a)/.22),b:back((u-b)/.22)}}};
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
const CLOCK={hook:'🌙 12:00 AM',phone:'☀️ 7:00 AM',road:'🚗 9:00 AM',spam:'📩 1:00 PM',bank:'🏦 4:00 PM',home:'📚 7:00 PM',back:'🌙 12:00 AM',eye:'🌙 12:00 AM',ask:''};
window.FRAMES=Math.round(DUR*30);
function words(t,q,h={}){const{s,u}=q,c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';cap.style.top=s==='ask'?'318px':'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const T0=s!=='ask',on=s==='back'&&t>=WD('raat',4)||s==='eye';cnt.innerHTML=on?'AI <b>WAPAS</b> aa gaya 👁️':'1 DIN <b>BINA AI</b> 🤖❌';cnt.style.transform='translateX(-50%)';cnt.style.display=day.style.display=T0?'':'none';day.textContent=s==='back'&&t<WD('raat',2)?'🌙 11:59 PM':CLOCK[s];day.style.transform=`translateX(-50%) scale(${(1+.08*exp(-mod(t,.5)*10)).toFixed(3)})`;blk.style.opacity=0;
  for(const[e,k]of[[qa,h.a],[qb,h.b]]){e.style.display=k>.02?'':'none';e.style.transform=`scale(${((k||0)*(1+.05*exp(-mod(t,.5)*9))).toFixed(3)})`}}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
// ---------- the cover: half of the city glows, half of it is dark, and he stands in between
function coverPose(t){reset();light('night',[0,4,9],22);cars.to(3,.2);clouds.to(0,.9);screens(1,150,0,1);face.to({on:1,lid:.25,smile:-1,red:1,ly:.8});put(boy,0,11,0,0);
  shoot(0,.5,[[0,{x:.1,y:7.3,z:10,yaw:-5,pitch:1,h:14.6,fov:54,roll:-3}],[1,{h:14.6}]],{drift:0,beat:0});headGrab(0);boy.head.rotation.set(-.05,0,.06);face_({open:.6,wide:.85,smile:-.6,lid:0,brow:-.6,browY:.95,pupil:.5,...atCam(boy)});legs();return{}}
window.renderCover=()=>{const t=1,q=at(t);tf=t;pose=coverPose;draw(t);words(t,q,{});pose=shotPose;cap.innerHTML='';cnt.className='big';cnt.style.cssText='top:1500px;transform:translateX(-50%) scale(1.4)';cnt.innerHTML='AI BAND<b>1 DIN ke liye?!</b>';day.style.display='none'};
window.ready=true}
