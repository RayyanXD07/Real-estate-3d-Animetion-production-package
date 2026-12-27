// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';import{noteMesh}from'./world.js';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
export async function direct({r,sc,key,hemi,rim,T,lip,boy,mum,donkey,brain,cow,room,yard,notes,props,tree,trees}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,rad=PI/180,{sin,cos,abs,min,max,floor,exp}=Math;
const cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,seg=(u,a,b)=>cl((u-a)/(b-a));
const E={lin:x=>x,sm,out:x=>1-(1-x)**4,in:x=>x**3,io:x=>x<.5?8*x**4:1-8*(1-x)**4,back:x=>1+2.7*(x-1)**3+1.7*(x-1)**2};
const back=x=>E.back(cl(x)),out=x=>E.out(cl(x)),bell=(u,a,b)=>sin(seg(u,a,b)*PI);

// ---------- camera: key frames around a point, always floating, with a small zoom bump on every beat (.5 s)
const cam=new THREE.PerspectiveCamera(40,1080/1920,.05,260),CH=['x','y','z','yaw','pitch','dist','roll','fov'];
// camera moves start softly: a move that begins at full speed smears the joke it should show
const CE={sm,lin:x=>x,out:x=>sm(x**.74),io:x=>x*x*x*(x*(6*x-15)+10),in:x=>x**2.3,back:x=>sm(x)+.13*x*sin(PI*x)**2};
function track(u,K){let a=null,p={fov:40,roll:0,yaw:0,pitch:0};for(const[t,v,e]of K){const n={...p,...v};if(!a||t<=u+1e-6){a=[t,n];p=n;continue}const q=CE[e||'sm'](seg(u,a[0],t)),o={};for(const c of CH)o[c]=lerp(a[1][c],n[c],q);return o}return a[1]}
function shoot(t,u,K,{shake=[],beat=.05,drift=1,free=0}={}){
  const c=track(u,K),bt=t%.5,p=min(1,bt/.06)*exp(-max(0,bt-.06)*8),d=c.dist*(1-beat*p),k=drift;
  const yaw=(c.yaw+k*2.6*sin(t*1.9))*rad,pit=(c.pitch+k*1.3*sin(t*2.7+1))*rad;let sx=0,sy=0,sr=0;
  for(const[a,g,l]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=.42*g*(1-(u-a)/l)**1.5;sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}
  cam.fov=c.fov;cam.position.set(c.x+sin(yaw)*cos(pit)*d,c.y+sin(pit)*d,c.z+cos(yaw)*cos(pit)*d);
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*d*.1);cam.translateY(sy*d*.1);cam.updateProjectionMatrix();cam.updateMatrixWorld()}

// ---------- helpers for acting
const S=n=>T.lines[n][0],D=n=>T.lines[n][1],WD=(n,i)=>S(n)+T.words[n][i],END=n=>S(n)+D(n),CUT=T.cuts,names=Object.keys(CUT),DUR=T.dur;
let tf=0;const env=(...n)=>max(0,...n.map(k=>lip[k][Math.round((tf-S(k))*30)]||0));
const gaze=(P,v)=>{P.head.updateWorldMatrix(true,false);const q=P.head.worldToLocal(v.clone()).normalize(),c=x=>max(-.85,min(.85,x));return{lookX:c(q.x/max(.35,q.z)*1.1),lookY:c(q.y/max(.35,q.z)*1.1)}},atCam=P=>gaze(P,cam.position);
const blink=(u,...at)=>max(0,...at.map(b=>1-abs(u-b)/.08));
const show=(...a)=>a.forEach(o=>o.visible=true),spring=(k,d=8,f=26)=>k<0?0:exp(-k*d)*cos(k*f);
const shoulder=(P,A)=>V((A===P.L?-1:1)*(P===mum?.86:.74),P===mum?1.28:.8,0),toL=(P,p)=>{P.g.updateMatrixWorld(true);return P.g.worldToLocal(p.clone())};
// hand to a point in the room, or arm stretched towards it with the finger out
function reach(P,A,p,pole,rot){const s=shoulder(P,A),d=toL(P,p).sub(s),n=max(.25,d.length()-.2);d.normalize();s.addScaledVector(d,n);A.to(s.x,s.y,s.z,pole,rot)}
function pointAt(P,A,p,len=1.5,pole){const s=shoulder(P,A),d=toL(P,p).sub(s).normalize();s.addScaledVector(d,len);A.to(s.x,s.y,s.z,pole);A.end.quaternion.setFromUnitVectors(V(0,0,1),d);A.pose(1,0)}
const hip=(P,A)=>{const x=A===P.L?-1:1;A.to(x*.78,-.12,.42,[x,-.1,-.35],[.3,x*1.2,0]);A.pose(.7)};
const headOf=P=>P.head.getWorldPosition(V()),on=(P,x,y,z)=>{P.g.updateMatrixWorld(true);return P.head.localToWorld(V(x,y,z))};

// ---------- places
const B0=V(-1.1,3.15,4.25),M0=V(2.2,5.15,3.2),MONEY=V(-1.45,2.45,7.0),TIN=V(.45,2.35,6.7),R0=V(0,9.6,-13);
const stuck=[[-.42,.62,.72,-.3,.9,0],[.1,-.3,1.5,.15,.8,1],[.62,-.1,.95,-.5,.75,2]].map(([x,y,z,a,s,j])=>{const m=noteMesh(j,s,.05);m.position.set(x,y,z);m.rotation.set(-.35,x*.6,a);donkey.head.add(m);return m}),cud=noteMesh(0,1.15,.05);cud.position.set(.1,-.05,.72);cud.rotation.set(-.2,0,.25);cow.jaw.add(cud);
const bounds=k=>{const c=key.shadow.camera;if(c.right!==k){Object.assign(c,{left:-k,right:k,top:k,bottom:-k,near:1,far:110});c.updateProjectionMatrix()}};
function inside(){show(room.g);key.position.set(-7,18,20);key.target.position.set(0,4,3);key.intensity=2.05;hemi.intensity=.82;hemi.groundColor.set('#d8c4a8');rim.position.set(9,10,-3);rim.target.position.set(0,5,4);rim.intensity=.6;sc.environmentIntensity=.45;bounds(13);lights()}
function outside(k=17,c=V(0,5,0)){show(yard.g);yard.set(tf);key.position.set(c.x-15,c.y+24,c.z+22);key.target.position.copy(c);key.intensity=2.35;hemi.intensity=.92;hemi.groundColor.set('#a9cf86');rim.position.set(12,14,-16);rim.target.position.copy(c);rim.intensity=.6;sc.environmentIntensity=.5;bounds(k);lights()}
const lights=()=>{key.target.updateMatrixWorld();rim.target.updateMatrixWorld()};
function reset(){notes.cam=cam.position;
  for(const o of[room,yard,donkey,brain,cow,tree,...trees])o.g.visible=false;notes.off();room.reset();props.reset();yard.rub.forEach(m=>m.visible=false);stuck.forEach(m=>m.visible=false);cud.visible=false;
  for(const P of[boy,mum]){P.g.visible=false;P.g.rotation.set(0,0,0);P.g.scale.set(1,1,1);P.head.rotation.set(0,0,0);P.head.scale.setScalar(1);P.head.position.set(0,P===mum?2.95:2.42,0);P.L.pose(.15);P.R.pose(.15)}
  boy.g.position.copy(B0);mum.g.position.copy(M0);mum.X.greed(0);const X=boy.X;X.lidTo(0,false);X.eyesOn(true);X.eyes.forEach(e=>e.g.scale.setScalar(1));X.btn.forEach(b=>{b.visible=false;b.scale.setScalar(b.userData.s);b.rotation.z=0});X.dahiTo(0);X.puffTo(0);X.pot.visible=X.tolet.visible=false;
  donkey.g.position.set(-1.5,0,3.1);donkey.g.rotation.set(0,.42,0);donkey.g.scale.setScalar(1);donkey.pot.userData.wob(0);donkey.set({});brain.g.scale.setScalar(1);brain.g.position.set(0,0,0);brain.g.rotation.set(0,0,0);brain.set({});cow.g.position.set(1.6,0,-1);cow.g.rotation.set(0,-.35,0);cow.set({});tree.g.position.copy(R0);tree.g.rotation.set(0,0,0)}
const blind=(spin=0)=>{boy.X.eyesOn(false);boy.X.btn.forEach((b,i)=>{b.visible=true;b.rotation.z=(i?-1:1)*spin})};
const stand=(P,w=.42)=>{P.FL.to(-w,-2.86,0);P.FR.to(w,-2.86,0)};
function plant(P,w=.42,z=P.g.position.z){P.g.updateMatrixWorld(true);const x=P.g.position.x,l=P.g.worldToLocal(V(x-w,.29,z)),q=P.g.worldToLocal(V(x+w,.29,z)),a=-P.g.rotation.x;P.FL.to(l.x,l.y,l.z,undefined,[a,0,0]);P.FR.to(q.x,q.y,q.z,undefined,[a,0,0])}
// he feels his way around: arms out, like in the dark
const grope=(P,t,k=1)=>{P.L.to(-.5+.3*sin(t*7),.75+.25*sin(t*9),1.05,[-1,-.6,-.2],[-.6,0,0]);P.R.to(.5+.3*sin(t*8+1),.75+.25*sin(t*7.4+2),1.05,[1,-.6,-.2],[-.6,0,0])};
// she scolds with her eyes shut and one finger in the air: that is why she never sees anything
function scold(t,mo,{yaw=-.3,eyes=.86,arm=true,look}={}){mum.g.rotation.set(.06,yaw,0);mum.head.rotation.set(-.1-.08*mo,.1*sin(t*5),.05*sin(t*9));mum.face({open:mo*1.05,wide:1.05,smile:-.35,lid:eyes,brow:.5,browY:.1+.3*mo,...(look?gaze(mum,look):atCam(mum))});hip(mum,mum.R);if(arm){mum.L.to(-.95,1.5+.1*sin(t*16),1.0,[-1,-.7,-.1],[-1.35,0,.25*sin(t*18)]);mum.L.pose(1,0)}else hip(mum,mum.L)}

const SHOT={
/* 1. HOOK. The money lies right under his nose. "AANKHEN hain ya BUTTON?!" Two buttons jump out of the sewing tin and become his eyes. */
hook(t,u,len){const mo=env('btn'),tb=WD('btn',3)+.07,g=t-tb,s=sm(seg(t,tb-.3,tb-.08)),X=boy.X;inside();show(boy.g,mum.g);
  shoot(t,u,[[0,{x:.4,y:5.45,z:4.6,dist:17.4,yaw:-7,pitch:3,roll:0,fov:42}],[tb-.42,{x:.2,dist:15.2,yaw:7,roll:-1.5}],[tb-.1,{x:-.95,y:5.5,z:4.8,dist:7.9,yaw:-2,pitch:2,roll:3,fov:43},'io'],[tb+.1,{dist:7.5,roll:4}],[tb+.32,{x:-1.05,y:5.45,dist:6.1,yaw:-6,roll:-5},'back'],[len,{x:-.8,dist:7.2,yaw:13,pitch:4,roll:-7}]],{beat:.02,drift:.5,shake:[[tb+.01,.22,.3]]});
  const sw=sin(t*6.6+.5);boy.g.rotation.set(.2*(1-s)-.1*bell(g,0,.3),.2*sw*(1-s),.05*sw*(1-s));plant(boy,.42,4.25);
  boy.head.rotation.set(.22*(1-s)-.34*spring(g,7,22)*(g>0?1:0)+.02*sin(t*30)*(g>.3?1:0),.5*sw*(1-s)+.1*sin(t*5)*s,.08*sin(t*5.4)-.1*s*sin(t*9));
  // magnifier in front of one eye, which looks huge through it
  if(g<-.1){X.eyes[0].g.scale.setScalar(1.42);const L=props.lens;L.visible=true;L.scale.setScalar(.82);L.position.copy(on(boy,-.41,.05,1.36));L.quaternion.copy(boy.head.quaternion);boy.g.updateMatrixWorld(true);L.quaternion.copy(boy.head.getWorldQuaternion(new THREE.Quaternion()));L.rotateZ(-.18);L.updateMatrixWorld(true);reach(boy,boy.L,L.localToWorld(V(0,-1.3,0)),[-1,-.7,.1],[-1.2,0,0]);boy.L.pose(.95)}
  else{const q=sm(seg(g,.02,.16));boy.L.to(lerp(-.8,-1.02,q),lerp(.9,1.72,q)+.05*sin(t*31),lerp(1,.62,q),[-1,-.5,-.2],[-1.2,0,.4]);boy.L.pose(.05);if(g<.4){const L=props.lens;L.visible=true;L.scale.setScalar(.82);const k=g+.1;L.position.set(-2.1-1.2*k,5.2+1.5*k-16*k*k,6);L.rotation.set(k*7,0,k*9)}}
  {const q=sm(seg(g,.02,.16));boy.R.to(lerp(.95,1.02,q),lerp(-.1,1.72,q)+.05*sin(t*29),lerp(.45,.62,q),[1,-.5,-.2],[lerp(-.3,-1.2,q),0,-.4*q]);boy.R.pose(.05)}
  boy.face(g<0?{open:.04,smile:-.5,lid:0,brow:-.15,browY:.7,lookX:.75*sw,lookY:.12,pupil:.95}:{open:.62+.25*spring(g,5,18),wide:.9,smile:-.75,brow:-.55,browY:1});
  // she points straight at it
  mum.g.rotation.set(.13,-.34,0);mum.head.rotation.set(.1-.08*mo,-.16+.05*sin(t*7),-.06+.04*sin(t*13));pointAt(mum,mum.L,MONEY.clone().add(V(.3,.6,0)),1.5+.16*mo,[-.3,-1,.2]);hip(mum,mum.R);mum.face({open:max(mo*1.12,.12),wide:1.12,smile:-.35,lid:.02,brow:.55,browY:.2+.3*mo,...(g<0?gaze(mum,headOf(boy).add(V(0,0,1))):atCam(mum))});
  const A=room.arrow,ak=1-sm(seg(g,-.44,-.28));A.visible=ak>.02;A.scale.setScalar(max(.02,ak));A.position.set(-.55,2.95+.34*abs(sin(t*2*PI)),.45);A.rotation.y=.25*sin(t*4);
  room.tinTo(seg(t,tb-.36,tb+.25));boy.g.updateMatrixWorld(true);
  [0,1].forEach(i=>{const q=seg(g,-.28+i*.08,i*.08),b=props.fly[i],h=X.btn[i],k=g-i*.08;if(q>0&&q<1){b.visible=true;const z=h.getWorldPosition(V());b.position.lerpVectors(TIN,z,q);b.position.y+=1.9*sin(q*PI);b.position.z+=1.1*sin(q*PI);b.rotation.set(q*8,q*6,q*5);b.scale.setScalar(h.userData.s*lerp(.7,1.25,q))}
    if(k>=0){h.visible=true;X.eyes[i].g.visible=false;h.scale.setScalar(h.userData.s*(1+.5*spring(k,11,34)));h.rotation.z=(i?-1:1)*(7*exp(-k*8)+PI/2*(sm(seg(g,.42,.5))+sm(seg(g,.56,.64))))}props.pulse(h.getWorldPosition(V()).add(V(0,0,.3)),i===0?seg(k,0,.22):0,1.9,cam)});
  return{}},

/* 2. "Dimaag GHAAS charne gaya hai?!" His head opens like a pressure cooker and the brain walks out. */
ghaas(t,u,len){const mo=env('ghaas'),w=[0,1,2,3,4].map(i=>WD('ghaas',i)),op=w[1]+.1,g=t-op,X=boy.X,tj=w[3]-.06;inside();show(boy.g,mum.g);mum.g.position.set(1.75,5.15,3.1);
  shoot(t,u,[[0,{x:-.35,y:6.0,z:4.4,dist:9.6,yaw:13,pitch:3,roll:-6,fov:42}],[op-CUT.ghaas-.34,{x:-.6,y:6.1,dist:9,yaw:2,roll:2}],[op-CUT.ghaas-.05,{x:-1.0,y:6.8,z:4.5,dist:8.1,yaw:-6,pitch:6,roll:4},'io'],[op-CUT.ghaas+.24,{y:6.95,dist:7.3,yaw:-9,pitch:8,roll:6},'back'],[tj-CUT.ghaas,{x:-1.0,y:6.9,dist:7.0,yaw:7,pitch:6,roll:-5}],[tj-CUT.ghaas+.32,{x:-.45,y:4.7,z:6.0,dist:9.4,yaw:10,pitch:8,roll:-3}],[len,{x:2.6,y:3.4,z:6.6,dist:9.8,yaw:20,pitch:7,roll:-8},'in']],{shake:[[op-CUT.ghaas,.22,.3]]});
  const tap=max(bell(t,w[0]+.02,w[0]+.16),bell(t,w[0]+.2,w[0]+.34));boy.g.rotation.set(0,.1*sin(t*4),.04*sin(t*6));stand(boy);grope(boy,t);boy.head.rotation.set(.13*tap-.1*sm(seg(g,-.05,.06))+.05*sin(t*40)*exp(-max(0,g)*4)*(g>0?1:0),.16*sin(t*4.2),.12*sin(t*6.1)-.05*tap);blind();
  boy.face({open:g<0?.12:.75*exp(-g*2.2)+.1,smile:-.6,wide:.85,brow:-.5,browY:.7+.3*(g>0?1:0)});if(g>-.02)X.lidTo(max(0,.86*back(seg(g,0,.13))+.1*spring(g-.1,5,24)));
  scold(t,mo,{yaw:-.36,eyes:lerp(.08,.88,sm(seg(t,w[0]+.3,w[0]+.45))),look:headOf(boy)});if(t<w[1]+.05){const k=1-sm(seg(t,w[1]-.12,w[1]+.05)),h=on(boy,.52,1.12-.12*tap+.2*(1-tap),.3);if(k>.3)pointAt(mum,mum.L,h,1.62,[-.6,.5,.2])}
  if(g>0){props.steam(on(boy,0,.8,0),g,.62,16,40,3.6);props.dust(on(boy,0,.9,0),seg(g,0,.35),1.7,12,'#ffffff',0,.9)}
  if(g>.02){show(brain.g);const j=seg(t,tj,tj+.3),up=back(seg(g,.04,.2)),h=on(boy,0,lerp(-.35,.42,up),0),P0=V(-1.1,7.0,4.25),land=V(-.1,1.86,7.35),run=max(0,t-tj-.34);
    if(j<=0){brain.g.position.copy(h);brain.g.rotation.set(0,1.0*sin(seg(g,.2,.62)*PI*2),.08*sin(t*20));brain.g.scale.setScalar(.98);brain.set({t,look:[.6*sin(seg(g,.2,.62)*PI*2),.1],lid:blink(g,.42)})}
    else{brain.g.position.lerpVectors(h,land,j);brain.g.position.y+=1.9*sin(j*PI);brain.g.position.x+=run*11;brain.g.position.y=run>.13?max(0,1.86-14*(run-.13)**2+.6*sin(min(1,(run-.13)*5)*PI)):brain.g.position.y;brain.g.rotation.set(-.5*sin(j*PI),lerp(0,PI/2-.25,sm(seg(t,tj+.1,tj+.34))),0);brain.g.scale.setScalar(lerp(.98,1.15,j));brain.set({t,run:j<1?t*14:t*34,look:[.3,.1],lid:0})}}
  return{}},

/* 3. Outside: cow. Brain. Both chew. */
field(t,u,len){outside(11,V(0,3,2));show(cow.g,brain.g);const st=sm(seg(u,0,.24)),lk=sm(seg(u,.34,.46)),cm=sm(seg(u,.7,.8));cow.g.position.set(1.75,0,-1.2);cow.g.rotation.y=-.42;
  shoot(t,u,[[0,{x:-1.6,y:2.8,z:2,dist:15.5,yaw:20,pitch:3,roll:8,fov:42}],[.24,{x:-.05,y:3.0,z:1.5,dist:15.6,yaw:-5,pitch:5,roll:-4},'out'],[.68,{dist:14.2,yaw:3,roll:2}],[.88,{x:-.1,y:2.95,dist:12.7,yaw:-2,pitch:3,roll:-3},'back'],[len,{x:-.5,y:3.2,dist:12.2,yaw:-6,roll:1},'in']],{drift:.7});
  cow.set({t,chew:t*13,yaw:lerp(.25,-.42,lk)+.3*cm,nod:lerp(.05,.42,lk)-.34*cm,look:[lerp(.3,-.75,lk)+.6*cm,lerp(0,-.75,lk)+.75*cm],lid:lerp(.42,.12,lk)+.42*cm});
  brain.g.scale.setScalar(1.95);brain.g.position.set(lerp(-6.4,-1.15,out(seg(u,0,.26))),0,4.1);brain.g.rotation.y=lerp(PI/2,.42,st);brain.set({t,run:u<.24?t*32:0,chew:t*19,eat:u>.2?1:0,look:[lerp(.2,.6,lk)-.75*cm,lerp(0,.6,lk)-.55*cm],lid:max(.08,blink(u,.6))});
  return{}},

/* 4. TO-LET. "Muh mein DAHI jama hai?!" */
dahi(t,u,len){const mo=env('dahi'),w=[0,1,2,3,4].map(i=>WD('dahi',i)),g=t-w[2],X=boy.X;inside();show(boy.g,mum.g);mum.g.position.set(1.65,5.15,3.2);blind();
  shoot(t,u,[[0,{x:-1.05,y:7.0,z:4.4,dist:6.0,yaw:-13,pitch:10,roll:-7,fov:42}],[.24,{dist:5.4,yaw:-5,roll:-2}],[w[2]-CUT.dahi-.04,{x:-.55,y:6.05,z:4.5,dist:8.2,yaw:7,pitch:3,roll:4}],[w[2]-CUT.dahi+.3,{x:-.95,y:5.65,z:4.7,dist:6.3,yaw:-5,pitch:1,roll:-6},'back'],[w[4]-CUT.dahi+.1,{dist:6.9,yaw:7,roll:4}],[len,{x:-.7,y:5.8,dist:6.2,yaw:-3,roll:-3}]],{shake:[[w[2]-CUT.dahi+.1,.3,.25]]});
  const pf=back(seg(g,-.02,.1)),dk=back(seg(g,.1,.3)),wb=spring(g-.12,4,30);boy.g.rotation.set(0,.12*sin(t*4),.03*sin(t*7));stand(boy);grope(boy,t);boy.head.rotation.set(-.06+.05*sin(t*5)-.16*sm(seg(g,.04,.2)),.12*sin(t*4.2),.13*sin(t*5.4)+.04*sin(t*33)*(g>0?1:0));X.lidTo(.84+.05*sin(t*7));X.tolet.visible=true;X.tolet.rotation.z=.12*sin(t*9);X.tolet.scale.setScalar(.9);
  X.puffTo(g>-.02?lerp(1.1,.8,seg(g,.12,.3))*pf:0);if(g>.1)X.dahiTo(max(.1,dk),wb);boy.face(g<-.02?{open:.1+.22*abs(sin(t*11)),smile:-.5,wide:.8,brow:-.4,browY:.6}:g<.1?{open:0,smile:-.2,wide:.6,brow:-.6,browY:1}:{open:1.1,wide:1.12,smile:0,teeth:0,brow:-.6,browY:1});
  scold(t,mo,{yaw:-.42,eyes:g<0?.1:.86,look:headOf(boy)});mum.g.rotation.x=.16;
  return{}},

/* 5. She tastes it. Not bad! */
taste(t,u,len){const X=boy.X;inside();show(boy.g,mum.g);mum.g.position.set(1.65,5.15,3.2);blind();stand(boy);grope(boy,t,.5);boy.g.rotation.y=.12;boy.head.rotation.set(-.1,.18,.1*sin(t*6));X.lidTo(.84);X.tolet.visible=true;X.tolet.scale.setScalar(.9);const got=u>.13;X.puffTo(.78);X.dahiTo(1,(got?1:0)*spring(u-.13,6,30));boy.face({open:1.1,wide:1.12,teeth:0,brow:-.5,browY:.9});
  shoot(t,u,[[0,{x:-.7,y:5.8,z:4.7,dist:6.4,yaw:-3,pitch:1,roll:-3,fov:42}],[.13,{x:-.6,dist:5.8,yaw:4,roll:4}],[.4,{x:1.15,y:7.7,z:4.1,dist:6.3,yaw:6,pitch:0,roll:-4},'io'],[len,{x:1.4,y:7.8,dist:5.2,yaw:-4,pitch:2,roll:4}]]);
  const yum=sm(seg(u,.36,.44));mum.g.rotation.set(.1-.08*yum,-.3,0);mum.head.rotation.set(-.06*yum+.13*yum*sin((u-.4)*19)*(u>.42?1:0),.1,-.1*yum);boy.g.updateMatrixWorld(true);const a=on(boy,.02,-.34,1.3),b=on(mum,0,-.55,1.06),q=sm(seg(u,.14,.34)),P=a.clone().lerp(b,q);P.y+=.5*sin(q*PI);P.z+=.7*sin(q*PI);if(u>.5)P.add(V(-.1,-.7*sm(seg(u,.5,.62)),.6*sm(seg(u,.5,.62))));
  const sh=mum.g.localToWorld(shoulder(mum,mum.L)),d=sh.clone().add(V(-.9,-.5,2.2)).sub(P).normalize(),sp=props.spoon;sp.visible=true;props.scoop.visible=got&&u<.4;sp.position.copy(P);sp.quaternion.setFromUnitVectors(V(0,1,0),d);reach(mum,mum.L,P.clone().addScaledVector(d,1.25),[-1,-.8,.2],[-1,0,0]);mum.L.pose(.95);hip(mum,mum.R);
  mum.face({open:lerp(.0,.42,sm(seg(u,.2,.32)))*(1-sm(seg(u,.37,.41))),wide:lerp(1,.8,yum),smile:lerp(-.2,1,yum),lid:lerp(.1,1,yum),brow:lerp(.25,-.25,yum),browY:lerp(.3,1,yum),...gaze(mum,P)});
  return{}},

/* 6. "GADHA kahin ka!" */
gadha(t,u,len){const mo=env('gadha'),w=[0,1,2].map(i=>WD('gadha',i)),tp=w[1]-.04,g=t-tp,X=boy.X,z=END('gadha');inside();show(mum.g);mum.g.position.set(1.95,5.15,3.1);
  shoot(t,u,[[0,{x:1.5,y:7.8,z:3.8,dist:5.6,yaw:-5,pitch:2,roll:4,fov:42}],[.14,{dist:6.5,yaw:3,roll:-3},'back'],[tp-CUT.gadha-.04,{x:-.1,y:5.7,z:4,dist:13.6,yaw:-5,pitch:3,roll:3},'io'],[tp-CUT.gadha+.3,{x:-.3,y:5.4,dist:14.6,yaw:5,pitch:4,roll:-4}],[z-CUT.gadha-.06,{x:-.7,y:5.2,dist:13,yaw:-3,roll:2}],[z-CUT.gadha+.24,{x:-1.05,y:5.5,z:4.6,dist:9.6,yaw:-10,pitch:-3,roll:6},'io'],[len,{dist:8.6,yaw:5,roll:-6}]],{shake:[[tp-CUT.gadha,.26,.32],[z-CUT.gadha+.04,.2,.4]]});
  if(g<.03){show(boy.g);blind();stand(boy);grope(boy,t);X.lidTo(.92);X.pot.visible=true;boy.head.rotation.set(0,.1,.1*sin(t*6));boy.face({open:.2,smile:-.8,brow:-.5,browY:.8})}
  else{show(donkey.g);const s=back(seg(g,.03,.2)),br=t>z+.02?sin(seg(t,z+.02,CUT.dona-.04)*PI)**.5:0,hh=br*(.62+.38*sin((t-z)*26));donkey.g.scale.set(lerp(.5,1,s),lerp(.3,1,s),lerp(.5,1,s));donkey.set({t,open:g<.3?.1:hh,brow:-.5,browY:.8,ear:g<.42?1.35*(1-back(seg(g,.22,.42))):.12*sin(t*20)*br,nod:-.42*br+.12*(1-br),tilt:.12*sin(t*5),neck:-.12*br,yaw:-.25+.2*sin(t*3),spin:5*exp(-max(0,g)*7)})}
  props.dust(V(-1.25,3.6,4.3),seg(g,0,.62),3.6,36,'#ffffff',0,.75);props.pulse(V(-1.25,4.5,5),seg(g,0,.3),4.5,cam);
  mum.g.rotation.set(.1,-.3,0);const sn=back(seg(u,0,.1));mum.head.rotation.set(.05-.1*mo,-.1,.04*sin(t*11));if(t<z+.05)pointAt(mum,mum.L,V(-1.3,5.2,4.4),1.55+.1*mo,[-.5,.4,.1]);else hip(mum,mum.L);hip(mum,mum.R);mum.face({open:mo*1.12,wide:1.1,smile:-.5,lid:t<z?lerp(1,.04,sn):.86,brow:.6,browY:.1+.3*mo,...gaze(mum,V(-1.1,5.6,5))});
  return{}},

/* 7. "Mummy! PAISE do na!" */
dona(t,u,len){const mo=env('dona'),w=[0,1,2,3].map(i=>WD('dona',i)),bg=back(seg(t,w[1]-.08,w[1]+.1)),tn=sm(seg(u,len-.3,len-.08));inside();show(donkey.g,mum.g);mum.g.position.set(2.1,5.15,2.6);donkey.g.position.set(-1.35,0,3.1);donkey.g.rotation.y=lerp(.36,.12,bg);
  shoot(t,u,[[0,{x:-.8,y:4.9,z:4.4,dist:11.4,yaw:12,pitch:-1,roll:-7,fov:42}],[.24,{x:-.85,y:5.0,dist:9.5,yaw:-3,roll:4},'back'],[w[1]-CUT.dona-.05,{dist:9.9,yaw:-8,roll:-3}],[w[1]-CUT.dona+.2,{x:-.7,y:4.75,z:4.9,dist:8.9,yaw:6,pitch:6,roll:5},'back'],[w[2]-CUT.dona+.06,{dist:9.3,yaw:-4,roll:-4}],[len-.2,{x:-.5,dist:9.6,yaw:5,roll:2}],[len,{x:.1,y:5.7,z:4,dist:8.8,yaw:9,roll:4},'in']]);
  donkey.set({t,open:mo*1.05,brow:-.6,browY:1,ear:.5*bg+.1*sin(t*9),beg:bg*(1+.12*sin(t*15)),tilt:.17*sin(t*5.2)*(1-bg)+.16*bg,nod:.08-.1*mo,yaw:lerp(.3,.0,bg),spin:t>w[2]?PI/2*sm(seg(t,w[2],w[2]+.1)):0});
  scold(t,0,{yaw:lerp(.5,-.35,tn),eyes:lerp(.9,.1,tn),arm:false,look:V(-1.1,5.5,5)});mum.head.rotation.y=lerp(.4,-.2,tn);mum.face({open:0,smile:-.8,wide:.9,lid:lerp(.95,.02,tn),brow:.55,browY:.2+.6*tn,...gaze(mum,V(-1.1,5.5,5))});
  return{}},

/* 8. "PAISE kya PED pe ugte hain?!" */
ped(t,u,len){const mo=env('ped'),w=[0,1,2,3,4,5].map(i=>WD('ped',i)),C=CUT.ped,k=sm(seg(t,w[2]-.12,w[2]+.06)),q=sm(seg(t,w[4]-.1,w[4]+.05));inside();show(mum.g,donkey.g);mum.g.position.set(1.55,5.15,3.6);donkey.g.position.set(-1.5,0,2.6);donkey.g.rotation.y=.62;donkey.set({t,open:.06,brow:-.55,browY:1,ear:.75,tilt:-.1,nod:.02,yaw:.3});
  shoot(t,u,[[0,{x:1.3,y:7.4,z:3.6,dist:7.4,yaw:18,pitch:-3,roll:8,fov:44}],[.2,{x:1.4,y:7.7,dist:5.9,yaw:0,roll:-4},'back'],[w[2]-C-.12,{dist:6.6,yaw:7,roll:3}],[w[2]-C+.16,{x:.9,y:7.6,dist:10.2,yaw:-7,pitch:-7,roll:-6},'back'],[w[4]-C-.1,{dist:9.4,yaw:3,roll:2}],[w[4]-C+.2,{x:1.45,y:7.8,z:4,dist:5.4,yaw:5,pitch:-2,roll:5},'back'],[len-.1,{dist:5.7,yaw:0,roll:0}],[len,{x:1.1,y:7.3,z:4.2,dist:6.6,yaw:-3,pitch:0,roll:-3},'in']],{shake:[[w[0]-C+.02,.22,.2],[w[2]-C,.4,.3],[w[4]-C,.35,.25]]});
  mum.g.rotation.set(-.03+.05*mo,-.1+.16*sin(t*4),.03*sin(t*7));mum.head.rotation.set(-.06-.12*mo,.06*sin(t*6),.1*sin(t*8));
  const up=k*(1-q);for(const[A,x]of[[mum.L,-1],[mum.R,1]]){A.to(x*lerp(lerp(1.35,.95,up),1.5,q),lerp(lerp(.55,2.45,up),1.0,q)+.12*sin(t*17+x),lerp(1.15,.7,k),[x,-.8,-.1],[lerp(-.6,-1.5,up),0,x*lerp(.9,.25,up)]);A.pose(.02)}
  mum.face({open:max(.06,mo*1.18),wide:1.15,smile:-.4,lid:.02,brow:.62,browY:.15+.5*mo,pupil:.95,...atCam(mum)});
  return{}},

/* 9. Silence. A tiny green leaf. */
sprout(t,u,len){inside();show(mum.g,donkey.g);const p=back(seg(u,.12,.27)),sh=seg(u,.42,len)**2,q=.09*sh*sin(t*70),look=V(-1.5,4.6,6.9);mum.g.position.set(1.35,4.7,4.2);mum.g.rotation.set(.42,-.5,.1);mum.head.rotation.set(.1,-.12,-.1);mum.L.to(-.75,-.25,.75,[-1,-.3,-.2],[.2,0,0]);mum.R.to(.75,-.25,.75,[1,-.3,-.2],[.2,0,0]);
  shoot(t,u,[[0,{x:-.45,y:5.0,z:5.4,dist:12.2,yaw:-10,pitch:4,roll:-4,fov:42}],[.16,{x:-.35,y:5.1,dist:11.4,yaw:-3,roll:2},'out'],[len,{x:-.5,y:5.0,z:5.8,dist:9.6,yaw:4,pitch:6,roll:-2}]],{beat:0,drift:.4,shake:[[.42,.28,len-.4]]});
  const wd=sm(seg(u,.14,.24));mum.face({open:.1+.3*sh,wide:.7,smile:-.3,lid:lerp(.25,0,wd),brow:lerp(.4,-.35,wd),browY:lerp(.1,1,wd),pupil:lerp(1,.8,wd),...gaze(mum,look)});donkey.g.position.set(-2.0,0,2.5);donkey.g.rotation.y=.35;donkey.set({t,open:.08+.3*sh,brow:-.5,browY:1,neck:.42,nod:.25,ear:lerp(.6,-.12,wd)+.05*sin(t*40)*sh,tilt:.1,yaw:.1});
  room.money.position.x+=q;room.money.rotation.z=q;room.table.position.y=.12*abs(sin(t*60))*sh;const s=props.sprout;s.visible=u>.12;s.position.set(MONEY.x+q,2.98,6.75);s.scale.set(1.05*p,max(.01,1.05*p),1.05*p);s.rotation.set(0,.2*sin(t*5),.12*sin(t*7)+q*2);
  return{}},

/* 10. BOOM, straight through the ceiling */
tree(t,u,len){inside();show(mum.g,donkey.g);const g=u,k=lerp(0,.3,out(seg(u,0,.36))),b=out(seg(u,0,.4)),P=V(-1.35,0,6.6);tree.g.position.copy(P);tree.g.rotation.y=.4;tree.set(max(.004,k),t);room.money.visible=false;room.table.visible=u<.02;room.hole.visible=u>.24;room.hole.position.set(P.x,14.93,P.z);
  shoot(t,u,[[0,{x:-.9,y:4.6,z:6,dist:9.6,yaw:4,pitch:7,roll:-2,fov:46}],[.22,{x:-.6,y:6.0,z:5.5,dist:15.5,yaw:-5,pitch:0,roll:4},'out'],[.32,{x:-.8,y:8.0,dist:15,yaw:-9,pitch:-9,roll:-3}],[len,{x:-1.2,y:15.5,z:6.2,dist:12,yaw:-18,pitch:-34,roll:-9},'in']],{beat:0,shake:[[.0,.6,.5]]});
  mum.g.position.set(1.7+1.3*b,5.15+1.1*bell(u,0,.5),3.4-1.2*b);mum.g.rotation.set(-.35*b,-.5,-.35*b);mum.L.to(-1.3,2.3+.2*sin(t*30),.5,[-1,-.5,0],[-1.4,0,.4]);mum.R.to(1.3,2.3+.2*sin(t*27),.5,[1,-.5,0],[-1.4,0,-.4]);mum.L.pose(0);mum.R.pose(0);mum.head.rotation.x=-.3;mum.face({open:1,wide:.9,smile:-.4,lid:0,brow:-.5,browY:1,pupil:.7,lookY:.8});
  donkey.g.position.set(-1.9-1.6*b,1.4*bell(u,0,.45),2.6-1.2*b);donkey.g.rotation.set(-.35*b,.3,.3*b);donkey.set({t,open:.9,brow:-.6,browY:1,ear:.9,nod:-.4});
  props.shatter(V(P.x,2,P.z),u+.001,1.05);props.dust(V(P.x,1.2,P.z),seg(u,0,.6),5.2,40,'#e9d9bd',0,.4);notes.burst(u,V(P.x,2.6,P.z+.3),{v:8,up:15,k:.75,s:1.1});
  return{blur:3}},

/* 11. Out of the roof */
out(t,u,len){outside(24,V(0,12,-10));show(tree.g);yard.rub.forEach(m=>m.visible=true);const k=lerp(.26,1,sm(seg(u,-.05,.42)));tree.set(k,t);tree.g.rotation.z=.05*spring(u-.3,3,14);notes.burst(u-.1,V(0,30,-11),{v:22,up:8,s:2.6,k:.9});props.shatter(V(0,10,-10.5),u+.12,1.9,16);props.dust(V(0,9.6,-9),seg(u,-.1,.6),7,34,'#efe3cc',0,.35);
  shoot(t,u,[[0,{x:0,y:14,z:-10,dist:35,yaw:-14,pitch:-8,roll:-5,fov:50}],[.32,{x:0,y:17,z:-10,dist:44,yaw:-5,pitch:-7,roll:3},'out'],[len-.1,{y:17.4,dist:47,yaw:5,roll:-2}],[len,{x:.2,y:14,z:-6,dist:36,yaw:9,roll:-5},'in']],{shake:[[0,.22,.45]]});
  show(mum.g);mum.g.position.set(2.6,5.15,1.5);mum.g.rotation.set(-.1,-2.6,0);mum.L.to(-1.2,2.4,.4,[-1,-.5,0],[-1.4,0,0]);mum.R.to(1.2,2.4,.4,[1,-.5,0],[-1.4,0,0]);show(donkey.g);donkey.g.position.set(-3.4,0,1);donkey.g.rotation.y=2.7;donkey.set({t,nod:-.4,ear:.3+.2*sin(t*20)});
  return{}},

/* 12. NOW she sees something. "PAISE ped pe ugte hain! PED pe ugte hain!" */
glee(t,u,len){const mo=env('ugte','ugte2'),C=CUT.glee,p1=WD('ugte',1),p2=WD('ugte2',0),p3=p2+.36,h=t<p2-.1?0:1;outside(15,V(0,5,-1));show(mum.g,tree.g);tree.set(1,t);yard.rub.forEach(m=>m.visible=true);
  shoot(t,u,[[0,{x:0,y:7.9,z:3.4,dist:7.4,yaw:14,pitch:-3,roll:8,fov:46}],[.2,{y:8.0,dist:5.9,yaw:0,roll:-4},'back'],[p1-C-.1,{dist:6.4,yaw:5,roll:3}],[p1-C+.26,{x:0,y:7.2,z:2,dist:15.5,yaw:-7,pitch:-4,roll:-4},'back'],[p2-C-.14,{y:7.6,dist:12.8,yaw:4,roll:3}],[p2-C+.24,{x:0,y:8.6,z:0,dist:20,yaw:7,pitch:-3,roll:4},'back'],[p3-C+.36,{x:0,y:10.4,z:-2,dist:26,yaw:-4,pitch:-3,roll:-3}],[len-.14,{dist:26.5,yaw:3,roll:2}],[len,{x:0,y:8.5,z:0,dist:20,yaw:7,roll:-4},'in']],{shake:[[p1-C,.3,.35],[p2-C,.25,.35],[p3-C,.2,.35]]});
  [[-3.9,-1.6,p1],[4.2,-2.1,p1+.09],[-7.0,-4.6,p2],[7.4,-5,p2+.08],[-2.5,-6.0,p3],[3.1,-6.2,p3+.08]].forEach(([x,z,a],i)=>{const q=seg(t,a,a+.5);trees[i].g.position.set(x,0,z);trees[i].set(q,t);if(t>=a&&t<a+.5)props.dust(V(x,.3,z+.6),seg(t,a,a+.5),2.8,11,'#c9b48a',(i%6)*11,.4)});
  const hop=abs(sin((t-C)*2*PI)),a1=max(bell(t,p1-.14,p1+.5),bell(t,p2-.12,p2+.42),bell(t,p3+.1,p3+.75));mum.g.position.set(0,5.15+.5*hop*sm(seg(u,.2,.4)),3.4);mum.g.rotation.set(-.04,.16*sin(t*5),.05*sin(t*8));mum.head.rotation.set(-.08-.1*mo,.08*sin(t*6),.12*sin(t*7));
  for(const[A,x]of[[mum.L,-1],[mum.R,1]]){A.to(x*lerp(1.05,1.3,a1),lerp(1.0,2.55,a1)+.1*sin(t*19+x),lerp(1.15,.5,a1),[x,-.8,-.1],[lerp(-.8,-1.5,a1),0,x*.3]);A.pose(.02)}
  mum.face({open:max(.3,mo*1.15),wide:1.2,smile:1,lid:0,brow:-.1,browY:1});mum.X.greed(1+.14*sin(t*4*PI));notes.rain(t,{c:[0,0,-1],w:[17,17,13],v:6.5,s:1.05});
  return{}},

/* 13. Money everywhere, and he cannot see it. "Mummy! Paise KAHAN hain?!" ... and the first line answers. */
kahan(t,u,len){const mo=env('kahan'),w=[0,1,2,3].map(i=>WD('kahan',i)),C=CUT.kahan,wh=sm(seg(u,len-.16,len));outside(14,V(0,4,0));show(donkey.g,mum.g,cow.g,tree.g);tree.set(1,t);yard.rub.forEach(m=>m.visible=true);stuck.forEach(m=>m.visible=true);cud.visible=true;[[-4.6,-3.2],[4.9,-3.6],[-7.6,-5.6],[8,-6]].forEach(([x,z],i)=>{trees[i].g.position.set(x,0,z);trees[i].set(1,t)});
  shoot(t,u,[[0,{x:-.1,y:5.4,z:1.5,dist:17,yaw:13,pitch:2,roll:7,fov:42}],[.26,{x:-.2,y:5.4,z:2.6,dist:11.6,yaw:-3,roll:-3},'back'],[w[1]-C-.04,{dist:12.2,yaw:6,roll:3}],[w[2]-C-.12,{dist:11.2,yaw:-6,roll:-3}],[w[2]-C+.16,{x:-.25,y:5.5,z:3.2,dist:8.1,yaw:4,pitch:-1,roll:6},'back'],[len-.2,{dist:8.6,yaw:-5,roll:-3}],[len,{x:.2,y:5.45,z:3,dist:14,yaw:-20,pitch:3,roll:-6},'in']],{shake:[[w[2]-C,.35,.25]]});
  const lk=sin((t-C)*5.2);donkey.g.position.set(-.35,0,1.7);donkey.g.rotation.y=.12+.1*lk;donkey.set({t,open:mo*1.08,brow:-.55,browY:1,ear:.25+.2*sin(t*7),yaw:.62*lk*(1-.6*sm(seg(t,w[2]-.1,w[2]))),tilt:.12*sin(t*6),nod:-.03-.1*mo,neck:.04*sin(t*4),beg:t>w[1]?back(seg(t,w[1],w[1]+.14))*(.62+.2*sin(t*13)):0,spin:PI/2*(sm(seg(t,w[1]-.2,w[1]-.1))+sm(seg(t,w[2]+.2,w[2]+.3)))});
  mum.g.position.set(3.0,5.15,-2.0);mum.g.rotation.set(-.05,-.35+.3*sin(t*5),.06*sin(t*9));mum.g.position.y+=.35*abs(sin(t*2*PI));for(const[A,x]of[[mum.L,-1],[mum.R,1]]){A.to(x*(.9+.3*sin(t*9+x)),1.9+.6*sin(t*11+x*1.4),.9,[x,-.8,-.1],[-1.2,0,0]);A.pose(.4)}mum.face({open:.7+.2*sin(t*12),wide:1.2,smile:1,lid:0,browY:1});mum.X.greed(1);
  cow.g.position.set(-2.35,0,-2.6);cow.g.rotation.y=-.5;show(brain.g);brain.g.position.set(-2.1,3.7,-3.1);brain.g.rotation.y=.1;brain.g.scale.setScalar(1.55);brain.set({t,chew:t*17,eat:1,look:[.4,-.1],lid:.25});cow.set({t,chew:t*12,look:[.3,0],lid:.5});notes.rain(t,{c:[0,0,0],w:[17,15,12],k:.62,v:6,s:.95});
  return{blur:wh>0?4:1}}
};

const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
function pose(t,q){reset();return SHOT[q.s](t,t-CUT[q.s],q.len)||{}}

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
const hf={type:THREE.HalfFloatType},A4=new THREE.WebGLRenderTarget(1080,1920,{...hf,samples:4}),A1=new THREE.WebGLRenderTarget(1080,1920,hf),acc=new THREE.WebGLRenderTarget(1080,1920,hf);
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(5.))*k,1.);}',transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}),fs=new FullScreenQuad(addM);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,hf));comp.addPass(new TexturePass(acc.texture));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.11,.45,1.4));comp.addPass(new OutputPass());
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r-.5},SHUT=.3/30;
// how far does the picture move while the shutter is open: the space around the camera, plus every object big enough to notice
const pts=()=>[[0,0],[.35,.6],[-.35,.6],[.35,-.6],[-.35,-.6]].flatMap(([x,y])=>[.4,1].map(d=>V(x,y,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.userData.d*d).add(cam.position)));
const spots=()=>{sc.updateMatrixWorld(true);cam.updateMatrixWorld();const o=new Map();sc.traverseVisible(m=>{if(!m.isMesh)return;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,R=g.boundingSphere.radius*.7,at3=(k,M)=>o.set(k,[[0,0,0],[R,0,0],[0,R,0]].map(([x,y,z])=>V(c.x+x,c.y+y,c.z+z).applyMatrix4(M).project(cam)));
  if(m.isInstancedMesh)for(let i=0;i<min(m.count,240);i++){m.getMatrixAt(i,im4);if(abs(im4.elements[0])+abs(im4.elements[1])+abs(im4.elements[2])>1e-4)at3(m.uuid+i,im4.clone().premultiply(m.matrixWorld))}else at3(m,m.matrixWorld)});return o},im4=new THREE.Matrix4();
const seen=p=>p.z<1&&abs(p.x)<1.05&&abs(p.y)<1.05,gap=(a,b)=>Math.hypot((a.x-b.x)*540,(a.y-b.y)*960);
function moved(t,t1,q){pose(t1,q);const h=pose(t,q);cam.userData.d=max(2,cam.position.length()*.8);const a=pts().map(p=>[p,p.clone().project(cam)]),A=spots();pose(t1,q);let px=0,own=0;for(const[p,b]of a)px=max(px,gap(p.clone().project(cam),b));
  const B=spots();for(const[m,p]of A){const e=B.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<22)continue;for(let i=0;i<3;i++)if(seen(p[i])&&seen(e[i]))own=max(own,gap(p[i],e[i]))}return[max(px,own),h,px]}
window.motion=f=>{const t=f/30+1e-6,q=at(t);tf=t;return moved(t,min(t+1/30,q.end-1e-4),q)[0]};      // pixels the picture moves in one frame
const samples=(px,h)=>px<4&&!h.blur?1:min(20,max(h.blur||1,1+Math.ceil(px/8)));     // copies at most 8 px apart, so fast things smear instead of doubling
// biggest single jump inside one frame, in pixels, against the whole movement of that frame: a lonely jump means a double image
window.jumps=f=>{const t=f/30+1e-6,q=at(t),t1=min(t+SHUT,q.end-1e-4),K=12;tf=t;let P=null,big=0,all=0;pose(t1,q);for(let i=0;i<=K;i++){pose(lerp(t,t1,i/K),q);if(!cam.userData.d)cam.userData.d=8;const A=spots();if(P){let s=0;const L=[];for(const[m,p]of P){const e=A.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<30||!seen(p[0])||!seen(e[0]))continue;L.push(gap(p[0],e[0]))}L.sort((a,b)=>b-a);s=L[Math.floor(L.length*.3)]||0;big=max(big,s);all+=s}P=A}return[Math.round(big),Math.round(all)]};
window.plan=f=>{const t=f/30+1e-6,q=at(t);tf=t;const[px,h,c]=moved(t,min(t+SHUT,q.end-1e-4),q);return[Math.round(c),Math.round(px),max(1,min(18,max(h.blur||1,Math.ceil(c/11)))),samples(px,h)]};
function draw(t){const q=at(t),t1=min(t+SHUT,q.end-1e-4);tf=t;const[px,h]=moved(t,t1,q);
  const N=window.FAST?1:samples(px,h),rt=N<4?A4:A1;r.autoClear=true;r.setRenderTarget(acc);r.setClearColor(0,0);r.clear();
  for(let i=0;i<N;i++){pose(lerp(t,t1,N>1?i/(N-1):0),q);if(N>1){cam.setViewOffset(1080,1920,hal(i+1,2),hal(i+1,3),1080,1920)}r.setRenderTarget(rt);r.clear();r.render(sc,cam);addM.uniforms.t.value=rt.texture;addM.uniforms.k.value=1/N;r.autoClear=false;r.setRenderTarget(acc);fs.render(r);r.autoClear=true;cam.clearViewOffset()}
  r.setRenderTarget(null);comp.render();return{q,N,px}}
// ---------- captions, counter, question
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),num=cnt.querySelector('b'),lab=cnt.querySelector('i'),Q=$('q');Q.innerHTML='Tumhari Mummy ka<br><b>#1 TAANA</b> kaunsa hai? 👇';
const NO={ghaas:2,field:2,dahi:3,taste:3,gadha:4,dona:4,ped:5,sprout:5,tree:5,out:5};
window.FRAMES=Math.round(DUR*30);
window.renderFrame=f=>{const t=f/30+1e-6,{q,N,px}=draw(t),{s,u,len}=q;
  const c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const big=s==='hook',fresh=['ghaas','dahi','gadha','ped'].includes(s)&&u<.24?1+.3*(1-u/.24):1;cnt.className=big?'big':'';lab.textContent=big?'Jab Mummy ke TAANE':'TAANA';num.textContent=big?'SACH ho jayein!':(NO[s]||5)+' / 5';cnt.style.transform=`translateX(-50%) scale(${fresh})`;
  const qk=t-CUT.glee-.5;Q.style.display=qk>0?'':'none';if(qk>0)Q.style.transform=`translateX(-50%) scale(${back(qk/.2)})`;cnt.style.display=qk>0||s==='field'?'none':'';
  const fl=$('fl');let o=0;if(s==='tree')o=sm(seg(u,len-.09,len));if(s==='out')o=1-sm(seg(u,0,.14));fl.style.background='#fffbe8';fl.style.display=o>.01?'':'none';fl.style.opacity=o;
  return{s,N,px:Math.round(px)}};
// cover for the profile grid: everything important sits in the middle 3:4 part
window.renderCover=()=>{const t=CUT.dona+.5,q=at(t);tf=t;pose(t,q);
  donkey.g.position.set(-1.25,.35,4.2);donkey.g.rotation.set(0,.3,0);donkey.head.scale.setScalar(1.12);donkey.set({t:.2,open:.62,brow:-.6,browY:1,ear:.34,tilt:-.1,nod:-.04,yaw:.06});
  mum.g.position.set(1.75,5.0,1.7);mum.g.rotation.set(.1,-.3,-.03);mum.head.rotation.set(.02,.06,-.06);mum.head.scale.setScalar(1.06);
  cam.fov=36;cam.position.set(.15,6.5,21.4);cam.lookAt(.15,5.5,0);cam.rotateZ(3*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  mum.L.to(-1.3,2.5,.9,[-1,-.7,-.1],[-1.35,0,.12]);mum.L.pose(1,0);mum.L.end.scale.set(1.3*Math.sign(mum.L.end.scale.x),1.3,1.3);hip(mum,mum.R);mum.face({open:1,wide:1.15,smile:-.4,lid:.02,brow:.6,browY:.3,...atCam(mum)});room.arrow.visible=false;
  r.setRenderTarget(acc);r.setClearColor(0,1);r.clear();r.setRenderTarget(A4);r.clear();r.render(sc,cam);addM.uniforms.t.value=A4.texture;addM.uniforms.k.value=1;r.setRenderTarget(acc);r.autoClear=false;fs.render(r);r.autoClear=true;r.setRenderTarget(null);comp.render();
  for(const i of['q','fl'])$(i).style.display='none';cnt.className='';cnt.style.display='';cnt.style.top='318px';cnt.style.left='300px';cnt.style.transform='translateX(-50%) scale(1.1) rotate(-4deg)';lab.textContent='MUMMY BOLI:';lab.style.letterSpacing='5px';num.textContent='GADHA!';num.style.color='#ff4b55';
  cap.innerHTML='<span style="display:block">MUMMY KE TAANE</span><b style="display:block">SACH HO GAYE!</b>';Object.assign(cap.style,{top:'1352px',left:'0',right:'0',fontSize:'100px',lineHeight:'1.06',letterSpacing:'-4px',webkitTextStroke:'24px #0b0c10',transform:'rotate(-3deg)'});cap.querySelector('b').style.fontSize='126px'};
await Promise.all(['900 56px Inter','800 74px Inter','700 24px Inter','800 50px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
