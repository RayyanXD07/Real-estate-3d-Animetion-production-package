// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
import{makeRings,makePhone,makeShade,makeCast,makeStairs,GZ}from'./world.js';import{claw,mat,mesh,lo,surfZ}from'./characters.js';import{earGeo}from'./zombie.js';
export async function direct({r,sc,key,hemi,rim,glow,lamp,T,lip,boy,mum,real,hero,Z,room,street,horde,rings,more:A,army,front,burst:shatter,climb,roof,heli}){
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
  for(const[a,g,l,v=1]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=.42*g*(1-(u-a)/l)**1.5;if(v<1){const w=u-a;sx+=q*sin(w*97*v+.9);sy+=q*cos(w*83*v+.5);sr+=q*3*sin(w*71*v+.6)}else{sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}}      // 4th number under 1: a heavy, slower swing for the big hits. At full speed a big jolt flips from picture to picture and looks like flicker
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
function plant(w=.42,z=boy.g.position.z){boy.g.updateMatrixWorld(true);const x=boy.g.position.x,a=boy.g.rotation.y,c=w*cos(a),d=w*sin(a),l=boy.g.worldToLocal(V(x-c,.29,z+d)),q=boy.g.worldToLocal(V(x+c,.29,z-d)),e=-boy.g.rotation.x;boy.FL.to(l.x,l.y,l.z,undefined,[e,0,0]);boy.FR.to(q.x,q.y,q.z,undefined,[e,0,0])}
const kick=(t,k=1)=>{for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*22+(x>0?PI:0);H.to(x*.42,-2.86+.75*k*max(0,sin(a)),.5*k*cos(a))}};

// ---------- light and places
for(const Q of[boy,mum,real,...A])Q.g.rotation.order='YXZ';      // x is always leaning forward, wherever they face
function inside(t,f=[0,6,0],{k=1,from=[-7,11,17],red=0}={}){const q=room.flick(t);key.color.set('#ffe2bd');key.intensity=1.5*k*(.92+.08*q);key.target.position.set(...f);key.position.set(f[0]+from[0],f[1]+from[1],f[2]+from[2]);hemi.color.set('#a9b6ff');hemi.groundColor.set('#8a4a3c');hemi.intensity=.62*k;
  rim.color.set('#ff8436');rim.intensity=2.4;rim.target.position.set(...f);rim.position.set(f[0]-6,f[1]+13,f[2]-30);glow.position.set(0,8,-6.2);glow.color.set('#ff8a48');glow.intensity=15;lamp.position.set(3.9,3.6,1.4);lamp.intensity=26*q;sc.environmentIntensity=.22;street.g.visible=room.g.visible=true}
function outside(f=[0,5,-30]){key.color.set('#ffd9b0');key.intensity=1.15;key.target.position.set(...f);key.position.set(f[0]-10,f[1]+22,f[2]+26);hemi.color.set('#ff9a6a');hemi.groundColor.set('#5a2c50');hemi.intensity=.95;rim.color.set('#ffb45a');rim.intensity=2.6;rim.target.position.set(...f);rim.position.set(f[0]+8,f[1]+34,f[2]-90);glow.position.set(8.4,5,-24);glow.color.set('#ff7a30');glow.intensity=260;lamp.intensity=0;sc.environmentIntensity=.25;street.g.visible=true}
const CROWD=[[-2.9,-9.4,.3],[3.4,-15,-.4],[-1.4,-20,.1],[6.4,-23,-.7]];      // four of them near the window
function near(t,k=1,o={}){Z.forEach((z,i)=>{const[x,y,r]=CROWD[i],s=o.slide?o.slide[i]:0;z.g.visible=!(o.hide||[]).includes(i);z.g.position.set(x+(i%2?-1:1)*(t*.55)+s,5.15+.1*abs(sin(t*4+i)),y+t*.35);z.g.rotation.set(.1,r+(i%2?-1:1)*.75+.1*sin(t*2+i),0);z.walk(t*.9+i*1.7,.75+.25*sin(i*3),1);z.X.jaw(.35+.2*sin(t*3+i));z.X.ears(.2+.2*sin(t*2+i),t+i);z.X.lids(.25,.4)})}
const clear=o=>abs(o.x)<8&&o.z>-24;      // room for the four big ones

// ---------- things of this episode
let sd_=5;const rnd=()=>(sd_=(sd_*16807)%2147483647)/2147483647;
const locks=(t,a,k,Q=mum)=>Q.X.locks.forEach((l,i)=>{l.rotation.z=a+.05*sin(t*7+i);l.rotation.x=-.3*k});
const aim=(Q,H,f,u)=>{const z=V(...f).normalize(),x=V(...u).cross(z).normalize(),y=z.clone().cross(x);Q.g.updateMatrixWorld(true);H.end.quaternion.copy(Q.g.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))))};      // exact direction of a hand: f = where the fingers point, u = where the back of the hand looks
const sound=(a,p,r,sp)=>rings.L.forEach((l,i)=>{const b=a-i*.09;if(b<=0||b>.5)return;l.visible=true;l.position.copy(p);l.position.z-=b*5;l.lookAt(cam.position);l.scale.set(r+b*sp,r+b*sp,.6);l.material.opacity=.6*sin(seg(b,0,.5)*PI)});
const thin=makeRings(4,.02);sc.add(thin.g);
// her ears: long, green, normally hidden in her hair. a: the one on the right of the picture when she looks at us, b: the other one
const mkEars=Q=>[-1,1].map(x=>{const p=new THREE.Group(),E=earGeo(36,24,1);p.position.set(x*.98,.12,.12);p.add(mesh(E,mat('#a3c06f',{roughness:.8,side:THREE.DoubleSide}),[x*.62,.04,0],[x*.8,.52,.12]),mesh(E,mat('#7d4a52',{roughness:.95,side:THREE.DoubleSide}),[x*.58,.07,.05],[x*.58,.33,.09]));Q.head.add(p);p.visible=false;return p}),earsTo=(E,a,b,t,{tw=1,up=.12,out=.15}={})=>E.forEach((p,i)=>{const k=i?a:b;p.visible=k>.02;p.scale.setScalar(max(.01,k));p.rotation.set(0,(i?1:-1)*-out,(i?1:-1)*(up+.12*tw*sin(t*21+i)))}),ZE=mkEars(mum),AE=A.map(mkEars),zEars=(a,b,t,o)=>earsTo(ZE,a,b,t,o);
for(const Q of[mum,...A]){claw(Q.L,-1);claw(Q.R,1);Q.L.sd=-1;Q.R.sd=1}const CL=(H,on=true,curl=.25,sp=.5,w,K=1.25)=>{H.claw(on,curl,sp,w);H.end.scale.set(H.sd*K,K,K)};
const pl=new THREE.PointLight('#a6d4ff',0,9,1.7),shade=makeShade(),wcast=makeCast(),stairs=makeStairs(),PH=new THREE.WebGLRenderTarget(384,384,{type:THREE.HalfFloatType,samples:4}),phone=makePhone(PH.texture);sc.add(pl,shade.m,wcast.m,stairs.g,phone.g);
const shadow=(x,y,s,k,o=.6,w=0,c=0)=>{shade.m.visible=true;shade.m.position.set(x,y,17.24);shade.m.rotation.set(0,PI,0);shade.m.scale.set(4*s,5*s,1);shade.to(k,o,w,c)};
// the phone: where it is, where its screen looks, what is up
const phoneAt=(p,z,u=[0,1,0],K=1,o={})=>{const f=V(...z).normalize(),x=V(...u).normalize().cross(f).normalize(),y=f.clone().cross(x);phone.g.visible=true;phone.g.position.copy(p);phone.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,f));phone.g.scale.setScalar(K);phone.to(tf,o);phone.g.updateMatrixWorld(true);return(x,y,z)=>phone.g.localToWorld(V(x,y,z))};
const callEar=(sd,H,o={})=>{const p=on(boy,sd*1.16,-.2,.16),c=on(boy,0,-.1,.12),q=phoneAt(p,c.sub(p).toArray(),on(boy,sd*.1,1,-.35).sub(on(boy,0,0,0)).toArray(),.72,{ring:0,lit:.9,...o});reach(boy,H,q(0,-.35,-.28),[sd,-.9,-.1],[0,0,0],true);aim(boy,H,on(boy,-sd*.15,.9,.35).sub(on(boy,0,0,0)).toArray(),on(boy,sd,0,.2).sub(on(boy,0,0,0)).toArray());H.pose(.2)};
// one drop of sweat
const DR=mesh(new THREE.LatheGeometry([[0,-1],[.34,-.94],[.68,-.74],[.92,-.4],[1,0],[.9,.36],[.66,.72],[.4,1.08],[.2,1.45],[.07,1.8],[0,2.0]].map(p=>new THREE.Vector2(...p)),28),new THREE.MeshStandardMaterial({color:'#9fdcff',roughness:.12,emissive:'#4aa8e8',emissiveIntensity:.35,transparent:true,opacity:.92}));DR.castShadow=false;DR.position.y=-.25;const drg=new THREE.Group(),drh=mesh(lo,new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.7,1.8)}),[-.3,.3,.8],[.22,.28,.12]);drh.castShadow=false;drg.add(DR,drh);sc.add(drg);
const drop=(p,k,st=1)=>{drg.visible=k>.01;drg.position.copy(p);drg.quaternion.copy(cam.quaternion);drg.scale.set(.095*k/sqrt_(st),.12*k*st,.095*k/sqrt_(st))},sqrt_=Math.sqrt,skinAt=(x,y,k=1.04)=>on(boy,x*k,y*k,surfZ(x,y)*k);
const SPL=[...Array(12)].map((_,i)=>{const m=mesh(lo,new THREE.MeshBasicMaterial({color:'#bfe8ff'}));m.castShadow=false;sc.add(m);return m}),splash=(p,a)=>SPL.forEach((m,i)=>{m.visible=a>0&&a<.36;const g=i*2.4,v=.8+.5*((i*7)%5)/5;m.position.set(p.x+cos(g)*v*a*2.2,.06+max(0,(2.6+((i*3)%4)*.5)*a-9.5*a*a),p.z+sin(g)*v*a*2.2);m.scale.setScalar(.045*(1-a*2))});
const DST=[...Array(26)].map(()=>{const m=mesh(lo,new THREE.MeshBasicMaterial({color:'#d9c7ac',transparent:true,opacity:.6}),[0,0,0]);m.castShadow=false;sc.add(m);return[m,rnd(),rnd(),rnd()]}),dust=(u,K)=>DST.forEach(([m,a,b,c],i)=>{const v=u-K[i%K.length]-.03*c;m.visible=v>0&&v<.7;m.position.set(lerp(-2.7,1.5,a),10.4-1.2*v-9*v*v*(.4+.6*b),16.2-.8*b);m.scale.setScalar((.05+.08*c)*(1-v))});

// ---------- light of this episode. view: the door or the window. dark: 0 lantern, 1 only the phone, the moon and her eyes. ph: the cold light of the phone
const C_=c=>new THREE.Color(c);
function mood(t,f,{view='door',from,k=.86,dark=0,ph=0,at=null}={}){inside(t,f,{from:from||(view==='door'?[5,8,-16]:[-7,11,17]),k});const q=1-dark;
  key.intensity*=lerp(1,.09,dark);key.color.lerp(C_('#7fa2ff'),dark);hemi.intensity*=lerp(.85,.3,dark);hemi.color.lerp(C_('#6078d8'),dark);hemi.groundColor.lerp(C_('#241a40'),dark);lamp.intensity*=q;sc.environmentIntensity=.2*lerp(1,.22,dark);
  if(view==='door'){rim.position.set(f[0]+3,17,f[2]+26);rim.color.set('#ffb25a');rim.intensity=lerp(1.5,.75,dark);glow.intensity=0;horde.g.visible=street.g.visible=false;room.door.visible=true;room.win.visible=false}
  else{street.to(t);rim.intensity*=lerp(1,.8,dark)}
  pl.intensity=ph;if(at)pl.position.copy(at)}
const FOG=sc.fog,BARS=room.bars.map(q=>(q.userData.x=q.position.x,q.userData.y=q.position.y,q));
function reset(){for(const o of[...thin.L,...rings.L,...ZE,...SPL,shade.m,wcast.m,stairs.g,phone.g,drg,army.g,front.g,shatter.g,climb.g,roof.g,heli.g])o.visible=false;for(const q of BARS){q.visible=true;q.position.set(q.userData.x,q.userData.y,.5);q.rotation.set(0,0,q.userData.r)}army.I.eye.material.color.set('#fff0b4').multiplyScalar(1.45);army.I.shade.visible=true;for(const H of[mum.L,mum.R])for(const m of[H.u,H.f,H.j])m.visible=true;roof.leaf.rotation.y=0;roof.swing(0);for(const[m]of DST)m.visible=false;pl.intensity=0;lamp.color.set('#ffb25a');stairs.front.visible=true;phone.tips.visible=true;
  for(const Q of[boy,mum,real,...A]){Q.X.puff(0);Q.X.flush(0);Q.X.mouth.visible=true;Q.X.blind(0,0);Q.g.visible=false;Q.g.scale.setScalar(1);Q.g.rotation.set(0,0,0);Q.head.rotation.set(0,0,0);Q.head.position.set(0,Q.hy,0);Q.L.pose();Q.R.pose()}
  for(const Q of[mum,real,...A]){Q.X.glassesTo(0);Q.X.locks.forEach(l=>l.rotation.set(0,0,0));Q.L.end.scale.set(-1,1,1);Q.R.end.scale.set(1,1,1)}for(const Q of[mum,...A])for(const H of[Q.L,Q.R])CL(H,false,0,0,undefined,1);for(const E of AE)for(const p of E)p.visible=false;boy.L.end.scale.set(SL,1,1);boy.R.end.scale.set(-SL,1,1);
  for(const p of[hero,...Z]){p.g.visible=false;p.X.squash(0);p.L.pads(false);p.R.pads(false)}hero.head.position.set(0,hero.hy,.16);room.doorTo(tf);room.rattle(tf,0);street.alarm(0,0);room.g.visible=horde.g.visible=true;room.door.visible=false;room.win.visible=true;room.glass.reset();room.glass.m.visible=true;boy.FL.to(-.42,-2.86,0);boy.FR.to(.42,-2.86,0);room.curtain(0,tf,{wind:.35,w:1.7});room.curtain(1,tf,{wind:.3,w:1.7});room.flame.visible=true;room.flame.scale.set(.15,.3*(1+.12*sin(tf*19)),.15)}
const sweet=(Q,t)=>{for(const[H,x]of[[Q.L,-1],[Q.R,1]]){H.to(x*.3,.35,.85,[x,-.8,0],[-.9,-x*.6,x*.5]);H.pose(.3)}};      // hands folded, as if nothing was wrong
const mouthHand=(H,x,k=1,y=-.6)=>{const q=on(boy,x*.16,y,1.1),e=boy.g.localToWorld(V(x*1.1,.3,.8));reach(boy,H,e.lerp(q,k),[x,-.7,.1],[-1.2,-x*1.2,x*.3]);H.pose(.12)};
const KID={x:-2.2,z:9};

// the moment the zombies begin to change, on the beat
const ROOP=0;
// ---------- the siege: zombies in front of the house. The middle stays free for the camera
const YARD=[...Array(60)].map((_,i)=>{const k=(i+.5)/60,sd=i%2?1:-1,z=-6.9-27*k**1.25,x=sd*(k<.16?4.3+7*rnd():2.7+.11*(-z-7)+9.5*rnd());return{x,z,ry:k<.16?(rnd()-.5)*1.2:rnd()*2*PI,v:.35+.5*rnd()}});
const yardAt=t=>(o,i)=>{const y=YARD[i];if(!y)return null;const m=y.z<-10?t*y.v:0,x=y.x+sin(y.ry)*m,l=y.x>0?3.9:5.6;return{x:y.x>0?max(l,x):min(-l,x),z:y.z+cos(y.ry)*m*.6,ry:y.ry}};
function yard(t,f=[0,7,-4]){key.color.set('#ffc890');key.intensity=1.75;key.target.position.set(...f);key.position.set(f[0]+9,f[1]+13,f[2]-26);hemi.color.set('#ff9a78');hemi.groundColor.set('#5a2c50');hemi.intensity=.8;rim.color.set('#ff7a3a');rim.intensity=2.0;rim.target.position.set(...f);rim.position.set(f[0]-14,f[1]+16,f[2]+6);glow.position.set(5.2,5.2,-9.4);glow.color.set('#ff8436');glow.intensity=95*(.86+.14*sin(t*23)*sin(t*11+1));lamp.color.set('#ffb765');lamp.position.set(-1.7,8.4,.6);lamp.intensity=34*(.92+.08*sin(t*17));sc.environmentIntensity=.24;
  street.g.visible=room.g.visible=front.g.visible=true;room.door.visible=true;front.to(t);street.to(t)}
// a finger on her lips. k: 1 there, 0 her hand is at the place o
const shush=(Q,k,o)=>{const K=lerp(1.2,1.75,k),p=on(Q,-.12*K,-1.06,1.14);Q.R.end.scale.set(K,K,K);reach(Q,Q.R,o.clone().lerp(p,k),[1,-.75,-.1],[-1.5,0,PI-.06]);Q.R.pose(lerp(.12,1,k),0,lerp(.12,1,k))};
// a zombie at the glass, as in episode 1
function atGlass(Q,t,{x=0,up=1,near=1,top=5.0,tilt=.2,ry=0,rz=0,hx=-.12,hy=0,hz=.1,jaw=.3,wide=1,ear=.5,lid=.12,lid2=.26,mad=0,sq=near,shake=1}={}){const a=tilt*near+.04,w=shake*sin(t*5+x*2);Q.g.visible=up>.01;Q.g.rotation.set(a,ry,rz+.03*shake*sin(t*3+x));Q.head.rotation.set(hx+.04*shake*sin(t*6+x),hy+.05*shake*sin(t*4.3+x),hz+.05*w);
  Q.g.position.set(x+.04*w,lerp(-1.2,top,up),GZ-1.0-(1-near)*.75-2.86*sin(a)-.16*cos(a));if(Q.X.lid){Q.X.ears(ear,t+x,1.2);Q.X.lids(lid,lid2,mad);Q.X.jaw(jaw,wide);Q.X.squash(cl(sq*3-2))}}
const palm=(Q,H,x,y,r=0,on_=1,sp=1)=>{reach(Q,H,V(x,y,GZ-.13-.6*(1-on_)),[H===Q.L?-1:1,-.8,-.4],[-PI/2+.5*(1-on_),0,r],true);if(H.pads){H.pose(lerp(.3,-.02,on_),undefined,undefined,0,sp);H.pads(on_>.95)}};
// five of them at the glass. hit(i): how close, turn: all heads to the boy. m(i): 0 a zombie, 1 Mummy
const WALL=[[hero,1.05,4.95,[.42,8.75],[2.3,6.5]],[Z[0],-1.75,4.9,[-2.75,8.5],[-.7,6.3]],[Z[1],-.55,6.2,[-1.5,10.2],[.62,10.15]],[Z[2],2.95,4.1,[2.95,8.6],[1.8,5.35]],[Z[3],-3.05,4.05,[-2.95,5.25],[-1.75,5.3]]];
function wall(t,{hit=()=>1,jaw=.4,mad=0,turn=0,ear=.6,m=()=>0,jit=()=>0,grin=.1}={}){WALL.forEach(([Q0,x,top,l,r],i)=>{const M=m(i)>.5,Q=M?A[i]:Q0,j=jit(i),k=cl(hit(i)),n=i===2?.45:1,o={x:x,top,near:lerp(.1,1,k)*n,tilt:.16,rz:[.02,-.05,.1,.12,-.12][i]+.3*j*sin(t*97+i),hx:-.1-(M&&i!==2?.06:0),hy:lerp([.1,.35,-.3,-.35,.4][i],[-.12,.12,.05,-.3,.3][i],turn)+.5*j*sin(t*83+i),hz:lerp([.12,-.2,.22,-.25,.2][i],M?[.16,-.24,.2,-.3,.28][i]:0,M?1:turn*.8)+.5*j*sin(t*71+i),jaw:cl(jaw*[1,.9,1.05,.8,.95][i]),lid:lerp(.12,.1,mad),lid2:lerp(.28,.1,mad),mad,ear:ear*[1,.9,1,.85,.9][i],sq:n>.9?k:0,shake:1+.6*mad};atGlass(Q,t+i*.7,o);Q.g.scale.setScalar(1+.12*j);
  if(M){Q.X.blind(1,1.3);const g=typeof grin==='function'?grin(i):grin;Q.face({open:g,wide:1.25,smile:lerp(1.25,.4,sm(g*1.4)),fang:1,lid:.05,brow:.35+.3*mad,browY:.2});earsTo(AE[i],1.1,1.1,t+i*.3,{up:[.35,.2,.45,.3,.25][i],tw:1.3})}
  for(const[H,q,o]of[[Q.L,l,0],[Q.R,r,1.3]]){const d=.07*sin(t*7+i*2+o)+(M?.2*max(0,sin(t*12.6+i+o)):0);if(M){reach(Q,H,V(q[0],q[1]+d,GZ-.2),[H===Q.L?-1:1,-.8,-.4],[0,0,0],true);aim(Q,H,[(H===Q.L?-.14:.14)+.1*sin(i*3+o),1,.12],[0,.1,-1]);CL(H,true,.1+.1*sin(t*5+i+o),1.05,()=>0,1.3)}else palm(Q,H,q[0],q[1]+d,(H===Q.L?.14:-.14)+.12*sin(i*3+o),k)}})}
const pushing=(t,o={})=>{horde.to(t,{hear:()=>1,f:V(0,8,-1),rush:36,stop:9.5,...o});near(t,1,{hide:[0,1,2,3]});glow.position.set(0,12.5,-7.6);glow.intensity=11};      // behind them the rest of the street
// the crowd, nearest first
let CR=null;const crowd=t=>{if(!CR)CR=[...horde.Z.keys()].filter(i=>abs(horde.Z[i].px)<11).sort((a,b)=>horde.Z[b].pz-horde.Z[a].pz).slice(0,army.n);return CR};
// one of the army in full detail
function ghost(i,x,z,ry=PI,dy=0,{lean=.2,h=[-.1,0,0],open=.12,smile=1.2,wide=1.2,brow=.45,arm=[[-1.0,.6,1.1],[1.0,.6,1.1]],curl=.3,sp=.8,eye=1.3,up=.3,ear=1.1,tw=1,K=1.3}={}){const Q=A[i];put(Q,x,z,ry,dy);Q.g.rotation.x=lean;Q.head.rotation.set(h[0],h[1],h[2]);Q.X.blind(1,eye);Q.face({open,wide,smile,fang:1,lid:.05,brow,browY:.15});earsTo(AE[i],ear,ear,tf+i*.37,{up,tw});[Q.L,Q.R].forEach((H,j)=>{const s=j?1:-1;H.to(...arm[j],[s,-.6,0],[-.3,0,0]);CL(H,true,curl,sp,()=>0,K)});return Q}
// the light on the roof: the moon and a burning city
function onRoof(t,f,{from=[-7,9,13],k=1,bad=0,far=0}={}){roof.house.position.set(-4.2*far,0,7.7*far);room.g.visible=street.g.visible=horde.g.visible=false;roof.g.visible=true;const q=.93+.07*sin(t*19)*sin(t*7+1);key.color.set('#ffd9b8').lerp(C_('#b9c4ff'),.25+.5*bad);key.intensity=1.75*k*lerp(1,.8,bad);key.target.position.set(...f);key.position.set(f[0]+from[0],f[1]+from[1],f[2]+from[2]);hemi.color.set('#ff9f8a').lerp(C_('#8a7cf0'),.35+.4*bad);hemi.groundColor.set('#5a2c50');hemi.intensity=lerp(.8,.55,bad);
  rim.color.set('#ff8436').lerp(C_('#ff4a2a'),bad);rim.intensity=3.0*q;rim.target.position.set(...f);rim.position.set(f[0]+9,f[1]+9,f[2]-24);lamp.intensity=0;glow.color.set('#ff7a30');glow.position.set(4,3,10);glow.intensity=60*q;sc.environmentIntensity=lerp(.26,.18,bad)}
// the fire outside throws the window and its zombies on the wall by the door
function onWall(t,k=.55,mad=0,hit=0,x=-5.35,y=6.9){wcast.m.position.set(x,y,17.2);wcast.m.rotation.set(0,PI,0);wcast.m.scale.set(6.6,9.6,1);wcast.to(t,k,mad,hit)}
// a running child, a running Mummy
const legs=(t,k=1,lean=0)=>{for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*25+(x>0?PI:0),l=max(0,sin(a));H.to(x*.42,-2.86+1.15*k*l,.95*k*cos(a)+.2*k,undefined,[.7*l*k,0,0])}};
// Mummy and the boy behind the glass, seen from the street. ring: seconds since his phone rang, -1: not yet
function siege(t,{ear=0,ring=-1,D_=9,Q_=9,mo=0}={}){const u=t-CUT.rule,rg=ring>=0,sn=rg?out(seg(ring,.05,.2)):0;yard(t);room.glass.crack(.34);room.glass.prints(.12);horde.to(t,{at:yardAt(t),hear:()=>rg?sn:.22*ear,f:V(-1.7,8,-4)});
  // one of them stands right in front of them. It does not know
  atGlass(hero,t,{x:1.75,top:4.95,tilt:.14,rz:.02,hx:-.08,hy:lerp(.12+.16*sin(t*2.3),-.75,sn),hz:lerp(.12*sin(t*1.7),.2,sn),jaw:lerp(.2,.95,sn),ear:lerp(lerp(.25,.95,ear),1.35,sn),mad:sn,shake:1+sn});palm(hero,hero.L,3.0,8.3+.08*sin(t*3),.16);palm(hero,hero.R,.62,lerp(6.3+.1*sin(t*2.4),7.6,sn),-.2);
  [[-2.55,-19.6,.45,-2.2],[2.75,-20.6,-.35,2.2],[-5.3,-7.1,.1,0],[5.8,-10.5,-.35,.4]].forEach(([x,z,ry,v],i)=>{const q=Z[i];q.g.visible=true;q.g.position.set(x+v*u,5.15+.1*abs(sin(t*4+i)),z+.4*u);q.g.rotation.set(.1,lerp(ry+.25*sin(t*1.3+i),Math.atan2(-1.7-x,-4-z),sn),0);q.walk(t*.9+i*1.7,.7+.2*sin(i*3),1);q.X.jaw(lerp(.35+.2*sin(t*3+i),.95,sn));q.X.ears(lerp(.2+.7*ear,1.3,sn),t+i);q.X.lids(.2,.3,sn)});
  const h=ring<0?0:1,f=rg?sm(seg(ring,.0,.14)):0,K=lerp(1,.0,sm(seg(u,.36,.5))),H=sm(seg(u,Q_-.16,Q_+.04))*(1-f),up=rg?0:sm(seg(u,D_-.14,D_+.02))*(1-sm(seg(u,Q_-.3,Q_-.12)));
  put(mum,-1.1,-2.15,PI+.05,-.2);mum.g.rotation.x=.1;mum.head.rotation.set(-.06+.05*mo+.22*f,.1*sin(t*2.1)-.1*f,.08+.05*sin(t*3.1)-.16*H);mum.face({open:lerp(mo,.35,f),wide:lerp(.95,.75,f),smile:lerp(-.05,-.6,f),lid:lerp(.06+.86*blink(u,.55,1.7),0,f),brow:-.42,browY:lerp(.6,1,f),pupil:lerp(.9,.6,f),...(f>.5?{lookX:-.55,lookY:-.7}:atCam(mum))});
  shush(mum,max(K,0),mum.g.localToWorld(V(.75,lerp(.5,.75,up),1.2)));if(H>.01||f>.01){const e=on(mum,-1.28,.05,.25),r_=mum.g.localToWorld(V(-.8,.2,.9)),m_=on(mum,-.5,-.55,1.0);reach(mum,mum.L,r_.lerp(e,H).lerp(m_,f),[-1,-.6,-.2],[-1.2,lerp(.7,.4,f),.2]);mum.L.pose(.12)}else mum.L.to(-.8,.05,.75,[-1,-.6,0],[-.9,0,.3]);
  put(boy,-2.2,-2.78,PI-.04,.06);boy.g.position.x+=.014*sin(t*66);boy.head.rotation.set(-.04+.3*f,lerp(.05+.12*sin(t*1.9),0,f),.03*sin(t*37));boy.face({open:.5*f,wide:.7,smile:-.45,lid:.9*blink(u,1.15)*(1-f),brow:-.55,browY:.9,pupil:lerp(.7,.5,f),...(f>.5?{lookX:.1,lookY:-.85}:u>D_-.1&&u<Q_-.2?{lookX:-.8,lookY:.3}:atCam(boy))});plant(.42,-2.78);if(!rg){boy.X.mouth.visible=false;mouthHand(boy.L,-1);mouthHand(boy.R,1)}else{const q=phoneAt(V(-2.35,4.86+.1*f,-3.62),[.02,.72,.7],[0,.7,-.72],.62,{ring:1,lit:1.2});reach(boy,boy.R,q(.3,-.5,-.3),[1,-.7,0],[-.6,0,0]);boy.L.to(-.55,.7,.8,[-1,-.6,0],[-1.1,0,.2]);const b=mod(ring,.25)<.16?1:.35;pl.color.set('#a6d4ff');pl.position.set(-2.0,4.7,-4.1);pl.intensity=4.2*b}}
// Mummies that stand about in the dark room and listen. n: how many, near: 0 far, 1 close, turn: to him, run: they come
const LURK=[...Array(18)].map((_,i)=>({x:lerp(-7.2,4.6,(i*.381+.13)%1),z:16.2-.5*(i%3)-.9*((i*.618)%1),p:i*1.7,r:(i*.37)%1}));
function lurk(t,{n=14,near=0,turn=0,yell=0,run=0,to=V(-2.6,6,8),flash=0,door=0,part=0,clear=0}={}){army.g.visible=true;army.shadow(false);army.I.shade.visible=false;army.to(t,i=>{const l=LURK[i],k=near*(.55+.45*l.r),x=lerp(l.x,l.x*.72-.7,k);let z=lerp(l.z,l.z-3.2,k)-run*(5+3*l.r);if(clear&&abs(x-clear[0])<2.3&&z<clear[1]+2.9)z=clear[1]+2.9;const pd=x+.8,lane=part>0&&abs(pd)<4.3?part*(4.3-abs(pd)):0,ps=pd<0?-1:1;const a=Math.atan2(to.x-x,to.z-z),w=t*(run?13:2.2)+l.p;let d=a-PI;d=Math.atan2(sin(d),cos(d));
    return{x:x+ps*lane,z,y:(run?.35*abs(sin(w)):0)-.2-.32*turn,ry:PI+d*(.4+.6*turn)+.25*sin(w*.6)*(1-turn),lean:.12+.2*turn+.2*run,roll:.05*sin(w)-ps*.5*(lane>0?bell(part,0,1):0),h:[-.05-.2*turn-.2*run,door*2.7*(i%2?1:-1)+.35*sin(w*.5)*(1-turn)*(1-door),lerp(.42*sin(l.p*2),.1*sin(w),turn)],q:run?[2.0+.4*sin(w),2.0+.4*sin(w+2)]:[lerp(.5+.3*sin(w+1),1.5,turn),lerp(.5+.3*sin(w),1.5,turn)],sp:.2,yell,eu:.3+.25*turn,ear:1.15}},n)}

// ---------- Part 3: things that are new on the roof
const PROPS=[],prop=o=>{o.visible=false;sc.add(o);PROPS.push(o);o.traverse(m=>m.userData.skip=1);return o};
// the toy only his real Mummy has: a small brown teddy with a red bow
const teddy=(()=>{const g=new THREE.Group(),f=mat('#b5763a',{roughness:.9}),l=mat('#e6c08c',{roughness:.9}),k=mat('#160d08',{roughness:.3}),red=mat('#e22b35',{roughness:.6});const b=(m,p,s)=>g.add(mesh(lo,m,p,s));
  b(f,[0,0,0],[.36,.44,.3]);b(l,[0,-.04,.24],[.22,.28,.1]);b(f,[0,.62,.02],[.34,.3,.28]);b(l,[0,.54,.27],[.16,.12,.1]);b(k,[0,.58,.37],[.055,.045,.04]);for(const x of[-1,1]){b(f,[x*.27,.88,0],[.14,.14,.09]);b(l,[x*.27,.88,.06],[.075,.075,.05]);b(k,[x*.12,.7,.29],[.04,.05,.03]);b(f,[x*.4,.08,.08],[.13,.24,.13]);b(f,[x*.22,-.44,.14],[.16,.14,.22]);b(red,[x*.12,.32,.3],[.12,.08,.05])}b(red,[0,.32,.32],[.06,.06,.06]);return prop(g)})();
// the rope ladder
const ladder=(()=>{const g=new THREE.Group(),rope=mat('#d9b06a',{roughness:.95}),wood=mat('#8a5a2c',{roughness:.8});for(const x of[-.55,.55])g.add(mesh(new THREE.CylinderGeometry(.06,.06,24,8),rope,[x,12,0]));for(let i=0;i<30;i++)g.add(mesh(new THREE.BoxGeometry(1.25,.11,.22),wood,[0,.3+i*.8,0]));return prop(g)})();
const heartGeo=(()=>{const s=new THREE.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-1.5,.1,-1.0,1.15,0,.45);s.bezierCurveTo(1.0,1.15,1.5,.1,0,-.9);return new THREE.ShapeGeometry(s,24)})();
const HRT=[0,1,2,3].map(i=>{const m=new THREE.Mesh(heartGeo,new THREE.MeshBasicMaterial({color:new THREE.Color('#ff2d4d').multiplyScalar(i?1.2:1.7),transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=6;return prop(m)});
const beat=t=>{const a=mod(t,.75);return exp(-a*14)+.6*exp(-max(0,a-.22)*14)*(a>.22?1:0)};
const hearts=(t,p,s)=>HRT.forEach((m,i)=>{m.visible=true;m.quaternion.copy(cam.quaternion);m.position.copy(p);const k=beat(t),a=i?mod(t/.75+(i-1)/3,1):0;m.scale.setScalar(s*(i?1+1.9*a:1+.35*k));m.material.opacity=i?.55*(1-a):.95});
// circles of sound that come at him from everywhere
const RNG=[...Array(9)].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.022,8,64),new THREE.MeshBasicMaterial({color:'#ffe9b0',transparent:true,depthWrite:false}));return prop(m)});
const noise=(t,c,k,r0=1.3,r1=4.2)=>RNG.forEach((m,i)=>{const a=mod(t*1.25+i/9,1),g=i*2.399,d=2.9*(1-a)+.5;m.visible=k>.02;m.position.set(c.x+cos(g)*d,c.y+sin(g)*d*1.25,c.z+.6);m.lookAt(cam.position);m.scale.setScalar(.2+.55*a);m.material.opacity=.85*k*sin(a*PI)});
// the scratch on his shoulder
const scratch=(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:new THREE.Color('#7dff2a').multiplyScalar(1.8)});for(let i=0;i<3;i++){const c=mesh(new THREE.CapsuleGeometry(.028,.34,6,10),m,[(i-1)*.1,(i===1?.02:-.02),0]);c.rotation.z=-.65;c.castShadow=false;g.add(c)}g.position.set(.34,.74,.58);g.rotation.set(-.25,.45,0);g.traverse(o=>o.userData.skip=1);g.visible=false;boy.g.add(g);return g})();
// his ears: they grow and turn green
const EM=boy.X.ears[0].material.clone(),EM0=EM.color.clone();boy.X.ears.forEach(e=>e.material=EM);
const hisEars=(k,g=k,t=0)=>{boy.X.earTo(k*1.9);EM.color.copy(EM0).lerp(C_('#8fbf4e'),g);if(k>.3)boy.X.ears.forEach((e,i)=>e.rotation.z+=(i?-1:1)*.06*sin(t*19+i)*k)};
const resetP=()=>{for(const o of PROPS)o.visible=false;scratch.visible=false;hisEars(0,0)};
const BOY=(x,z,ry,dy=0,face={})=>{put(boy,x,z,ry,dy);boy.face({open:0,smile:0,wide:1,lid:0,brow:-.3,browY:.6,...face})};
const phoneIn=(p,ring=1,z=[0,.1,1])=>phoneAt(p,z,[0,1,0],.95,{ring,lit:1.1});
const holdPhone=(p,ring=1)=>{const q=phoneIn(p,ring);reach(boy,boy.R,q(.1,-.45,-.3),[1,-.8,0],[0,0,0],true);aim(boy,boy.R,[.1,1,0],[0,0,1]);boy.R.pose(.1)};
const armsDown=Q=>{Q.L.to(-1.05,-.25,.25,[-1,-.3,-.3],[1.2,0,0]);Q.R.to(1.05,-.25,.25,[1,-.3,-.3],[1.2,0,0]);Q.L.pose(.2);Q.R.pose(.2)};
// the fake one: ears out, blind, claws
const fake=(t,{x,z,ry=0,dy=0,lean=.2,head=[0,0,0],open=.3,ears=1,c=true,arms=[[-1.3,1.0,1.2],[1.3,1.0,1.2]]})=>{put(mum,x,z,ry,dy);mum.g.rotation.x=lean;mum.head.rotation.set(head[0],head[1],head[2]);mum.X.blind(1,1.6);mum.face({open,wide:1.25,smile:1.1,fang:1,lid:.05,brow:.65,browY:.05});zEars(ears,ears,t,{tw:1,up:.55,out:0});if(c)[[mum.L,-1],[mum.R,1]].forEach(([H,s],i)=>{H.to(...arms[i],[s,-.6,0],[0,0,0]);aim(mum,H,[s*.1,.35,1],[0,1,-.3]);CL(H,true,.25+.12*sin(t*7+s),.9,()=>0,1.35)})};
// the others come over the wall at the back of the roof. rise: 0 still below, 1 standing on the roof. go: they run and jump off again
const horde3=(t,rise,go=0,count=30)=>{army.g.visible=true;army.shadow(false);army.I.shade.visible=false;army.to(t,i=>{const r=(i*.618)%1,q=(i*.381+.17)%1,side=i%2?1:-1,w=t*11+i*1.7;
  if(go<=0){const k=sm(seg(rise,r*.4,r*.4+.6)),x=lerp(-9,9,q),z=9.2+2.6*r+1.4*k;return{s:.82,x,z:z-.6,y:lerp(-7.5,0,k)+.12*abs(sin(w))-.9,ry:-x*.04+.2*sin(w*.3),lean:lerp(.55,.18,k),h:[-.2,.3*sin(w*.4),.3*sin(i*2+w*.2)],q:[lerp(2.9,1.4,k)+.3*sin(w),lerp(2.9,1.4,k)+.3*sin(w+2)],sp:.2,yell:i%3!==0,eu:.4,ear:1.2}}
  const p=seg(go,r*.45,r*.45+.55),x0=side*(1.8+5.5*q),z0=lerp(10,17,(i*.29+.11)%1),x=lerp(x0,x0*1.15,p),z=lerp(z0,3.5,p),over=sm(seg(p,.62,1)),hop=bell(p,.5,.95);return{s:.84,x,z,y:.45*abs(sin(w*1.4))*(1-over)+4.6*hop-9*over*over,ry:PI+.12*sin(w*.3)+x*.01,lean:.3+.8*over,h:[-.4,.2*sin(w*.5),.2*sin(w)],q:[2.2+.6*sin(w),2.2+.6*sin(w+2.4)],sp:.25,yell:1,eu:.45,ear:1.25}},count)};
const HELI=[1.5,17.5,13],LADX=-1.5,LADZ=19.6;
const chopper=(t,k=1,red=0,y=0)=>{heli.to(t,[HELI[0]+(1-k)*26+.25*sin(t*1.3),HELI[1]+y+(1-k)*6,HELI[2]],.35,1.05,[-.2+.03*sin(t*1.7),.02*sin(t*2)]);pl.color.set(red>.5?'#ff3322':'#fff2d0')};

const SHOT={
// 1. where Part 2 stopped: the roof, her head turned, his phone ringing. One sound and they all come
hook(t,u,len){const w=i=>WD('baj',i)-CUT.hook,mo=env('baj'),hear=sm(seg(u,w(4)-.15,w(4)+.2));onRoof(t,[0,5,22.5],{from:[-6,8,12],bad:.55,far:1});horde3(t,sm(seg(u,w(3)-.1,len+.3)),0,26);
  fake(t,{x:-1.45,z:21.6,ry:.12,dy:-.25,lean:.22,head:[lerp(-.02,.16,hear),lerp(-.04,.3,hear)+.03*sin(t*9),lerp(.18,-.14,hear)],open:.28+.5*back(seg(u,w(4)-.05,w(4)+.2)),arms:[[-1.5,1.0,.9],[1.55,.1+.25*hear,1.45]]});
  BOY(1.05,23.3,-.18,0,{open:mo*.9,wide:lerp(.75,1,mo),smile:-.45,brow:-.55,browY:.95,pupil:.5,...(u<w(3)-.05?{lookX:-.8,lookY:.45}:atCam(boy))});plant(.42,23.3);boy.g.position.x+=.015*sin(t*63);boy.head.rotation.set(-.05,lerp(-.18,.05,sm(seg(u,w(3)-.2,w(3)+.1))),.03*sin(t*37));holdPhone(V(1.62,3.55,24.45),1);boy.L.to(-.55,.55,.8,[-1,-.6,0],[-1.1,0,.3]);
  shoot(t,u,[[0,{x:0,y:5.0,z:22.6,yaw:0,pitch:5,h:13.6,fov:46}],[w(1)-.03,{h:12.6}],[w(1)+.16,{x:.35,y:4.7,h:10.6,roll:-3},'out'],[w(3)-.05,{h:10.3,yaw:-3}],[w(4)+.14,{x:-.35,y:5.7,h:11.0,yaw:5,roll:3},'out'],[len-.12,{h:10.4}],[len,{x:.5,y:4.6,h:9.0,yaw:0,roll:-2},'in']],{shake:[[w(4),.45,.25,.55]]})},
// 2. he throws the ringing phone as far as he can
throw(t,u,len){const T_=WD('jao',1)-CUT.throw,mo=env('jao'),rel=T_,back_=sm(seg(u,0,rel-.12)),swing=out(seg(u,rel-.1,rel+.12)),f=seg(u,rel,len+.05);onRoof(t,[0,5,22],{from:[6,8,12],bad:.45,far:1});horde3(t,1,0,26);
  const H0=V(1.9,6.1,23.9),P1=V(5.2,.6,6.5),p=f>0?H0.clone().lerp(P1,f).add(V(0,13*f*(1-f),0)):V(1.55,3.6,24.4).lerp(V(2.55,5.2,24.0),back_).lerp(H0,swing);
  const look=sm(seg(f,.05,.5));fake(t,{x:-1.45,z:21.6,ry:lerp(.12,2.35,look),dy:-.25,lean:.22,head:[-.1*look,lerp(.3,.55,look),-.14],open:.45,arms:[[-1.5,1.0,.9],[1.5,.6,1.2]]});
  BOY(.9,23.4,lerp(-.18,PI*.82,sm(seg(u,rel+.04,rel+.45))),.22*bell(u,rel-.05,rel+.25),{open:mo*.95,wide:1,smile:-.2,brow:.35,browY:.4,pupil:.8,...atCam(boy)});plant(.42,23.4);boy.head.rotation.set(-.08,.1*back_,0);
  if(f<=0){const q=phoneAt(p,[.1,.1,1],[0,1,0],.95,{ring:1,lit:1.1});reach(boy,boy.R,q(.05,-.45,-.25),[1,-.3,-.4],[0,0,0],true);aim(boy,boy.R,[.2,1,-.2*back_],[0,0,1]);boy.R.pose(.1)}else{phoneAt(p,[.55*sin(t*15),.25,1],[.6*sin(t*19),1,0],1.05,{ring:1,lit:1.2});boy.R.to(.9,1.5-1.1*sm(seg(f,.3,1)),.7,[1,-.6,0],[-1.2,0,0]);boy.R.pose(.1)}boy.L.to(-.8,.45+.3*swing,.55,[-1,-.6,0],[-.8,0,0]);
  const c=f>0?p:V(.9,4.6,23);shoot(t,u,[[0,{x:.15,y:4.7,z:23.0,yaw:0,pitch:5,h:11.0,fov:46}],[rel-.14,{x:.55,y:5.0,h:10.0,yaw:-7,roll:-4},'out'],[rel+.04,{h:11.2,roll:3}],[rel+.38,{x:lerp(1,c.x,.6),y:lerp(5,c.y,.6),z:lerp(22,c.z,.55),yaw:-4,pitch:3,h:11.5,roll:-3},'out'],[len,{x:2.2,y:4.2,z:15,h:15,yaw:4,pitch:12,roll:4},'io']],{shake:[[rel,.6,.3,.5]]})},
// 3. and every one of them jumps after the sound
dive(t,u,len){const go=seg(u,0,len-.15);onRoof(t,[0,4,18],{from:[8,9,13],bad:.3,far:1});horde3(t,1,max(.001,go),30);
  const m=seg(u,.05,1.0),over=sm(seg(m,.68,1));put(mum,lerp(-1.6,1.6,m),lerp(21.4,4.2,m),PI-.2,-.25+.5*abs(sin(t*15))*(1-over)+3.6*bell(m,.66,.96)-10*over*over);mum.g.rotation.x=.3+.9*over;mum.head.rotation.set(-.35,.15*sin(t*7),.1*sin(t*11));mum.X.blind(1,1.6);mum.face({open:.8,smile:.6,fang:1,wide:1.25});zEars(1,1,t,{up:.55});for(const[H,x]of[[mum.L,-1],[mum.R,1]]){H.to(x*1.0,1.9+.7*sin(t*13+x),.9,[x,-.6,0],[0,0,0]);CL(H,true,.3,.9)}
  BOY(1.7,24.2,PI+.12,.1*abs(sin(t*8))*seg(u,1.2,1.6),{open:.25,wide:.85,smile:-.1,browY:.8});plant(.42,24.2);boy.head.rotation.set(-.06,lerp(-.9,.55,sm(seg(u,.3,1.2))),0);boy.face({open:.3,wide:.85,smile:-.1,brow:-.4,browY:.85,lid:0,pupil:.7,lookX:lerp(-.6,.6,sm(seg(u,.3,1.2)))});armsDown(boy);
  shoot(t,u,[[0,{x:.3,y:3.0,z:12.5,yaw:22,pitch:38,h:23,fov:50,roll:3}],[.5,{x:0,z:11.5,yaw:11,pitch:36,h:20,roll:-4},'out'],[1.15,{x:.3,y:3.6,z:9.5,yaw:-16,pitch:31,h:18.5,roll:3},'io'],[len,{x:1.2,y:4.8,z:20,yaw:8,pitch:8,h:11,roll:-2},'io']],{shake:[[.0,.7,.4,.5],[.75,.55,.4,.5]]})},
// 4. quiet. Then a helicopter, a ladder, and... Mummy? She keeps a finger on her lips
ladder(t,u,len){const S_=ST('asli')-CUT.ladder,mo=env('asli'),a=sm(seg(u,0,.55)),d=seg(u,.3,1.25),turn=sm(seg(u,1.15,1.45)),sh=sm(seg(u,1.2,1.5)),bk=sm(seg(u,1.35,1.75));onRoof(t,[0,5.5,21],{from:[-5,10,13],bad:.05,far:1});chopper(t,back(a)>1?1:a);
  ladder.visible=a>.35;ladder.position.set(LADX,lerp(17,0,out(seg(u,.18,.62))),LADZ-.45);
  put(real,lerp(LADX,-1.35,turn),lerp(LADZ,20.4,turn),lerp(PI,.45,turn),lerp(9,-.02,sm(d))+.06*sin(t*20)*bell(d,0,1));real.head.rotation.set(.02,lerp(0,.12,turn),.07*turn);real.face({open:0,wide:.8,smile:.15*turn,lid:0,brow:-.15,browY:.6,pupil:.95,...gaze(real,headOf(boy))});
  if(turn<.6){for(const[H,x]of[[real.L,-1],[real.R,1]]){H.to(x*.6,1.9+.55*sin(t*12+(x>0?PI:0)),.85,[x,-.7,-.2],[-1.3,0,0]);H.pose(.8)}}else{real.L.to(-.95,.0,.45,[-1,-.4,-.3],[1.1,0,0]);real.L.pose(.2);shush(real,sh,real.g.localToWorld(V(1.05,.0,.5)))}
  BOY(lerp(.9,1.4,bk),lerp(22.3,23.1,bk),lerp(PI+.5,-1.05,sm(seg(u,.85,1.3))),.14*bell(u,1.35,1.75),{});plant(.42,lerp(22.3,23.1,bk));boy.head.rotation.set(lerp(-.45,-.14,turn),lerp(0,.42,sm(seg(u,S_-.1,S_+.15))),.03*sin(t*31)*turn);boy.face({open:max(mo*.95,.1*(1-turn)),wide:.8,smile:-.35,lid:0,brow:-.55,browY:.9,pupil:.65,...(u>S_-.05&&u<S_+.7?atCam(boy):gaze(boy,headOf(real)))});boy.L.to(-.45,.55,.85,[-1,-.6,0],[-1.1,0,.3]);boy.R.to(.45,.55,.85,[1,-.6,0],[-1.1,0,-.3]);
  shoot(t,u,[[0,{x:1.0,y:9,z:18,yaw:8,pitch:-13,h:21,fov:52}],[.5,{x:0,y:10,z:18,yaw:-4,pitch:-16,h:17,roll:-3},'out'],[1.3,{x:.15,y:4.9,z:21.3,yaw:2,pitch:2,h:11.4,roll:2},'io'],[S_-.04,{h:10.8,roll:0}],[S_+.2,{x:.2,y:4.8,h:10.4,yaw:-7,roll:-3},'out'],[len,{x:.05,y:5.0,h:10.8,yaw:5,roll:2},'io']],{shake:[[.62,.4,.3,.5],[S_,.25,.2,.55]]})},
// 5. she does not talk. She opens her hands: his teddy. A zombie can copy a voice, not this
toy(t,u,len){const S_=ST('mera')-CUT.toy,mo=env('mera'),kn=sm(seg(u,0,.35)),give=out(seg(u,.2,.55)),see=sm(seg(u,.5,.68)),hug=sm(seg(u,S_-.28,S_+.22));onRoof(t,[0,4.5,22],{from:[6,8,12],bad:0,far:1});chopper(t,1);ladder.visible=true;ladder.position.set(LADX-1.4,0,LADZ-1.4);
  put(real,-1.25+.35*hug,21.5+.35*hug,.62,lerp(-.02,-2.3,kn));real.g.rotation.x=.1+.06*hug;real.head.rotation.set(.04+.1*hug,.1,lerp(.08,.24,hug));real.face({open:mo*.9,wide:lerp(.9,1.05,hug),smile:lerp(.45,.85,give),lid:hug>.6?.94:0,brow:-.3,browY:.55,pupil:1,...gaze(real,headOf(boy))});
  BOY(1.35-.95*hug,22.6-.2*hug,-1.0+.35*hug,.02*sin(t*3),{});plant(.42,boy.g.position.z);boy.head.rotation.set(lerp(.18,-.04,see)-.06*hug,.12*hug,lerp(0,-.2,hug));boy.face({open:see>.5&&hug<.5?.42:0,wide:lerp(.8,1.15,hug),smile:lerp(-.2,1.05,hug),lid:hug>.6?.94:0,brow:-.35,browY:lerp(.7,.35,hug),pupil:lerp(.8,1.15,see),...(hug<.5?gaze(boy,see<.5?teddy.position:headOf(real)):{})});
  const tp=V(-.05,2.55,23.05).lerp(V(.3,3.0,23.25),hug);teddy.visible=true;teddy.position.copy(V(-1.0,2.3,21.9).lerp(tp,give));teddy.rotation.set(0,.35+.1*sin(t*3),.06*sin(t*2.3));teddy.scale.setScalar(.95);
  if(hug<.4){reach(real,real.L,teddy.position.clone().add(V(-.3,-.45,0)),[-1,-.7,0],[0,0,0],true);reach(real,real.R,teddy.position.clone().add(V(.35,-.45,0)),[1,-.7,0],[0,0,0],true);real.L.pose(.15);real.R.pose(.15);if(see>.3){reach(boy,boy.L,teddy.position.clone().add(V(-.05,.05,.3)),[-1,-.6,0],[0,0,0],true);reach(boy,boy.R,teddy.position.clone().add(V(.42,.15,0)),[1,-.6,0],[0,0,0],true)}else{boy.L.to(-.5,.3,.7,[-1,-.6,0],[-.6,0,0]);boy.R.to(.5,.3,.7,[1,-.6,0],[-.6,0,0])}}
  else{reach(real,real.L,on(boy,-1.25,-1.15,-.3),[-1,-.4,.3],[0,0,0],true);reach(real,real.R,on(boy,1.05,-1.25,-.5),[1,-.4,.2],[0,0,0],true);real.L.pose(.1);real.R.pose(.1);reach(boy,boy.L,teddy.position.clone().add(V(-.3,-.1,.2)),[-1,-.6,0],[0,0,0],true);reach(boy,boy.R,teddy.position.clone().add(V(.35,-.05,.1)),[1,-.6,0],[0,0,0],true)}
  shoot(t,u,[[0,{x:0,y:4.4,z:22.4,yaw:6,pitch:4,h:10.4,fov:44}],[.24,{h:9.6}],[.45,{x:-.1,y:3.2,z:23,yaw:-4,pitch:9,h:5.6,roll:-3},'out'],[.68,{h:5.3}],[.95,{x:.3,y:4.75,z:22.4,h:8.4,yaw:-10,pitch:4,roll:3},'out'],[S_+.02,{x:.05,y:4.5,z:22.2,h:8.4,yaw:2}],[len,{x:-.05,y:4.6,h:9.2,yaw:14,roll:-2},'io']],{shake:[[.2,.2,.2,.55]]})},
// 6. and then every sound in the world comes into his head
awaz(t,u,len){const S_=ST('awaz')-CUT.awaz,mo=env('awaz'),step=sm(seg(u,0,.3)),k=sm(seg(u,.1,.4));onRoof(t,[.3,4.5,23],{from:[-6,8,12],bad:lerp(.1,.55,k),far:1});chopper(t,1);ladder.visible=true;ladder.position.set(LADX-1.4,0,LADZ-1.4);
  put(real,-1.45,21.2,.7,-2.3);real.g.rotation.x=.14;real.head.rotation.set(.0,.12,.14+.02*sin(t*3));real.face({open:.14*sm(seg(u,.4,.7)),wide:.85,smile:-.4,lid:0,brow:-.5,browY:.85,pupil:.8,...gaze(real,headOf(boy))});real.L.to(-.7,.1,.9,[-1,-.6,0],[-.8,0,0]);reach(real,real.R,on(boy,-1.6,-1.2,.2),[1,-.7,0],[0,0,0],true);real.R.pose(.1);
  BOY(lerp(.4,1.0,step),lerp(22.4,23.4,step),lerp(-.6,0,step),0,{});plant(.42,boy.g.position.z);boy.g.position.x+=.02*sin(t*55)*k;boy.g.rotation.x=.06*k;boy.head.rotation.set(.04*k,.1*sin(t*5.5)*k,.09*sin(t*3.6)*k);boy.face({open:mo*.95,wide:lerp(1,.9,mo),smile:-.55,lid:.8*max(bell(u,.3,S_),0),brow:-.6,browY:.95,pupil:.55,...atCam(boy)});
  reach(boy,boy.L,on(boy,-1.12,-.02,.15),[-1,-.7,.2],[0,0,0],true);aim(boy,boy.L,[0,1,.1],[-1,0,.2]);boy.L.pose(.15);reach(boy,boy.R,on(boy,1.12,-.02,.15),[1,-.7,.2],[0,0,0],true);aim(boy,boy.R,[0,1,.1],[1,0,.2]);boy.R.pose(.15);
  const hd=headOf(boy);noise(t,hd,k);shoot(t,u,[[0,{x:.15,y:4.4,z:22.8,yaw:14,pitch:3,h:9.6,fov:44}],[.3,{x:.4,y:4.8,z:23.4,yaw:4,h:8.2,roll:-4},'out'],[S_-.04,{h:7.0,roll:-2}],[S_+.14,{y:5.0,h:5.6,yaw:-6,roll:4},'out'],[S_+.75,{h:6.4,yaw:-14,roll:-4},'io'],[S_+1.0,{h:5.3,yaw:-4,roll:3},'out'],[len,{x:.8,h:7.0,yaw:10,roll:-3},'io']],{shake:[[.2,.35,.4,.5],[S_+.2,.3,.3,.5]]})},
// 7. even her heartbeat
heart(t,u,len){const mo=env('dhad'),w=i=>WD('dhad',i)-CUT.heart;onRoof(t,[-.2,4.5,22.5],{from:[5,8,12],bad:.35,far:1});chopper(t,1);ladder.visible=true;ladder.position.set(LADX-1.4,0,LADZ-1.4);const bt=beat(t);
  put(real,-1.2,21.9,.55,-2.2);real.g.rotation.x=.08;real.head.rotation.set(.06,.16,.12);real.face({open:0,wide:.8,smile:-.25,lid:.9*blink(u,.8),brow:-.5,browY:.8,pupil:.9,...gaze(real,headOf(boy))});real.L.to(-.9,-.1,.6,[-1,-.6,0],[.4,0,0]);real.R.to(.9,-.1,.6,[1,-.6,0],[.4,0,0]);
  BOY(1.0,23.1,-.45,0,{});plant(.42,23.1);const lk=sm(seg(u,w(1),w(2)));boy.head.rotation.set(.1*lk,.05,.1);boy.face({open:mo*.95,wide:lerp(1.05,.9,mo),smile:-.35,lid:0,brow:-.55,browY:.95,pupil:.55,...(u<w(2)-.05?atCam(boy):gaze(boy,real.g.localToWorld(V(.1,.7,1))))});
  const pt=sm(seg(u,w(2)-.15,w(2)+.15));reach(boy,boy.L,V(-.3,3.0,23.0).lerp(real.g.localToWorld(V(.5,.6,1.1)),pt),[-1,-.7,0],[0,0,0],true);boy.L.pose(.15);boy.R.to(.6,.4,.6,[1,-.6,0],[-.8,0,0]);
  const hp=real.g.localToWorld(V(.15,.55,1.05));if(u>w(2)-.12)hearts(t,hp,.42*back(seg(u,w(2)-.12,w(2)+.12)));
  shoot(t,u,[[0,{x:1.0,y:4.9,z:23.1,yaw:10,pitch:2,h:5.4,fov:42}],[w(1)-.04,{h:5.8,yaw:4}],[w(2)+.2,{x:.05,y:4.3,z:22.6,yaw:-6,h:8.2,roll:-3},'out'],[w(3)+.1,{h:7.8,roll:2}],[len,{x:-.1,y:4.2,h:6.8,yaw:6,roll:-2},'io']],{beat:.045+.05*bt,shake:[]})},
// 8. she sees the scratch. His ears
mark(t,u,len){const S_=ST('nish')-CUT.mark,mo=env('nish'),g=sm(seg(u,S_+.55,S_+1.15)),gr=back(seg(u,S_+.55,S_+1.2));onRoof(t,[.6,4.5,23],{from:[-5,8,13],bad:.6,far:1});chopper(t,1);ladder.visible=true;ladder.position.set(LADX-1.4,0,LADZ-1.4);
  put(real,-1.15,22.0,.75,-2.2);real.g.rotation.x=.1;real.head.rotation.set(.1-.14*g,.2,.1);real.face({open:max(mo*.95,.32*g),wide:.95,smile:-.55,lid:0,brow:-.55,browY:.98,pupil:lerp(.8,.55,g),...gaze(real,u<S_+.6?boy.g.localToWorld(V(.3,.75,.6)):headOf(boy))});
  BOY(1.0,23.1,-.12,0,{});plant(.42,23.1);boy.head.rotation.set(lerp(.12,-.02,g),lerp(.35,0,g),.04*sin(t*40)*g);boy.face({open:.3*g,wide:.85,smile:-.5,lid:0,brow:-.55,browY:.95,pupil:lerp(.8,.5,g),...(g<.5?{lookX:.75,lookY:-.75}:atCam(boy))});hisEars(gr*.95,g,t);scratch.visible=true;scratch.scale.setScalar(1+.12*sin(t*9));
  pl.color.set('#7dff2a');pl.position.copy(boy.g.localToWorld(V(.5,1.0,1.3)));pl.intensity=1.2+.6*sin(t*9);
  reach(real,real.R,boy.g.localToWorld(V(-.15,.55,.85)),[1,-.6,0],[0,0,0],true);real.R.pose(.45);reach(real,real.L,on(boy,-.9,-1.6,.5),[-1,-.7,0],[0,0,0],true);boy.L.to(-.85,.0,.45,[-1,-.4,-.3],[1.1,0,0]);boy.R.to(.95,-.15,.35,[1,-.4,-.3],[1.1,0,0]);
  shoot(t,u,[[0,{x:1.1,y:4.55,z:23.3,yaw:8,pitch:2,h:5.6,fov:42}],[.3,{h:5.1,yaw:4,roll:-3},'out'],[S_+.06,{x:.2,y:4.6,z:22.9,h:7.0,yaw:-4,roll:2},'out'],[S_+.5,{h:6.6,yaw:2}],[S_+.85,{x:1.0,y:5.4,z:23.2,h:5.4,yaw:0,roll:-3},'out'],[len,{h:4.8,yaw:-6,roll:3},'io']],{shake:[[.05,.25,.2,.55],[S_+.6,.6,.35,.5]]})},
// 9. they will not take a zombie up. And the others are coming back
upar(t,u,len){const mo=env('upar'),w=i=>WD('upar',i)-CUT.upar,no=sm(seg(u,w(3)-.1,w(3)+.3)),up_=sm(seg(u,w(4),len+.2));onRoof(t,[0,5,21],{from:[6,9,13],bad:.8,far:1});chopper(t,1,1,1.6*up_);ladder.visible=true;ladder.position.set(LADX,3.2*up_,LADZ-.4);horde3(t,sm(seg(u,w(1),len+1.2)),0,30);
  pl.color.set('#ff2a1c');pl.position.set(1,9,22);pl.intensity=38*(.65+.35*sin(t*8));
  put(real,-1.2,22.4,.35,-.05);real.g.rotation.x=.06;const lk=sm(seg(u,w(1),w(1)+.3))*(1-sm(seg(u,w(5)-.15,w(5)+.1)));real.head.rotation.set(-.3*lk,-.5*lk+.15*(1-lk),.06);real.face({open:mo*.95,wide:.95,smile:-.55,lid:0,brow:-.5,browY:.9,pupil:.75,...(lk>.5?{lookX:-.2,lookY:.75}:gaze(real,headOf(boy)))});real.L.to(-1.3,.3+1.2*lk,.7,[-1,-.5,0],[-.4,0,0]);real.R.to(1.1,.15,.8,[1,-.6,0],[-.7,0,0]);real.L.pose(.15);real.R.pose(.3);
  BOY(1.15,23.2,-.35,0,{});plant(.42,23.2);hisEars(.95,1,t);scratch.visible=true;boy.head.rotation.set(-.14,.08,.03*sin(t*35));boy.face({open:.18,wide:.8,smile:-.6,lid:0,brow:-.5,browY:.95,pupil:.6,...(no>.5?gaze(boy,headOf(real)):{lookX:-.3,lookY:.7})});armsDown(boy);
  shoot(t,u,[[0,{x:.5,y:7.5,z:20,yaw:5,pitch:-6,h:15,fov:48}],[w(1),{x:-.1,y:5.7,z:22.6,yaw:-3,pitch:3,h:10.4,roll:-3},'out'],[w(3)-.04,{h:10.0}],[w(3)+.16,{x:-.1,y:5.9,h:9.6,yaw:6,roll:3},'out'],[w(5),{h:9.0}],[len,{x:.1,y:5.6,h:11.0,yaw:-6,roll:-3},'io']],{shake:[[.0,.45,.35,.5],[w(3),.35,.25,.55]]})},
// 10. and now the only question that matters
choose(t,u,len){const w=i=>WD('rahogi',i)-CUT.choose,mo=env('rahogi'),E=END('rahogi')-CUT.choose,glow_=sm(seg(u,E+.05,E+.4));onRoof(t,[0,4.8,22.5],{from:[-5,8,13],bad:.75,far:1});chopper(t,1,1,1.6);ladder.visible=true;ladder.position.set(LADX,3.2,LADZ-.4);horde3(t,.55+.45*sm(seg(u,0,len)),0,34);
  pl.color.set('#ff2a1c');pl.position.set(1,9,22);pl.intensity=30*(.65+.35*sin(t*8));
  put(real,-1.15,22.3,.6,-1.7);real.g.rotation.x=.08;real.head.rotation.set(.02,.1,.1);real.face({open:0,wide:.85,smile:lerp(-.5,-.15,sm(seg(u,w(3),E))),lid:.9*blink(u,w(4)),brow:-.55,browY:.9,pupil:1,...gaze(real,headOf(boy))});
  BOY(.95,23.0,-.3,0,{});plant(.42,23);hisEars(.95,1,t);scratch.visible=true;boy.head.rotation.set(lerp(-.02,-.06,glow_),lerp(-.3,.3,sm(seg(u,w(1)-.2,w(1)+.1))),lerp(.08,-.08,glow_));boy.face({open:mo*.95,wide:lerp(1,.92,mo),smile:lerp(-.45,.5,glow_),lid:0,brow:lerp(-.55,.5,glow_),browY:lerp(.95,.1,glow_),pupil:.85,...(u<w(1)-.1?gaze(boy,headOf(real)):atCam(boy))});if(glow_>.05)boy.X.blind(glow_,1.6*glow_);
  const hh=V(-.15,3.0,23.25);reach(real,real.R,hh.clone().add(V(-.12,0,0)),[1,-.7,0],[0,0,0],true);reach(boy,boy.L,hh.clone().add(V(.12,0,0)),[-1,-.7,0],[0,0,0],true);real.R.pose(.7);boy.L.pose(.7);real.L.to(-1.0,-.1,.5,[-1,-.5,0],[.6,0,0]);boy.R.to(.95,-.15,.35,[1,-.4,-.3],[1.1,0,0]);
  shoot(t,u,[[0,{x:-.35,y:4.4,z:22.8,yaw:2,pitch:4,h:9.6,fov:42}],[w(1)-.06,{h:9.1}],[w(1)+.2,{x:.1,y:4.9,z:23,h:7.8,yaw:-6,roll:-3},'out'],[w(3)-.05,{h:7.6}],[w(3)+.2,{x:-.35,y:4.7,h:9.0,yaw:5,roll:3},'out'],[E-.05,{h:8.6,roll:0}],[E+.45,{x:.9,y:5.0,z:23.4,h:4.4,yaw:0,roll:-4},'io'],[len,{h:4.1,roll:-2}]],{shake:[[w(1),.3,.25,.55],[w(3),.3,.25,.55],[E+.1,.55,.4,.5]]});return{a:back(seg(u,w(1)-.02,w(1)+.2)),b:back(seg(u,w(3)-.02,w(3)+.2))}}};

const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
const shotPose=(t,q)=>{reset();resetP();const h=SHOT[q.s](t,t-CUT[q.s],q.len)||{};stairs.back.visible=cam.position.z<34;if(street.g.visible)street.clearLens(cam.position);if(roof.g.visible)roof.to(t,cam);return h};let pose=shotPose;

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
  for(let i=0;i<N;i++){pose(lerp(t,t1,N>1?i/(N-1):0),q);if(N>1)cam.setViewOffset(1080,1920,hal(i+1,2),hal(i+1,3),1080,1920);if(!i&&room.g.visible&&room.win.visible)room.glass.mirror(r,sc,cam,[street.g,horde.g,rings.g,hero.g,army.g,shatter.g,...Z.map(z=>z.g),...A.map(z=>z.g)]);r.shadowMap.autoUpdate=!i;r.setRenderTarget(T4);r.clear();r.render(sc,cam);r.shadowMap.autoUpdate=true;      // mirror image and shadows once per frame: the copies are 10 ms apart, nobody sees the difference
    cam.clearViewOffset();addM.uniforms.t.value=T4.texture;addM.uniforms.k.value=1/N;r.autoClear=false;r.setRenderTarget(acc);fs.render(r);r.autoClear=true}
  r.setRenderTarget(null);comp.render();return{q,N,px}}

// ---------- captions and title
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),day=$('day'),blk=$('blk'),qa=$('qa'),qb=$('qb');
window.FRAMES=Math.round(DUR*30);
function words(t,q,h={}){const{s,u}=q,who=$('who'),c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';cap.style.top=s==='choose'?'318px':'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const T0=s!=='choose';cnt.style.transform='translateX(-50%)';cnt.style.display=day.style.display=T0?'':'none';day.style.transform=`translateX(-50%) scale(${(1+.08*exp(-mod(t,.5)*10)).toFixed(3)})`;blk.style.opacity=0;{const o=s==='hook';who.style.display=o?'':'none';if(o)who.style.transform=`translateX(-50%) scale(${(1+.05*exp(-mod(u,.5)*9)).toFixed(3)})`}for(const[e,k]of[[qa,h.a],[qb,h.b]]){e.style.display=k>.02?'':'none';e.style.transform=`scale(${((k||0)*(1+.05*exp(-mod(t,.5)*9))).toFixed(3)})`}}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
// ---------- the cover: his green ears, her hand, the helicopter, all of them behind
function coverPose(t){reset();onRoof(t,[0,5,22.5],{from:[-6,8,13],bad:.7,far:1});chopper(1,1,1,.4);ladder.visible=true;ladder.position.set(-2.6,1.6,18.5);horde3(1,1,0,30);
  shoot(t,.5,[[0,{x:.35,y:5.3,z:22.8,yaw:0,pitch:3,h:10.4,fov:42,roll:-2}],[1,{h:10.4}]],{});
  put(real,-1.35,22.0,.35,-1.0);real.g.rotation.x=.08;real.head.rotation.set(.05,.15,.14);BOY(.95,23.4,-.1,0,{});plant(.42,23.4);boy.face({open:.55,wide:.75,smile:-.5,lid:0,brow:-.6,browY:.95,pupil:.45,...atCam(boy)});boy.head.rotation.set(-.04,0,.04);hisEars(1,1,0);scratch.visible=true;
  real.face({open:.22,wide:.85,smile:-.45,lid:0,brow:-.55,browY:.9,pupil:.8,...gaze(real,headOf(boy))});reach(boy,boy.L,on(boy,-1.25,.05,.3),[-1,-.7,0],[0,0,0],true);aim(boy,boy.L,[0,1,.1],[-1,0,.2]);reach(boy,boy.R,on(boy,1.25,.05,.3),[1,-.7,0],[0,0,0],true);aim(boy,boy.R,[0,1,.1],[1,0,.2]);boy.L.pose(.15);boy.R.pose(.15);reach(real,real.R,boy.g.localToWorld(V(-.55,.5,.7)),[1,-.7,0],[0,0,0],true);real.R.pose(.3);real.L.to(-1.1,.0,.6,[-1,-.5,0],[.5,0,0]);
  return{}}
window.renderCover=()=>{const t=CUT.choose+.1,q=at(t);tf=t;pose=coverPose;draw(t);words(t,q,coverPose(t));pose=shotPose;cap.innerHTML='';blk.style.opacity=0;cnt.style.display='';cnt.className='big';cnt.style.cssText='top:262px;transform:translateX(-50%) scale(1.3)';day.style.cssText='display:block;left:540px;top:1560px;transform:translateX(-50%) scale(1.6)';day.innerHTML='PART 3'};
// the photo of the caller: the real Mummy, smiling
{reset();const bg=sc.background,fg=sc.fog;sc.fog=null;sc.background=C_('#ffb9cf');room.g.visible=street.g.visible=horde.g.visible=false;put(real,0,0,0,-5.15);real.head.rotation.set(.02,-.12,.1);real.face({open:.28,wide:1.05,smile:1.1,lid:.02,brow:-.1,browY:.4,pupil:1.05,lookX:.1,lookY:0});key.color.set('#fff0dc');key.intensity=2.1;key.target.position.set(0,3,0);key.position.set(-5,9,12);hemi.intensity=.9;hemi.color.set('#ffffff');hemi.groundColor.set('#d9a0a0');rim.intensity=0;lamp.intensity=glow.intensity=0;sc.environmentIntensity=.35;
  const c=new THREE.PerspectiveCamera(24,1,.1,60);c.position.set(0,3.0,8.2);c.lookAt(0,2.72,0);sc.updateMatrixWorld(true);r.setRenderTarget(PH);r.clear();r.render(sc,c);r.setRenderTarget(null);sc.background=bg;sc.fog=fg;reset()}
await Promise.all(['900 56px Inter','800 74px Inter','800 46px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
