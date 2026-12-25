// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
import{H}from'./world.js';
export async function direct({r,sc,key,hemi,rim,T,lip,boy,mum,phone,wind,room,tunnel,home,win,reels,chat,props}){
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
const legs={
  sit:(t,k=1)=>{boy.FL.to(-.42,-1.95+.1*k*sin(t*5),1.0+.12*k*sin(t*5),undefined,[.15,0,0]);boy.FR.to(.42,-1.95+.1*k*sin(t*5+2),1.0+.12*k*sin(t*5+2),undefined,[.15,0,0])},
  stand:(w=.42)=>{boy.FL.to(-w,-2.86,0);boy.FR.to(w,-2.86,0)},
  run:(ph)=>{for(const[f,o,x]of[[boy.FL,0,-.36],[boy.FR,PI,.36]])f.to(x,-2.75+.95*max(0,sin(ph+o)),1.05*cos(ph+o),undefined,[.7*sin(ph+o+.6),0,0])},
  kick:(ph,a=1)=>{boy.FL.to(-.55-.25*a*sin(ph),-2.5+.55*a*sin(ph*1.3),.95*a*cos(ph),undefined,[.6*sin(ph),0,.3]);boy.FR.to(.55+.25*a*sin(ph+1.5),-2.5+.55*a*cos(ph*1.2),.95*a*cos(ph+2.8),undefined,[.6*cos(ph),0,-.3])}};
// the phone in someone's hands: centre in body space, screen leaning toward the face
function hold(P,x,y,z,lean=.55,o={}){P.g.updateMatrixWorld(true);const p=P.g.localToWorld(V(x,y,z)),n=V(0,lean,-1).transformDirection(P.g.matrixWorld);aim(phone.g,p,n);phone.g.visible=true;const w=.6*(o.s||1);phone.g.scale.setScalar(o.s||1);
  P.L.to(x-w,y-.25,z-.06,[-1,-.8,-.2],[-.4,.5,0]);P.L.pose(.55);if(!o.free){P.R.to(x+w,y-.25+.05*sin(tf*13)*(o.tap??1),z-.06,[1,-.8,-.2],[-.4,-.5,0]);P.R.pose(.55)}return p}
const glow=(k,b=1)=>{phone.light.intensity=3.2*k;phone.u.uB.value=b};
const mumNose=mum.X.nose.scale.clone(),cast=(P,v)=>P.g.traverse(o=>{if(o.isMesh)o.castShadow=v&&o.userData.cs});
function light(x,y,z,{k=2,h=.75,e=.45,bg='#0c0a1c',rm=.8,kc='#fff1dc',hc='#ffffff'}={}){key.target.position.set(x,y,z);key.position.set(x+5,y+11,z+9);key.intensity=k;key.color.set(kc);hemi.intensity=h;hemi.color.set(hc);sc.environmentIntensity=e;sc.background.set(bg);rim.target.position.set(x,y,z);rim.position.set(x-6,y+5,z-8);rim.intensity=rm;key.target.updateMatrixWorld();rim.target.updateMatrixWorld()}
const sets=[room,tunnel,home,win,reels,chat],belan=props.belan;mum.R.end.add(belan);belan.position.set(0,.02,.12);belan.rotation.z=PI/2;for(const P of[boy,mum])P.g.traverse(o=>{if(o.isMesh)o.userData.cs=o.castShadow});
function reset(){
  sets.forEach(s=>s.g.visible=false);boy.g.visible=mum.g.visible=phone.g.visible=wind.m.visible=belan.visible=false;props.reset();
  for(const P of[boy,mum]){P.g.position.set(0,0,0);P.g.rotation.set(0,0,0);P.g.scale.setScalar(1);P.suck.uS.value=0;P.head.rotation.set(0,0,0);P.head.scale.setScalar(1);P.head.position.set(0,P===mum?2.95:2.42,0);P.L.pose(.15);P.R.pose(.15)}
  const X=boy.X;X.dog.visible=X.zap.visible=X.soot.visible=false;X.spikes.visible=true;X.nose.scale.set(.145,.14,.13);boy.chap.forEach(c=>c.visible=true);mum.X.glassesTo(0);mum.skirt.visible=true;mum.lap.visible=false;
  phone.cable(false);phone.u.uV.value=0;phone.halo.material.opacity=0;phone.light.intensity=0;phone.u.uB.value=1;phone.g.scale.setScalar(1);room.junkAt(V(),0);home.card.visible=false;room.clock(8.25);mum.X.glasses.rotation.z=0;mum.X.nose.scale.copy(mumNose);for(const P of[boy,mum])if(P.cast===false){cast(P,true);P.cast=true}}

// ---------- places people stand
const BX=.75,BY=3.55,BZ=1.0,MX=-1.25,MY=5.15,MZ=-2.55,PH=V(BX,BY+.72,BZ+1.5);
const hip=()=>{mum.L.to(-.98,-.42,.45,[-1,-.2,-.6],[.6,1.2,0])};
// A person is pulled up into the phone. q 0-1. Used for the boy in the hook and for Mummy at the end.
function pulled(P,p,q,t,R){const c=P.g.position.clone().add(V(0,P===mum?.2:.2,0)),ax=c.sub(p).normalize();P.suck.uP.value.copy(p);P.suck.uA.value.copy(ax);P.suck.uS.value=q;P.suck.uR.value=R;if(q>0){cast(P,false);P.cast=false}wind.set(p,ax,t,cl(q*6),7)}

const SHOT={
/* 1. HOOK. One unbroken move: out of his eyes, Mummy shouts the curse, it comes true, we follow him into the phone. */
hook(t,u){
  show(room.g,boy.g,mum.g);room.time(0);room.clock(8.15);room.fan.rotation.y=t*9;light(0,3,0);
  const tg=WD('ghus',3),tj=WD('ghus',4),hit=tj+.13,s0=hit+.06,end=2.0,P1=V(BX+.1,BY+5.55,BZ+1.3),n1=V(-.1,-.62,.78).normalize();
  const rise=sm(seg(t,hit+.02,hit+.3)),q=t<s0?0:cl(Math.pow(seg(t,s0,end-.1),1.5)),mo=env('ghus'),bo=env('aaa');
  // boy
  boy.g.position.set(BX,BY+1.5*sm(seg(t,s0+.05,s0+.55)),BZ+.25*q);boy.g.rotation.set(-.12*rise+.12*sin(t*21)*q,.1*sin(t*4)*(1-q)+.5*q*sin(t*9),.1*sin(t*17)*q);
  const wow=sm(seg(t,hit,hit+.1));
  boy.head.rotation.set(lerp(lerp(.1,-.6,rise),-.2,sm(q*5))-.06*bo,.03*sin(t*4),lerp(.06*sin(t*5),.05*sin(t*40),wow));
  if(t<hit){hold(boy,0,.72+.03*sin(t*7),1.5,.6);glow(.8);boy.face({open:.16+.1*sin(t*9),wide:.8,smile:1,lid:.02,brow:-.12,browY:.55+.2*sin(t*6),pupil:1.12,refl:1,...(t<.12?{lookX:0,lookY:-.12}:{lookX:0,lookY:-.55*sm((t-.12)/.2)-.12})});legs.sit(t)}
  else{const w=rise;boy.face({open:max(.5,bo*1.15,.95*wow),wide:.95,smile:-.8,lid:0,brow:-.5,browY:1,lookX:0,lookY:.85*w});
    boy.L.to(lerp(-.6,-1.3,w),lerp(.5,1.55,w)+.2*sin(t*31),lerp(1.4,.7,w),[-1,-.6,0],[-1.2,0,0]);boy.R.to(lerp(.6,1.3,w),lerp(.5,1.55,w)+.2*cos(t*29),lerp(1.4,.7,w),[1,-.6,0],[-1.2,0,0]);legs.kick(t*26,min(1,.3+w));
    boy.chap.forEach((c,i)=>c.visible=t<s0+.22+i*.1);
    const sp=V(PH.x,PH.y,PH.z).lerp(P1,back(rise)),k=back(rise);aim(phone.g,sp,V(0,.6,-1).normalize().lerp(n1,cl(k)).normalize(),V(0,1,.001));phone.g.rotateZ(rise*PI*2);phone.g.visible=true;phone.g.scale.setScalar(1+.75*rise+.12*sin(t*40)*rise);
    phone.u.uV.value=wow;glow(2.2);phone.halo.material.opacity=.42*wow;pulled(boy,sp,q,t,7.2);room.junkAt(sp,seg(t,s0,end))}
  // Mummy
  mum.g.position.set(MX,MY,MZ);const pt=sm(seg(t,tj-.05,tj+.06)),sh=sm(seg(t,hit+.12,hit+.3));mum.g.rotation.set(.3-.16*sh,.32,0);
  mum.head.rotation.set(.12-.16*mo*(1-sh)+.02*sin(t*30)*(1-sh),.12*sin(t*5),-.08+.07*sin(t*9));hip();
  if(sh<.5){belan.visible=true;mum.R.pose(.95);mum.R.to(lerp(.95,.85,pt),lerp(1.75+.16*sin(t*19),.55,pt),lerp(.75,1.85,pt),[1,-.7,-.3],[lerp(-.6,.9,pt),0,lerp(.5,.1,pt)]);
    mum.face({open:mo*1.15,wide:1.12,smile:-.15,lid:.2,brow:.52,browY:-.8,...(t<tg-.12||t>tj+.1?gaze(mum,V(BX,BY+2.3,BZ)):atCam(mum))})}
  else{mum.L.to(-.86,2.35,1.15,[-1,-.8,0],[-1.2,0,.4]);mum.R.to(.86,2.35,1.15,[1,-.8,0],[-1.2,0,-.4]);mum.face({open:.75,wide:.9,smile:-.6,lid:0,brow:-.45,browY:1,...gaze(mum,V(BX,BY+5,BZ))})}
  // camera
  const ny=Math.atan2(n1.x,n1.z)/rad,np=Math.asin(n1.y)/rad;
  shoot(t,u,[[0,{x:BX,y:BY+2.36,z:BZ+.9,dist:3.2,yaw:3,pitch:-3,roll:6,fov:40}],[.075,{dist:3.12,roll:5}],[.35,{x:-.1,y:6.1,z:-.6,dist:13.4,yaw:-4,pitch:5,roll:-7},'back'],[tg-.17,{dist:12.3,yaw:15,pitch:3,roll:-3}],
    [tg-.02,{x:MX+.15,y:MY+2.72,z:MZ+1.0,dist:5.4,yaw:20,pitch:-11,roll:10},'out'],[tj,{x:MX+.2,y:MY+2.66,dist:4.5,yaw:8,pitch:-13,roll:4}],
    [hit+.02,{x:BX,y:BY+1.5,z:BZ+1,dist:9.4,yaw:-22,pitch:2,roll:-10},'out'],[hit+.3,{x:BX-.35,y:BY+3.15,z:BZ+.4,dist:14.2,yaw:-12,pitch:-3,roll:-3},'out'],
    [end-.32,{x:BX-.1,y:BY+3.3,z:BZ+.8,dist:12.8,yaw:30,pitch:-8,roll:9}],[end+.01,{x:P1.x,y:P1.y,z:P1.z,dist:.32,yaw:ny,pitch:np,roll:75},'in']],{beat:0,drift:.5,shake:[[tg,.5,.28],[hit,.55,.3],[s0+.25,.16,.7]]});
  const tip=V();belan.updateWorldMatrix(true,false);belan.localToWorld(tip.set(0,1.1,0));props.zig(tip,PH,t,t>tj+.02&&t<hit+.07?1.4*(1-seg(t,hit,hit+.07)):0);props.pulse(PH,seg(t,hit,hit+.34),6.5,cam);
  return{blur:q>0?5:1}},

/* 2. Down the tunnel behind the screen */
tunnel(t,u,len){const p=u/len;show(tunnel.g,boy.g);tunnel.set(t);light(0,0,0,{k:1.7,h:1.0,rm:1.6,bg:'#0b0730'});boy.g.position.set(.9*sin(t*7),-.6+.7*cos(t*6),lerp(6.2,-30,p**2.2));boy.g.rotation.set(-.35+.35*sin(t*9),.5*sin(t*8),t*8.5);
  boy.face({open:1.1,wide:.95,smile:-.6,lid:0,brow:-.5,browY:1,...atCam(boy)});boy.head.rotation.x=-.1;boy.L.to(-1.45,1.4+.4*sin(t*23),.5,[-1,-.6,0],[-1.2,0,0]);boy.R.to(1.45,1.4+.4*cos(t*21),.5,[1,-.6,0],[-1.2,0,0]);legs.kick(t*24);boy.chap.forEach(c=>c.visible=false);
  shoot(t,u,[[0,{x:0,y:0,z:-4,dist:17,yaw:0,pitch:0,roll:-85,fov:66}],[len,{roll:95,fov:100},'sm']],{beat:0});return{blur:4}},

/* 3. Lands on his own home screen, face and hands flat on the glass */
home(t,u,len){const G=3.15,L0=.34,on=S('sach')-CUT.home,w=T.words.sach.map(x=>x+on),mo=env('sach'),J=sm(seg(u,on-.12,on));
  show(home.g,boy.g);home.set(t,{hop:CUT.home+L0});light(0,6,0,{k:1.75,h:.75,e:.32,bg:'#7a2ed6'});
  const far=sm(seg(u,w[4]-.02,w[4]+.2)),fy=u<L0?lerp(25,3.15,Math.pow(u/L0,1.6)):3.15,sq=u>L0?exp(-(u-L0)*11)*cos((u-L0)*24)*.42:0,bang=abs(sin(t*13));
  boy.g.position.set(0,fy-.9*max(0,sq),lerp(-.6,G-.78,J)+.0);boy.g.scale.set(1+.35*sq,1-.45*sq,1+.35*sq);if(u<L0)boy.g.rotation.set(u*14,0,u*9);
  boy.chap.forEach(c=>c.visible=false);u<L0?legs.kick(t*24):legs.stand(.5);
  if(J<.5){boy.L.to(-1.3,1.5,.4,[-1,-.6,0],[-1.2,0,0]);boy.R.to(1.3,1.5,.4,[1,-.6,0],[-1.2,0,0]);boy.face({open:.9,wide:.9,smile:-.7,lid:u>L0?.8*max(0,sq*2.4):0,brow:-.5,browY:1,...atCam(boy)})}
  else{boy.head.position.set(0,2.42+.05*sin(t*11),.16);boy.head.scale.set(1.1+.03*bang,1.02,.68);boy.head.rotation.set(-.03,0,.13*sin(t*5.5));boy.X.nose.scale.set(.2,.17,.06);
    boy.L.to(-1.06,1.62+.32*max(0,sin(t*13)),.62,[-1,-.5,-.2],[-PI/2,0,.2]);boy.R.to(1.06,1.62+.32*max(0,-sin(t*13)),.62,[1,-.5,-.2],[-PI/2,0,-.2]);boy.L.pose(0);boy.R.pose(0);
    boy.face({open:mo*1.05,wide:1.0,smile:-.85,lid:blink(u,w[1]-.06),brow:-.52,browY:.75,pupil:.95,...atCam(boy)})}
  shoot(t,u,[[0,{x:0,y:12,z:-1,dist:23,yaw:-6,pitch:-4,roll:10,fov:52}],[L0,{y:6.5,dist:20,yaw:4,pitch:4,roll:-4},'in'],[on+.02,{x:0,y:5.35,z:G-.5,dist:6.9,yaw:-15,pitch:-3,roll:-10},'out'],
    [w[2]-.1,{y:5.3,dist:7.7,yaw:14,pitch:5,roll:8}],[w[2]+.05,{y:5.25,dist:5.0,yaw:9,pitch:2,roll:-7},'back'],[w[4]-.05,{dist:5.5,yaw:-11,roll:5}],[w[4]+.14,{x:0,y:7.3,z:-1,dist:22.5,yaw:-12,pitch:3,roll:-6,fov:50},'back'],[len,{y:7.0,dist:18.5,yaw:12,pitch:-3,roll:4}]],
    {shake:[[L0,.5,.3],[on,.34,.25],[w[2],.3,.22],[w[4],.35,.3]]});return{}},

/* 4. Mummy fills the sky */
sky(t,u,len){const mo=env('accha'),w=T.words.accha.map(x=>x+S('accha')-CUT.sky);show(win.g,boy.g,mum.g);win.fan.rotation.y=t*7;light(0,8,4,{k:1.7,h:.95,e:.5,bg:'#120c33',rm:1.4});
  const s=6.6;mum.g.scale.setScalar(s);mum.g.position.set(.6+.5*sin(t*2),10.1-2.95*s,-13.5+2.2*sm(seg(u,w[2]-.1,w[2]+.3)));mum.g.rotation.y=.05*sin(t*3);mum.head.rotation.set(.16-.1*mo,.1*sin(t*4),.12*sin(t*5));
  mum.face({open:mo*1.05,wide:1.2,smile:.9,lid:max(.2,blink(u,w[2]-.06)),brow:.3,browY:.35+.3*sin(t*8),...gaze(mum,V(0,3.6,4))});
  const wag=sin(t*15);mum.R.pose(.95,0);mum.R.to(1.0+.08*wag,2.25,1.75,[1,-.9,-.1],[-1.45,0,.3*wag]);hip();
  boy.g.position.set(-2.55,3.15,4.6);boy.g.rotation.y=PI+.18*sin(t*3);boy.head.rotation.set(-.42,0,.05*sin(t*20));legs.stand(.4);boy.chap.forEach(c=>c.visible=false);boy.face({open:.3,lid:0});
  boy.L.to(-1.25,1.2+.1*sin(t*21),.5,[-1,-.6,0],[-1.2,0,0]);boy.R.to(1.25,1.2+.1*cos(t*19),.5,[1,-.6,0],[-1.2,0,0]);
  shoot(t,u,[[0,{x:-2.0,y:5.0,z:5,dist:7.4,yaw:-34,pitch:-12,roll:-13,fov:52}],[.28,{x:0,y:8.4,z:0,dist:21,yaw:-7,pitch:-3,roll:6},'out'],[w[2]-.08,{dist:19.5,yaw:12,pitch:-5,roll:-5}],[w[2]+.08,{x:.3,y:7.9,z:-2,dist:17,yaw:5,pitch:-2,roll:8},'back'],[w[3]+.02,{yaw:-7,pitch:-4,roll:3}],[w[3]+.16,{x:.4,y:7.7,z:-3,dist:15,yaw:-5,pitch:-1,roll:-8},'back'],[len,{dist:13.6,yaw:8,pitch:-3,roll:4}]],{shake:[[w[2],.25,.25],[w[3],.4,.35]]});return{}},

/* 5. Mummy scrolls: every swipe throws him into another reel */
feed(t,s){
  const c=CUT,sw=[c.dog,c.dance,c.swipe,c.swipe+.22,c.swipe+.42,c.swipe+.6].filter(x=>x<c.type-.02),u=t-c.game,mo=env('scroll'),wS=WD('scroll',1);
  let st=0;for(const x of sw)st+=E.io(seg(t,x-.13,x+.13));const Y=-H*st,near=min(3,Math.round(st)),up=max(0,...sw.map(x=>bell(t,x-.2,x+.2)));
  show(reels.g,boy.g);reels.st.forEach((q,i)=>q.visible=abs(st-i)<1.05||(i===3&&st>2.1));light(0,Y+5,0,{k:near===2?1.0:1.6,h:near===2?.7:1.1,e:.5,bg:['#5fb9f5','#ffb3d4','#190a3a','#7d4bff'][near],rm:near===2?2.2:1});
  boy.chap.forEach(c=>c.visible=false);let bx=0,by=3.15,fall=max(0,...sw.map(x=>bell(t,x-.15,x+.17)));
  if(near===0){reels.game(u);const ph=t*21,jp=bell(u,.42,.86);by+=1.7*jp;bx=1.55;boy.g.rotation.y=.85;boy.head.rotation.set(-.05,-.35+.3*sin(t*3),.1*sin(ph));legs.run(ph);
    boy.L.to(-.75,.15+.5*sin(ph),.75*cos(ph)+.2,[-1,-.3,-.7]);boy.R.to(.75,.15-.5*sin(ph),-.75*cos(ph)+.2,[1,-.3,-.7]);boy.face({open:.85+.2*sin(t*15),wide:.95,smile:-.7,lid:0,brow:-.5,browY:1,...atCam(boy)});
    reels.enemy.position.set(lerp(-6,-1.5,out(u/.35))+.3*sin(t*8),4.7+.6*sin(t*11),.6);reels.enemy.rotation.set(.1*sin(t*9),.3,-.3+.3*sin(t*13))}
  else if(near===1){reels.filter(t);const X=boy.X;X.dog.visible=true;X.spikes.visible=true;const wg=sin(t*16);X.ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.45+.25*wg));X.tongue.rotation.set(.12+.16*wg,0,.12*sin(t*11));X.tongue.scale.set(1,1+.12*wg,1);
    boy.head.rotation.set(.03,.0,.24*sin(t*6.3));boy.head.scale.set(1+.04*wg,1-.04*wg,1);legs.stand();boy.L.to(-1.0,1.55+.06*wg,.95,[-1,-.7,0],[-.9,0,.2]);boy.R.to(1.0,1.55-.06*wg,.95,[1,-.7,0],[-.9,0,-.2]);boy.L.pose(.8);boy.R.pose(.8);
    boy.face({open:mo*.7,wide:.8,smile:-.7,lid:blink(t-c.dog,.5),brow:-.45,browY:.8,...atCam(boy)})}
  else if(near===2){reels.dance(t);const b=t*PI*4,a=sin(b);boy.g.rotation.y=.35*sin(b/2);boy.g.rotation.z=.1*a;by+=.32*abs(a);const f=floor(t*4)%2;bx=.5*sin(b/2);
    legs.stand(.55);boy.FL.to(-.6,-2.86+.7*max(0,a),.3*max(0,a));boy.FR.to(.6,-2.86+.7*max(0,-a),.3*max(0,-a));
    boy.L.to(lerp(-1.35,-.5,f),lerp(2.0,.1,f)+.2*a,.8,[-1,-.5,0],[-1,0,0]);boy.R.to(lerp(.5,1.35,f),lerp(.1,2.0,f)-.2*a,.8,[1,-.5,0],[-1,0,0]);boy.R.pose(.9,0);boy.L.pose(.9,0);
    boy.head.rotation.set(-.05-.08*mo,0,-.2*a);boy.face({open:mo*1.05,wide:.95,smile:-.8,lid:blink(t-c.dance,.6),brow:-.5,browY:.8,...atCam(boy)})}
  else{boy.g.rotation.set(.35*sin(t*9),.7*sin(t*7),t*7.5);boy.head.rotation.set(-.1,0,.1*sin(t*20));boy.L.to(-1.4,1.5+.3*sin(t*24),.4);boy.R.to(1.4,1.5+.3*cos(t*22),.4);legs.kick(t*25);by=6.6;boy.face({open:max(.35,mo*1.1),wide:.95,smile:-.8,lid:0,brow:-.5,browY:1,...atCam(boy)})}
  boy.g.position.set(bx,by+Y+(near<3?2.4*fall:0),.3);if(near<3)boy.g.scale.set(1-.2*fall,1+.32*fall,1-.2*fall);
  const g=(i,o)=>[i?sw[i-1]:c.game,o];// per-reel framing, keyed to the swipes
  const K=[[c.game,{x:.1,y:5.6,z:0,dist:19,yaw:-24,pitch:6,roll:8,fov:44}],[c.game+.22,{dist:16,yaw:-14,pitch:3,roll:-6,y:5.0},'out'],[c.game+.55,{dist:14.8,yaw:9,pitch:-6,roll:5,y:5.6}],[c.dog-.12,{x:0,dist:15.4,yaw:16,pitch:-3,roll:-3,y:5.6}],
    [c.dog+.14,{x:0,y:5.65,dist:7.8,yaw:-12,pitch:-3,roll:-8},'out'],[c.dog+.5,{dist:6.4,yaw:8,pitch:3,roll:7,y:5.7}],[c.dance-.12,{dist:7.4,yaw:14,pitch:0,roll:-4,y:5.6}],
    [c.dance+.14,{x:0,y:5.4,dist:15.5,yaw:-30,pitch:12,roll:7},'out'],[c.dance+.5,{dist:11.5,yaw:-4,pitch:-8,roll:-8,y:5.6}],[c.swipe-.12,{dist:12.6,yaw:24,pitch:-10,roll:6,y:5.6}],
    [c.swipe+.14,{x:0,y:6.6,dist:12.5,yaw:-8,pitch:0,roll:-7},'out'],[c.type,{y:6.9,dist:9.5,yaw:10,pitch:0,roll:12}]];
  const kk=K.map(([a,o,e])=>[a,o,e]);shoot(t,t,kk,{beat:.06,shake:[[c.game+.86,.3,.2],[wS,.3,.25]]});cam.position.y+=Y;cam.updateMatrixWorld();
  // Mummy's giant finger pushes the feed up
  const i=sw.findIndex(x=>t>x-.24&&t<x+.24);if(i>=0){const q=seg(t,sw[i]-.24,sw[i]+.24),f=props.finger;f.visible=true;f.position.copy(cam.localToWorld(V(lerp(1.0,1.25,q)+2.6*q**4,lerp(-5.4,2.3,sm(q*1.15)),-8.6)));f.quaternion.copy(cam.quaternion);f.rotateY(PI);f.rotateZ(-.25+.5*q);f.scale.setScalar(.95)}
  return{blur:3}},

/* 6. Through the phone's camera: Mummy types with one finger */
type(t,u,len){const mo=env('gm');show(room.g,mum.g);room.time(.12);room.fan.rotation.y=t*8;light(0,5,0);mum.g.position.set(.2,5.4,1.2);mum.g.rotation.x=.24;mum.X.glassesTo(sm(seg(u,-.02,.16)));const tp=u*4%1,k=sin(tp*PI)**2;
  mum.head.rotation.set(.22-.05*mo,.05*sin(t*5),.09*sin(t*7));mum.face({open:mo*.85,wide:1.05,smile:.8,lid:.1,brow:-.05,browY:.8,lookX:.12*sin(t*9),lookY:-.35});
  const w1=T.words.gm[1]+S('gm')-CUT.type;mum.R.pose(1,0);mum.R.to(.5+.22*sin(floor(u*4)*2.1),lerp(1.55,1.75,k),lerp(1.7,2.3,k),[1,-.8,-.2],[-.12,-.15,0]);mum.L.to(-.95,1.0,1.4,[-1,-.8,-.2],[-.4,.5,0]);
  phone.light.intensity=0;shoot(t,u,[[0,{x:.2,y:8.0,z:2.4,dist:8.2,yaw:-34,pitch:-26,roll:-16,fov:58}],[.2,{dist:4.4,yaw:-5,pitch:-18,roll:7},'back'],[w1-.05,{dist:5.1,yaw:16,pitch:-13,roll:-6}],[w1+.1,{x:.2,y:8.3,dist:3.1,yaw:3,pitch:-12,roll:8},'back'],[len-.2,{dist:3.7,yaw:-9,roll:0}],[len-.03,{x:.2,y:8.25,z:2.6,dist:1.75,yaw:2,pitch:-9,roll:-15,fov:66},'in']],{shake:[[.25,.1,.12],[w1,.3,.25],[len-.06,.2,.06]]});return{}},

/* 7. Good morning cards and a mountain of roses */
chat(t,u,len){const wg=[2,3,4].map(i=>WD('gm',i)-CUT.chat),R0=min(len-1.35,wg[2]-.1),k=u-R0;show(chat.g,boy.g);chat.slam(u,wg);chat.rain(k);light(0,6,0,{k:1.8,h:.7,e:.3,bg:'#d9e8d2'});
  const hitc=max(0,...wg.map(a=>u>a+.1?exp(-(u-a-.1)*10):0)),bury=sm(seg(k,.25,1.0));boy.g.position.set(0,3.15-.25*bury,.8);legs.stand();boy.chap.forEach(c=>c.visible=false);boy.g.scale.set(1+.12*hitc,1-.16*hitc,1);
  boy.head.rotation.set(-.12+.1*sin(t*17)*(1-bury)-.2*bury,.45*sin(t*6)*(1-bury),.1*sin(t*13));boy.face({open:lerp(.6+.2*sin(t*14),.95,bury),wide:.9,smile:-.8,lid:.9*max(0,hitc-.5),brow:-.5,browY:1,...(k>0?atCam(boy):{lookX:.5*sin(t*6),lookY:.5})});
  boy.L.to(-1.2,lerp(1.5,2.1,bury)+.25*sin(t*23),.7,[-1,-.6,0],[-1.2,0,0]);boy.R.to(1.2,lerp(1.5,2.1,bury)+.25*cos(t*21),.7,[1,-.6,0],[-1.2,0,0]);
  shoot(t,u,[[0,{x:0,y:7.6,z:-1,dist:22,yaw:-16,pitch:-2,roll:8,fov:50}],[wg[0]+.12,{x:-.3,y:7.4,dist:17.5,yaw:-9,pitch:-4,roll:-6},'out'],[wg[1]+.12,{x:.3,y:6.9,dist:16.5,yaw:9,pitch:-3,roll:7},'out'],[wg[2]+.12,{x:0,y:7.4,dist:19,yaw:-5,pitch:3,roll:-4},'out'],[R0+.5,{y:5.3,z:.5,dist:15.5,yaw:11,pitch:9,roll:5}],[len-.42,{y:4.7,z:.8,dist:12.6,yaw:-7,pitch:7,roll:-4}],[len-.2,{y:5.45,z:1,dist:7.6,yaw:4,pitch:3,roll:7},'back'],[len,{dist:7.0,yaw:8,roll:4}]],
    {shake:[...wg.map(a=>[a+.12,.42,.24]),[R0+.35,.14,1.0]]});return{blur:k>0&&k<1?2:1}},

/* 8. One percent left */
low(t,u,len){const mo=env('charger'),w=T.words.charger.map(x=>x+S('charger')-CUT.low),pl=.5+.5*sin(t*PI*4);show(home.g,boy.g,home.card);home.set(t,{red:lerp(.75,1,pl)});light(0,6,0,{k:1.1,h:.5+.25*pl,e:.25,bg:'#5c0610',kc:'#ffb0a0',hc:'#ff8a80',rm:.6});
  home.card.position.set(0,lerp(16,10.0,back(u/.2))+9*E.in(seg(u,.4,.6)),-.6);home.card.rotation.z=.05*sin(t*6);home.card.scale.setScalar(1.12+.03*pl);
  const by=3.15-1.12;boy.g.position.set(.1*sin(t*3),by,2.0);boy.FL.to(-.45,-1.75,-.62,[-.1,0,1],[1.3,0,0]);boy.FR.to(.45,-1.75,-.62,[.1,0,1],[1.3,0,0]);boy.chap.forEach(c=>c.visible=false);
  boy.head.rotation.set(-.16-.12*mo,.1*sin(t*4),.14*sin(t*6.5));boy.face({open:mo*1.1,wide:.98,smile:-.95,lid:blink(u,.7,1.5),brow:-.6,browY:.8,pupil:1.12,...atCam(boy)});const sh=.05*sin(t*34);
  boy.L.to(-.13+sh,.62+sh,1.12,[-1,-.7,0],[-1.3,.0,1.42]);boy.R.to(.13+sh,.62+sh,1.12,[1,-.7,0],[-1.3,.0,-1.42]);boy.L.pose(0);boy.R.pose(0);
  shoot(t,u,[[0,{x:0,y:8,z:0,dist:20,yaw:14,pitch:6,roll:-8,fov:50}],[.24,{x:0,y:6.9,z:0,dist:16.5,yaw:6,pitch:2,roll:4},'out'],[w[1]-.1,{x:0,y:5.4,z:1.5,dist:10.5,yaw:-10,pitch:8,roll:-4}],[w[1]+.06,{x:0,y:4.75,z:2,dist:6.2,yaw:-6,pitch:9,roll:7},'back'],[w[2]-.04,{x:0,y:4.7,z:2,dist:6.4,yaw:8,pitch:5,roll:-5}],[w[2]+.1,{x:0,y:4.6,z:2,dist:5.0,yaw:4,pitch:7,roll:6},'back'],[len-.12,{dist:4.8,yaw:-5,roll:-3}],[len,{dist:4.4}]],{shake:[[.2,.3,.25],[w[1],.25,.25],[w[2],.3,.3]]});return{}},
dark(t,u){light(0,0,0,{k:0,h:0,e:0,bg:'#000000'});shoot(t,u,[[0,{x:0,y:0,z:0,dist:5}]]);return{}},

/* 9. Charger goes in: ZAP, he is thrown out */
zap(t,u,len){show(room.g,boy.g,phone.g);room.time(.16);room.fan.rotation.y=t*8;light(0,3,0);phone.cable(true);const PZ=V(-1.35,3.25,1.15);aim(phone.g,PZ,V(.35,.28,1).normalize());phone.g.rotateZ(.12);const z=1-seg(u,.0,.5);phone.g.position.x+=.05*sin(t*90)*z;
  phone.u.uV.value=1-seg(u,.35,.6);glow(4*z,1+z);phone.halo.material.opacity=.9*z;props.sparks(PZ,t,z*1.3,2.6);
  const q=1-out(seg(u,.06,.36)),a=seg(u,.08,.52),X=boy.X,land=u-.52,sq=land>0?exp(-land*9)*cos(land*22)*.35:0;X.zap.visible=X.soot.visible=true;X.spikes.visible=false;
  boy.g.position.set(lerp(PZ.x,1.05,a),lerp(PZ.y,BY,a)+3.1*sin(a*PI)-.5*max(0,sq),lerp(PZ.z+.4,BZ,a));boy.g.rotation.set(0,-.12,a<1?-a*PI*2:0);boy.g.scale.set(1+.3*sq,1-.4*sq,1+.3*sq);pulled(boy,PZ,q,t,6);wind.m.visible=false;if(q<=0)cast(boy,true);
  a<1?legs.kick(t*24):legs.sit(t,.3);boy.chap.forEach(c=>c.visible=false);const st=sm(seg(u,.55,.7));boy.L.to(lerp(-1.4,-1.0,st),lerp(1.4,-.75,st),lerp(.4,.55,st),[-1,-.4,0],[lerp(-1.2,.3,st),0,0]);boy.R.to(lerp(1.4,1.0,st),lerp(1.4,-.75,st),lerp(.4,.55,st),[1,-.4,0],[lerp(-1.2,.3,st),0,0]);
  boy.head.rotation.set(0,0,st*.09*sin(t*30)*exp(-max(0,land)*3));boy.face(a<1?{open:1.1,wide:.95,smile:-.6,lid:0,brow:-.5,browY:1,...atCam(boy)}:{zig:1,lid:max(.0,blink(u,1.0)),brow:-.25,browY:.9,pupil:.62,...atCam(boy)});
  if(land>0&&land<.35)props.burst(V(1.05,2.3,BZ+.4),land/.35,2.6,18);else if(land>0)props.smoke(boy.g.position.clone().add(V(0,4.0,0)),t,8);
  shoot(t,u,[[0,{x:PZ.x,y:PZ.y+.2,z:PZ.z,dist:4.6,yaw:12,pitch:6,roll:-14,fov:46}],[.09,{x:PZ.x,y:PZ.y+.2,z:PZ.z,dist:5.2,yaw:10,pitch:6,roll:-10}],[.32,{x:0,y:6.8,z:.6,dist:15,yaw:-14,pitch:-6,roll:9},'out'],[.52,{x:.6,y:5.6,z:.8,dist:12.5,yaw:-6,pitch:3,roll:-3}],[.72,{x:1.0,y:BY+2.35,z:BZ,dist:6.8,yaw:8,pitch:-2,roll:5},'back'],[len,{x:1.05,y:BY+2.45,z:BZ,dist:5.6,yaw:-6,pitch:0,roll:-4}]],{shake:[[0,.6,.5],[.52,.5,.3]]});return{blur:u<.6?4:1}},

/* 10-12. Now Mummy is stuck to the phone */
sofa(t,s){
  const k0=CUT.khana,L=s==='lapse',lp=L?seg(t,CUT.lapse,CUT.grin):0,u=t-CUT[s],mo=env('domin'),bo=env('khaana'),clean=s==='lapse'&&lp>.5;show(room.g,boy.g,mum.g);const day=L?lerp(.12,.6,sm(lp)):.12;const nt=room.time(day);room.clock(8.3+(L?3*sm(lp):0));room.fan.rotation.y=t*8;light(0,3,0,{k:lerp(2,.7,nt),h:lerp(.75,.5,nt),kc:nt>.5?'#a9bcff':'#fff1dc'});
  mum.skirt.visible=false;mum.lap.visible=true;mum.g.position.set(-1.75,4.0,.55);mum.g.rotation.y=.3;mum.X.glassesTo(1);const gig=.03*sin(t*24)*(s==='khana'?1:.3);mum.g.position.y+=gig;
  const up=s==='domin'?sm(seg(t,S('domin')-.08,S('domin')+.08)):L?1-sm(seg(u,0,.12)):0;hold(mum,-.05,.95,1.75,.75,{free:up>.02,tap:2.2});if(up>.02){mum.R.to(lerp(.55,1.08,up),lerp(.7,2.2,up),lerp(1.7,1.45,up),[1,-.8,-.2],[lerp(-.4,-1.4,up),0,.18*sin(t*14)*up]);mum.R.pose(1,0)}
  glow(1.1);mum.head.rotation.set(.2,.05,.05*sin(t*4));mum.face({open:max(mo*.95,s==='khana'?.12:0),wide:1.05,smile:s==='khana'?1:.2,lid:max(.14,blink(t-k0,1.05,1.75)),brow:s==='domin'?.25:-.05,browY:s==='domin'?-.1:.5,refl:1,...gaze(mum,phone.g.position)});
  boy.g.position.set(1.55,BY,BZ-.1);const slump=L?sm(lp*1.3):0;boy.g.rotation.set(.12*slump,-.24,-.04-.12*slump);legs.sit(t,.5);const X=boy.X;X.zap.visible=X.soot.visible=!clean;X.spikes.visible=clean;boy.chap.forEach(c=>c.visible=clean);
  const tn=sm(seg(t,S('khaana')-.12,S('khaana')+.05));boy.head.rotation.set(.02-.08*bo+.35*slump,lerp(.1,-.3,tn)*(1-slump),-.12*tn+.2*slump+.05*sin(t*5));
  boy.L.to(-.35,-.15+.06*sin(t*9),.85,[-1,-.5,0],[.2,.6,0]);boy.R.to(.35,-.2+.06*sin(t*9+1),.85,[1,-.5,0],[.2,-.6,0]);
  boy.face({open:bo*.95,wide:.8,smile:-.7,lid:max(slump*.62,blink(t-k0,.12,1.3)),brow:-.5,browY:.5,pupil:1.1,...(slump>.3?{lookX:0,lookY:-.3}:gaze(boy,mum.head.getWorldPosition(V())))});if(!clean)props.smoke(boy.g.position.clone().add(V(0,4.0,0)),t,6);
  const wK=WD('khaana',1)-k0,o={drift:1.2};
  if(s==='khana'){const e=CUT.domin-CUT.khana;shoot(t,u,[[0,{x:-.1,y:5.5,z:.6,dist:16.5,yaw:-18,pitch:5,roll:-6,fov:42}],[.2,{dist:14.2,yaw:-6,pitch:4,roll:3},'out'],[.46,{dist:13.2,yaw:3,roll:-3}],[.62,{x:-1.35,y:6.35,z:1.1,dist:7.6,yaw:16,pitch:-2,roll:8},'back'],[wK-.06,{dist:6.6,yaw:0,roll:-4}],[wK+.1,{x:1.45,y:BY+2.0,z:.9,dist:7.2,yaw:-24,pitch:2,roll:8},'back'],[e-.42,{x:1.25,dist:6.3,yaw:4,roll:-4}],[e,{x:1.15,dist:5.6,yaw:-3,roll:3}]],{...o,shake:[[e-.36,.16,.36]]})}
  else if(s==='domin')shoot(t,u,[[0,{x:-1.2,y:6.4,z:1,dist:9.8,yaw:34,pitch:4,roll:9,fov:42}],[.16,{x:-1.35,y:6.35,z:1.1,dist:7.4,yaw:12,pitch:-3,roll:-7},'back'],[.6,{dist:6.4,yaw:0,roll:4}],[1,{dist:6.9,yaw:-7}]],{...o,shake:[[S('domin')-CUT.domin,.12,.2]]});
  else shoot(t,u,[[0,{x:-.3,y:6.2,z:0,dist:12,yaw:-16,pitch:2,roll:-5,fov:46}],[.2,{x:.1,y:6.9,z:-.5,dist:17.4,yaw:-6,pitch:2,roll:2},'out'],[.75,{dist:15.6,yaw:15,pitch:0,roll:-3}]],o);return{}},

/* 13. His turn. Same shots as the hook, other way round. */
grin(t,u,len){const mo=env('ghusjao'),tg=WD('ghusjao',3)-CUT.grin,tj=WD('ghusjao',4)-CUT.grin;show(room.g,boy.g,mum.g);const nt=room.time(.6);room.clock(11.3);room.fan.rotation.y=t*8;light(0,3,0,{k:1.35,h:.62,kc:'#ffe2c0'});
  const hit=sm(seg(u,tj+.1,tj+.2));mum.skirt.visible=false;mum.lap.visible=true;mum.g.position.set(-1.75,4.0,.55);mum.g.rotation.y=.3;mum.X.glassesTo(1);hold(mum,-.05,.95,1.75,.75,{tap:2.2});glow(1.1+2*hit);phone.u.uV.value=hit;phone.halo.material.opacity=.7*hit;
  mum.head.rotation.set(.2-.2*hit,.05,.05*sin(t*4));mum.face({open:.1+.7*hit,wide:1,smile:hit>.5?-.5:.8,lid:.1*(1-hit),brow:-.3*hit,browY:.5+.5*hit,refl:hit<.5,...gaze(mum,phone.g.position)});
  boy.g.position.set(1.55,BY,BZ-.1);boy.g.rotation.y=-.2;legs.sit(t,.6);const pt=sm(seg(u,tj-.05,tj+.06));boy.head.rotation.set(.16-.2*mo*pt,lerp(.12,-.35,pt),.12*sin(t*7));
  boy.face({open:mo*1.05,wide:1.25,smile:1,lid:.22,brow:.5,browY:-.35,...(pt>.5?gaze(boy,phone.g.position):atCam(boy))});boy.L.to(lerp(-.25,-1.05,pt),lerp(.55,.95,pt),lerp(1.05,1.1,pt),[-1,-.6,0],[lerp(-.6,.1,pt),lerp(.6,-.8,pt),0]);boy.R.to(lerp(.25,.9,pt),lerp(.55,-.2,pt),lerp(1.05,.8,pt),[1,-.6,0],[-.6,-.6,0]);boy.L.pose(lerp(.3,1,pt),lerp(.3,0,pt));
  shoot(t,u,[[0,{x:1.1,y:5.8,z:.6,dist:11,yaw:-26,pitch:2,roll:-8,fov:42}],[.16,{x:1.5,y:BY+2.1,z:.9,dist:6.6,yaw:-12,pitch:-6,roll:7},'back'],[tg-.08,{y:BY+2.2,dist:5.6,yaw:5,pitch:-8,roll:-5}],[tg+.05,{y:BY+2.02,dist:4.2,yaw:0,pitch:-10,roll:8},'back'],[tj+.02,{dist:4.0,yaw:-5}],[tj+.16,{x:-1.3,y:5.9,z:1.6,dist:8.6,yaw:12,pitch:0,roll:-9},'out'],[len,{x:-1.2,y:6.2,z:1.4,dist:9.6,yaw:4,pitch:-2,roll:-4}]],{shake:[[tg,.35,.25],[tj+.1,.45,.3]]});
  const tip=boy.L.end.getWorldPosition(V());props.zig(tip,phone.g.position,t,u>tj+.02&&u<tj+.2?1.2:0);props.pulse(phone.g.position,seg(u,tj+.1,tj+.44),6,cam);return{}},
msuck(t,u,len){const q=cl(Math.pow(seg(u,.1,len-.25),1.45)),rise=sm(seg(u,0,.28)),mo=env('arey');show(room.g,boy.g,mum.g,phone.g);room.time(.6);room.clock(11.3);room.fan.rotation.y=t*8;light(0,3,0,{k:1.35,h:.62,kc:'#ffe2c0'});
  const P0=V(-1.3,5.05,2.2),P1=V(-1.0,10.2,2.0),n1=V(.1,-.62,.78).normalize(),dr=seg(u,len-.27,len),sp=P0.clone().lerp(P1,back(rise));if(dr>0){sp.lerp(V(1.35,BY+.72,BZ+1.4),dr);sp.y+=1.0*sin(dr*PI)}aim(phone.g,sp,V(0,.75,-1).normalize().lerp(n1,rise).lerp(V(-.2,.6,-1).normalize(),dr).normalize(),V(0,1,.001));phone.g.rotateZ(rise*PI*2+dr*PI*2);phone.g.scale.setScalar(1+.75*rise*(1-dr));phone.u.uV.value=1-dr;glow(3,1);phone.halo.material.opacity=.75*(1-dr);
  const M=mum;M.skirt.visible=u<9;M.lap.visible=false;M.g.visible=q<1;M.g.position.set(-1.75,4.0+1.9*sm(seg(u,.05,.5)),.55);M.g.rotation.set(.1*sin(t*19)*q,.3+.4*sin(t*9)*q,.12*sin(t*15)*q);M.X.glassesTo(1-.6*rise);M.head.rotation.set(-.5*rise,.1*sin(t*13),.08*sin(t*31));
  M.face({open:max(.35,mo*1.15),wide:.95,smile:-.6,lid:0,brow:-.5,browY:1,...gaze(M,V(0,8,12))});M.L.to(-1.5,1.9+.35*sin(t*27),.7,[-1,-.6,0],[-1.2,0,0]);M.R.to(1.5,1.9+.35*cos(t*25),.7,[1,-.6,0],[-1.2,0,0]);if(q<1&&dr<=0)pulled(M,sp,q,t,8.5);
  boy.g.position.set(1.55,BY,BZ-.1);boy.g.rotation.y=-.3;legs.sit(t,1.5);boy.head.rotation.set(-.22,-.3,.1*sin(t*12));boy.face({open:.45+.3*sin(t*22),wide:1.3,smile:1,lid:.12,brow:.2,browY:.4,...gaze(boy,sp)});const cp=abs(sin(t*20))*.4;boy.L.to(-.15-cp,1.35,1.15,[-1,-.6,0],[-1.2,0,-.2]);boy.R.to(.15+cp,1.35,1.15,[1,-.6,0],[-1.2,0,.2]);
  if(q>.02)room.junkAt(sp,seg(u,.2,len)*.9);shoot(t,u,[[0,{x:-.9,y:6.4,z:1,dist:10.5,yaw:4,pitch:-2,roll:-6,fov:42}],[.3,{x:-.4,y:7.0,z:.8,dist:15.4,yaw:16,pitch:-5,roll:5},'out'],[len-.28,{x:-.2,y:7.2,z:.8,dist:13.4,yaw:-22,pitch:-7,roll:-7}],[len,{x:1.3,y:5.4,z:1,dist:8.8,yaw:-6,pitch:0,roll:3},'out']],{beat:0,shake:[[.1,.2,.8]]});return{blur:4}},
/* 14. Now she is the one behind the glass */
inside(t,u,len){const G=3.15,mo=env('nikaal'),w=T.words.nikaal.map(x=>x+S('nikaal')-CUT.inside),bang=abs(sin(t*13)),J=sm(seg(u,0,.1));show(home.g,mum.g);home.set(t,{hop:CUT.inside});light(0,7,0,{k:1.75,h:.75,e:.32,bg:'#7a2ed6'});
  mum.g.position.set(0,4.1,lerp(1.2,G-.86,J));mum.head.position.set(0,2.95+.05*sin(t*11),.16);mum.head.scale.set(1.1+.03*bang,1.02,.68);mum.head.rotation.set(-.02,0,.14*sin(t*6));mum.X.nose.scale.set(.2,.17,.06);mum.X.glassesTo(.93);mum.X.glasses.rotation.z=.16;
  mum.L.to(-1.12,2.05+.36*max(0,sin(t*13)),.66,[-1,-.5,-.2],[-PI/2,0,.2]);mum.R.to(1.12,2.05+.36*max(0,-sin(t*13)),.66,[1,-.5,-.2],[-PI/2,0,-.2]);mum.L.pose(0);mum.R.pose(0);
  mum.face({open:mo*1.1,wide:1.05,smile:-.8,lid:blink(u,w[1]-.05),brow:-.45,browY:.9,...atCam(mum)});
  shoot(t,u,[[0,{x:0,y:8.5,z:-1,dist:21,yaw:16,pitch:3,roll:12,fov:50}],[.16,{x:0,y:6.75,z:G-.5,dist:7.4,yaw:10,pitch:-3,roll:-9},'out'],[w[1]-.06,{dist:8.2,yaw:-12,pitch:3,roll:7}],[w[1]+.08,{y:6.7,dist:6.5,yaw:-6,pitch:0,roll:-7},'back'],[w[2]-.02,{dist:7.0,yaw:7,roll:3}],[w[2]+.1,{y:6.85,dist:4.7,yaw:3,pitch:2,roll:9},'back'],[len-.14,{dist:5.2,yaw:-7,roll:-3}],[len,{dist:7.5,yaw:-16,roll:-9},'in']],{shake:[[.1,.4,.25],[w[1],.3,.25],[w[2],.45,.35]]});return{}},
/* 15. "Do minute!" Then his eyes light up and we fall into them: the first frame again */
loop(t,u,len){show(room.g,boy.g);const v=u-(S('domin2')+D('domin2')-CUT.loop),L=len-(S('domin2')+D('domin2')-CUT.loop),mo=env('domin2'),k=sm(seg(u,.2,len-.1));room.time(lerp(.6,1,k));room.clock(8.15);room.fan.rotation.y=t*9;light(0,3,0,{k:lerp(1.35,2,k),h:lerp(.62,.75,k)});
  boy.g.position.set(lerp(1.45,BX,k),BY,lerp(BZ-.1,BZ,k));boy.g.rotation.y=-.25*(1-k);legs.sit(t);const up=sm(seg(t,S('domin2')-.1,S('domin2')+.04))*(1-sm(seg(v,-.02,.14)));hold(boy,0,lerp(.12,.72,sm(seg(v,-.02,.22)))+.03*sin(t*7),lerp(1.25,1.5,sm(seg(v,-.02,.22))),.6,{free:up>.02});
  if(up>.02){boy.R.to(lerp(.6,1.0,up),lerp(.47,1.5,up),lerp(1.44,1.15,up),[1,-.8,-.2],[lerp(-.4,-1.4,up),0,.2*sin(t*14)*up]);boy.R.pose(1,0)}glow(.8);
  const lk=sm(seg(v,.0,.14));boy.head.rotation.set(.1,.03*sin(t*4),.06*sin(t*5));boy.face({open:max(mo*.95,.16+.1*sin(t*9)),wide:lerp(1.15,.8,lk),smile:1,lid:lerp(.3,.02,lk),brow:lerp(.3,-.12,lk),browY:lerp(-.1,.55,lk)+.2*sin(t*6)*lk,pupil:lerp(1.03,1.12,lk),refl:1,lookX:0,lookY:lerp(-.62,-.12,sm(seg(v,L-.3,L-.1)))});
  shoot(t,u,[[0,{x:1.2,y:5.4,z:1,dist:10,yaw:-24,pitch:4,roll:-8,fov:42}],[.16,{x:1.3,y:BY+1.75,z:BZ,dist:7.6,yaw:-10,pitch:-3,roll:7},'back'],[len-L,{x:1.1,dist:6.6,yaw:8,pitch:-2,roll:-4}],[len-L+.2,{x:BX+.1,y:BY+1.95,dist:7.6,yaw:14,roll:-5}],[len-.034,{x:BX,y:BY+2.36,z:BZ+.9,dist:3.2,yaw:3,pitch:-3+.65*sin(1),roll:6+.75*sin(2),fov:40},'in']],{beat:.04*(1-sm(seg(v,0,.2))),drift:1-sm(seg(u,len-.5,len-.05))});return{}}
};
const RUN={game:t=>SHOT.feed(t,'game'),dog:t=>SHOT.feed(t,'dog'),dance:t=>SHOT.feed(t,'dance'),swipe:t=>SHOT.feed(t,'swipe'),khana:t=>SHOT.sofa(t,'khana'),domin:t=>SHOT.sofa(t,'domin'),lapse:t=>SHOT.sofa(t,'lapse')};
const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
function pose(t,q){reset();phone.u.uT.value=t;return(RUN[q.s]?RUN[q.s](t):SHOT[q.s](t,t-CUT[q.s],q.len))||{}}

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

// ---------- captions, battery, glass, flashes
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),num=cnt.querySelector('b'),bar=cnt.querySelector('u'),Q=$('q');$('hk').innerHTML='Mummy ki baat<br><b>SACH</b> ho gayi 😱';Q.innerHTML='Mummy ki agli kaunsi line<br><b>SACH</b> karein? 👇';$('wt').innerHTML='3 GHANTE<br>BAAD…';
const inP=['home','game','dog','dance','swipe','chat','low','inside'];
function battery(s,u,p){switch(s){case'home':return Math.round(lerp(20,18,p));case'sky':return Math.round(lerp(17,15,p));case'game':return Math.round(lerp(14,13,p));case'dog':return Math.round(lerp(12,11,p));case'dance':return Math.round(lerp(10,9,p));case'swipe':return Math.round(lerp(9,6,p));case'type':return 5;case'chat':return Math.round(lerp(4,2,p));case'low':return 1;case'inside':return 3;case'zap':return Math.round(lerp(1,100,sm(p*1.6)));default:return null}}
window.FRAMES=Math.round(DUR*30);
window.renderFrame=f=>{const t=f/30+1e-6,{q,N,px}=draw(t),{s,u,len}=q,p=u/len;
  const c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const b=battery(s,u,p);cnt.style.display=b===null?'none':'';if(b!==null){num.textContent=b+'%';const red=b<=5,g=s==='zap',cc=g?'#3ddc6a':red?'#ff3b47':'#ffd60a';num.style.color=bar.style.background=cc;bar.style.width=b+'%';const pop=red?1+.06*abs(sin(t*PI*4)):g?1+.05*abs(sin(f*1.3)):1;cnt.style.transform=`translateX(-50%) scale(${pop})`}
  $('bez').style.display=inP.includes(s)?'':'none';$('gl').style.display=inP.includes(s)?'':'none';$('v').style.display=s==='dark'?'none':'';
  const dk=$('dk');dk.style.display=s==='dark'?'':'none';if(s==='dark'){const bl=(u>.02&&u<.1)||(u>.32&&u<.38)?.06:1;dk.querySelectorAll('s').forEach((e,i)=>{e.style.transform=`translate(${(u>.42?60:0)*sm((u-.42)/.06)}px,${6*sin(t*9)}px) scale(1,${bl})`})}
  const fl=$('fl');let o=0,mode='normal';const flash=(a,d)=>{if(t>=a&&t<a+d)o=max(o,1-(t-a)/d)};if(s==='tunnel')o=max(1-u/.1,sm(seg(u,len-.12,len)));flash(CUT.home,.2);if(s==='zap'){const fr=floor(u*30+.01);if(fr<9&&fr%3!==2){mode=fr%3===1?'difference':'normal';o=fr%3===1?1:.85-.08*fr}}if(s==='hook')o=max(o,sm(seg(t,1.95,2.0)));flash(CUT.msuck,.1);
  fl.style.display=o>.01?'':'none';fl.style.opacity=o;fl.style.mixBlendMode=mode;
  const hk=$('hk');hk.style.display=t<1.97?'':'none';hk.style.transform=`translateX(-50%) scale(${t<.034?1:1+.05*max(0,1-abs(t-WD('ghus',4))/.12)})`;
  $('wt').style.display=s==='lapse'?'':'none';if(s==='lapse')$('wt').style.transform=`rotate(-4deg) scale(${lerp(1.5,1,back(u/.14))+.03*u})`;
  const qk=t-CUT.loop-.05;Q.style.display=qk>0?'':'none';if(qk>0)Q.style.transform=`translateX(-50%) scale(${back(qk/.2)})`;
  return{s,N,px:Math.round(px),cam:[...cam.position.toArray(),cam.fov].map(x=>+x.toFixed(2)),head:boy.head.getWorldPosition(V()).toArray().map(x=>+x.toFixed(2))}};
// ---------- reel cover: half swallowed by the phone, Mummy behind. Faces and text stay between y=240 and y=1680 (the part the profile grid shows).
window.renderCover=()=>{const t=T.words.ghus[4]+.06,q=at(t);tf=t;pose(t,q);props.reset();wind.m.visible=false;light(0,3,0,{k:2,h:.8,e:.5});
  const n=V(.02,.2,1).normalize(),p=V(.98,4.3,2.2);phone.g.visible=true;phone.g.scale.setScalar(2.85);aim(phone.g,p,n);phone.g.rotateZ(-.12);phone.u.uV.value=1;glow(.7,.62);phone.halo.material.opacity=0;
  boy.g.visible=true;boy.g.scale.setScalar(1);boy.g.rotation.set(1.02,0,-.06);boy.g.position.copy(p).add(V(-.05,-.35,.5));[boy.FL,boy.FR].forEach(f=>f.to(0,-1.2,-.3));boy.chap.forEach(c=>c.visible=false);
  boy.head.rotation.set(-.98,0,.08);boy.head.scale.setScalar(1.08);cam.fov=36.5;cam.position.set(.12,5.6,17.2);cam.lookAt(.12,5.0,0);cam.rotateZ(-3*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  boy.face({open:1.15,wide:1,smile:-.8,lid:0,brow:-.55,browY:1,...atCam(boy)});boy.L.to(-1.5,1.5,1.0,[-1,-.4,0],[-.4,0,.3]);boy.R.to(1.5,1.5,1.0,[1,-.4,0],[-.4,0,-.3]);
  mum.g.position.set(-1.95,5.0,-.6);mum.g.rotation.set(.06,.3,0);mum.head.rotation.set(.08,-.05,-.1);mum.head.scale.setScalar(1.06);belan.visible=true;mum.R.pose(.95);mum.R.to(1.3,2.25,.9,[1,-.7,-.3],[-.5,0,1.15]);mum.L.to(-1.0,-.4,.5,[-1,-.2,-.6],[.6,1.2,0]);mum.face({open:1.0,wide:1.15,smile:-.15,lid:.16,brow:.52,browY:-.8,...gaze(mum,V(1.0,4.8,3.4))});
  r.setRenderTarget(acc);r.setClearColor(0,1);r.clear();r.setRenderTarget(A4);r.clear();r.render(sc,cam);addM.uniforms.t.value=A4.texture;addM.uniforms.k.value=1;r.setRenderTarget(acc);r.autoClear=false;fs.render(r);r.autoClear=true;r.setRenderTarget(null);comp.render();
  for(const i of['cnt','q','hk','wt','bez','gl','dk','fl'])$(i).style.display='none';cap.innerHTML='<span style="display:block">PHONE MEIN HI</span><b style="display:block">GHUS JA!</b>';
  Object.assign(cap.style,{top:'1300px',left:'0',right:'0',fontSize:'118px',lineHeight:'1.04',letterSpacing:'-4px',webkitTextStroke:'24px #0b0c10',transform:'rotate(-3deg)'});cap.querySelector('b').style.fontSize='190px'};
await Promise.all(['900 56px Inter','800 74px Inter','600 24px Inter','500 48px Inter','italic 700 112px "Lobster Two"'].map(f=>document.fonts.load(f)));
window.ready=true}
