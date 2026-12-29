// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
import{W}from'./world.js';
export async function direct({r,sc,key,hemi,rim,glow,lamp,T,lip,boy,mum,hero,Z,room,street,horde,rings}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,rad=PI/180,{sin,cos,abs,min,max,floor,exp,tan}=Math;
const cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,seg=(u,a,b)=>cl((u-a)/(b-a));
const mod=(a,b)=>a>=0?a%b:(a%b+b)%b,back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2},out=x=>1-(1-cl(x))**4,bell=(u,a,b)=>sin(seg(u,a,b)*PI);

// ---------- camera: key frames around a point, always floating, with a small zoom bump on every beat (.5 s).
// h is how much height the picture shows at that point. So a change of fov alone keeps the people the same size while everything behind them grows
const cam=new THREE.PerspectiveCamera(40,1080/1920,.1,1600),CH=['x','y','z','yaw','pitch','h','roll','fov'];
const CE={sm,lin:x=>x,out:x=>sm(x**.74),io:x=>x*x*x*(x*(6*x-15)+10),in:x=>x**2.3,back:x=>sm(x)+.13*x*sin(PI*x)**2};
function track(u,K){let a=null,p={fov:34,roll:0,yaw:0,pitch:0};for(const[t,v,e]of K){const n={...p,...v};if(!a||t<=u+1e-6){a=[t,n];p=n;continue}const q=CE[e||'sm'](seg(u,a[0],t)),o={};for(const c of CH)o[c]=lerp(a[1][c],n[c],q);return o}return a[1]}
function shoot(t,u,K,{shake=[],beat=.045,drift=1,low=.5}={}){
  const c=track(u,K),bt=mod(t,.5),p=min(1,bt/.06)*exp(-max(0,bt-.06)*8),d=c.h*(1-beat*p)/2/tan(c.fov*rad/2),k=drift*min(1,c.fov/36);
  const yaw=(c.yaw+k*2.4*sin(t*1.9))*rad,pit=(c.pitch+k*1.2*sin(t*2.7+1))*rad;let sx=0,sy=0,sr=0;
  for(const[a,g,l]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=.42*g*(1-(u-a)/l)**1.5;sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}
  cam.fov=c.fov;cam.aspect=1080/1920;cam.position.set(c.x+sin(yaw)*cos(pit)*d,max(low,c.y+sin(pit)*d),c.z+cos(yaw)*cos(pit)*d);
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*c.h*.085);cam.translateY(sy*c.h*.085);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.userData.d=max(2,d)}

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
const put=(Q,x,z,ry=0,dy=0)=>{Q.g.visible=true;Q.g.position.set(x,(Q===boy?3.15:5.15)+dy,z);Q.g.rotation.set(0,ry,0)};
function plant(w=.42,z=boy.g.position.z){boy.g.updateMatrixWorld(true);const x=boy.g.position.x,l=boy.g.worldToLocal(V(x-w,.29,z)),q=boy.g.worldToLocal(V(x+w,.29,z)),a=-boy.g.rotation.x;boy.FL.to(l.x,l.y,l.z,undefined,[a,0,0]);boy.FR.to(q.x,q.y,q.z,undefined,[a,0,0])}
const kick=(t,k=1)=>{for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*22+(x>0?PI:0);H.to(x*.42,-2.86+.75*k*max(0,sin(a)),.5*k*cos(a))}};

// ---------- light and places
for(const Q of[boy,mum])Q.g.rotation.order='YXZ';      // x is always leaning forward, wherever they face
function inside(t,f=[0,6,0],{k=1,from=[-7,11,17],red=0}={}){const q=room.flick(t);key.color.set('#ffe2bd');key.intensity=1.5*k*(.92+.08*q);key.target.position.set(...f);key.position.set(f[0]+from[0],f[1]+from[1],f[2]+from[2]);hemi.color.set('#a9b6ff');hemi.groundColor.set('#8a4a3c');hemi.intensity=.62*k;
  rim.color.set('#ff8436');rim.intensity=2.4;rim.target.position.set(...f);rim.position.set(f[0]-6,f[1]+13,f[2]-30);glow.position.set(0,8,-6.2);glow.color.set('#ff8a48');glow.intensity=15;lamp.position.set(3.9,3.6,1.4);lamp.intensity=26*q;sc.environmentIntensity=.22;street.g.visible=room.g.visible=true}
function outside(f=[0,5,-30]){key.color.set('#ffd9b0');key.intensity=1.15;key.target.position.set(...f);key.position.set(f[0]-10,f[1]+22,f[2]+26);hemi.color.set('#ff9a6a');hemi.groundColor.set('#5a2c50');hemi.intensity=.95;rim.color.set('#ffb45a');rim.intensity=2.6;rim.target.position.set(...f);rim.position.set(f[0]+8,f[1]+34,f[2]-90);glow.position.set(8.4,5,-24);glow.color.set('#ff7a30');glow.intensity=260;lamp.intensity=0;sc.environmentIntensity=.25;street.g.visible=true}
const CROWD=[[-2.9,-9.4,.3],[3.4,-15,-.4],[-1.4,-20,.1],[6.4,-23,-.7]];      // four of them near the window
function near(t,k=1,o={}){Z.forEach((z,i)=>{const[x,y,r]=CROWD[i],s=o.slide?o.slide[i]:0;z.g.visible=!(o.hide||[]).includes(i);z.g.position.set(x+(i%2?-1:1)*(t*.55)+s,5.15+.1*abs(sin(t*4+i)),y+t*.35);z.g.rotation.set(.1,r+(i%2?-1:1)*.75+.1*sin(t*2+i),0);z.walk(t*.9+i*1.7,.75+.25*sin(i*3),1);z.X.jaw(.35+.2*sin(t*3+i));z.X.ears(.2+.2*sin(t*2+i),t+i);z.X.lids(.25,.4)})}
const clear=o=>abs(o.x)<8&&o.z>-24;      // room for the four big ones
function reset(){for(const p of[boy,mum,hero,...Z])p.g.visible=false;mum.R.end.scale.setScalar(1);boy.L.end.scale.set(SL,1,1);for(const l of rings.L)l.visible=false;room.g.visible=horde.g.visible=true;room.door.visible=false;room.win.visible=true;boy.X.mouth.visible=true;mum.X.glassesTo(0);mum.X.locks.forEach((l,i)=>l.rotation.set(0,0,0));for(const Q of[boy,mum]){Q.g.scale.setScalar(1);Q.head.rotation.set(0,0,0);Q.head.position.set(0,Q.hy,0);Q.L.pose();Q.R.pose()}hero.head.position.set(0,hero.hy,.16);boy.FL.to(-.42,-2.86,0);boy.FR.to(.42,-2.86,0);room.curtain(0,tf,{wind:.45,w:1.4});room.curtain(1,tf,{wind:.3,w:1.45});room.flame.scale.set(.15,.3*(1+.12*sin(tf*19)),.15)}
const MX=1.55,MZ=-1.75,BX=-1.95,BZ=2.5;      // where Mummy and the boy stand
const word=(n,i,a=.16)=>out(seg(tf,WD(n,i)-.04,WD(n,i)+a));
const shh=k=>{const K=lerp(1,1.75,k),p=on(mum,-.12*K,-1.06,1.14);mum.R.end.scale.set(K,K,K);reach(mum,mum.R,p.lerp(V(MX+1.1,6.2,MZ+1.0),1-k),[1,-.75,-.1],[-1.5,0,PI-.06]);mum.R.pose(1,0,1)};      // finger on the lips
const locks=(t,a,k)=>mum.X.locks.forEach((l,i)=>{l.rotation.z=a+.05*sin(t*7+i);l.rotation.x=-.3*k});
// the zombie at the window: up 0..1 how far it has risen, lean 0..1 how far it hangs into the room
function rise(t,up,lean=0,o={}){const h=hero,x=o.x??-1.25;h.g.visible=up>.01;h.g.position.set(x+.08*sin(t*5),lerp(-1.2,5.0,up),lerp(-5.5,-4.55,lean));h.g.rotation.set(lerp(.05,.42,lean),o.ry??.35,.05*sin(t*3));h.head.rotation.set(lerp(.1,-.28,lean)+.05*sin(t*6),(o.hy??.1)+.06*sin(t*4.3),(o.hz??.16)+.05*sin(t*5));h.X.ears(o.ear??.4,t,1.2);h.X.lids(o.lid??.12,o.lid2??.26,o.mad??0);h.X.jaw(o.jaw??.2)}

const SHOT={
// 1. Mummy looks out of the window, then turns to her son
look(t,u,len){inside(t,[0,6.4,0]);street.to(t);near(t);horde.to(t,{skip:clear});const tr=sm(seg(u,.1,.4)),A=WD('awaaz',1),M=WD('awaaz',2);
  shoot(t,u,[[0,{x:-.05,y:7.05,z:-1,yaw:-4,pitch:2,h:13.0,fov:36}],[.12,{h:12.7}],[.45,{x:.55,y:7.35,h:11.0,yaw:4,roll:1.5}],[A+.25,{x:.85,y:7.5,h:9.4,yaw:6,roll:-1}],[M,{h:9.0}],[M+.16,{x:1.0,y:7.65,h:7.1,yaw:0,roll:2},'out'],[len,{h:6.6,yaw:-4,roll:0}]],{shake:[[.36,.25,.25],[M+.02,.4,.3]]});
  put(mum,MX+.35*(1-tr),MZ-.25*(1-tr),lerp(PI+.9,2*PI-.36,tr),.12*bell(u,.1,.42));mum.g.rotation.x=.1*tr;const mo=env('awaaz');locks(t,-.3*bell(u,.16,.62)+.14*bell(u,.5,.9),-1.3*(1-tr));mum.head.rotation.set(lerp(.02,.12,tr)+.05*mo,lerp(.62,-.06,tr),.03*sin(t*9));
  mum.face({open:max(mo,.18*(1-tr)),wide:1.0,smile:-.35,lid:.02,brow:-.35,browY:.95,pupil:.82,...(tr<.5?{lookX:.3,lookY:0}:gaze(mum,V(BX,5.9,BZ+.6)))});
  const c=1-sm(seg(u,.06,.24)),cp=V(3.05,8.0,-2.75);room.curtain(1,t,{wind:.25,w:lerp(1.45,1.9,c),q:[3.0,8.0,-2.9],k:c});if(c>.02)reach(mum,mum.R,cp.clone().lerp(V(MX+1,5.8,MZ+.9),1-c),[.4,-1,-.2],[-.6,0,0]);else mum.R.to(.9,-.2,.6);
  mum.L.to(lerp(-.75,-1.35,tr),lerp(-.35,.55,tr),lerp(.5,1.2,tr),[-1,-.6,0],[-.9,0,0]);mum.L.pose(.05);const f=back(seg(u,A-.12,A+.1));if(f>.02)shh(f);
  put(boy,BX,BZ,PI-.5+.1*sin(t*2));boy.head.rotation.set(-.14,-.12,0);plant();boy.face({});boy.L.to(-.85,-.3,.35);boy.R.to(.85,-.3,.35)},
// 2. out through the window: the street is full of them
street(t,u,len){outside([0,4,-34]);glow.intensity=200;street.to(t);near(t,1,{hide:[2]});horde.to(t,{skip:o=>abs(o.x)<8&&o.z>-24});
  shoot(t,u,[[0,{x:-.6,y:7.6,z:-6,yaw:-3,pitch:2,h:8.4,fov:46}],[.5,{x:-.2,y:5.2,z:-36,yaw:2,pitch:9,h:28,fov:46,roll:-4},'io'],[len,{x:.6,y:5.6,z:-60,yaw:-4,pitch:9.5,h:41,fov:50,roll:2}]],{beat:.03,shake:[[.0,.3,.3]]});room.g.visible=cam.position.z>-3.2},
// 3. behind her a hand, another hand, a head. The camera is where the boy stands
hand(t,u,len){const a=back(seg(u,.02,.13)),b=back(seg(u,.27,.38)),p=sm(seg(u,.42,len-.02));inside(t,[.3,7,-2]);street.to(t);near(t,1,{hide:[0,2]});horde.to(t,{skip:clear});
  shoot(t,u,[[0,{x:.5,y:7.2,z:-1.8,yaw:-6,pitch:-4,h:9.2,fov:38}],[.3,{x:.42,y:6.75,h:8.4,yaw:-8,pitch:-6,roll:2},'out'],[.52,{x:.42,y:6.8,h:8.2}],[len,{x:.38,y:7.4,h:7.8,yaw:-10,pitch:-6,roll:-3}]],{shake:[[.08,.26,.2],[.33,.26,.2]]});
  put(mum,MX,MZ,-.18);mum.g.rotation.x=.08;mum.head.rotation.set(.16,.0,.05+.03*sin(t*4));mum.face({open:.06,smile:.2,lid:.12+.8*blink(u,.55),brow:.25,browY:.35,...atCam(mum)});mum.L.to(-.9,-.3,.3,[-1,-.3,-.3]);shh(1);
  rise(t,.04+.74*p,.15*p,{jaw:.14,lid:.1,lid2:.24,ear:.35+.4*p,hz:.24});for(const[H,x,k]of[[hero.R,-1.75,a],[hero.L,-.3,b]]){const w=V(x,lerp(2.6,4.5,k)+.9*bell(k,.3,1),-4.5);reach(hero,H,w,[x<-1?-1:1,-.2,-1],[lerp(-.9,.12,k),0,0],true);H.pose(lerp(0,.22,sm((k-.8)*5))+.1*sin(t*9+x))}},
// 4. the boy sees it. But he must not make a sound
mmm(t,u,len){inside(t,[BX,5.4,BZ],{from:[5,8,-16],k:1.12});rim.position.set(BX+3,17,BZ+26);rim.color.set('#ffb25a');rim.intensity=1.5;horde.g.visible=street.g.visible=false;room.door.visible=true;room.win.visible=false;const p=sm(seg(u,0,.5)),k=back(seg(u,.02,.16));
  shoot(t,u,[[0,{x:BX,y:5.5,z:BZ,yaw:176,pitch:3,h:7.0,fov:22}],[len,{h:4.8,fov:74,yaw:184,roll:-5},'lin']],{drift:.5,shake:[[.02,.35,.3]]});
  put(boy,BX,BZ,PI+.04);boy.g.position.x+=.03*sin(t*70);boy.head.rotation.set(.02,.03*sin(t*31),.04*sin(t*37));boy.face({open:0,wide:.7,smile:-.6,lid:0,brow:-.52,browY:.3,pupil:lerp(.95,.5,p),lookX:.1,lookY:.35});plant();boy.X.mouth.visible=u<.08;
  for(const[H,x]of[[boy.L,-1],[boy.R,1]]){const q=on(boy,x*.16,-.6,1.1),e=V().copy(boy.g.localToWorld(V(x*1.15,.5,1.0)));if(x<0&&u>.34){const g=back(seg(u,.34,.48));pointL(lerp(-.3,-.74,g),lerp(.95,1.0,g),lerp(1.0,.8,g)+.05*sin(t*38),[-.55,.7,.45],lerp(1,1.5,g))}else{reach(boy,H,e.lerp(q,k),[x,-.7,.1],[-1.2,-x*1.2,x*.3]);H.pose(.12)}}},
// 5. "What happened, beta?" She still does not turn round
kya(t,u,len){const mo=env('kya'),p=sm(seg(u,.1,len));inside(t,[.3,7,-2]);street.to(t);near(t,1,{hide:[0,2]});horde.to(t,{skip:clear});
  shoot(t,u,[[0,{x:.35,y:7.5,z:-1.8,yaw:-8,pitch:-5,h:8.5,fov:34}],[.5,{x:.32,h:8.0,yaw:-6}],[len,{x:.38,y:7.65,h:6.9,yaw:-3,pitch:-6,roll:3},'in']],{shake:[[len-.3,.3,.3]]});
  put(mum,MX,MZ,-.14);mum.g.rotation.x=.1;mum.head.rotation.set(.14,.02,-.2*sm(seg(u,0,.25)));mum.face({open:mo,wide:1.0,smile:.35,lid:.05+.9*blink(u,.62),brow:-.12,browY:.6,...atCam(mum)});const w=sm(seg(u,.02,.25));mum.L.to(lerp(-.9,-1.15,w),lerp(-.3,.35,w),lerp(.3,1.1,w),[-1,-.5,0],[-1.3,-.4,0]);mum.L.pose(.05);mum.R.to(.9,-.3,.3,[1,-.3,-.3]);
  rise(t,1,.2+.8*p,{x:lerp(-1.25,-.85,p),ry:.2,hy:.22,hz:.2-.1*p,jaw:.2+.75*p,lid:.1,lid2:lerp(.24,.1,p),mad:p,ear:.8});reach(hero,hero.R,V(-2.45,4.5,-4.3),[-1,.1,-1],[.12,0,0]);hero.R.pose(.25);const s=V(MX-.74+.04*sin(t*13),lerp(4.9,6.66,sm(seg(u,.1,.6))),MZ-.7+.4*p);reach(hero,hero.L,s,[.6,-1,-.5],[.35+.2*sin(t*9),.5,0]);hero.L.pose(.22+.25*sin(t*10))},
// 6. he cannot hold it any longer
shout(t,u,len){const w=WD('peeche',1)-CUT.shout,mo=env('peeche'),k=back(seg(u,w-.08,w+.1));inside(t,[BX,5.4,BZ],{from:[5,8,-16],k:1.12});rim.position.set(BX+3,17,BZ+26);rim.color.set('#ffb25a');rim.intensity=1.5;horde.g.visible=street.g.visible=false;room.door.visible=true;room.win.visible=false;
  shoot(t,u,[[0,{x:BX,y:5.1,z:BZ,yaw:177,pitch:4,h:7.4,fov:54}],[w-.06,{h:6.9,yaw:179}],[w+.12,{y:5.3,h:5.5,yaw:182,roll:-6,fov:58},'out'],[len,{h:4.9,y:5.25,yaw:184,roll:5}]],{shake:[[.04,.5,.3],[w,.5,.35]]});
  put(boy,BX,BZ,PI+.03,.25*bell(u,w-.05,w+.3));boy.head.rotation.set(-.12*mo,0,.05*sin(t*40)*mo);boy.face({open:min(1.15,mo*1.2),wide:1.15,smile:-.2,lid:0,brow:-.5,browY:.3,pupil:.62,lookX:.05,lookY:.2});plant();
  pointL(lerp(-1.0,-.84,k),lerp(.3,.9,k),lerp(.55,.95,k),[-.55,lerp(.4,.7,k),.45],lerp(1.15,1.65,k));reach(boy,boy.R,on(boy,.66,-.62,.98),[1,-.9,0],[-1.2,-.9,.5]);boy.R.pose(.12);
  rings.L.forEach((l,i)=>{const a=u-w-i*.13;if(a<=0||a>.55)return;l.visible=true;const q=on(boy,0,-.55,1.1+a*5);l.position.copy(q);l.lookAt(cam.position);l.scale.set(1.25+a*5,1.25+a*5,.6);l.material.opacity=.6*sin(seg(a,0,.55)*PI)})},
// 7. the whole street has heard him
turn(t,u,len){outside([0,4,-34]);street.to(t);near(t,1,{hide:[0,1,2,3]});const R=u*150;horde.to(t,{hear:o=>cl((R-(-o.z-10))/26),skip:o=>o.z>-18});room.g.visible=false;
  shoot(t,u,[[0,{x:0,y:4.6,z:-41,yaw:0,pitch:15,h:33,fov:46}],[.62,{y:5,h:31.5,yaw:3,roll:-1.5}],[len,{y:5.6,z:-36,h:24,yaw:-1,roll:1.5}]],{beat:.02,shake:[[.0,.25,.3]]});
  rings.L.forEach((l,i)=>{const a=R-i*16;if(a<=1||a>120)return;l.visible=true;l.position.set(0,7,-8-a);l.rotation.set(0,0,0);l.scale.setScalar(4+a*.16);l.material.opacity=.7*(1-a/120)})},
// 8. and here they come
rush(t,u,len){outside([0,4,-24]);street.to(t);room.g.visible=false;const go=9+u*46;horde.to(t,{hear:()=>1,rush:go,f:V(0,8,2),skip:o=>-o.z<24+go*1.22});
  Z.forEach((z,i)=>{const p=u*1.02+[.0,.1,-.12,.04][i],y=lerp(-36,-6,p);z.g.visible=y<-7.5;z.g.position.set([-3.6,3.5,-1.0,1.7][i]*lerp(1.5,.9,p),5.15+.55*abs(sin(t*13+i*1.4)),y);z.g.rotation.set(.32,.12*sin(t*9+i),0);z.walk(t*3.1+i*1.7,1.15,1.5);z.head.rotation.set(-.3,0,.18*sin(t*12+i));z.X.jaw(.82+.18*sin(t*17+i));z.X.ears(1,t+i);z.X.lids(.14,.14,1)});
  shoot(t,u,[[0,{x:0,y:6.4,z:-26,yaw:0,pitch:5,h:20,fov:50}],[.6,{y:6.8,z:-19,h:15,roll:-4,yaw:3}],[len,{z:-14,h:12,roll:5,yaw:-3}]],{shake:[[.0,1,.6],[.45,1.2,.55]]});
  const p=cl((u-.46)/(len-.52));hero.g.visible=p>0;if(p>0){const f=V(0,0,-1).applyQuaternion(cam.quaternion),d=lerp(13,.42,p**1.35);hero.g.position.set(0,0,0);hero.g.rotation.set(.35,0,.12*sin(t*11));hero.head.rotation.set(-.5,0,.14*sin(t*13));hero.X.jaw(1.02,1.1);hero.X.lids(.14,.14,1);hero.X.ears(1,t);for(const[H,x]of[[hero.L,-1],[hero.R,1]]){H.to(x*1.25,2.3+.25*sin(t*15+x),1.8,[x,-.6,0],[-.9,0,-x*.2]);H.pose(.12,.05,.1)}
    const m=on(hero,0,-.62,.92);hero.g.position.copy(cam.position).addScaledVector(f,d).sub(m)}return{black:sm(seg(u,len-.12,len-.04))}}};

const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
const shotPose=(t,q)=>{reset();const h=SHOT[q.s](t,t-CUT[q.s],q.len)||{};street.clearLens(cam.position);return h};let pose=shotPose;

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
const hf={type:THREE.HalfFloatType},A4=new THREE.WebGLRenderTarget(1080,1920,{...hf,samples:4}),A1=new THREE.WebGLRenderTarget(1080,1920,hf),acc=new THREE.WebGLRenderTarget(1080,1920,hf);
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(5.))*k,1.);}',transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}),fs=new FullScreenQuad(addM);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,hf));comp.addPass(new TexturePass(acc.texture));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.13,.5,1.35));comp.addPass(new OutputPass());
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
  for(let i=0;i<N;i++){pose(lerp(t,t1,N>1?i/(N-1):0),q);if(N>1)cam.setViewOffset(1080,1920,hal(i+1,2),hal(i+1,3),1080,1920);r.setRenderTarget(T4);r.clear();r.render(sc,cam);cam.clearViewOffset();addM.uniforms.t.value=T4.texture;addM.uniforms.k.value=1/N;r.autoClear=false;r.setRenderTarget(acc);fs.render(r);r.autoClear=true}
  r.setRenderTarget(null);comp.render();return{q,N,px}}

// ---------- captions and title
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),day=$('day'),blk=$('blk');
window.FRAMES=Math.round(DUR*30);
function words(t,q,h={}){const{s,u}=q,c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const first=s==='look';cnt.className=first?'big':'';cnt.style.transform=`translateX(-50%) scale(${(first?1+.05*exp(-mod(t,.5)*9):1).toFixed(3)})`;day.style.display=first?'none':'';day.style.transform=`translateX(-50%) scale(${(s==='street'?back(seg(u,.08,.3)):1+.08*exp(-mod(t,.5)*10)).toFixed(3)})`;blk.style.opacity=h.black||0}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
await Promise.all(['900 56px Inter','800 74px Inter','800 46px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
