// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
export async function direct({r,sc,key,hemi,rim,T,lip,boy,mum,aun,bones,sky,street,tower,modern,neon,desert,crowd,autos,robot,bagA,bagB,dog,ring,props}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,rad=PI/180,{sin,cos,abs,min,max,floor,exp}=Math;
const cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,seg=(u,a,b)=>cl((u-a)/(b-a));
const E={lin:x=>x,sm,out:x=>1-(1-x)**4,in:x=>x**3,io:x=>x<.5?8*x**4:1-8*(1-x)**4,back:x=>1+2.7*(x-1)**3+1.7*(x-1)**2};
const back=x=>E.back(cl(x)),out=x=>E.out(cl(x)),bell=(u,a,b)=>sin(seg(u,a,b)*PI);

// ---------- camera: key frames around a point, always floating, with a small zoom bump on every beat (.5 s)
const cam=new THREE.PerspectiveCamera(40,1080/1920,.05,260),CH=['x','y','z','yaw','pitch','dist','roll','fov'];
function track(u,K){let a=null,p={fov:40,roll:0,yaw:0,pitch:0};for(const[t,v,e]of K){const n={...p,...v};if(!a||t<=u+1e-6){a=[t,n];p=n;continue}const q=E[e||'sm'](seg(u,a[0],t)),o={};for(const c of CH)o[c]=lerp(a[1][c],n[c],q);return o}return a[1]}
function shoot(t,u,K,{shake=[],beat=.05,drift=1,free=0}={}){
  const c=track(u,K),bt=t%.5,p=min(1,bt/.06)*exp(-max(0,bt-.06)*8),d=c.dist*(1-beat*p),k=drift;
  const yaw=(c.yaw+k*2.6*sin(t*1.9))*rad,pit=(c.pitch+k*1.3*sin(t*2.7+1))*rad;let sx=0,sy=0,sr=0;
  for(const[a,g,l]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=g*(1-(u-a)/l)**1.5;sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}
  cam.fov=c.fov;cam.position.set(c.x+sin(yaw)*cos(pit)*d,c.y+sin(pit)*d,c.z+cos(yaw)*cos(pit)*d);
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*d*.1);cam.translateY(sy*d*.1);cam.updateProjectionMatrix();cam.updateMatrixWorld()}

// ---------- helpers for acting
const S=n=>T.lines[n][0],D=n=>T.lines[n][1],WD=(n,i)=>S(n)+T.words[n][i],CUT=T.cuts,names=Object.keys(CUT),DUR=T.dur;
let tf=0;const env=(...n)=>max(0,...n.map(k=>lip[k][Math.round((tf-S(k))*30)]||0));
const gaze=(P,v)=>{P.head.updateWorldMatrix(true,false);const q=P.head.worldToLocal(v.clone()).normalize(),c=x=>max(-.85,min(.85,x));return{lookX:c(q.x/max(.35,q.z)*1.1),lookY:c(q.y/max(.35,q.z)*1.1)}},atCam=P=>gaze(P,cam.position);
const blink=(u,...at)=>max(0,...at.map(b=>1-abs(u-b)/.08));
const aim=(o,p,n,up=V(0,1,0))=>{const z=n.clone().normalize(),x=up.clone().cross(z).normalize(),y=z.clone().cross(x);o.position.copy(p);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const show=(...a)=>a.forEach(o=>o.visible=true);

// ---------- places: the boy always stands in front, the two women behind him, the clock tower between them
const B0=V(0,3.15,2.6),M0=V(-1.75,5.15,-2.4),A0=V(1.85,5.15,-2.6),TW=V(0,0,-15.5),D2=PI/180;
const people=[boy,mum,aun,bones];
function reset(){
  for(const s of[street,modern,neon,desert])s.g.visible=false;crowd.g.visible=robot.g.visible=dog.g.visible=ring.g.visible=bagA.g.visible=bagB.g.visible=false;autos.forEach(a=>a.visible=false);props.reset();tower.g.visible=true;tower.g.position.copy(TW);tower.in.rotation.set(0,0,0);
  for(const P of people){P.g.visible=false;P.g.rotation.set(0,0,0);P.g.scale.set(1,1,1);P.head.rotation.set(0,0,0);P.head.scale.setScalar(1);P.head.position.set(0,P===mum||P===aun?2.95:2.42,0);P.L.pose(.15);P.R.pose(.15)}
  boy.g.position.copy(B0);bones.g.position.copy(B0);mum.g.position.copy(M0);aun.g.position.copy(A0);aun.g.scale.set(1.1,1,1.12);mum.X.glasses.visible=false;aun.X.glassesTo(1);mum.X.veil.visible=false;mum.X.swirl.forEach(q=>q.visible=true);
  bones.FR.f.visible=bones.FR.end.visible=true;bones.X.jaw.position.set(0,0,0);bones.X.jaw.rotation.set(0,0,0);bones.X.maw.visible=true;bagA.set(0,0);bagB.set(0,0);bagA.g.scale.setScalar(1);bagB.g.scale.setScalar(1);look(0)}
// how old is he? 0 = ten years, 1 = beard, 2 = uncle, 3 = old man
function look(n,L=0,sw,sd){const X=boy.X,c=n===3?'#f3f0e8':'#17120f';X.cap.visible=X.spikes.visible=n<2;X.side.visible=n>1;X.tuft.visible=n===3;X.comb.visible=X.mous.visible=boy.belly.visible=n===2;X.mous.scale.setScalar(1);boy.belly.scale.setScalar(1);X.wrinkle.visible=n===3;X.hairM.color.set(c);X.sideM.color.set(c);X.browM.color.set(n===3?c:'#0f0d0c');X.eyes.forEach(e=>e.br.scale.setScalar(n===3?1.4:1));X.beardTo(n===2?0:L,sw,sd)}
// light follows the sun, so shadows swing round while the years fly
function light(k,pal='day',o={}){const n=sky.set(k,pal),a=n.ang,nt=n.night,s=pal==='neon';key.target.position.set(0,4,0);key.position.set(cos(a)*13,4+max(4,abs(sin(a))*13),10);key.intensity=lerp(pal==='sand'?2.3:2.05,s?1.0:.75,s?1:nt);key.color.set(s?'#ff9ce8':nt>.5?'#9fb6ff':pal==='sand'?'#ffe2b0':'#fff1dc');hemi.intensity=lerp(.78,s?.85:.55,s?1:nt);hemi.color.set(s?'#8fd8ff':nt>.5?'#8fa6e8':'#ffffff');hemi.groundColor.set(s?'#8a3cff':pal==='sand'?'#e0b070':'#d8c4a8');
  rim.position.set(-7,9,-9);rim.target.position.set(0,5,0);rim.intensity=s?1.7:.7;rim.color.set(s?'#38f2ff':'#bcd8ff');sc.environmentIntensity=lerp(.45,.3,nt)*(o.e||1);key.target.updateMatrixWorld();rim.target.updateMatrixWorld()}
const place=(n,t)=>{if(n<2){show(street.g);street.wind(t);tower.age(n);if(n===1){show(modern.g);modern.grow(1,t)}}else if(n===2){show(neon.g);neon.set(t);tower.age(2)}else{show(desert.g);desert.set(t);tower.age(3);tower.clock(150.8);tower.g.position.set(-2.6,-7.2,-15);tower.in.rotation.set(-.12,.32,.27)}};
// hands
const stand=(P,w=.42)=>{P.FL.to(-w,-2.86,0);P.FR.to(w,-2.86,0)};
function plant(P,w=.42,z=2.6){P.g.updateMatrixWorld(true);const x=P.g.position.x,l=P.g.worldToLocal(V(x-w,.29,z)),q=P.g.worldToLocal(V(x+w,.29,z)),a=-P.g.rotation.x;P.FL.to(l.x,l.y,l.z,undefined,[a,0,0]);P.FR.to(q.x,q.y,q.z,undefined,[a,0,0])}
function carry(P,t,k=1,sw=.07,only){P.g.updateMatrixWorld(true);[[P.L,bagA],[P.R,bagB]].forEach(([l,b],i)=>{if(only!==undefined&&only!==i)return;b.g.visible=true;const w=k>=1?l.end.getWorldPosition(V()):P.g.localToWorld(l.J.e.clone().lerp(l.J.t,k));b.g.position.set(w.x,w.y-.05,w.z);b.g.rotation.set(sw*sin(t*6+i),i?-.45:.45,sw*cos(t*5+i*2))})}
const hang=(P,t,y=-.4)=>{P.L.to(-1.02,y+.03*sin(t*5),.3,[-1,-.2,-.5],[.2,0,0]);P.R.to(1.02,y+.03*sin(t*5+1),.3,[1,-.2,-.5],[.2,0,0]);P.L.pose(.9);P.R.pose(.9)};
const two=h=>h.pose(1,0,0,1);     // two fingers: "do minute"
const headOf=P=>P.head.getWorldPosition(V());
// the two women, turned to each other. e = how lively, talk = silent chatter
function chat(P,t,{e=1,talk=.32,sp=1,arms=true}={}){const m=P===mum,s=m?1:-1,ph=m?0:2.1,o=m?aun:mum,N=m?P.L:P.R,F=m?P.R:P.L,q=t*sp;show(P.g);P.g.rotation.set(.05,s*.95+.05*sin(q*3+ph),0);P.g.position.y+=.05*abs(sin(q*5+ph))*e;P.head.rotation.set(.06+.05*sin(q*7+ph)*e,.06*sin(q*3.1+ph),s*.05+.09*sin(q*4.3+ph)*e);
  if(arms){N.to(-s*(.85+.12*sin(q*5+ph)),1.0+.42*sin(q*6+ph)*e,1.15+.25*cos(q*5+ph)*e,[-s,-.7,-.1],[-.7+.3*sin(q*6+ph),0,s*.3]);F.to(s*.72,.55+.3*sin(q*4.4+ph+1)*e,1.25,[s,-.7,-.1],[-.5,0,0])}
  P.face({open:talk*(.55+.45*sin(q*16+ph))*(.6+.4*sin(q*3.7+ph)),wide:1.05,smile:.9,lid:max(.06,blink((t+ph)%1.9,.6)),brow:.05,browY:.45+.35*sin(q*5+ph),...gaze(P,headOf(o))})}
const SH=WD('beta',3)+.12,HX=.7,HY=2.42,HZ=1.72;               // SH: the moment his beard shoots out. H: her two fingers in the first frame
const swingBack=g=>-.2-.85*exp(-g*5.5)*cos(g*15);        // the beard falls down and swings to rest
const clockRun=(t,a,b,h0,h1,p)=>tower.clock(lerp(h0,h1,sm(p)));

const SHOT={
/* 1. HOOK. One unbroken move: her two fingers in the lens, she runs to Aunty, the years race past him, and a beard shoots out of his face. */
hook(t,u){
  const mo=env('beta'),tDo=WD('beta',2),tMi=WD('beta',3),r0=.5,r1=SH,sh=SH,p=seg(t,r0,r1),run=t<r0?0:t<r1?p:1,k=.07+(t<r0?0:E.sm(p)*3.0);      // three days per ... many years
  place(0,t);show(boy.g,mum.g,aun.g);light(k);clockRun(t,0,0,8.2,8.2+58,run);crowd.set(t,bell(t,r0-.05,r1+.12)**.5*(t>r0-.05&&t<r1+.12?1:0),1-seg(t,r1-.32,r1-.26));
  // Mummy: fingers to the lens, then spins away with open arms
  const tn=sm(seg(t,.24,.42)),L=1-tn;chat(aun,t,{e:1.3,talk:.4,sp:1+1.6*p*(1-p)*4,arms:true});
  if(tn<1){mum.g.rotation.set(.13*L,lerp(.02,.95,tn),0);mum.head.rotation.set(.05*L-.1*mo,.05*sin(t*9),lerp(-.1,0,tn)+.05*sin(t*14));mum.R.to(lerp(HX,.72,tn),lerp(HY+.05*sin(t*26),.9,tn),lerp(HZ,1.2,tn),[1,-.8,-.1],[lerp(-1.42,-.7,tn),lerp(-.12,0,tn),lerp(-.1+.16*sin(t*22),0,tn)]);two(mum.R);mum.L.to(-.95,-.3,.5,[-1,-.2,-.6],[.6,1.2,0]);
    mum.face({open:max(mo*1.05,.08),wide:1.15,smile:1,lid:.06,brow:-.05,browY:.7,...(tn<.4?atCam(mum):gaze(mum,headOf(aun)))})}
  else{chat(mum,t,{e:1.3,sp:1+1.6*p*(1-p)*4,talk:0});mum.face({open:max(mo,.1),wide:1.1,smile:1,lid:.06,browY:.6,...gaze(mum,headOf(aun))});const w=1-sm(seg(t,.55,.8));if(w>0)for(const[P,s]of[[mum,1],[aun,-1]]){P.L.to(-1.45,1.75,.75,[-1,-.6,0],[-1,0,0]);P.R.to(1.45,1.75,.75,[1,-.6,0],[-1,0,0])}}
  // he waits, two heavy bags
  const g=t-sh,wow=sm(seg(g,-.02,.07));look(g>0?1:0,g>0?2.5*(1-exp(-g*17)*cos(g*20)):0,swingBack(max(0,g)),.07*sin(t*9));hang(boy,t);stand(boy);carry(boy,t,1,.07+.12*p*(1-p)*4);
  boy.head.rotation.set(lerp(.02,-.13,wow)+.05*sin(g*30)*exp(-max(0,g)*8)*(g>0?1:0),.12*sin(t*3)*(1-wow),.05*sin(t*4));boy.g.position.y+=.18*bell(g,0,.22);
  boy.face(g<0?{open:0,smile:-.75,lid:max(.42,blink(t%.42,.2)),brow:-.12,browY:.05,lookX:0,lookY:t<.6?.1:-.02}:{open:.95*wow,wide:.95,smile:-.7,lid:0,brow:-.5,browY:1,pupil:.92,lookX:0,lookY:g<.24?-.1:lerp(-.1,-.8,sm(seg(g,.24,.34)))});
  props.dust(V(-.3,.3,-1.6),seg(t,.26,.75),2.6,14);if(g>0)props.pulse(V(0,5.0,3.9),seg(g,0,.3),4.5,cam);
  shoot(t,u,[[0,{x:-1.52,y:7.98,z:-1.5,dist:2.95,yaw:5,pitch:-3,roll:7,fov:60}],[.13,{dist:2.78,roll:5}],[.46,{x:.05,y:6.1,z:.6,dist:16.2,yaw:-13,pitch:5,roll:-6,fov:42},'back'],[.8,{x:.05,y:5.9,z:1.0,dist:14,yaw:9,pitch:2,roll:5},'io'],[sh-.07,{x:0,y:5.65,z:1.6,dist:11.6,yaw:16,pitch:0,roll:-4}],
    [sh+.1,{x:0,y:5.25,z:2.9,dist:7.0,yaw:-9,pitch:1,roll:9},'out'],[sh+.34,{x:0,y:4.9,z:2.9,dist:8.4,yaw:6,pitch:-3,roll:-5}],[CUT.beard,{x:0,y:4.95,z:3,dist:7.2,yaw:14,pitch:-5,roll:-8}]],{beat:.02,drift:.6,shake:[[.02,.12,.14],[sh,.55,.32]]});
  return{blur:p>0&&p<1?4:1}},

/* 2. "Mummy! Meri DAADHI aa gayi!" */
beard(t,u,len){const mo=env('daadhi'),w=T.words.daadhi.map(x=>x+S('daadhi')-CUT.beard),lift=sm(seg(u,w[1]-.15,w[1]+.1)),pull=lift*(.5+.5*sin(t*15));place(0,t);show(boy.g);light(.07);tower.clock(66.2);chat(mum,t);chat(aun,t);
  const hx=lerp(-.13,-.12-.08*mo,sm(seg(u,.12,.24)))+.24*bell(u,0,.26);look(1,2.5,lerp(swingBack(t-SH),-.62-.12*pull,lift)-1.6*max(0,hx),.1*sin(t*6)*(1-lift));stand(boy);boy.g.position.y+=.07*abs(sin(t*13))*lift;
  const y=lerp(-.35,.55+.16*pull,lift);boy.L.to(-lerp(1.0,.42,lift),y,lerp(.3,1.12,lift),[-1,-.5,-.2],[lerp(.2,-.9,lift),0,.3*lift]);boy.R.to(lerp(1.0,.42,lift),y-.1*lift,lerp(.3,1.12,lift),[1,-.5,-.2],[lerp(.2,-.9,lift),0,-.3*lift]);boy.L.pose(.8);boy.R.pose(.8);carry(boy,t,lerp(1,.35,lift)>=.99?1:lerp(.98,.3,lift),.12);
  boy.head.rotation.set(hx,.1*sin(t*5)*sm(u/.15),lerp(.05*sin(t*4),.13*sin(t*7.2),sm(u/.15)));boy.face({open:mo*1.1,wide:1,smile:-.8,lid:blink(u,w[1]-.12),brow:-.55,browY:.95,pupil:1.05,...(u<.14?{lookX:0,lookY:-.8}:atCam(boy))});
  shoot(t,u,[[0,{x:0,y:4.95,z:3,dist:7.2,yaw:14,pitch:-5,roll:-8,fov:42}],[.1,{x:0,y:4.0,z:3.3,dist:5.7,yaw:-6,pitch:-5,roll:-10,fov:46},'out'],[.36,{x:0,y:5.4,z:3,dist:5.4,yaw:-13,pitch:3,roll:7},'back'],[w[1]-.06,{dist:6.6,yaw:10,pitch:0,roll:-5}],[w[1]+.14,{x:0,y:4.9,z:3,dist:7.6,yaw:-12,pitch:-2,roll:6},'out'],
    [w[2]-.05,{dist:7.0,yaw:4,roll:-4}],[w[2]+.1,{x:0,y:5.2,z:3.1,dist:4.3,yaw:-4,pitch:4,roll:9},'back'],[w[3]+.05,{dist:4.7,yaw:9,roll:-5}],[len-.16,{x:-.2,y:5.6,z:2,dist:9.2,yaw:-10,pitch:2,roll:4},'out'],[len,{x:-1.2,y:7.4,z:-1,dist:10.5,yaw:-24,pitch:0,roll:-9},'in']],{shake:[[w[2],.42,.3],[w[4],.2,.2]]});return{}},

/* 3. She hears "Daadi": eyes pop, dupatta flies on, hands fold. Then she sees it is only a beard. */
daadi(t,u,len){const mo=env('daadi'),w=T.words.daadi.map(x=>x+S('daadi')-CUT.daadi),e=S('daadi')+D('daadi')-CUT.daadi,sp=back(seg(u,0,.15)),vl=seg(u,w[1]-.06,w[1]+.1),off=sm(seg(u,e+.1,e+.26)),nm=sm(seg(u,w[1]-.05,w[1]+.12))*(1-off);place(0,t);show(mum.g,boy.g);light(.07);tower.clock(66.3);chat(aun,t,{e:.3,talk:0});aun.face({open:.55*(1-off),wide:.8,smile:-.4+off,lid:0,brow:-.35,browY:1,...gaze(aun,headOf(mum))});
  look(1,2.5,-.2+.05*sin(t*5),.05*sin(t*4));stand(boy);hang(boy,t);carry(boy,t);boy.g.rotation.y=.3;boy.head.rotation.set(0,PI*.62*0,0);boy.face({lid:.3,smile:-.6});
  mum.g.rotation.set(.05+.16*nm,lerp(.95,.06,sp),0);mum.g.position.y+=.35*bell(u,.02,.22);mum.head.rotation.set(-.1*(1-nm)+.12*nm+.2*off,.0,.05*sin(t*34)*(1-off)*(1-nm)-.08*off);const v=mum.X.veil;v.visible=vl>0&&off<1;mum.X.swirl.forEach(q=>q.visible=!v.visible);if(v.visible){const s=back(vl);v.scale.set(lerp(1.6,1,s),lerp(1.5,1,s),lerp(1.6,1,s));v.position.set(0,.04+2.2*(1-cl(vl))-.4*off,-.12-.9*off);v.rotation.x=-.36-1.0*off}
  mum.L.to(lerp(-1.35,-.09,nm),lerp(1.7,1.15,nm),lerp(.9,1.35,nm),[-1,-.7,0],[lerp(-1.2,-1.35,nm),0,lerp(0,-.12,nm)]);mum.R.to(lerp(1.35,.09,nm),lerp(1.7,1.15,nm),lerp(.9,1.35,nm),[1,-.7,0],[lerp(-1.2,-1.35,nm),0,lerp(0,.12,nm)]);mum.L.pose(0);mum.R.pose(0);
  mum.face({open:max(mo*1.15,.5*(1-off)),wide:lerp(1.05,.8,off),smile:lerp(-.5,-.2,off),lid:lerp(0,.5,off),brow:lerp(-.5,.25,off),browY:lerp(1,-.2,off),pupil:lerp(.72,1,off),...(off>.3?gaze(mum,V(0,4.6,3.4)):gaze(mum,V(1.2,7.2,8)))});
  if(vl>0)props.pulse(V(M0.x,8.1,-1.4),seg(u,w[1]-.02,w[1]+.3),4,cam);
  shoot(t,u,[[0,{x:-1.3,y:7.6,z:-1.6,dist:9.5,yaw:20,pitch:1,roll:8,fov:44}],[.14,{x:-1.7,y:8.0,z:-1.5,dist:5.0,yaw:-6,pitch:3,roll:-10},'back'],[w[1]-.05,{dist:4.6,yaw:6,roll:-4}],[w[1]+.12,{x:-1.7,y:7.85,dist:6.2,yaw:-9,pitch:5,roll:8},'back'],[e+.02,{dist:5.4,yaw:8,pitch:2,roll:-3}],[len-.12,{y:8.0,dist:4.9,yaw:-4,pitch:0,roll:5}],[len,{x:-1.2,dist:6.2,yaw:14,roll:-6},'in']],{shake:[[.02,.45,.28],[w[1],.35,.3]]});return{}},

/* 4. "Haan, toh PHIR kya hua?" */
phir(t,u,len){const mo=env('phir'),w=T.words.phir.map(x=>x+S('phir')-CUT.phir),ln=sm(seg(u,w[2]-.1,w[2]+.1));place(0,t);show(boy.g);light(.07);tower.clock(66.4);chat(mum,t,{talk:0});chat(aun,t,{talk:.4,e:1.4});look(1,2.5,-.2+.05*sin(t*5),.05*sin(t*4));stand(boy);hang(boy,t);carry(boy,t);boy.head.rotation.set(.05,.1*sin(t*3),.06);boy.face({lid:.45,smile:-.8,brow:-.3,browY:.2,...atCam(boy)});
  mum.g.position.x+=.4*ln;aun.g.position.x-=.35*ln;mum.g.rotation.x=.05+.14*ln;aun.g.rotation.x=.05+.14*ln;mum.L.to(-.95+.1*sin(t*9),1.35+.25*sin(t*11),1.05,[-1,-.7,0],[-1.1,0,.6+.4*sin(t*12)]);mum.head.rotation.set(.04-.1*mo,.12*sin(t*5),.14*sin(t*7));mum.face({open:mo*1.05,wide:1.15,smile:1,lid:blink(u,w[1]-.05),brow:-.1,browY:.55+.5*abs(sin(t*9)),...gaze(mum,headOf(aun))});
  aun.R.to(lerp(.75,.3,ln),lerp(1.1,1.75,ln),lerp(1.2,1.25,ln),[1,-.7,0],[-1.3,0,-.3]);aun.R.pose(0);
  shoot(t,u,[[0,{x:-1.0,y:8.0,z:-2.0,dist:7.6,yaw:38,pitch:1,roll:-9,fov:42}],[.16,{x:-1.3,y:8.05,z:-2,dist:5.4,yaw:30,pitch:-2,roll:6},'back'],[w[1]-.05,{dist:5.9,yaw:20,roll:-3}],[w[2]-.02,{x:-1.0,dist:5.3,yaw:34,roll:4}],[w[2]+.13,{x:.05,y:7.9,z:-2.3,dist:11.6,yaw:-14,pitch:3,roll:-7},'back'],[len-.1,{y:7.7,dist:10.2,yaw:6,pitch:0,roll:4}],[len,{x:0,y:6.6,z:0,dist:11.5,yaw:-4,pitch:3,roll:0},'in']],{shake:[[w[2],.25,.25]]});return{}},

/* 5. Thirty years in a second: one full circle around him while the city shoots up */
race1(t,u,len){const p=u/len,q=E.io(p),n=p<.5?1:2;place(0,t);show(boy.g,modern.g);tower.age(p<.5?0:1);modern.grow(cl(p*1.25),t);light(.07+3*sm(p));tower.clock(66.4+44*sm(p));crowd.set(t,sin(p*PI)**.4);chat(mum,t,{sp:2.4,e:1.3});chat(aun,t,{sp:2.4,e:1.3});
  look(n,2.5*(1-sm(seg(p,.3,.5))),-.2+.3*sin(t*20)*p,.2*sin(t*17));if(n===2){const s=back(seg(p,.5,.8));boy.belly.scale.setScalar(max(.05,s)*(1+.05*sin(t*40)));boy.X.mous.scale.setScalar(max(.05,back(seg(p,.6,.85))))}else boy.X.mous.scale.setScalar(1);stand(boy);hang(boy,t);carry(boy,t,1,.2);bagB.set(cl(p*1.5-.25),t);boy.head.rotation.set(0,0,.05*sin(t*30));boy.face({lid:.5,smile:-.8,brow:-.3,browY:.1,lookX:0,lookY:0});props.shed(V(0,6.3,2.6),t,CUT.race1+len*.42);
  shoot(t,u,[[0,{x:0,y:6.6,z:0,dist:11.5,yaw:-4,pitch:3,roll:0,fov:44}],[len*.5,{x:0,y:6.2,z:1.4,dist:10.6,yaw:176,pitch:24,roll:-10,fov:52},'in'],[len,{x:0,y:4.6,z:2.8,dist:8.2,yaw:364,pitch:2,roll:6,fov:44},'out']],{beat:0,drift:.3});return{blur:5}},

/* 6. "Mummy! SHAADI ki umar nikal gayi!" The ring grows wings and leaves */
shaadi(t,u,len){const mo=env('shaadi'),w=T.words.shaadi.map(x=>x+S('shaadi')-CUT.shaadi),jg=.05*sin(t*22)*exp(-u*3);place(1,t);show(boy.g,ring.g);light(.93);tower.clock(110.5);chat(mum,t);chat(aun,t);look(2);boy.X.mous.scale.setScalar(1);boy.belly.scale.set(1+jg+.03*mo,1-jg+.03*mo,1+jg+.03*mo);stand(boy);
  const fl=seg(u,w[4]-.04,len+.1),arr=back(seg(u,w[1]-.18,w[1]+.1));ring.flap(t);const P=V(lerp(3.6,1.24,arr),lerp(8.4,6.72,arr)+.12*sin(t*8),2.9);if(fl>0){const k=fl**1.6;P.add(V(-.6*sin(fl*7)-1.2*k,5.6*k,1.6*k))}ring.g.position.copy(P);ring.g.rotation.set(.15*sin(t*7),-.35+.3*sin(t*5),.2*sin(t*9));ring.g.scale.setScalar(.7);ring.g.visible=u>w[1]-.2;
  const rc=sm(seg(u,w[4]-.06,w[4]+.12)),sad=sm(seg(u,.1,.25));boy.L.to(lerp(-1.02,-.72,sad),lerp(-.4,1.35+.1*sin(t*9),sad*(1-rc))+rc*(1.75-.0),lerp(.3,1.05,sad),[-1,-.5,0],[lerp(.2,-1.2,sad),0,.3]);boy.L.pose(.2);boy.R.to(1.05,-.36+.04*sin(t*7),.42,[1,-.2,-.5],[.2,0,0]);boy.R.pose(.9);carry(boy,t,1,.08,1);bagB.set(1,t);
  boy.head.rotation.set(-.08*mo-.16*rc,.16*rc+.08*sin(t*4),.12*sin(t*6.4));boy.face({open:mo*1.08,wide:1,smile:-.9,lid:blink(u,w[1]-.1,w[3]),brow:-.6,browY:.8,pupil:1.05,...(u>w[1]-.05&&u<w[2]||rc>.4?gaze(boy,P):atCam(boy))});
  shoot(t,u,[[0,{x:0,y:4.6,z:2.8,dist:8.2,yaw:4,pitch:2,roll:6,fov:44}],[.12,{x:0,y:3.0,z:3.4,dist:5.0,yaw:24,pitch:-4,roll:-9},'out'],[.42,{x:0,y:5.45,z:3,dist:5.7,yaw:12,pitch:4,roll:6},'back'],[w[1]-.1,{dist:6.3,yaw:-8,roll:-4}],[w[1]+.08,{x:.5,y:5.75,z:3.0,dist:5.6,yaw:-12,pitch:2,roll:9},'back'],[w[3],{x:.4,dist:6.0,yaw:5,roll:-4}],[w[4]-.05,{dist:5.9,yaw:12}],[w[4]+.14,{x:.1,y:6.3,z:2.8,dist:9.6,yaw:-12,pitch:-13,roll:-7},'back'],[len-.1,{y:6.9,dist:10.8,yaw:4,pitch:-9,roll:5}],[len,{x:-.6,y:7.4,z:0,dist:10,yaw:-10,pitch:0,roll:-4},'in']],{shake:[[w[1],.3,.25],[w[4],.35,.28]]});return{blur:ring.g.visible?3:1}},

/* 7. "Bas DO MINUTE!" She does not even turn round */
bas(t,u,len){const mo=env('bas'),w=T.words.bas.map(x=>x+S('bas')-CUT.bas),pt=back(seg(u,w[1]-.2,w[1]+.02));place(1,t);show(boy.g);light(.93);tower.clock(110.6);chat(mum,t,{talk:0});chat(aun,t,{talk:.4,e:1.2});look(2);stand(boy);hang(boy,t);carry(boy,t);bagB.set(1,t);boy.face({lid:.5,smile:-.9});
  mum.g.rotation.y=.95-.3*pt;mum.L.to(lerp(-.85,-1.28,pt),lerp(1.0,2.45+.05*sin(t*24),pt),lerp(1.1,1.05,pt),[-1,-.7,0],[lerp(-.7,-1.4,pt),lerp(0,-.55,pt),lerp(.3,.1+.14*sin(t*20),pt)]);pt>.2?two(mum.L):mum.L.pose(.15);mum.head.rotation.set(-.06*mo,.1-.45*pt*0,.1*sin(t*6));mum.face({open:mo*1.05,wide:1.1,smile:.2,lid:lerp(.1,.34,pt),brow:.42,browY:-.35,...(pt>.4?atCam(mum):gaze(mum,headOf(aun)))});
  shoot(t,u,[[0,{x:-1.5,y:7.8,z:-1.6,dist:8.6,yaw:-18,pitch:1,roll:9,fov:44}],[.16,{x:-1.6,y:7.95,z:-1.5,dist:5.4,yaw:6,pitch:-2,roll:-5},'back'],[w[1]-.1,{dist:5.8,yaw:12,roll:3}],[w[1]+.06,{x:-1.74,y:7.75,z:-1.2,dist:3.35,yaw:10,pitch:-4,roll:-9,fov:60},'back'],[len-.08,{x:-1.84,dist:3.15,yaw:2,roll:4}],[len,{dist:3.6,yaw:-8,roll:8},'in']],{shake:[[w[1],.4,.28]]});return{}},

/* 8. Forty more years: the circle goes the other way and the city turns to neon */
race2(t,u,len){const p=u/len,n=p<.5;if(n){place(1,t);light(.93+2*sm(p*2))}else{place(2,t);light(.32,'neon')}show(boy.g);tower.clock(110.6+40*sm(p));crowd.set(t,n?sin(p*PI)**.4:0);chat(mum,t,{sp:2.4,e:1.3});chat(aun,t,{sp:2.4,e:1.3});
  if(n){look(2);stand(boy);hang(boy,t);carry(boy,t,1,.2);bagB.set(1,t);boy.belly.scale.setScalar(1-.6*sm(p*2));boy.face({lid:.5,smile:-.8})}else old(t,0,sm(seg(p,.5,.8)));
  autos.forEach((a,i)=>{a.visible=!n;a.position.set(((t*(30+i*7)+i*9)%44-22)*(i%2?1:-1),6+i*3,-9-i*2);a.rotation.set(0,i%2?0:PI,.06*sin(t*9+i))});
  shoot(t,u,[[0,{x:-.8,y:7.4,z:0,dist:8.6,yaw:-8,pitch:1,roll:8,fov:48}],[len*.5,{x:0,y:6.2,z:1.4,dist:10.6,yaw:-180,pitch:24,roll:10,fov:54},'in'],[len,{x:0,y:3.9,z:3.2,dist:7.9,yaw:-356,pitch:2,roll:-8,fov:46},'out']],{beat:0,drift:.3});return{blur:5}},

/* 9. "Mummy!" is so loud that his teeth fly out. "Mere DAANTON ko kya hua?!" */
daant(t,u,len){const mo=env('daant'),w=T.words.daant.map(x=>x+S('daant')-CUT.daant),tb=w[1]-.2,T0=CUT.daant+tb;place(2,t);show(boy.g);light(.32,'neon');tower.clock(150.7);chat(mum,t);chat(aun,t);old(t,mo,1);const gone=u>tb+.06,pk=sm(seg(u,w[2]-.1,w[2]+.08));
  boy.head.rotation.x+=.22*bell(u,tb-.22,tb)*-1+.2*bell(u,tb,tb+.3);boy.L.to(lerp(-.9,-.66,pk),lerp(.0,1.0+.06*sin(t*12),pk),lerp(.7,1.2,pk),[-1,-.5,0],[lerp(-.3,-1.35,pk),0,.3]);boy.L.pose(lerp(.8,0,pk));carry(boy,t,.3,.08,0);
  boy.face({open:max(mo*1.12,.7*bell(u,tb-.05,tb+.35)),wide:1.02,smile:-.9,lid:blink(u,w[2]-.12),brow:-.6,browY:.8,pupil:gone&&u<w[2]?.85:1.05,teeth:gone?0:1,...(gone&&u<w[2]-.08?gaze(boy,V(.5,.8,6)):atCam(boy))});boy.head.updateWorldMatrix(true,false);props.spit(boy.head.localToWorld(V(0,-.6,1.05)),t,T0);
  if(gone)props.pulse(boy.head.localToWorld(V(0,-.55,1.2)),seg(u,tb+.04,tb+.34),2.6,cam);
  autos.forEach((a,i)=>{const x=((u*13+i*13)%40)-20;a.visible=i<2;a.position.set(i?-x:x,9.5+i*2.4+.3*sin(t*4+i),-8-i*3);a.rotation.set(.05*sin(t*5),i?PI:0,.05*sin(t*6))});
  shoot(t,u,[[0,{x:0,y:3.9,z:3.2,dist:7.9,yaw:4,pitch:2,roll:-8,fov:46}],[.12,{x:0,y:1.7,z:4,dist:5.4,yaw:-14,pitch:3,roll:9},'out'],[.4,{x:0,y:4.95,z:3.4,dist:5.9,yaw:10,pitch:4,roll:-6},'back'],[tb-.03,{dist:5.0,yaw:3,roll:3}],[tb+.13,{x:0,y:4.2,z:3.4,dist:8.6,yaw:-10,pitch:-1,roll:8,fov:50},'back'],[w[2]-.06,{dist:8.0,yaw:-3,pitch:1,roll:-3}],[w[2]+.1,{x:0,y:4.95,z:3.6,dist:4.7,yaw:6,pitch:4,roll:-8,fov:46},'back'],[w[5]-.05,{dist:5.1,yaw:-7,roll:3}],[w[5]+.1,{dist:4.4,yaw:3,roll:7},'back'],[len-.12,{x:0,y:5.0,dist:5.8,yaw:-6,pitch:1,roll:-4}],[len,{x:.2,y:6.6,z:0,dist:10,yaw:8,pitch:0,roll:9,fov:46},'in']],{shake:[[tb+.01,.5,.32],[w[2],.3,.25]]});return{blur:gone&&u<tb+.7?2:1}},

/* 10. "Koi baat nahi, NAYE aa jayenge!" */
naye(t,u,len){const mo=env('naye'),w=T.words.naye.map(x=>x+S('naye')-CUT.naye),rb=back(seg(u,w[3]+.12,w[3]+.42));place(2,t);show(boy.g,robot.g);light(.32,'neon');tower.clock(150.8);chat(mum,t,{talk:0});chat(aun,t,{talk:.5,e:1.5});old(t,0,1);boy.face({teeth:0,open:.2,lid:.4,smile:-.9,brow:-.4});carry(boy,t,.3,.05,0);boy.L.to(-.9,.0,.7);
  const fl=sin(t*10);mum.L.to(-1.05-.25*fl,1.35+.2*cos(t*10),1.05,[-1,-.7,0],[-1.0,0,.7*fl]);mum.L.pose(0);mum.g.rotation.y=.95-.4*sm(seg(u,.05,.2));mum.head.rotation.set(-.08*mo,.1*sin(t*5),.13*sin(t*7));mum.face({open:mo*1.05,wide:1.15,smile:1,lid:max(.08,blink(u,w[2])),brow:-.1,browY:.75,...(u<w[3]?gaze(mum,V(0,4.6,3.4)):gaze(mum,headOf(aun)))});
  aun.head.rotation.x=-.2-.08*sin(t*22);aun.face({open:.55+.25*sin(t*22),wide:1.2,smile:1,lid:.75,browY:.8,...gaze(aun,headOf(mum))});
  robot.set(t);robot.g.position.set(.1,lerp(-6,3.5,rb)+.15*sin(t*4),-5.4);robot.g.visible=rb>0;
  autos.forEach((a,i)=>{const x=((u*(17+4*i)+i*11+4)%40)-20;a.visible=i<2;a.position.set(i?-x:x,12+i*2.6,-9-i*2);a.rotation.set(0,i?PI:0,.05*sin(t*6))});
  shoot(t,u,[[0,{x:-1.0,y:7.8,z:-1.6,dist:8.8,yaw:20,pitch:0,roll:9,fov:46}],[.16,{x:-1.45,y:7.95,z:-1.6,dist:6.0,yaw:4,pitch:-2,roll:-6},'back'],[w[2]-.05,{dist:6.6,yaw:-9,roll:3}],[w[3]-.04,{dist:6.0,yaw:6,roll:-3}],[w[3]+.1,{x:-1.5,y:7.95,z:-1.5,dist:4.7,yaw:-6,pitch:1,roll:9},'back'],[w[4]+.02,{dist:5.1,yaw:4}],[w[4]+.22,{x:.05,y:8.1,z:-2.6,dist:12.6,yaw:-9,pitch:4,roll:-6},'back'],[len-.08,{dist:11.6,yaw:7,pitch:1,roll:4}],[len,{dist:14,yaw:14,roll:8},'in']],{shake:[[w[3],.35,.28]]});return{}},

/* 11. A thousand years. Only the two of them are left talking. A dog finds dinner: it runs in, tugs at his leg, and leaves with the bone. */
desert(t,u,len){const a0=.42,a1=.86,a2=1.2,tug=u>a1&&u<a2,gr=u>=a2,hop=gr?abs(sin((u-a2)*9)):0;place(3,t);show(bones.g,dog.g);light(.06,'sand');chat(mum,t,{e:1.2,talk:.45});chat(aun,t,{e:1.2,talk:.45});
  const sh=1-seg(u,.1,.4),pull=tug?.12*sin((u-a1)*48):0,dx=u<a1?lerp(11,1.78,E.out(seg(u,a0,a1))):tug?1.78+pull:1.78+2.5*(u-a2)+4.2*(u-a2)**2+9*max(0,u-a2-.42)**2;
  bones.g.position.set(gr?-.1+.06*sin(t*9):pull*.5,3.15+.28*hop,2.6);bones.g.rotation.set(0,gr?.2*sin(t*4):0,gr?.1+.07*sin(t*9):tug?pull*.35:.02*sin(t*3));bones.FL.to(-.42*(gr?.3:1),-2.86,0);bones.FR.to(gr?.42:.42+(tug?.35+pull:0),-2.86+(gr?.9:tug?.35:0),gr?-.35:tug?.2:0);bones.FR.f.visible=bones.FR.end.visible=!gr;hang(bones,t);if(gr){bones.L.to(-1.2,.25+.4*sin(t*17),.5);bones.R.to(1.2,.25+.4*cos(t*17),.5)}carry(bones,t,1,gr?.25:.05);
  const see=sm(seg(u,a0+.2,a0+.36));bones.head.rotation.set(see*(gr?.02:.16),see*(gr?.5:.38),.05*sin(t*5));bones.face({open:gr?.8:tug?.35:.05+.1*abs(sin(t*30))*sh,lid:u>a0+.15?0:max(.3,blink(u,.3)),brow:u>a0+.15?-.5:-.2,browY:u>a0+.15?1:.2,...(see>.1?gaze(bones,V(min(dx,5),1.2,3.9)):atCam(bones))});
  dog.g.position.set(dx,.12,3.1);dog.g.rotation.y=gr?PI/2:-PI/2;dog.turn=gr?-1.05*sm((u-a2)/.1):0;dog.run(tug?(u-a1)*26:t*23);dog.bone.visible=gr;props.dust(V(dx+(gr?-1.1:1.1),.25,3.3),u>a0?((t*3)%1)*.9+.05:0,1.1,7,'#f1cf90',22);props.dust(V(0,1,0),seg(u,0,.55),13,22,'#f0cd92');
  shoot(t,u,[[0,{x:0,y:6.4,z:0,dist:26,yaw:-26,pitch:9,roll:9,fov:46}],[.34,{y:5.9,z:.4,dist:17,yaw:-9,pitch:4,roll:-4},'out'],[.62,{x:.3,y:4.9,z:1.4,dist:13.4,yaw:10,pitch:3,roll:3}],[a1+.04,{x:.7,y:3.95,z:2.8,dist:10.2,yaw:-6,pitch:3,roll:-6},'back'],[a2,{dist:9.8,yaw:4,roll:4}],[a2+.2,{x:1.55,y:4.1,z:2.6,dist:13.0,yaw:-9,pitch:3,roll:-5},'back'],[a2+.44,{x:2.2,dist:13.4,yaw:-2,roll:2}],[len-.14,{x:.2,y:4.5,z:2.4,dist:11.2,yaw:6,pitch:2,roll:5}],[len,{x:-1.2,y:7,z:-.8,dist:9.5,yaw:-10,pitch:0,roll:-6},'in']],{shake:[[0,.55,.5],[a1,.3,.25],[a2,.45,.3]]});return{blur:u<.35?3:1}},

/* 12. "Haay Ram! Kitna DUBLA ho gaya!" */
dubla(t,u,len){const mo=env('dubla'),w=T.words.dubla.map(x=>x+S('dubla')-CUT.dubla),tn=back(seg(u,w[0]-.16,w[0]+.02)),bd=sm(seg(u,w[2]-.12,w[2]+.14));place(3,t);show(bones.g);light(.06,'sand');chat(mum,t,{talk:0});chat(aun,t,{e:.5,talk:0});aun.face({open:.3,smile:.2,lid:.1,browY:.9,...gaze(aun,V(0,5.4,3))});
  mum.g.position.set(lerp(M0.x,-1.2,bd),lerp(M0.y,4.75,bd),lerp(M0.z,-.35,bd));mum.g.rotation.set(.05+.32*bd,lerp(.95,lerp(.05,.32,bd),tn),0);mum.head.rotation.set(-.05*mo+.1*bd,.05*bd,.09*sin(t*8));const ck=1-bd;mum.L.to(lerp(-.98,-.74,ck),lerp(-.1,2.3,ck),lerp(.6,1.05,ck),[-1,-.7,0],[lerp(.4,-1.2,ck),0,.35*ck]);mum.L.pose(0);
  const pn=bd*(1+.0*sin(t));mum.R.to(lerp(.74,.95,bd),lerp(2.3,.62+.05*sin(t*18),bd),lerp(1.05,1.55,bd),[1,-.7,0],[lerp(-1.2,-.1,bd),lerp(0,-.3,bd),lerp(-.35,0,bd)]);mum.R.pose(lerp(0,.55,bd));mum.face({open:max(mo*1.12,.3*(1-bd)),wide:1.02,smile:-.75,lid:blink(u,w[2]-.1),brow:-.6,browY:1,pupil:lerp(.8,1.05,bd),...gaze(mum,V(0,5.5,3.0))});
  bones.g.position.y=3.15;bones.FL.to(-.15,-2.86,0);bones.FR.to(.42,-1.96,-.35);bones.FR.f.visible=bones.FR.end.visible=false;hang(bones,t);carry(bones,t);bones.head.rotation.set(-.05,-.3*bd,.05*sin(t*6)+.1*bd*sin(t*18));bones.face({open:.05,lid:.38,brow:-.1,browY:.1,...(bd>.5?atCam(bones):gaze(bones,headOf(mum)))});
  if(tn>0)props.pulse(V(M0.x,8.1,-1.2),seg(u,w[0]-.02,w[0]+.3),4.5,cam);
  shoot(t,u,[[0,{x:-1.4,y:7.6,z:-1.4,dist:9.8,yaw:22,pitch:1,roll:-7,fov:44}],[w[0]-.05,{dist:9.0,yaw:16,roll:-4}],[w[0]+.12,{x:-1.7,y:8.0,z:-1.5,dist:4.5,yaw:-5,pitch:2,roll:10},'back'],[w[1]+.12,{dist:5.0,yaw:7,roll:-5}],[w[2]-.1,{dist:5.6,yaw:-6,roll:3}],[w[2]+.16,{x:-.5,y:6.7,z:1.4,dist:9.0,yaw:-22,pitch:1,roll:-7},'back'],[w[3]-.04,{dist:8.4,yaw:-12,roll:-3}],[w[3]+.12,{x:-.35,y:5.5,z:1.8,dist:8.6,yaw:-14,pitch:3,roll:7},'back'],[w[4]+.1,{x:-.3,y:5.4,dist:8.9,yaw:-6,roll:-4}],[len,{x:-.15,y:5.4,z:2.4,dist:8.0,yaw:4,pitch:2,roll:3}]],{shake:[[w[0],.45,.32],[w[3],.35,.28]]});return{}},

/* 13. "Mummy, CHALO na!" */
chalo(t,u,len){const mo=env('chalo'),w=T.words.chalo.map(x=>x+S('chalo')-CUT.chalo),hp=abs(sin(t*10));place(3,t);show(bones.g);light(.06,'sand');chat(mum,t,{e:.3,talk:0});mum.g.rotation.y=.3;mum.head.rotation.set(.18,.1,.05);mum.face({open:.1,smile:.3,lid:.1,brow:-.4,browY:.8,...gaze(mum,V(0,5.5,2.6))});chat(aun,t,{e:.5,talk:0});
  bones.g.position.y=3.15+.16*hp;bones.g.rotation.z=.05*sin(t*10);bones.FL.to(-.15,-2.86,0);bones.FR.to(.42,-1.96,-.35);bones.FR.f.visible=bones.FR.end.visible=false;hang(bones,t);carry(bones,t,1,.14);bones.head.rotation.set(-.1-.05*mo,.08*sin(t*5),.16*sin(t*8));bones.face({open:max(mo*1.1,.03),lid:blink(u,w[1]-.08),brow:-.62,browY:.7,pupil:1.12,...atCam(bones)});
  shoot(t,u,[[0,{x:0,y:5.2,z:3,dist:8.4,yaw:16,pitch:2,roll:8,fov:44}],[.16,{x:0,y:5.35,z:3,dist:5.6,yaw:-8,pitch:4,roll:-6},'back'],[w[1]-.05,{dist:6.2,yaw:6,roll:3}],[w[1]+.1,{x:0,y:5.4,z:3.2,dist:4.1,yaw:-3,pitch:5,roll:8},'back'],[len-.1,{dist:4.6,yaw:8,roll:-4}],[len,{x:-.6,y:6.2,z:.5,dist:8.5,yaw:12,pitch:2,roll:-5},'in']],{shake:[[w[1],.3,.25]]});return{}},

/* 14. One step home... "Arey! Ek baat toh batana BHOOL gayi!" His jaw falls off. */
step(t,u,len){const mo=env('bhool'),w=T.words.bhool.map(x=>x+S('bhool')-CUT.step),go=sm(seg(u,.04,.34)),fz=u>.34&&u<w[0],rn=sm(seg(u,w[1]-.12,w[1]+.2)),j0=w[5],jf=u-j0;place(3,t);show(bones.g,mum.g);light(.06,'sand');chat(aun,t,{e:.6,talk:u>w[4]?.4:0});
  mum.g.position.set(lerp(lerp(M0.x,-2.0,go),M0.x,rn),M0.y+.32*bell(u,.04,.34)+.3*bell(u,w[1]-.12,w[1]+.2),lerp(lerp(M0.z,.4,go),M0.z,rn));const back1=back(seg(u,w[0]-.06,w[0]+.1));mum.g.rotation.set(.06*go*(1-back1),lerp(.05,.95,rn)+.0,.07*sin(seg(u,.04,.34)*PI)*(fz?0:1));
  mum.head.rotation.set(-.1*mo,(fz?.0:0)+.2*(1-rn)*back1,fz?.12:.1*sin(t*8));const up=back1*(1-sm(seg(u,w[4]-.1,w[4]+.1)));mum.R.to(lerp(1.0,.72,up),lerp(-.3,2.1,up),lerp(.5,1.3,up),[1,-.7,0],[lerp(.3,-1.4,up),0,0]);mum.R.pose(1,0,1);mum.L.to(-1.0,rn>.5?.95+.35*sin(t*10):-.3,rn>.5?1.1:.5,[-1,-.6,-.2],[-.6*rn,0,.5*rn*sin(t*10)]);
  mum.face({open:max(mo*1.1,0),wide:1.1,smile:rn>.4?1:-.2,lid:fz?.0:max(.05,blink(u,w[4]-.05)),brow:rn>.4?-.1:-.35,browY:1,pupil:fz?.7:1,...(rn>.4?gaze(mum,headOf(aun)):fz?{lookX:.6,lookY:.35}:atCam(mum))});
  bones.g.position.y=3.15;bones.FL.to(-.15,-2.86,0);bones.FR.to(.42,-1.96,-.35);bones.FR.f.visible=bones.FR.end.visible=false;hang(bones,t);carry(bones,t);bones.head.rotation.set(jf>.15?.3*sm((jf-.15)/.2)*(1-sm((jf-.95)/.12)):0,-.2*(1-rn),.04*sin(t*5));bones.face({open:jf>0?.2:.05,lid:u<w[0]?.12:jf>0?0:.3,brow:u<w[0]?-.2:-.45,browY:u<w[0]?.6:jf>0?1:.3,...(jf>.12&&jf<.95?{lookX:.15,lookY:-.85}:atCam(bones))});
  if(jf>0){const J=bones.X.jaw,G=26,T1=Math.sqrt(2*4.15/G),b=jf>T1?jf-T1:0,y=jf<T1?-G*jf*jf/2:-4.15+max(0,3.4*b-G*b*b/2),c=V(0,-1.08,.48),e=new THREE.Euler(min(jf,T1)*7+min(b,.27)*5,0,.5*min(jf,.7));      // the jaw turns round its own middle and falls in front of the ribs
    bones.head.updateWorldMatrix(true,false);const q=bones.head.getWorldQuaternion(new THREE.Quaternion()).invert();J.rotation.copy(e);J.position.copy(c).sub(c.clone().applyEuler(e)).add(V(.1+.2*min(jf,.8),y,.5*sm(jf/.12)+1.5*min(jf,T1)+.4*min(b,.4)).applyQuaternion(q));props.dust(V(.2,.25,4.4),seg(jf,T1,T1+.5),1.2,8,'#f1cf90');bones.X.maw.visible=false}
  shoot(t,u,[[0,{x:-.6,y:6.2,z:.5,dist:12.6,yaw:12,pitch:3,roll:-5,fov:44}],[.3,{x:-.9,y:6.5,z:.6,dist:10.8,yaw:-6,pitch:1,roll:3}],[w[0]-.05,{x:-1.3,y:7.2,z:.6,dist:9.0,yaw:-2,pitch:0,roll:0}],[w[0]+.1,{x:-1.95,y:7.95,z:1.2,dist:4.6,yaw:6,pitch:0,roll:10},'back'],[w[1]-.08,{dist:5.2,yaw:-6,roll:-4}],[w[1]+.2,{x:-.6,y:8.2,z:-1.8,dist:10.6,yaw:18,pitch:3,roll:6},'out'],[w[4],{x:-.4,y:8.15,z:-2,dist:9.4,yaw:6,pitch:2,roll:-4}],[w[5]-.04,{dist:8.9,yaw:-6}],[w[5]+.12,{x:0,y:4.9,z:3,dist:7.4,yaw:-10,pitch:3,roll:8},'back'],[w[5]+.34,{x:.1,y:3.75,z:3.2,dist:10.3,yaw:7,pitch:5,roll:-5}],[w[5]+.88,{dist:9.7,yaw:-2,roll:3}],[w[5]+1.03,{x:0,y:5.5,z:3,dist:5.9,yaw:-5,pitch:3,roll:-4},'back'],[len,{x:-.2,y:5.8,z:2.4,dist:6.3,yaw:-10,pitch:2,roll:3}]],{shake:[[w[0],.4,.28],[w[5]+.02,.4,.3],[w[5]+.58,.18,.2]]});return{}},

/* 15. She turns with two fingers up, the market comes back: the first frame again */
loop(t,u,len){const sw=.26,n=u<sw;place(n?3:0,t);show(mum.g);n?light(.06,'sand'):light(.07);if(!n)tower.clock(8.2);chat(aun,t,{e:1.3,talk:.4,sp:1});const k=sm(seg(u,.1,len-.06));if(n){show(bones.g);bones.FL.to(-.15,-2.86,0);bones.FR.to(.42,-1.96,-.35);bones.FR.f.visible=bones.FR.end.visible=false;hang(bones,t);carry(bones,t);bones.face({lid:.3});bones.X.jaw.position.set(.3,-4.15,1.5);bones.X.maw.visible=false}else{show(boy.g);hang(boy,t);stand(boy);carry(boy,t);boy.face({smile:-.75,lid:.42})}
  mum.g.rotation.set(.13*k,lerp(.95,.02,back(seg(u,.02,.24))),0);mum.head.rotation.set(.05*k,.05*sin((t-DUR)*9),-.1*k+.05*sin((t-DUR)*14));mum.R.to(lerp(.72,HX,k),lerp(.9,HY+.05*sin((t-DUR)*26),k),lerp(1.2,HZ,k),[1,-.8,-.1],[lerp(-.7,-1.42,k),lerp(0,-.12,k),lerp(0,-.1+.16*sin((t-DUR)*22),k)]);two(mum.R);mum.L.to(-.95,-.3,.5,[-1,-.2,-.6],[.6,1.2,0]);mum.face({open:.08,wide:1.15,smile:1,lid:.06,brow:-.05,browY:.7,...atCam(mum)});
  shoot(t,u,[[0,{x:-.3,y:6.6,z:.4,dist:10,yaw:-26,pitch:2,roll:-10,fov:46}],[sw,{x:-1.2,y:7.6,z:-1.2,dist:6.4,yaw:14,pitch:0,roll:12,fov:54},'in'],[len-.034,{x:-1.52,y:7.98,z:-1.5,dist:2.95,yaw:5+1.56*0,pitch:-3+.78*sin(1),roll:7+.9*sin(2),fov:60},'out']],{beat:0,drift:.6*(1-sm(seg(u,.2,len-.06)))});return{blur:u<.36?4:1}}
};
// 80 years: bent over a stick, beard down to the ground. q 0-1 = beard grows
function old(t,mo,q){look(3,lerp(.4,3.75,q),.12,.06*sin(t*5));boy.g.rotation.set(.3,0,.03*sin(t*4));boy.g.position.set(0,2.95+.03*sin(t*7),2.45);boy.head.position.set(0,2.36,.12);boy.head.rotation.set(-.36-.06*mo,.08*sin(t*4),.1*sin(t*5.4)+.02*sin(t*31));plant(boy,.44,2.45);boy.R.to(.98,.25+.03*sin(t*31),1.0,[1,-.4,-.4],[-.3,0,0]);boy.R.pose(.95);boy.g.updateMatrixWorld(true);const h=boy.R.end.getWorldPosition(V());props.stick.visible=true;props.stick.position.set(h.x,h.y+.1,h.z);props.stick.scale.y=max(.3,(h.y)/3.25);props.stick.rotation.set(0,2.6,.04*sin(t*4));boy.L.to(-.95,0,.6,[-1,-.4,-.4],[-.2,0,0]);boy.L.pose(.9);if(mo===0){carry(boy,t,1,.06,0);boy.face({lid:.4,smile:-.8,brow:-.4,lookX:0,lookY:0})}}

const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
function pose(t,q){reset();return SHOT[q.s](t,t-CUT[q.s],q.len)||{}}

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
const hf={type:THREE.HalfFloatType},A4=new THREE.WebGLRenderTarget(1080,1920,{...hf,samples:4}),A1=new THREE.WebGLRenderTarget(1080,1920,hf),acc=new THREE.WebGLRenderTarget(1080,1920,hf);
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(5.))*k,1.);}',transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}),fs=new FullScreenQuad(addM);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,hf));comp.addPass(new TexturePass(acc.texture));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.17,.45,1.15));comp.addPass(new OutputPass());
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r-.5},SHUT=.4/30;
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

// ---------- captions, waiting time, flashes
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),num=cnt.querySelector('b'),lab=cnt.querySelector('i'),Q=$('q');Q.innerHTML='Tumhari Mummy ka<br><b>record</b> kitna hai? 👇';
const RACE=['2 MINUTE','20 MINUTE','1 GHANTA','3 GHANTE','9 GHANTE','2 DIN','5 DIN','3 HAFTE','4 MAHINE','1 SAAL','3 SAAL','6 SAAL','8 SAAL','10 SAAL'];
function wait(s,u,p,t){if(s==='hook'){const a=.5,b=WD('beta',3)+.1;return RACE[t<a?0:min(RACE.length-1,1+floor((t-a)/(b-a)*(RACE.length-1)))]}
  if(['beard','daadi','phir'].includes(s))return'10 SAAL';if(s==='race1')return floor(lerp(10,40.9,sm(p)))+' SAAL';if(s==='shaadi'||s==='bas')return'40 SAAL';if(s==='race2')return floor(lerp(40,80.9,sm(p)))+' SAAL';if(s==='daant'||s==='naye')return'80 SAAL';if(s==='desert')return min(1000,floor(lerp(80,1010,sm(u/.4))))+' SAAL';if(s==='loop')return u<.12?'1000 SAAL':u<.26?floor(lerp(900,10,(u-.12)/.14))+' SAAL':'2 MINUTE';return'1000 SAAL'}
window.FRAMES=Math.round(DUR*30);
window.renderFrame=f=>{const t=f/30+1e-6,{q,N,px}=draw(t),{s,u,len}=q,p=u/len;
  const c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const w=wait(s,u,p,t),big=s==='hook'||(s==='loop'&&u>.26),racing=s==='race1'||s==='race2'||(s==='desert'&&u<.4)||(s==='hook'&&t>.5&&t<WD('beta',3)+.1),land={beard:0,shaadi:0,daant:0}[s]===0&&u<.2?1+.16*(1-u/.2):s==='desert'&&u>=.4&&u<.65?1+.3*(1-(u-.4)/.25):1;
  cnt.className=big?'big':'';num.textContent=w;lab.textContent=big?'Mummy ke “DO MINUTE” =':'WAIT TIME';num.style.color=w.startsWith('1000')?'#ff4b55':'#ffd60a';cnt.style.transform=`translateX(-50%) scale(${land*(racing?1+.045*abs(sin(f*1.7)):1)}) rotate(${racing?1.3*sin(f*2.1):0}deg)`;
  const fl=$('fl');let o=0;const flash=(a,d,k=1)=>{if(t>=a&&t<a+d)o=max(o,k*(1-(t-a)/d))};flash(CUT.race2+(CUT.daant-CUT.race2)*.5,.12,.8);flash(CUT.desert,.22);flash(CUT.loop+.26,.16,.9);if(s==='naye')o=max(o,sm(seg(u,len-.08,len)));if(s==='loop'&&u<.26)o=max(o,.9*sm(seg(u,.2,.26)));fl.style.background=s==='desert'||s==='loop'||s==='naye'?'#fff3d6':'#fff';fl.style.display=o>.01?'':'none';fl.style.opacity=o;
  const qk=t-CUT.step-.5;Q.style.display=qk>0&&s==='step'?'':'none';if(qk>0)Q.style.transform=`translateX(-50%) scale(${back(qk/.2)})`;cnt.style.display=qk>0&&s==='step'?'none':'';
  return{s,N,px:Math.round(px)}};
// still picture for the reel cover: her sweetest "do minute", and what is left of him
window.renderCover=()=>{const t=CUT.chalo+.3,q=at(t);tf=t;pose(t,q);props.reset();aun.g.visible=false;light(.06,'sand');
  mum.g.position.set(1.2,4.75,-.6);mum.g.rotation.set(.1,-.14,0);mum.head.rotation.set(.04,.02,.1);mum.head.scale.setScalar(1.08);mum.R.to(1.28,2.5,1.35,[1,-.8,-.1],[-1.42,-.12,-.08]);two(mum.R);mum.R.end.scale.set(1.5*Math.sign(mum.R.end.scale.x),1.5,1.5);mum.L.to(-.95,-.3,.5,[-1,-.2,-.6],[.6,1.2,0]);
  bones.g.position.set(-1.1,2.75,3.0);bones.g.rotation.set(0,.12,0);bones.head.scale.setScalar(1.12);bones.head.rotation.set(-.06,.06,-.12);bones.FL.to(-.42,-2.86,0);bones.FR.to(.42,-2.86,0);bones.FR.f.visible=bones.FR.end.visible=true;hang(bones,1);carry(bones,1);bones.g.updateMatrixWorld(true);
  cam.fov=36;cam.position.set(.1,6.0,17.2);cam.lookAt(.1,5.1,0);cam.rotateZ(-3*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  mum.face({open:.6,wide:1.15,smile:1,lid:.04,brow:-.05,browY:.8,...atCam(mum)});bones.face({open:.5,lid:0,brow:-.62,browY:.9,pupil:1.12,...atCam(bones)});
  r.setRenderTarget(acc);r.setClearColor(0,1);r.clear();r.setRenderTarget(A4);r.clear();r.render(sc,cam);addM.uniforms.t.value=A4.texture;addM.uniforms.k.value=1;r.setRenderTarget(acc);r.autoClear=false;fs.render(r);r.autoClear=true;r.setRenderTarget(null);comp.render();
  for(const i of['q','fl'])$(i).style.display='none';cnt.className='';cnt.style.display='';cnt.style.top='330px';cnt.style.left='292px';cnt.style.transform='translateX(-50%) scale(1.14) rotate(-4deg)';lab.textContent='WAIT TIME';num.textContent='1000 SAAL';num.style.color='#ff4b55';
  cap.innerHTML='<span style="display:block">MUMMY KE</span><b style="display:block">DO MINUTE</b>';Object.assign(cap.style,{top:'1330px',left:'0',right:'0',fontSize:'112px',lineHeight:'1.04',letterSpacing:'-4px',webkitTextStroke:'24px #0b0c10',transform:'rotate(-3deg)'});cap.querySelector('b').style.fontSize='176px'};
await Promise.all(['900 56px Inter','800 74px Inter','700 24px Inter','800 50px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
