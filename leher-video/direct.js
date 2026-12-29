// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
import{chappal}from'./characters.js';
export async function direct({r,sc,key,hemi,rim,aqua,T,lip,boy,mum,big,wave,sky,sand,sea,props,palms,crabs}){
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
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*c.h*.085);cam.translateY(sy*c.h*.085);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.userData.d=max(2,d);sky.dome.position.set(cam.position.x,0,cam.position.z)}

// ---------- helpers for acting
const ST=n=>T.lines[n][0],LEN=n=>T.lines[n][1],WD=(n,i)=>ST(n)+T.words[n][i],END=n=>ST(n)+LEN(n),CUT=T.cuts,names=Object.keys(CUT),DUR=T.dur;
let tf=0;const env=(...n)=>max(0,...n.map(k=>lip[k][Math.round((tf-ST(k))*30)]||0));
const gaze=(Q,v)=>{Q.head.updateWorldMatrix(true,false);const q=Q.head.worldToLocal(v.clone()).normalize(),c=x=>max(-.85,min(.85,x));return{lookX:c(q.x/max(.35,q.z)*1.1),lookY:c(q.y/max(.35,q.z)*1.1)}},atCam=Q=>gaze(Q,cam.position);
const blink=(u,...at)=>max(0,...at.map(b=>1-abs(u-b)/.08)),show=(...a)=>a.forEach(o=>o.visible=true);
const shoulder=(Q,H)=>V((H===Q.L?-1:1)*Q.sx,Q.sy,0),toL=(Q,p)=>{Q.g.updateMatrixWorld(true);return Q.g.worldToLocal(p.clone())};
function reach(Q,H,p,pole,rot,st=false){const s=shoulder(Q,H),d=toL(Q,p).sub(s),n=max(.25,d.length()-.2);d.normalize();s.addScaledVector(d,n);H.to(s.x,s.y,s.z,pole,rot,st)}
function pointAt(Q,H,p,len=1.5,pole){const s=shoulder(Q,H),d=toL(Q,p).sub(s).normalize();s.addScaledVector(d,len);H.to(s.x,s.y,s.z,pole);H.end.quaternion.setFromUnitVectors(V(0,0,1),d);H.pose(1,0)}
const PRAY=[[-PI/2,0,PI/2],[-PI/2,0,-PI/2]],pray=(Q,y=.55,z=1.0,x=.1)=>{Q.L.to(-x,y,z,[-1,-.5,0],PRAY[0]);Q.R.to(x,y,z,[1,-.5,0],PRAY[1]);Q.L.pose(0);Q.R.pose(0)};
const hip=(Q,H)=>{const x=H===Q.L?-1:1;H.to(x*.78,-.12,.42,[x,-.1,-.35],[.3,x*1.2,0]);H.pose(.7)},hand=(Q,H)=>{Q.g.updateMatrixWorld(true);return V().setFromMatrixPosition(H.end.matrixWorld)};
const headOf=Q=>Q.head.getWorldPosition(V()),on=(Q,x,y,z)=>{Q.g.updateMatrixWorld(true);return Q.head.localToWorld(V(x,y,z))};
const put=(Q,x,z,ry=0,dy=0)=>{Q.g.visible=true;Q.g.position.set(x,(Q===boy?3.15:5.15)+dy,z);Q.g.rotation.set(0,ry,0)};
function plant(w=.42,z=boy.g.position.z){boy.g.updateMatrixWorld(true);const x=boy.g.position.x,l=boy.g.worldToLocal(V(x-w,.29,z)),q=boy.g.worldToLocal(V(x+w,.29,z)),a=-boy.g.rotation.x;boy.FL.to(l.x,l.y,l.z,undefined,[a,0,0]);boy.FR.to(q.x,q.y,q.z,undefined,[a,0,0])}
const kick=(t,k=1)=>{for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*22+(x>0?PI:0);H.to(x*.42,-2.86+.75*k*max(0,sin(a)),.5*k*cos(a))}};
const duck=(k=1,t=0,lx=0,ly=0)=>{const d=props.duck;d.visible=true;boy.g.updateMatrixWorld(true);d.position.copy(boy.g.localToWorld(V(0,-.92,0)));d.quaternion.copy(boy.g.quaternion);props.duckFace(k,lx,ly,t)};      // his swimming ring: the duck is as scared as he is

// ---------- light and places
const C=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
// k: 0 sunset, 1 in the shadow of the wave. f: the point the light looks at, from: direction it comes from
function light(k=0,f=[0,4,0],from=[-9,14,24],g=1){key.color.copy(C('#fff0dc','#a5e9f5',k));key.intensity=lerp(2.05,1.25,k)*g;hemi.color.copy(C('#ffd9c8','#8fdff0',k));hemi.groundColor.copy(C('#c98f5a','#3c8ea0',k));hemi.intensity=lerp(.62,.72,k);rim.color.copy(C('#ff9a50','#7ff0ff',k));rim.intensity=lerp(2.2,1.1,k);
  key.target.position.set(...f);key.position.set(f[0]+from[0],f[1]+from[1],f[2]+from[2]);rim.target.position.set(...f);rim.position.set(f[0]+14,f[1]+18,f[2]-(from[2]>0?40:-40));sc.environmentIntensity=lerp(.3,.22,k);sky.tint(k*.42)}
const SUN=[30,72,-450,17],sunAt=(x,y,z,s)=>{sky.sun.visible=true;sky.sun.position.set(x,y,z);sky.sun.scale.setScalar(s);sky.sun.lookAt(cam.position)},sun0=()=>sunAt(...SUN);
const WV=(t,z,o={},k={})=>{wave.g.visible=true;wave.g.position.set(k.x||0,k.y||0,z);wave.g.rotation.y=k.ry||0;Object.assign(wave.k,{eyes:0,tails:0,big:1,arms:0,q:4.3},k);wave.set(t,o)};
for(const Q of[boy,mum,big.Q])Q.g.rotation.order='YXZ';      // x is always leaning forward, wherever they face
function dress(t,back=false,fallen=false){sand.back.visible=back;sea.path.visible=!wave.g.visible;props.umb.position.set(9.2,0,-8);props.crate.position.set(4.9,0,.7);props.castle.position.set(-5.7,0,3.4);props.cart.position.set(-13,0,-6);props.flag.rotation.y=.3*sin(t*5);[[-10.5,-9,1.05,.1],[12.5,-11,.95,-.12],[-17,20,1.15,.05],[15,26,.9,-.05],[-4,42,1,.1]].forEach(([x,z,k,l],i)=>{const p=palms[i];p.g.visible=i<2||back;p.g.position.set(x,sand.y(x,z)-.1,z);p.g.rotation.set(0,i*1.3,0);p.g.scale.setScalar(k);p.pose(t+i,{lean:l})});if(fallen){props.chair.position.set(8.6,.25,4.4);props.chair.rotation.set(-1.42,-.5,0)}}
function reset(){props.reset();wave.arms.forEach((A,i)=>{A.end.scale.set(i?1:-1,1,1);A.g.visible=true;A.g.scale.setScalar(1)});wave.reset();wave.g.visible=false;big.reset();sky.reset();mum.sit(false);mum.X.glassesTo(0);mum.g.visible=boy.g.visible=false;for(const c of crabs){c.g.visible=false;c.g.rotation.set(0,0,0);c.g.scale.setScalar(1)}shoe.visible=false;aqua.intensity=0;mum.R.end.scale.setScalar(1);for(const Q of[boy,mum]){Q.g.scale.setScalar(1);Q.head.rotation.set(0,0,0);Q.head.position.set(0,Q.hy,0)}boy.FL.to(-.42,-2.86,0);boy.FR.to(.42,-2.86,0)}
const shoe=chappal();shoe.traverse(o=>o.castShadow=true);sc.add(shoe);

// Mummy in her chair with her phone: nothing on this beach can take her eyes off it
function lounge(t,mo=0,o={}){const M=mum.g;M.visible=true;M.position.set(1.7,3.35,.05);M.rotation.set(-.16,-.06+.02*sin(t*1.3),0);mum.sit(true);props.chair.position.set(1.7,0,.05);
  mum.head.rotation.set(.2+(o.nod||0)+.03*sin(t*2.1),(o.turn||0)+.04*sin(t*1.7),.04*sin(t*1.1)+(o.tilt||0));M.updateMatrixWorld(true);const f=props.phone,p=M.localToWorld(V(-.03,.5,1.95));f.visible=true;f.position.copy(p);f.rotation.set(-.66,PI,0);
  const s=.06*abs(sin(t*PI*2));mum.L.to(-.55,.24,1.74,[-1,-.5,0],[-.5,0,0]);mum.L.pose(.5,.35,.45);if(!o.free){mum.R.to(.55,.3+s,1.76,[1,-.5,0],[-.5,0,0]);mum.R.pose(.5,.35,.45)}
  mum.face({open:mo,wide:1.05,smile:1,teeth:1,lid:.3+.7*blink(mod(t,2.3),1.1),lookX:.12*sin(t*3),lookY:-.62,brow:-.1,browY:.4,...o.face})}
// the boy in panic
function panic(t,mo,x,z,ry,o={}){put(boy,x,z,ry,.2*abs(sin(t*PI*4))*(o.hop??1));boy.head.rotation.set(-.05+.03*sin(t*21),o.turn||0,.05*sin(t*17));plant();boy.face({open:max(o.grin??.32,mo),wide:1.08,smile:-.45,lid:0,brow:-.55,browY:.95,pupil:.74,...o.face});duck(1,t,o.dx||0,.5)}
const word=(n,i,a=.16)=>out(seg(tf,WD(n,i)-.04,WD(n,i)+a));

const SHOT={
// 1. everything is clear in the first picture: she smiles at her phone, he points, the wave is already there. The lens pulls the wave up behind them
hook(t,u,len){const p=sm(u/len);light(0);dress(t);sea.to(t,-.1-.55*p);WV(t,-300+44*p,{H:lerp(50,68,out(u/len*.9))});
  shoot(t,u,[[0,{x:-.1,y:9.1,z:.6,yaw:0,pitch:-4,h:18.8,fov:25}],[.5,{h:17,fov:20.5,yaw:3,y:8.7},'io'],[1.0,{h:15.8,fov:16.5,yaw:-2,y:8.4},'io'],[len,{h:14.6,fov:13.4,yaw:2,y:8.1},'io']],{drift:.7});sun0();
  lounge(t,.1*abs(sin(t*9)),{turn:-.05});panic(t,env('kya'),-2.15,1.4,.12,{turn:.42-.3*word('kya',2),dx:-.8});
  pointAt(boy,boy.L,V(-8,13.5+1.6*sin(t*20),-3.5),1.24);reach(boy,boy.R,V(.05+.12*sin(t*24),4.2,1.7),[.4,-1,.2],[0,.6,0]);boy.R.pose(.6);boy.face({open:max(.35,env('kya')),wide:1.1,smile:-.45,lid:0,brow:-.55,browY:.95,pupil:.74,lookX:.55-1.2*bell(t,WD('kya',2)-.05,END('kya')),lookY:.15});props.sweat(boy,t,1)},
// 2. she does not even look up. Behind her a palm pulls out its roots and runs
samun(t,u,len){light(0);dress(t);sea.to(t,-.95);WV(t,-232+16*u/len,{H:66});shoot(t,u,[[0,{x:1.2,y:6.5,z:.6,yaw:-17,pitch:-3,h:13.4,fov:25}],[.3,{h:11.4,yaw:-9},'out'],[.75,{h:10.6,yaw:-3,x:1.4}],[len,{h:9.6,yaw:5,fov:21}]]);sun0();
  lounge(t,env('samun'),{tilt:-.06*word('samun',1),face:{browY:.4+.5*word('samun',0)}});const q=seg(u,.02,len),P=palms[4];P.g.visible=true;P.g.position.set(lerp(-11,11,q),sand.y(0,-27),-27);P.g.rotation.set(0,PI/2,0);P.g.scale.setScalar(.72);P.pose(t,{run:1,lean:-.35})},
// 3. the wave comes closer, the crabs have packed
paas(t,u,len){const p=u/len;light(0);dress(t);sea.to(t,-1.3);WV(t,-196+62*p,{H:66});shoot(t,u,[[0,{x:-1.9,y:5.5,z:1.4,yaw:12,pitch:-6,h:8.6,fov:38}],[.4,{h:12.4,y:5.9,yaw:6,x:-2.1},'out'],[1.0,{h:13.2,y:6.1,yaw:-3}],[len,{h:13.8,y:6.4,yaw:-9}]],{shake:[[.02,.7,.3]]});sun0();
  panic(t,env('paas'),-1.9,1.6,.1,{turn:.1*sin(t*9),dx:.3*sin(t*12)});boy.face({open:max(.35,env('paas')),wide:1.1,smile:-.45,lid:0,brow:-.6,browY:1,pupil:.7,...atCam(boy)});const w=sin(t*19);boy.L.to(-1.35,1.55+.25*w,.1);boy.R.to(1.35,1.55-.25*w,.1);boy.L.pose(.05);boy.R.pose(.05);props.sweat(boy,t,1);lounge(t,.05);
  crabs.forEach((c,i)=>{const z=lerp([-9,-22,-10][i],[8.5,12,16][i],p);c.g.visible=true;c.g.position.set([-4.15,.35,4.7][i]+.25*sin(t*7+i),sand.y(0,z),z);c.g.scale.setScalar(1.15);c.pose(t+i*.3,{run:1,up:i===2?1:.6,look:[0,-.3]})})},
// 4. half a namaste, still no look. The coconut cart leaves by itself
nam(t,u,len){light(0);dress(t);sea.to(t,-1.3);WV(t,-138+12*u/len,{H:66});shoot(t,u,[[0,{x:.4,y:6.2,z:.8,yaw:20,pitch:-4,h:13.8,fov:30}],[.3,{h:11.9,yaw:13},'out'],[len,{h:10.7,yaw:3,x:.7}]]);sun0();
  const k=word('nam',1,.2);lounge(t,env('nam'),{free:true,tilt:.07*k,face:{lid:.3,browY:.7}});mum.R.to(lerp(.55,1.12,k),lerp(.3,1.42,k)+.07*sin(t*12)*k,lerp(1.76,1.2,k),[1,-.8,-.1],[lerp(-.5,-1.5,k),0,-1.4*k]);mum.R.pose(lerp(.5,0,k));
  put(boy,-2.35,1.5,.75);boy.head.rotation.set(.02,.25,.1*sin(t*9));plant();boy.face({open:.2,smile:-.7,lid:.05,brow:-.35,browY:.8+.5*k,pupil:.85,lookX:.5,lookY:.2});boy.L.to(-.95,-.2,.35);boy.R.to(.95,-.2,.35);duck(.6,t,.6,.3);
  const q=seg(u,.05,len),c=props.cart;c.position.set(lerp(12,-14,q),sand.y(0,-19)+.18*abs(sin(t*16)),-19);c.rotation.z=.05*sin(t*18);props.wheels.forEach(w=>w.rotation.z=26*q)},
// 5. he bows to a wall of water
bow(t,u,len){light(.35,[-2,5,-10],[16,16,20]);dress(t);sea.to(t,-1.2);WV(t,-60+3*u/len,{H:46},{});props.umb.visible=props.cart.visible=palms[0].g.visible=palms[1].g.visible=false;shoot(t,u,[[0,{x:-1.7,y:7.6,z:-11.4,yaw:74,pitch:-10,h:16.5,fov:60}],[len,{h:12.4,yaw:88,y:6.6,z:-10.4}]],{shake:[[0,.5,.7]]});sun0();
  put(boy,-2,-9.6,PI-.6);const b=sm(seg(u,.1,.4));boy.g.rotation.x=.28*b;boy.head.rotation.set(.2*b,0,.05*sin(t*40));plant();pray(boy,.86,.9,.1);boy.face({open:.3,smile:-.9,lid:.5*b,brow:-.6,browY:.8,pupil:.7});duck(1,t,0,.8);props.sweat(boy,t,1)},
// 6. how big? The camera flies back and up until the ship on top looks like a toy
badi(t,u,len){const p=u/len;light(.1,[-1,4,-2]);dress(t);props.cart.visible=false;sea.to(t,-1.2);WV(t,-118+16*p,{H:69});const a=max(.35,WD('badi',2)-CUT.badi-.1),b=WD('badi',3)-CUT.badi;
  shoot(t,u,[[0,{x:-1.9,y:5.5,z:1.4,yaw:-12,pitch:-5,h:7.8,fov:40}],[a,{h:8.8,yaw:-6}],[b+.3,{x:-.6,y:22.5,z:-6,h:48,fov:50,yaw:4,pitch:-13},'io'],[len,{h:51,y:23.8,yaw:8}]],{shake:[[b,.8,.4]]});sun0();
  const k=word('badi',2,.3),k2=word('badi',3,.2);panic(t,env('badi'),-1.9,1.4,.05,{hop:.6});boy.face({open:max(.35,env('badi')),wide:1.12,smile:-.45,lid:0,brow:-.6,browY:1,pupil:.7,...atCam(boy)});for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*lerp(.6,1.9,k),lerp(.3,.9,k)+1.1*k2,lerp(.8,.15,k),undefined,[0,0,0]);H.pose(0)}props.sweat(boy,t,1);lounge(t,.05);
  const s=props.ship,q=wave.pt(-3,8.9);s.visible=true;s.position.set(wave.g.position.x+q.x,q.y+1.6,wave.g.position.z+q.z+2);s.scale.setScalar(2.5);s.rotation.set(0,.25,.16*sin(t*7))},
// 7. the water in her coconut shakes, she does not
pair(t,u,len){light(.18);dress(t);sea.to(t,-.9);WV(t,-84+8*u/len,{H:66});shoot(t,u,[[0,{x:3.2,y:4.7,z:1,yaw:25,pitch:3,h:8.6,fov:36}],[.3,{h:8.0,yaw:19},'out'],[len,{h:9.8,yaw:6,x:2.2,y:5.5}]],{shake:[[.0,.7,.25],[.5,.9,.3]]});sun0();
  const k=word('pair',1,.2);lounge(t,env('pair'),{free:true,tilt:-.05*k,face:{browY:.6}});mum.R.to(lerp(.55,1.25,k),lerp(.3,.2,k)+.12*sin(t*13)*k,lerp(1.76,1.1,k),[1,-.4,-.2]);if(k>.05)mum.R.end.quaternion.setFromUnitVectors(V(0,0,1),V(-.1,-.75,.65).normalize());mum.R.pose(lerp(.5,1,k),lerp(.35,0,k));
  const b=mod(t,.5)/.5;props.crate.position.y=.05*exp(-b*8)*sin(b*60);props.ripple.forEach((m,i)=>{const q=mod(b+i*.5,1);m.scale.setScalar(.22*(.15+.95*q));m.material.opacity=.9*(1-q)});
  const um=props.umb,j=seg(u,.05,.9);um.position.set(lerp(9.2,17,j),1.5*abs(sin(j*PI*3)),-8);um.rotation.z=-.25*sin(j*PI*3)},
// 8. he touches her feet, she gives him her blessing
touch(t,u,len){const p=u/len,x=-1.2,z=-9;light(lerp(.4,.75,sm(p)),[x,5,z],[17,14,14]);dress(t);sea.to(t,-.6);WV(t,z-2.6-29,{H:58,c:1,fs:.5,fx:.35,lim:z-1.2},{arms:1});props.umb.visible=palms[1].g.visible=props.cart.visible=false;palms[0].g.position.set(-15,sand.y(-15,-4)-.1,-4.4);
  const b=sm(seg(u,.02,.22)),e=sm(seg(u,.44,.66));shoot(t,u,[[0,{x:x,y:4.6,z:z-.9,yaw:84,pitch:2,h:10.4,fov:46}],[.5,{h:10.2,y:5.4,yaw:92,z:z-.6},'out'],[.74,{h:9.2,y:6.0,yaw:90}],[1.04,{h:10.4,y:6.3,yaw:88}],[len,{y:15,h:22,yaw:58,pitch:-13,fov:60},'io']],{shake:[]});
  put(boy,x,z,PI);const l=1.15*b*(1-e);boy.g.position.y=3.15-.55*b*(1-e);boy.g.position.z=z+.35*b*(1-e);boy.g.rotation.x=l;plant(.42,z);boy.head.rotation.set(lerp(-.5*b,-.62,e),0,.04*sin(t*31));const f=V(x+.35,.75,z-2.0);if(b>.05&&e<.95){reach(boy,boy.R,f,[1,-.4,0],[.4,0,0],true);reach(boy,boy.L,f.clone().add(V(-.7,0,0)),[-1,-.4,0],[.4,0,0],true)}else for(const[H,s]of[[boy.L,-1],[boy.R,1]])H.to(s*.95,-.2,.4);
  props.splash(V(x+.1,.8,z-2.1),seg(u,.2,.7),2.2,1.1);
  // a hand of water comes out of the wall and pats his head, twice: his head goes down a little each time
  const A=wave.arms[1],G=wave.arms[0].g,AS=4.2;G.visible=false;A.g.visible=true;const up=sm(seg(u,.4,.64))*(1-sm(seg(u,1.1,1.26))),pt=seg(u,.64,1.12),pat=.75*abs(sin(pt*PI*2)),dn=pt>0&&pt<1?1-pat/.75:0;boy.head.position.y=boy.hy-.2*dn;
  boy.face({open:.25+.35*e*(1-dn),smile:lerp(-.7,.6,e),lid:.3*(1-e)+.75*dn*e,brow:-.5,browY:.8,pupil:lerp(.7,1,e),lookX:0,lookY:.3+.5*e});duck(1-.6*e,t,0,.6);
  const h=on(boy,0,1.3,0),w=wave.g.worldToLocal(h.clone().add(V(.25,.66+pat+(1-up)*6,-2.0-(1-up)*5))),rt=wave.g.worldToLocal(V(x+.8,10.5,z-9));A.g.position.copy(rt);A.g.scale.setScalar(AS);const o=w.sub(rt).divideScalar(AS);A.to(o.x,o.y,o.z,[.2,1,.2],[.3,0,-.75],true);for(const m of[A.u,A.f]){m.scale.x*=.66;m.scale.z*=.66}A.end.scale.set(1.35,1.35,1.35);A.pose(.1);A.g.scale.setScalar(AS*max(.01,min(1,up*3)))},
// 9. only one thing can shock her
net(t,u,len){const k=sm(seg(u,0,.35));light(lerp(.55,.9,k),[1.7,5,0]);dress(t);sea.to(t,-.4);WV(t,-46,{H:62,fs:.5,fx:.35,lim:-3},{});props.shadow(12,.5*k);const s=WD('net',1)-CUT.net;shoot(t,u,[[0,{x:1.7,y:6.2,z:.8,yaw:-8,pitch:-2,h:8.2,fov:40}],[s,{h:7.4,yaw:4}],[s+.35,{h:12.4,y:7.6,yaw:12,pitch:-6},'back'],[len,{h:13.2,y:8,yaw:22}]],{shake:[[.03,.8,.25],[s+.8,.6,.25]]});
  const a=sm(seg(u,s-.05,s+.22)),mo=env('net');lounge(t,mo,{free:true,nod:lerp(.05,-.42,a),face:{lid:0,lookX:0,lookY:lerp(-.6,.7,a),smile:-.5,brow:-.35,browY:1.2,pupil:.62,wide:1.1,open:max(.2,mo)}});props.net(true);
  if(a>.01){const sw=.75*sin((u-s)*9),p=V(lerp(1.7,3.25,a)+sw*a,lerp(3.9,9.5,a),lerp(2,1.3,a));props.phone.position.copy(p);props.phone.rotation.set(lerp(-.66,.2,a),PI,-.25*sw);reach(mum,mum.R,p.clone().add(V(0,-.95,.05)),[1,-.3,0],[-1.2,0,0],true);mum.R.pose(.6);mum.L.to(lerp(-.55,-1.02,a),lerp(.24,2.55,a),lerp(1.74,1.0,a),[-1,-.6,0],[lerp(-.5,-1.3,a),0,1.2*a]);mum.L.pose(lerp(.5,.1,a))}else{mum.R.to(.55,.3,1.76,[1,-.5,0],[-.5,0,0]);mum.R.pose(.5,.35,.45)}
  const f=props.fish,q=u-s-.55;if(q>0){f.visible=true;const h=on(mum,0,1.25,.1),y=q<.25?lerp(16,h.y,(q/.25)**2):h.y+1.5*abs(sin((q-.25)*10))*exp(-(q-.25)*3);f.position.set(h.x+max(0,q-.25)*.7,y,h.z+.2);f.rotation.set(0,-.6,.5*sin(t*30));f.scale.setScalar(1.3)}
  put(boy,-2.3,.6,.9);boy.head.rotation.set(-.35,.1,.04*sin(t*40));plant();boy.face({open:.5,smile:-.6,lid:0,brow:-.6,browY:1,pupil:.6,lookX:.2,lookY:.75});boy.L.to(-.3,1.35,.9,[-1,-.5,0],[-.6,.4,0]);boy.R.to(.3,1.35,.9,[1,-.5,0],[-.6,-.4,0]);duck(1,t,0,.9)},
// 10. silence. The wall opens its eyes
stare(t,u,len){light(.85,[0,5,-3],[-10,14,20],.8);dress(t,false,true);sea.to(t,-.4);const e1=back(seg(u,.32,.44)),bl=blink(u,.86,1.02);WV(t*.35,-52,{H:62,fs:.5,fx:.4,lim:-8,sp:.2},{eyes:e1,q:3.25,big:1.15});wave.fc.face({open:.12,wide:.8,smile:-.2,lid:max(.04,bl),brow:-.15,browY:.5,lookX:.12,lookY:-.75,pupil:.85});
  shoot(t,u,[[0,{x:.6,y:12.5,z:-3,yaw:7,pitch:-9,h:25,fov:50}],[.3,{h:26,y:14}],[len,{h:23.5,y:14.6,yaw:2}]],{beat:0,drift:.7});put(mum,.9,-3.2,PI);mum.head.rotation.x=-.42*sm(seg(u,.05,.35));mum.face({open:.2,smile:-.3,lid:0});const p=V(1.6,11.6,-4.4);props.net(true);props.phone.visible=true;props.phone.position.copy(p);props.phone.rotation.set(-.1,0,.1);reach(mum,mum.L,p.clone().add(V(0,-.95,.1)),[-1,-.4,0],[-1.2,0,0],true);mum.L.pose(.6);mum.R.to(.95,-.3,.2);mum.R.pose(.2);
  put(boy,-1.15,-2.6,PI-.35);boy.head.rotation.set(-.4,-.1,.04*sin(t*44));plant();boy.R.to(.95,.55,.45);boy.L.to(-.9,.3,.4);duck(1,t,0,.9)},
// 11. seen by the wave: she brakes hard
ruko(t,u,len){light(.35,[1,6,-3],[-8,15,-24]);dress(t,true,true);sea.to(t,-.2);const b=u<.3?0:.1*exp(-(u-.3)*6)*sin((u-.3)*34);
  shoot(t,u,[[0,{x:.6,y:9.2,z:-3,yaw:186,pitch:26,h:30,fov:58}],[.26,{h:10.6,y:8.1,yaw:180,pitch:13},'in'],[.36,{h:11.6},'out'],[len,{h:10.9,yaw:176}]],{shake:[[.26,1.5,.35]],beat:.02});put(mum,.9,-3.2,PI);mum.head.rotation.set(-.12,.04,.04*sin(t*30)*env('ruko'));mum.face({open:env('ruko')*1.1,wide:1.15,smile:-.4,lid:.05,brow:.6,browY:.2,...gaze(mum,cam.position)});
  const st=back(seg(u,.02,.2));mum.R.to(lerp(.95,.95,st),lerp(-.2,2.0,st),lerp(.4,1.5,st),[1,-.5,0],[-1.45*st,0,0],true);mum.R.pose(0);mum.R.end.scale.set(1+1.1*st,1+1.1*st,1+1.5*st);hip(mum,mum.L);put(boy,2.7,-.9,PI+.35);boy.head.rotation.set(-.2,.1,0);plant();boy.face({open:.55,smile:-.4,lid:0,brow:-.6,browY:1,pupil:.65,...gaze(boy,cam.position)});boy.R.to(.6,.5,1.0);boy.L.to(-.6,.5,1.0);duck(1,t,0,.7)},
// 12. a scolding is a scolding
dho(t,u,len){light(.3,[1,6,-3],[-8,15,-24]);dress(t,true,true);sea.to(t,-.2);const a=word('dho',1,.14),b=word('dho',2,.14),mo=env('dho');shoot(t,u,[[0,{x:.9,y:8.1,z:-3,yaw:176,pitch:5,h:9.4,fov:36}],[.4,{h:8.2,yaw:184}],[len,{h:7.3,yaw:189,y:8.2}]]);
  put(mum,.9,-3.2,PI);mum.g.rotation.x=.09*mo;mum.head.rotation.set(.02,.05*sin(t*7),.06*sin(t*12)*mo);mum.face({open:mo*1.1,wide:1.12,smile:-.35,lid:.04,brow:.6,browY:.25+.3*mo,...gaze(mum,cam.position)});hip(mum,mum.L);const w=sin(t*15);mum.R.to(lerp(.9,.55,b)+.18*w,lerp(1.75,1.35,b)+.1*w,1.15,[1,-.6,0],[-1.2,0,.25*w]);mum.R.pose(lerp(1,.1,a*(1-b)),0,lerp(1,.1,a*(1-b)));
  put(boy,3.3,.2,PI+.3);boy.head.rotation.set(-.1,.2,0);plant();boy.face({open:.3,smile:.2,lid:0,brow:-.4,browY:1,pupil:.8,...gaze(boy,cam.position)});boy.R.to(.6,.5,1.0);boy.L.to(-.6,.5,1.0);duck(.6,t,0,.5)},
dhob(t,u,len){light(.3,[0,8,-10],[-12,18,22]);dress(t,false,true);sea.to(t,-.2);const p=sm(u/len),mo=env('dho'),tr=.12*sin(t*46);WV(t,-48-4*p,{H:lerp(52,34,p),c:lerp(.9,.2,p),fs:.6,fx:.4,lim:-14,sp:.4,b:lerp(.6,.35,p)},{eyes:1,tails:sm(seg(u,.1,.4)),q:4,big:1.25,x:-2+.4*sin(t*50)*p});wave.fc.face({open:.18+.1*abs(sin(t*30)),wide:1.1,smile:-.9,lid:.02,brow:-.5,browY:1,lookX:.2,lookY:-.6,pupil:1.12});wave.fc.tears(t,.6*p);
  shoot(t,u,[[0,{x:.2,y:12.6,z:-6,yaw:5,pitch:-6,h:21.5,fov:48}],[len,{h:18.6,yaw:-3,y:11.8}]],{shake:[[.02,.6,.3]]});sun0();put(mum,2.7,-3.4,PI-.15);mum.g.rotation.x=.09*mo;mum.head.rotation.set(-.25,0,.07*sin(t*13)*mo);hip(mum,mum.L);const w=sin(t*15);mum.R.to(.95+.25*w,1.95,1.0,[1,-.5,0],[-.9,0,.25*w]);mum.R.pose(1,0)},
// 13. a very small voice for so much water
sorry(t,u,len){light(.05,[0,5,-4],[-10,16,22]);dress(t,false,true);sea.to(t,-.05);const p=back(seg(u,0,.34)),mo=env('sorry'),H=lerp(30,12.5,p);WV(t,lerp(-40,-13.5,p),{H,c:0,w:.62,b:.05,fs:1.1,fx:.12,lim:-1,sp:.15},{eyes:1,tails:1,q:4.0,big:1.45,arms:1,x:-1.9+.1*sin(t*44)*(1-seg(u,.3,.5))});wave.fc.face({open:mo*.9,wide:.85,smile:-.5,lid:.04+.96*blink(u,.36,1.05),brow:-.55,browY:.9,lookX:.5,lookY:.05,pupil:1.2});wave.fc.tears(t,.9);
  shoot(t,u,[[0,{x:-.6,y:8.2,z:-6,yaw:-14,pitch:-3,h:18.5,fov:36}],[.35,{h:16,yaw:-8,y:7.7},'out'],[len,{h:15.2,yaw:-2,x:-1.2,y:7.6}]]);sun0();
  put(mum,3.0,-3.6,PI+.75);mum.head.rotation.set(.05,.1,.02);mum.L.to(-.35,.35,.95,[-1,-.6,0],[0,1.1,0]);mum.R.to(.35,.35,.95,[1,-.6,0],[0,-1.1,0]);
  // she holds her ears, as every child does here
  wave.arms.forEach((A,i)=>{const s=i?1:-1,S0=H*.27;A.g.visible=true;const e=wave.pt(s*H*.275,4.1),r0=wave.pt(s*H*.4,2.0);A.g.position.copy(r0);A.g.scale.setScalar(S0);const o=e.clone().add(V(0,0,.05*H)).sub(r0).divideScalar(S0);A.to(o.x,o.y,o.z,[s,-.2,.3],[-.3,-s*1.2,0],true);A.pose(.8,.5,.6)})},
// 14. and off she goes on tiptoe
flee(t,u,len){const p=sm(seg(u,.05,len));light(0,[0,5,0]);dress(t,false,true);sea.to(t,0);const H=11;WV(t,lerp(-15,-74,p**1.3),{H,c:0,w:.62,b:.05,fs:1.1,fx:.12,sp:.3},{eyes:1,tails:1,q:4,big:1.45,x:-4.5+.7*sin(t*17),y:.9*abs(sin(t*17))});wave.body.rotation.z=.12*sin(t*17);wave.fc.face({open:.2,smile:-.4,lid:.05,brow:-.5,browY:.8,lookX:.7,lookY:.1,pupil:1.1});wave.fc.tears(t,.6);
  shoot(t,u,[[0,{x:.4,y:7.4,z:0,yaw:-6,pitch:-1,h:16,fov:34}],[len,{h:14.4,yaw:3,x:.2,y:7.3}]]);sun0();const tr=sm(seg(u,.05,.4));put(mum,1.8,.2,lerp(PI*.75,.05,tr));mum.X.glassesTo(back(seg(u,.42,.62)));mum.head.rotation.set(.02,0,.05*sin(t*6));mum.face({open:.15,smile:1.1,lid:.12,browY:.4,...atCam(mum)});const w=sin(t*25)*(1-sm(seg(u,.4,.55)));mum.L.to(-.22,.3+.16*w,1.15,[-1,-.6,0],[-.2,.9,0]);mum.R.to(.22,.3-.16*w,1.15,[1,-.6,0],[-.2,-.9,0]);
  put(boy,-2.1,1.2,.05,.55*abs(sin(u*PI*3.2)));boy.head.rotation.set(-.1,0,.1*sin(t*14));plant(.42);boy.face({open:.75,smile:1,lid:.05,browY:.8,...atCam(boy)});boy.L.to(-1.15,1.75,.2);boy.R.to(1.15,1.75,.2);duck(0,t);crabs.forEach((c,i)=>{c.g.visible=i!==1;c.g.position.set([-4.3,0,4.6][i],0,2.8);c.pose(t+i,{run:.5,up:1.3})})},
// 15. that is no sun
suraj(t,u,len){const w=WD('suraj',1)-CUT.suraj,s=WD('suraj',2)-CUT.suraj,e=END('suraj')-CUT.suraj,p=sm(seg(u,w-.1,e+.1));light(.12*p,[0,5,2]);dress(t,false,true);sea.to(t,.02);const k=30,y=54,z=-400;
  shoot(t,u,[[0,{x:-.6,y:6.8,z:1.5,yaw:2,pitch:-1.6,h:13.6,fov:32}],[w,{h:12.8,fov:27}],[e,{h:12.2,fov:9.6,x:.5,y:6.9,yaw:0,pitch:-3.4},'io'],[len,{h:11.6,fov:9.2}]],{drift:.35,shake:[[.35,.25,.5],[e-.1,.35,.6]]});sunAt(0,y,z+.95*k,lerp(17,14,p));
  const o=back(seg(u,e-.02,e+.16));if(o>.02){big.g.visible=true;big.g.scale.setScalar(k);big.g.position.set(0,y-3.71*k,z);big.plane.constant=-1e5;big.Q.face({lid:max(0,1-1.0*o),brow:.5,browY:.2,lookX:-.1,lookY:-.5,smile:-.5});}
  put(boy,-1.75,1.6,lerp(.25,.7,sm(seg(u,w-.15,w+.15))));boy.head.rotation.set(-.04,.1,.03*sin(t*9));plant();const mo=env('suraj');boy.face({open:mo,wide:1.05,smile:-.4,lid:.02,brow:-.45,browY:.9,pupil:lerp(.95,.7,p),lookX:lerp(.2,.75,p),lookY:.25});const g=sm(seg(u,s-.15,s+.05));if(g>.01){pointAt(boy,boy.R,V(6,9.5,-9),1.24)}else boy.R.to(.95,-.2,.35);boy.L.to(-.95,-.2,.35);duck(p,t,.5,.5);
  put(mum,2.6,.9,-.35);mum.X.glassesTo(1);mum.head.rotation.set(.05,-.25,0);mum.face({open:.1,smile:.7,lid:.1,lookX:-.6,lookY:-.1,browY:.5});hip(mum,mum.L);mum.R.to(.95,-.3,.2);if(u>e-.35)mum.g.visible=true},
// 16. the wave has brought her Mummy
beti(t,u,len){const v=ST('beti')-CUT.beti,p=out(seg(u,.05,v+.05)),mo=env('beti');light(.4,[0,6,0],[-10,16,22]);dress(t,false,true);sea.to(t,.05);const k=30,z=-240,y0=-22;const lean=.16*word('beti',3,.25);
  shoot(t,u,[[0,{x:0,y:15,z:0,yaw:-2,pitch:-9,h:31,fov:42}],[v,{h:27,y:13.6,yaw:3},'out'],[v+1.1,{h:24.5,y:12.4}],[len,{h:21,y:10.8,yaw:-3}]],{shake:[[.03,1.1,.6],[WD('beti',1)-CUT.beti,.5,.25],[WD('beti',3)-CUT.beti,1,.4]]});
  const B=big.Q;big.g.visible=true;B.g.scale.setScalar(k);B.g.position.set(0,lerp(-88,y0,p),z);B.g.rotation.set(lean,0,.02*sin(t*3));big.plane.constant=1e5;B.head.rotation.set(.12,0,.05*sin(t*14)*mo);B.face({open:mo*1.1,wide:1.15,smile:-.45,lid:.03,brow:.6,browY:.2+.3*mo,lookX:-.05,lookY:-.55});big.foam(t,-lerp(-88,y0,p)/k+.0,1.5,1);hip(B,B.L);B.R.to(1.12,1.75+.15*sin(t*9),.7,[1,-.6,-.2],[-1.2,0,0]);B.R.pose(.9);const q=B.R.J.t;big.lamp.position.set(q.x+.05,q.y+.65,q.z+.25);big.lamp.rotation.set(.1,0,-.12+.1*sin(t*9));
  const b=on(B,0,.76,.95);sunAt(b.x,b.y,b.z,.2*k);WV(t,z+42,{H:34,c:0,w:.6,b:.03,fs:1,fx:.12,sp:.2},{eyes:1,tails:1,q:4,big:1.5,arms:0,x:-46+1*sin(t*30)});wave.fc.face({open:.55+.2*sin(t*22),wide:1.1,smile:-.9,lid:.25,brow:-.6,browY:.6,lookX:.3,lookY:-.3,pupil:1.1});wave.fc.tears(t,1.2);
  put(mum,2.1,.4,PI-.15);mum.X.glassesTo(1);mum.head.rotation.x=-.4;hip(mum,mum.L);hip(mum,mum.R);put(boy,-1.7,.9,PI+.2);boy.head.rotation.set(-.45,0,.04*sin(t*40));plant();boy.R.to(1.0,1.2,.4);boy.L.to(-1.0,1.2,.4);duck(1,t)},
// 17. now you decide
jeet(t,u,len){const mo=env('batao','jeet'),k=13,z=-58;light(.25,[0,6,0],[-8,15,24]);dress(t,false,true);sea.to(t,.05);shoot(t,u,[[0,{x:.2,y:8.6,z:0,yaw:0,pitch:-5,h:20,fov:42}],[.3,{h:17.6,y:8},'out'],[len-.25,{h:16.2,yaw:3}],[len,{h:14.4,yaw:-2}]],{shake:[[.02,.6,.3]]});
  const B=big.Q,y=-14;big.g.visible=true;B.g.scale.setScalar(k);B.g.position.set(7,y,z);B.g.rotation.set(.3,-.12,0);B.head.rotation.set(-.1,-.1,.04*sin(t*8));B.face({open:.35+.15*sin(t*17),wide:1.1,smile:-.6,lid:.1,brow:.65,browY:.1,lookX:-.5,lookY:-.6});big.foam(t,.9,1.5);hip(B,B.L);B.R.to(1.3,1.75+.2*sin(t*8),.5,[1,-.6,-.2],[-1.2,0,0]);B.R.pose(.9);const q=B.R.J.t;big.lamp.position.set(q.x+.05,q.y+.65,q.z+.25);big.lamp.rotation.set(.1,0,-.12+.16*sin(t*8));const b=on(B,0,.76,.95);sunAt(b.x,b.y,b.z,.2*k);
  put(mum,-2.6,-1.2,.75);mum.X.glassesTo(1);mum.head.rotation.set(-.12,.15,0);mum.face({open:.1,smile:-.5,lid:.1,brow:.6,lookX:.6,lookY:.5});hip(mum,mum.L);const w=sin(t*PI*4);mum.R.to(.95,1.7+.12*w,.9,[1,-.5,0],[-1.2,0,0]);mum.R.pose(.9);shoe.visible=true;shoe.position.copy(hand(mum,mum.R)).add(V(.05,.35,.1));shoe.rotation.set(-1.2,.75,.2+.25*w);shoe.scale.setScalar(1.35);
  put(boy,.9,2.6,0,.12*abs(sin(t*PI*2)));boy.head.rotation.set(0,.05*sin(t*7),.05*sin(t*5));plant();boy.face({open:mo,wide:1.08,smile:.7,lid:.04,brow:-.2,browY:.8,...atCam(boy)});const a=word('jeet',0,.2);boy.L.to(lerp(-.9,-1.45,a),lerp(.2,1.15,a),.6);boy.R.to(lerp(.9,1.45,a),lerp(.2,1.15,a),.6);boy.L.pose(.05);boy.R.pose(.05);duck(.7,t,0,.2);return{tags:u}}};

const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
const shotPose=(t,q)=>{reset();return SHOT[q.s](t,t-CUT[q.s],q.len)||{}};let pose=shotPose;

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
sky.dome.userData.skip=true;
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

// ---------- captions, title, how far the wave is, badges
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),far=$('far'),tag={A:$('tA'),B:$('tB')},net=$('net'),pxl=p=>{const q=p.clone().project(cam);return[(q.x+1)*540,(1-q.y)*960]},TITLE=cnt.innerHTML;
function badge(k,Q,dx,dy,pop,big=1){const e=tag[k];if(pop<=.02){e.style.display='none';return}const c=pxl(on(Q,0,0,0)),o=pxl(on(Q,0,1,0)),R=max(20,Math.hypot(o[0]-c[0],o[1]-c[1]));
  e.style.display='';const w=k==='A'?190:300;e.style.left=max(w,min(1080-w,c[0]+dx*R))+'px';e.style.top=max(430,min(1290,c[1]+dy*R))+'px';e.style.transform=`translate(-50%,-50%) scale(${(big*pop).toFixed(3)}) rotate(${k==='B'?4:-4}deg)`}
const FAR={samun:[500,430],paas:[300,160],nam:[120,95],bow:[60,52],badi:[45,30],pair:[18,11],touch:[2,0],flee:[20,900]};
window.FRAMES=Math.round(DUR*30);
function words(t,q,h={}){const{s,u,len}=q,c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const last=s==='jeet',first=s==='hook',th=first?1+.05*exp(-mod(t,.5)*9):last?.8+.25*back(seg(u,0,.22))+.04*exp(-(t%.5)*9):1;cnt.innerHTML=last?'KAUN <b>JEETEGA?! 🤔</b>':TITLE;cnt.className=first||last?'big':'';cnt.style.transform=`translateX(-50%) scale(${th.toFixed(3)})`;
  const F=FAR[s];far.style.display=F&&!(s==='badi'&&t>WD('badi',3)-.04)?'':'none';if(F){let m=lerp(F[0],F[1],s==='flee'?sm(u/len)**1.6:u/len);const x=s==='touch'?(u<.25?'1 cm':'0 cm 😱'):Math.round(m)+' m';far.textContent='🌊 '+x;far.className=['bow','badi','pair','touch'].includes(s)?'hot':'';far.style.transform=`translateX(-50%) scale(${(1+.16*exp(-mod(t,.5)*10)).toFixed(3)})`}
  for(const k in tag)tag[k].style.display='none';net.style.display='none';if(s==='net'){const k=back(seg(u,WD('net',1)-CUT.net+.05,WD('net',1)-CUT.net+.25));if(k>.02){const p=pxl(props.phone.position);net.style.display='';net.style.left=max(270,min(810,p[0]))+'px';net.style.top=max(420,p[1]-190)+'px';net.style.transform=`translate(-50%,-50%) scale(${k.toFixed(3)}) rotate(-4deg)`}}
  if(last){const B0=1+.08*exp(-(t%.5)*8);badge('A',mum,.1,-1.75,back((u-.35)/.2)*B0,1.0);badge('B',big.Q,.25,.9,back((u-.55)/.2)*B0,1.0)}}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
await Promise.all(['900 56px Inter','800 74px Inter','800 46px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
