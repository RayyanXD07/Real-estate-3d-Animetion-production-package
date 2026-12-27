// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';import{KX,DX,WZ}from'./world.js';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
export async function direct({r,sc,key,hemi,rim,kit,dor,plt,T,lip,boy,A,B,G,P,tail,house,phone,call,rt,props}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,rad=PI/180,{sin,cos,abs,min,max,floor,exp,tan}=Math;
const cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,seg=(u,a,b)=>cl((u-a)/(b-a));
const mod=(a,b)=>a>=0?a%b:(a%b+b)%b,back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2},out=x=>1-(1-cl(x))**4,bell=(u,a,b)=>sin(seg(u,a,b)*PI),wave=(t,f,p=0)=>sin(t*f+p);

// ---------- camera: key frames around a point, always floating, with a small zoom bump on every beat (.5 s)
const cam=new THREE.PerspectiveCamera(40,1080/1920,.05,120),CH=['x','y','z','yaw','pitch','dist','roll','fov'];
// camera moves start softly: a move that begins at full speed smears the joke it should show
const CE={sm,lin:x=>x,out:x=>sm(x**.74),io:x=>x*x*x*(x*(6*x-15)+10),in:x=>x**2.3,back:x=>sm(x)+.13*x*sin(PI*x)**2};
function track(u,K){let a=null,p={fov:42,roll:0,yaw:0,pitch:0};for(const[t,v,e]of K){const n={...p,...v};if(!a||t<=u+1e-6){a=[t,n];p=n;continue}const q=CE[e||'sm'](seg(u,a[0],t)),o={};for(const c of CH)o[c]=lerp(a[1][c],n[c],q);return o}return a[1]}
function shoot(t,u,K,{shake=[],beat=.05,drift=1}={}){
  const c=track(u,K),bt=mod(t,.5),p=min(1,bt/.06)*exp(-max(0,bt-.06)*8),d=c.dist*(1-beat*p),k=drift;
  const yaw=(c.yaw+k*2.6*sin(t*1.9))*rad,pit=(c.pitch+k*1.3*sin(t*2.7+1))*rad;let sx=0,sy=0,sr=0;
  for(const[a,g,l]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=.42*g*(1-(u-a)/l)**1.5;sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}
  cam.fov=c.fov;cam.aspect=1080/1920;cam.position.set(c.x+sin(yaw)*cos(pit)*d,max(.4,c.y+sin(pit)*d),c.z+cos(yaw)*cos(pit)*d);
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*d*.1);cam.translateY(sy*d*.1);cam.updateProjectionMatrix();cam.updateMatrixWorld()}

// ---------- helpers for acting
const ST=n=>T.lines[n][0],LEN=n=>T.lines[n][1],WD=(n,i)=>ST(n)+T.words[n][i],END=n=>ST(n)+LEN(n),CUT=T.cuts,names=Object.keys(CUT),DUR=T.dur,MUMS=[A,B,G,P];
let tf=0;const env=(...n)=>max(0,...n.map(k=>lip[k][Math.round((tf-ST(k))*30)]||0));
const gaze=(Q,v)=>{Q.head.updateWorldMatrix(true,false);const q=Q.head.worldToLocal(v.clone()).normalize(),c=x=>max(-.85,min(.85,x));return{lookX:c(q.x/max(.35,q.z)*1.1),lookY:c(q.y/max(.35,q.z)*1.1)}},atCam=Q=>gaze(Q,cam.position);
const blink=(u,...at)=>max(0,...at.map(b=>1-abs(u-b)/.08)),show=(...a)=>a.forEach(o=>o.visible=true),spring=(k,d=8,f=26)=>k<0?0:exp(-k*d)*cos(k*f);
const shoulder=(Q,H)=>V((H===Q.L?-1:1)*Q.sx,Q.sy,0),toL=(Q,p)=>{Q.g.updateMatrixWorld(true);return Q.g.worldToLocal(p.clone())};
// hand to a point in the room, or arm stretched towards it with the finger out
function reach(Q,H,p,pole,rot,st=false){const s=shoulder(Q,H),d=toL(Q,p).sub(s),n=max(.25,d.length()-.2);d.normalize();s.addScaledVector(d,n);H.to(s.x,s.y,s.z,pole,rot,st)}
function pointAt(Q,H,p,len=1.5,pole){const s=shoulder(Q,H),d=toL(Q,p).sub(s).normalize();s.addScaledVector(d,len);H.to(s.x,s.y,s.z,pole);H.end.quaternion.setFromUnitVectors(V(0,0,1),d);H.pose(1,0)}
const hip=(Q,H)=>{const x=H===Q.L?-1:1;H.to(x*.78,-.12,.42,[x,-.1,-.35],[.3,x*1.2,0]);H.pose(.7)},hand=(Q,H)=>{Q.g.updateMatrixWorld(true);return V().setFromMatrixPosition(H.end.matrixWorld)};
const headOf=Q=>Q.head.getWorldPosition(V()),on=(Q,x,y,z)=>{Q.g.updateMatrixWorld(true);return Q.head.localToWorld(V(x,y,z))},stand=(Q,w=.42)=>{Q.FL.to(-w,-2.86,0);Q.FR.to(w,-2.86,0)};
function plant(Q,w=.42,z=Q.g.position.z){Q.g.updateMatrixWorld(true);const x=Q.g.position.x,l=Q.g.worldToLocal(V(x-w,.29,z)),q=Q.g.worldToLocal(V(x+w,.29,z)),a=-Q.g.rotation.x;Q.FL.to(l.x,l.y,l.z,undefined,[a,0,0]);Q.FR.to(q.x,q.y,q.z,undefined,[a,0,0])}

// ---------- places and light
const BANDS=[[0,620],[620,560],[1180,740]];      // split screen: top and height of every band
const BP=V(0,3.15,5),AP=V(KX,5.15,-5.0),DP=V(DX,5.15,-6.05);
const STORM=[[CUT.hb+.02,1],[WD('mat',4),.8],[WD('bhoot',1),1],[CUT.dono+.9,.5],[CUT.flash,1.25],[DUR-.36,.9],[T.rew+.02,.9]];
const bolt=t=>{const z=t-CUT.flash;if(z>=0&&t<CUT.pull)return z<.08?1.3:z<.12?.45:1.15*exp(-(z-.12)*1.5);let k=0;for(const[a,g]of STORM){const q=t-a;if(q>=0&&q<.6)k=max(k,g*exp(-q*5.5)*(q>.07&&q<.12?.35:1))}return k};
function bulbs(v){for(const l of[kit,dor,plt,key,rim])l.visible=true;plt.visible=v}
// evening: tube light on. k: how strong the tube burns
function night(t,{k=1,warm=1,ph=false}={}){const f=bolt(t);house.g.visible=true;bulbs(ph);key.color.set('#ffeeda');key.position.set(-6,15.5,20);key.target.position.set(0,5,0);key.intensity=1.75*k+.8*f;hemi.color.set('#c9d4ff');hemi.groundColor.set('#8a6a58');hemi.intensity=.62*k+.12+.5*f;
  rim.color.set('#9db8ff');rim.position.set(8,11,-3);rim.target.position.set(0,5,4);rim.intensity=.95;kit.color.set('#ffb060');kit.position.set(KX,10.6,-7.4);kit.intensity=70*warm;dor.position.set(DX+.6,9.4,-8.4);dor.color.set('#8fb0ff');dor.intensity=62+230*f;sc.environmentIntensity=.12+.18*k;house.flash(f);house.rainTo(t);
  house.tube.material.color.setRGB(1.45*k+.1,1.55*k+.11,1.65*k+.13);key.target.updateMatrixWorld();rim.target.updateMatrixWorld()}
// light gone: only the storm outside and the phone
function dark(t,glow=1,moon=.42){const f=bolt(t);house.g.visible=true;bulbs(true);key.color.set('#a9c4ff');key.position.set(5,15,17);key.target.position.set(0,5,2);key.intensity=.34+2.7*f;hemi.color.set('#86a0ff');hemi.groundColor.set('#26306e');hemi.intensity=.3+.8*f;rim.color.set('#7ea2ff');rim.position.set(6,12,-6);rim.target.position.set(0,6,4);rim.intensity=moon+2.2*f;kit.color.set('#7d9bff');kit.position.set(0,9.6,6.6);kit.intensity=24;dor.position.set(DX,9.4,-8);dor.color.set('#7f9fff');dor.intensity=30+300*f;sc.environmentIntensity=.02+.14*f;house.flash(f);house.rainTo(t);house.tube.material.color.setRGB(.05,.055,.07);house.bulb.material.color.setRGB(.05,.045,.03);plt.intensity=glow;key.target.updateMatrixWorld();rim.target.updateMatrixWorld()}
function reset(){house.g.visible=false;house.reset();house.clock.userData.at(11.92);props.reset();tail.visible=false;phone.g.visible=false;phone.g.scale.setScalar(1);phone.halo.material.opacity=0;phone.ui.visible=phone.name.visible=true;phone.name.material.opacity=1;plt.intensity=0;
  for(const Q of[boy,...MUMS]){Q.g.visible=false;Q.g.rotation.set(0,0,0);Q.g.scale.set(1,1,1);Q.head.rotation.set(0,0,0);Q.head.scale.setScalar(1);Q.head.position.set(0,Q.hy,0);Q.neck.scale.set(1,1,1);Q.neck.position.y=Q.mum?1.8:1.28;Q.L.pose(.15);Q.R.pose(.15);Q.X.glow(0);if(Q.mum)Q.X.bindi.visible=true}
  A.X.bindi.visible=false;                 // clue A: no bindi. Clue B: she holds the keys. Clue C: our clock hangs behind her
  boy.X.earTo(0);boy.g.position.copy(BP);A.g.position.copy(AP);B.g.position.copy(DP);P.g.position.set(0,5.15,0)}
// phone in his right hand, screen to us
function hold(p,rx=0,ry=0,rz=0,s=1){const g=phone.g;g.visible=true;g.position.copy(p);g.rotation.set(rx,ry,rz);g.scale.setScalar(s);g.updateMatrixWorld(true);reach(boy,boy.R,g.localToWorld(V(.2,-.78,-.2)),[1,-.7,-.2],[-1.25,0,-.15]);boy.R.pose(.55)}
// things she carries
const carry=(o,Q,H,rot,off=[0,0,0])=>{o.visible=true;o.position.copy(hand(Q,H)).add(V(...off));o.rotation.set(...rot)};
const keys=(t,H=B.R,k=1,off=[0,-.12,.16])=>{carry(props.keys,B,H,[0,.2*sin(t*9),.12*sin(t*13)],off);props.jingle(t,k)};
// all three wear the same sweet smile
const sweet=(Q,mo,o={})=>Q.face({open:max(mo*.95,o.grin||0),wide:1.12,smile:1,lid:.04,brow:-.12,browY:.55,...o});
const cross=(Q,mo,o={})=>Q.face({open:mo*1.12,wide:1.1,smile:-.4,lid:.03,brow:.55,browY:.15+.3*mo,...o});
// the picture of the call
function onCall(t,mo,{pop=1,look=[0,8.15,7.4],tilt=0,yaw=0}={}){P.g.visible=true;P.g.position.y=5.15-4*(1-back(pop));P.g.rotation.set(0,yaw,tilt*.4);P.L.to(-1.05,-.55,.25,[-1,-.2,-.3],[-.3,0,0]);P.R.to(1.05,-.55,.25,[1,-.2,-.3],[-.3,0,0]);P.head.rotation.set(-.05-.08*mo,.06*sin(t*4),tilt+.05*sin(t*6));call.look(look[0]+.1*sin(t*3),look[1]+.08*sin(t*4.3),look[2],0,look[3]??8.3,0,.05*sin(t*2.4))}
// A in the kitchen door, B behind the bars, C on the phone: how the evening starts
function scene0(t,{mo=[0,0,0],lean=1}={}){show(A.g,B.g);
  A.g.position.set(KX-.05,5.15,-4.9);A.g.rotation.set(.04,.12,-.05*lean);A.head.rotation.set(.02-.08*mo[0],.12,.13*lean+.04*sin(t*3));hip(A,A.L);A.R.to(1.12,1.55+.06*sin(t*4),.75,[1,-.8,-.1],[-1.3,0,-.2]);A.R.pose(.95);sweet(A,mo[0],atCam(A));carry(props.belan,A,A.R,[.1,0,-.22+.06*sin(t*4)],[0,-.35,.1]);
  B.g.rotation.set(.06,-.1,0);B.head.rotation.set(.02-.08*mo[1],-.08,-.1*lean+.04*sin(t*3.4+1));bars(t);sweet(B,mo[1],atCam(B))}
// her hands round the bars, the keys hang from one finger
function bars(t,k=1,y=[6.95,7.25]){for(const[H,x,q]of[[B.L,-.86,y[0]],[B.R,.86,y[1]]]){reach(B,H,V(DX-.0+x,q,WZ-.22),[x,-1,-.1],[-1.35,0,x*-.5]);H.pose(.85)}keys(t,B.R,k,[.02,-.2,.26])}

const SHOT={
/* 0. The hook: the wildest moment first. Three Mummies, one boy. Then time runs backwards to where the evening began. */
open(t,u,len){const r=T.rew-CUT.open,h=T.lines.help,m=['m1','m2','m3'].map(n=>env(n)),as=WD('m1',1)-CUT.open,all=back(seg(u,as-.05,as+.14)),k=seg(u,r,len);
  // they pull left, right and up in turn, then all at once
  const w=1-all,P3=[.62+.38*cos(u*4*PI),.62-.38*cos(u*4*PI),.55+.35*cos(u*8*PI)].map((x,i)=>lerp(x,1.02+.05*sin(t*(41+i*5)),all)),o={m,p:P3,ex:.2+.58*all+.03*sin(t*46)*all,lift:.5+.35*all+.12*cos(u*8*PI)*w};
  const cam0=()=>shoot(t,u,[[0,{x:-.1,y:7.75,z:3.6,dist:20.4,yaw:-9,pitch:-4,roll:4}],[as-.1,{x:0,y:7.85,z:4,dist:18.8,yaw:4,pitch:-3,roll:-4}],[as+.16,{y:7.75,z:3.6,dist:22,yaw:5,roll:2.5},'back'],[r,{dist:20.8,yaw:-5,roll:-3}],[len-.06,{x:0,y:7.35,z:0,dist:22.3,yaw:-5,pitch:-6,roll:3},'io'],[len,{}]],{drift:lerp(.7,.35,k),beat:lerp(.05,.02,k),shake:[[as,.22,.3]]});
  if(k<=0){cam0();tug(t,u,len,0,0,0,o);house.rainTo(u-r+1.1);house.clock.userData.at(11.93);
    const mo=env('help');boy.face({open:max(u<.1?.95:.5+.18*sin(t*24),mo*1.2),wide:1.05,smile:-.7,brow:-.66,browY:1.2,lid:0,pupil:.62,...(u<as?atCam(boy):{lookX:.5*sin(t*13),lookY:.35})});return{tags:1}}
  return rewind(t,u,k,o,cam0)},

/* 1. He calls for Mummy. Three of her are there. */
call(t,u,len){const mo=env('call'),y=sm(seg(u,.02,.12))*(1-.5*sm(seg(u,.5,len)));night(t);show(boy.g);
  shoot(t,u,[[0,{x:0,y:7.35,z:0,dist:22.3,yaw:-5,pitch:-6,roll:3}],[.03,{}],[.2,{y:7.1,z:1,dist:18.4,yaw:0,roll:-3}],[len-.17,{y:7.0,dist:16.4,yaw:5,roll:1.5}],[len,{x:-2.3,y:7.5,z:-2,dist:16.2,yaw:9,pitch:-5,roll:7},'in']],{drift:.35,beat:.02,shake:[[.07,.3,.25]]});
  scene0(t);onCall(t,0);sweet(P,0,{grin:.22});boy.g.rotation.set(.05+.14*y,.06*sin(t*9),0);plant(boy);boy.head.rotation.set(-.1-.24*y,.12*sin(t*6),.05*sin(t*8));
  boy.L.to(-.72,1.28,1.02,[-1,-.6,-.1],[-1.2,0,-.5]);boy.L.pose(.25);hold(V(1.52,4.75,6.15),0,-.08,-.08+.03*sin(t*9),1.02);
  boy.face({open:max(.12,mo*1.15),wide:.95,smile:-.6,brow:-.55,browY:1,lid:0,lookX:.1*sin(t*9),lookY:.15,pupil:.9});return{}},

/* 2. "Haan beta!" kitchen */
ha(t,u,len){const mo=env('ha'),p=back(seg(u,-.02,.16));night(t);show(A.g);
  shoot(t,u,[[0,{x:KX+1.2,y:8.0,z:-4.6,dist:10.2,yaw:17,pitch:-3,roll:9}],[.13,{x:KX+.1,y:8.05,dist:8.1,yaw:3,roll:-3},'out'],[len-.13,{dist:6.8,yaw:-5,roll:3}],[len,{x:KX+2.1,y:7.95,dist:8.2,yaw:-16,roll:-8},'in']]);
  A.g.position.set(KX-.9+.85*p,5.15,-4.75);A.g.rotation.set(.05,.1,.12-.24*p);A.head.rotation.set(-.04-.1*mo,.06*sin(t*5),.3*p-.06+.05*sin(t*7));A.L.to(-.95,1.2,1.05,[-1,-.7,-.1],[-1.3,0,.3*sin(t*16)]);A.L.pose(.02);A.R.to(1.1,1.7+.08*sin(t*10),.8,[1,-.8,-.1],[-1.3,0,-.2]);A.R.pose(.95);carry(props.belan,A,A.R,[.1,0,-.35+.1*sin(t*10)],[0,-.35,.1]);
  props.steam(V(KX-.2,5.9,-11),t);sweet(A,mo,{...atCam(A),grin:.18});return{}},

/* 3. "Haan beta!" front door */
hb(t,u,len){const mo=env('hb'),p=back(seg(u,-.02,.15));night(t,{k:.9});show(B.g);
  shoot(t,u,[[0,{x:DX-1.7,y:8.0,z:-4.3,dist:9.4,yaw:-20,pitch:-3,roll:-8}],[.13,{x:DX,y:8.0,dist:8.0,yaw:-3,roll:3},'out'],[len-.13,{dist:6.5,yaw:6,roll:-3}],[len,{x:DX-1.6,y:7.1,z:-2.6,dist:9.0,yaw:-6,roll:7},'in']],{shake:[[.02,.2,.25]]});
  B.g.position.set(DX,5.15-1.5*(1-p),-6.0);B.g.rotation.set(.08,.02,.03*sin(t*8));B.head.rotation.set(-.02-.1*mo,.05*sin(t*6),-.16*p+.05*sin(t*7));bars(t);sweet(B,mo,{...atCam(B),grin:.18});return{}},

/* 4. "Haan beta!" phone */
hc(t,u,len){const mo=env('hc');night(t,{ph:true});show(boy.g);plt.intensity=5;plt.position.set(1.2,5.4,7.4);
  boy.g.rotation.set(.02,.2,0);stand(boy);boy.head.rotation.set(.05,.45,0);boy.L.to(-.7,.6,.9,[-1,-.6,-.1],[-1,0,0]);hold(V(1.35,5.3,6.6),0,-.02,-.05+.04*sin(t*20)*exp(-u*4),1.12);boy.face({open:.25,smile:-.5,brow:-.5,browY:1,lid:0,lookX:.8,lookY:-.05});
  shoot(t,u,[[0,{x:.8,y:5.7,z:6.6,dist:7.6,yaw:-18,pitch:2,roll:9}],[.14,{x:1.32,y:5.35,dist:4.3,yaw:-1,pitch:1,roll:-3},'out'],[len-.12,{dist:3.45,yaw:3,roll:2}],[len,{x:.75,dist:4.9,yaw:9,roll:-6},'in']],{drift:.5});onCall(t,mo,{pop:seg(u,0,.17),tilt:.16,look:[0,8.2,7.0,8.3]});phone.name.material.opacity=1-sm(seg(u,.08,.2));sweet(P,mo,{grin:.18,lookX:0,lookY:.05});return{}},

/* 5. "TEEN TEEN Mummy?!" */
teen(t,u,len){const mo=env('teen'),k=sm(seg(u,.3,.6)),w=[0,1,2].map(i=>WD('teen',i)-CUT.teen);night(t);show(boy.g);scene0(t,{lean:1.3});
  for(const[Q,a]of[[A,0],[B,1.4]]){if(Q===A){A.L.to(-1.0,1.75,.9,[-1,-.7,-.1],[-1.4,0,.5*sin(t*13)]);A.L.pose(.02)}}
  shoot(t,u,[[0,{x:.1,y:5.62,z:5.4,dist:7.6,yaw:10,pitch:1,roll:7}],[.12,{dist:6.3,yaw:0,roll:-3},'out'],[.3,{dist:6.0}],[.58,{x:0,y:7.2,z:0,dist:21,yaw:-4,pitch:-6,roll:4},'io'],[len,{dist:19.4,yaw:4,roll:-2}]],{shake:[[.02,.25,.25]]});
  boy.g.rotation.set(-.06,.08*sin(t*14),0);plant(boy);boy.head.rotation.set(-.05,.5*sin((u-.05)*13)*(1-.3*k),.08*sin(t*17));boy.L.to(-1.02,1.75+.05*sin(t*31),.6,[-1,-.5,-.2],[-1.2,0,.4]);boy.L.pose(.03);hold(V(1.52,4.8,6.15),0,-.08,-.08+.05*sin(t*29),1.02);
  boy.face({open:max(.2,mo*1.1),wide:.95,smile:-.7,brow:-.6,browY:1.15,lid:0,pupil:.72,lookX:.3*sin((u-.05)*13)});onCall(t,0);sweet(P,0,{grin:.3});return{tags:k>.4?seg(u,.5,.8):0}},

/* 6. A comes out of the kitchen: "Darwaza MAT kholna! Woh BHOOT hai!" */
mat(t,u,len){const mo=env('mat'),C=CUT.mat,w=[0,1,2,3,4,5].map(i=>WD('mat',i)-C),bh=w[4],q=sm(seg(u,bh-.14,bh+.02)),st=out(seg(u,0,.35));night(t);show(A.g,B.g,boy.g);
  shoot(t,u,[[0,{x:-1.4,y:7.3,z:1,dist:16.8,yaw:-24,pitch:-2,roll:9}],[.2,{x:0,y:7.0,z:1,dist:13.7,yaw:-8,pitch:-3,roll:-3},'out'],[w[1]-.05,{dist:13.2,yaw:-4,roll:1}],[w[1]+.12,{y:6.9,dist:11.7,yaw:-1,roll:4},'back'],[w[2]+.12,{dist:12.5,yaw:3,roll:-1}],[max(w[2]+.3,w[3]-.1),{x:.1,dist:12.1,yaw:8,roll:-4}],[bh-.02,{x:-1.3,y:8.05,z:1.5,dist:7.0,yaw:-7,pitch:-6,roll:5},'io'],[len,{x:-1.25,dist:6.0,yaw:4,roll:-5}]],{shake:[[w[1],.3,.25],[bh,.35,.35]]});
  A.g.position.set(lerp(KX,-1.25,st),5.15+.1*abs(sin(u*11))*(1-st),lerp(-2.5,1.4,st));A.g.rotation.set(.1,.36-.2*q,0);A.head.rotation.set(-.05-.1*mo,.12-.1*q,.05*sin(t*11));
  const door=V(DX-.3,8,-4.2);reach(A,A.R,door,[1,-.5,.2],[-1.3,.6,0]);A.R.pose(.95);const hp=hand(A,A.R);A.R.to(1.02,1.5+.1*mo,.8,[.6,-.9,.1],[-1.2,.5,-.4]);A.R.pose(.95);carry(props.belan,A,A.R,[0,.3,-1.06-.12*mo],[.18,0,.12]);hip(A,A.L);if(q>.02){A.L.to(-1.1,lerp(.6,1.75,q)+.06*sin(t*30),1.0,[-1,-.7,-.1],[-1.4,0,.3]);A.L.pose(.35)}
  cross(A,mo,{lid:0,pupil:lerp(1,.75,q),brow:lerp(.5,-.25,q),browY:lerp(.3,1,q),...(q<.5?gaze(A,V(1.4,6.2,7)):atCam(A))});
  B.g.rotation.set(.06,-.2,0);B.head.rotation.set(.02,-.12,.12*sin(t*5));bars(t);sweet(B,0,{grin:.25,...gaze(B,V(0,7,4))});
  boy.g.position.set(1.4,3.15,1.7);boy.g.rotation.set(-.05,-.75+.5*sm(seg(u,w[0]+.1,w[1])),0);stand(boy);boy.head.rotation.set(-.12,-.3+.9*sm(seg(u,w[0]+.05,w[1]))-1.0*sm(seg(u,w[1]+.05,w[3])),.05*sin(t*9));boy.L.to(-.75,.75,.9,[-1,-.6,-.1],[-1,0,0]);boy.R.to(.75,.75,.9,[1,-.6,-.1],[-1,0,0]);boy.face({open:.18+.3*q,smile:-.6,brow:-.5,browY:1,lid:0,pupil:.85,...gaze(boy,A.g.position.clone().add(V(0,3,0)))});
  return{tag:['A',A]}},

/* 7. B rattles the door: "BHOOT to KITCHEN mein hai!" */
bhoot(t,u,len){const mo=env('bhoot'),C=CUT.bhoot,w=[0,1,2,3,4,5].map(i=>WD('bhoot',i)-C),kn=max(bell(u,.0,.16),bell(u,w[1]-.05,w[1]+.12),bell(u,w[3]-.05,w[3]+.12),.5*bell(u,w[5],w[5]+.14)),no=sin((u-.02)*17)*(1-sm(seg(u,w[1]-.2,w[1]-.04))),pt=sm(seg(u,w[3]-.18,w[3]));night(t,{k:.92});show(B.g);
  shoot(t,u,[[0,{x:DX-2.2,y:7.7,z:-3.8,dist:12.5,yaw:-26,pitch:-3,roll:-9}],[.18,{x:DX-.1,y:7.95,z:-4.2,dist:8.6,yaw:-5,pitch:-3,roll:3},'out'],[w[1]-.06,{dist:8.2,yaw:3,roll:-2}],[w[1]+.12,{dist:7.0,yaw:-4,roll:4},'back'],[w[3]-.06,{dist:7.3,yaw:4,roll:-2}],[w[3]+.16,{x:DX-.15,y:7.95,dist:6.4,yaw:-7,roll:5},'back'],[len,{dist:7.1,yaw:6,roll:-4}]],{shake:[[w[1],.45,.3],[w[3],.4,.3]]});
  house.doorTo(.035*kn);B.g.position.set(DX-.05,5.15,-5.95+.16*kn);B.g.rotation.set(.12*kn+.05,.04*sin(t*9),0);B.head.rotation.set(-.04-.12*mo,-.12*pt+.05*sin(t*8)+.42*no,.08*sin(t*10));bars(t,1.6);
  if(pt>.02){const a=V(DX-.86,6.95,WZ-.22),b=V(DX-.35,6.75,WZ+.95),p=a.lerp(b,pt);reach(B,B.L,p,[-1,-.8,0],[0,-1.1*pt,0]);B.L.pose(1,0);B.L.end.rotation.set(0,-1.25,0)}
  cross(B,mo,{brow:.62,...atCam(B)});return{tag:['B',B]}},

/* 8. C on the phone: "Main to BAZAAR mein hoon!" Look at the wall behind her. */
baz(t,u,len){const mo=env('baz'),C=CUT.baz,w=[0,1,2,3,4].map(i=>WD('baz',i)-C),k=sm(seg(u,w[2]-.1,w[2]+.06));night(t,{ph:true});show(boy.g);plt.intensity=5;plt.position.set(1.2,5.4,7.6);boy.g.rotation.set(.02,.2,0);stand(boy);boy.head.rotation.set(.05,.5,0);boy.L.to(-.7,.6,.9,[-1,-.6,-.1],[-1,0,0]);hold(V(1.35,5.3,6.6),0,-.02,-.04+.03*sin(t*7),1.12);boy.face({open:.2,smile:-.6,brow:-.5,browY:1,lid:0,lookX:.8,lookY:0});
  shoot(t,u,[[0,{x:.9,y:5.5,z:6.4,dist:8.4,yaw:22,pitch:3,roll:-9}],[.18,{x:1.33,y:5.33,z:6.6,dist:3.75,yaw:2,pitch:1,roll:3},'out'],[w[2]-.05,{dist:3.5,yaw:-2,roll:-2}],[w[2]+.2,{dist:3.02,yaw:1,roll:1},'back'],[len,{dist:3.2,yaw:-2,roll:-2}]],{drift:.4,shake:[[w[2],.2,.25]]});
  onCall(t,mo,{look:[0,8.25,7.7,8.05],tilt:-.08,yaw:.1});phone.name.material.opacity=1-sm(seg(u,.1,.22));P.R.to(lerp(1.0,1.25,k),lerp(1.0,1.95,k)+.08*sin(t*14),lerp(1.0,.55,k),[1,-.8,-.1],[-1.4,0,lerp(-.2,-.5,k)]);P.R.pose(k>.5?1:.1,k>.5?0:.1);P.L.to(-1.0,1.0+.12*mo,1.0,[-1,-.7,-.1],[-1.2,0,.3]);P.L.pose(.05);cross(P,mo,{brow:-.2,browY:.9,smile:.1,lookX:0,lookY:.02});return{tag:['C',null]}},

/* 9. "Toh yeh dono KAUN hain?!" The room stretches behind him. */
dono(t,u,len){const mo=env('dono'),C=CUT.dono,w=[0,1,2,3,4].map(i=>WD('dono',i)-C),q=CE.io(seg(u,w[3]-.2,w[3]+.32));night(t);show(boy.g);scene0(t,{lean:1.5});
  const fv=lerp(34,74,q),D=7.9*tan(17*rad)/tan(fv/2*rad);shoot(t,u,[[0,{x:.2,y:5.7,z:5.2,dist:D*1.25,yaw:-16,pitch:-3,roll:8,fov:fv}],[.2,{x:.1,y:5.62,dist:D,yaw:-3,roll:-3,fov:fv},'out'],[len,{x:0,y:5.68,dist:D*.98,yaw:4,pitch:-5,roll:3,fov:fv}]],{beat:.03,drift:.6});
  for(const Q of[A,B]){Q.head.rotation.z=.16*sin(t*2*PI)*(Q===A?1:-1)}A.L.to(-1.05,1.8,.9,[-1,-.7,-.1],[-1.4,0,.55*sin(t*4*PI)]);A.L.pose(.02);
  const lr=sin(seg(u,w[1]-.05,w[3])*PI*2);boy.g.rotation.set(-.04,.15*lr,0);plant(boy);boy.head.rotation.set(-.08-.06*mo,-.62*lr,.06*sin(t*9));boy.L.to(-1.05,1.0+.3*sm(seg(u,w[3]-.1,w[3])),.8,[-1,-.6,-.2],[-1.1,0,.5]);boy.L.pose(.02);hold(V(1.5,4.72,6.05),0,-.1,-.1+.05*sin(t*15),1);
  boy.face({open:max(.1,mo*1.12),wide:.98,smile:-.65,brow:-.6,browY:1.1,lid:0,pupil:lerp(.9,.7,q),lookX:-.6*lr,lookY:.05});onCall(t,0);sweet(P,0,{grin:.3});return{}},

/* 10. He has an idea and tells only us: "Ab hoga asli TEST!" */
test(t,u,len){const mo=env('test'),C=CUT.test,w=[0,1,2,3].map(i=>WD('test',i)-C),wg=sin(max(0,u-w[3]-.02)*26)*(u>w[3]?1:0);night(t);show(boy.g);scene0(t,{lean:1});
  shoot(t,u,[[0,{x:-.4,y:5.5,z:5.6,dist:9.4,yaw:16,pitch:2,roll:-8}],[.18,{x:0,y:5.4,z:5.9,dist:7.0,yaw:3,roll:3},'out'],[w[3]-.05,{dist:6.6,yaw:-4,roll:-3}],[w[3]+.15,{y:5.42,dist:5.7,yaw:4,roll:4},'back'],[len,{dist:5.7,yaw:7,roll:2}]]);
  boy.g.position.z=5.4;boy.g.rotation.set(.2,.1+.05*sin(t*5),.03*sin(t*6));plant(boy);boy.head.rotation.set(-.12,-.18+.08*sin(t*4),.12+.05*sin(t*7));boy.R.to(.98,1.45,1.15,[1,-.8,.1],[-1.3,-.8,-.2]);boy.R.pose(.12);boy.L.to(-.8,.35,.8,[-1,-.5,-.1],[-.9,0,0]);boy.L.pose(1,0);
  boy.face({open:mo*.85,wide:1.0,smile:.95,lid:.3-.12*wg,brow:.32+.2*wg,browY:.35+.75*wg,...atCam(boy)});
  A.g.position.x=KX+.5;A.g.rotation.z=-.22;A.L.to(-1.02,2.2,.35,[-1,-.6,0],[-1.2,0,.4]);A.L.pose(.05);return{}},

/* 11. Big acting: "Mummy! Mera SAR GHOOM raha hai!" */
sar(t,u,len){const mo=env('sar'),C=CUT.sar,w=[0,1,2,3,4,5].map(i=>WD('sar',i)-C),g=u-w[3],k=sm(seg(u,w[1]-.05,w[3])),wk=sm(seg(u,len-.34,len-.24)),a=t*7.2;night(t);show(boy.g,A.g,B.g);scene0(t,{lean:.6});
  shoot(t,u,[[0,{x:0,y:5.9,z:5,dist:10.5,yaw:-18,pitch:-2,roll:9}],[.18,{y:5.85,dist:8.8,yaw:-4,roll:-4},'out'],[w[1]-.08,{dist:8.2,yaw:6,roll:3}],[w[1]+.12,{dist:7.4,yaw:3,roll:-4},'back'],[w[2]+.05,{dist:7.7,yaw:-5,roll:6}],[w[3]+.3,{dist:7.6,yaw:-10,roll:-13}],[w[3]+.62,{yaw:9,roll:12}],[len-.28,{x:.05,y:5.95,dist:6.4,yaw:2,roll:0},'io'],[len,{dist:5.9,yaw:0,roll:-2}]]);
  const R=k*(1-wk);boy.g.rotation.set(.1*cos(a)*R-.05,.12*sin(a*.5)*R,.16*sin(a)*R);plant(boy);boy.head.rotation.set(.2*cos(a)*R-.1*mo,.12*wk,.3*sin(a)*R+.12*(1-R));props.dizzy(on(boy,0,1.25,0),t,k*(1-.4*wk));
  reach(boy,boy.R,on(boy,.62,.72,.72),[1,-.4,.2],[-.6,0,1.1]);boy.R.pose(.12);boy.L.to(lerp(-.8,-1.3,k)+.1*sin(a),lerp(1.3,.8,k)+.2*cos(a),.75,[-1,-.6,-.2],[-1,0,.4]);boy.L.pose(.02);
  boy.face(wk>.4?{open:.12,smile:1,lid:.06,wink:1,brow:-.1,browY:.6,...atCam(boy)}:{open:max(.12,mo*1.12),wide:.95,smile:-.6,lid:.42*k,brow:-.62,browY:.9,lookX:.6*cos(a)*R,lookY:.6*sin(a)*R});return{}},

/* 12. Three answers, one answer. Three pictures at once. */
chorus(t,u,len){const mo=env('p1'),C=CUT.chorus,w=[0,1,2].map(i=>WD('p1',i)-C),hit=u-w[2],k=back(seg(u,w[2]-.06,w[2]+.1)),jb=.12*spring(hit,7,30);night(t,{k:.95});props.steam(V(KX-.2,5.9,-11),t);
  const act=(Q,sd,yaw,o)=>{const H=sd<0?Q.L:Q.R,K=sd<0?Q.R:Q.L;Q.g.visible=true;Q.g.rotation.set(.05+.06*mo,yaw,.03*sin(t*8));Q.head.rotation.set(-.06-.12*mo,-yaw*.4,sd*.07+.06*sin(t*12));H.to(sd*lerp(1.0,1.18,k),lerp(1.2,1.86,k)+.13*sin(t*19)*(1-.3*k),1.0,[sd,-.7,-.1],[-1.4,0,sd*-.1+.25*sin(t*19)]);H.pose(1,0);hip(Q,K);cross(Q,mo,{brow:.6,browY:.2+.4*mo,lid:lerp(.32,.02,k),...o})};
  A.g.position.set(KX,5.15,-4.7);B.g.position.set(DX,5.15,-5.6);const zo=u=>lerp(1.12,1,out(seg(u,0,.16)))*(1-.13*back(seg(u,w[2]-.05,w[2]+.1)))+jb*.25;
  const W=.452,fv=h=>2*Math.atan(W*h/1080)/rad,view=(h,x,y,z,d,yaw,roll)=>{const a=yaw*rad;cam.fov=fv(h);cam.aspect=1080/h;cam.position.set(x+sin(a)*d,y,z+cos(a)*d);cam.up.set(0,1,0);cam.lookAt(x,y,z);cam.rotateZ(roll*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
  return{split:[()=>{view(BANDS[0][1],KX+.1,7.68,-4.7,8.6*zo(u),-7+6*u,-3+3*sin(t*5));act(A,1,.1,atCam(A));carry(props.belan,A,A.L,[.2,0,.5],[0,-.4,.2]);return[sc,cam]},()=>{props.belan.visible=false;view(BANDS[1][1],DX,7.62,-5,8.4*zo(u),7-6*u,3+3*sin(t*5+1));act(B,1,-.08,atCam(B));keys(t,B.R,1.5,[.05,-.2,.2]);return[sc,cam]},()=>{call.look(.25,7.35,9.2*zo(u),0,7.35,0,.05*sin(t*5+2),1080/BANDS[2][1],fv(BANDS[2][1]));act(P,1,.05,{lookX:0,lookY:0});return[call.sc,call.cam]}]}},

/* 13. "Teeno ASLI hain?!" */
teeno(t,u,len){const mo=env('teeno'),C=CUT.teeno,w=[0,1,2].map(i=>WD('teeno',i)-C),z=out(seg(u,0,.14));night(t);show(boy.g);scene0(t,{lean:1});
  shoot(t,u,[[0,{x:0,y:6.6,z:4,dist:15,yaw:0,pitch:-4,roll:0}],[.16,{y:5.42,z:5.2,dist:6.6,yaw:0,pitch:0,roll:0},'io'],[w[1]-.04,{dist:6.4,yaw:-3,roll:-3}],[w[1]+.14,{y:5.36,dist:5.7,yaw:3,roll:5},'back'],[len,{dist:6.0,yaw:-3,roll:-4}]],{drift:.5,shake:[[w[1],.22,.25]]});
  boy.g.rotation.set(-.04,0,0);plant(boy);boy.head.rotation.set(-.04-.06*mo,.05*sin(t*7),.06*sin(t*9));const q=back(seg(u,.02,.2));for(const[H,x]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,x*lerp(1.4,1.02,q),lerp(-.4,-.12,q),.45),[x,-.7,-.2],[-1.1,0,x*-.9]);H.pose(.04)}
  boy.face({open:max(u<w[0]?.0:.12,mo*1.12),wide:.9,smile:-.6,lid:0,brow:-.62,browY:1.15,pupil:.66,...atCam(boy)});return{}},

/* 14. Light gone. "Arre! LIGHT chali gayi!" Something opens its eyes behind him. */
dark(t,u,len){const mo=env('light'),C=CUT.dark,L0=ST('light')-C,bt=ST('beta')-C,e0=END('light')-C+.1,off=u>.3,fl=u<.3?(u<.06||(u>.11&&u<.15)||(u>.22)?1:.18):0;show(boy.g);if(off)dark(t,lerp(0,11,sm(seg(u,L0-.16,L0-.04))));else night(t,{k:fl,warm:fl});
  shoot(t,u,[[0,{x:0,y:5.75,z:5.2,dist:6.4,yaw:4,pitch:0,roll:4}],[.3,{dist:6.7,yaw:11,roll:1}],[L0+.3,{x:.1,y:5.8,dist:8.0,yaw:13,pitch:1,roll:-3}],[e0-.42,{x:.5,y:6.0,dist:8.6,yaw:-13,pitch:1,roll:4}],[e0-.02,{dist:8.2,yaw:-16,roll:2}],[bt,{x:0,y:7.3,z:4,dist:13.2,yaw:3,pitch:-3,roll:-3}],[len-.1,{y:7.2,dist:11.4,yaw:-4,roll:3}],[len,{dist:11.0}]],{beat:off?.018:.05,drift:.8});
  const lit=u>L0-.16,fr=u>e0+.15;boy.g.rotation.set(0,.05*sin(t*3),0);plant(boy);const pk=sm(seg(u,bt+.35,bt+.6))-2*sm(seg(u,bt+.85,bt+1.15));boy.head.rotation.set(-.02+(fr?.02*sin(t*60):0),fr?.42*pk:.35*sin(t*4.5),.04*sin(t*5));boy.L.to(-.55,.95,1.0,[-1,-.6,-.1],[-1.1,0,-.5]);boy.L.pose(.5);
  if(lit){hold(V(.55,3.55,6.35),-.75,-.25,.05,.92);phone.ui.visible=true;phone.halo.material.opacity=.3;plt.position.set(.4,4.35,6.7)}else boy.R.to(.55,.95,1.0,[1,-.6,-.1],[-1.1,0,.5]);
  house.doorTo(1.2*sm(seg(u,L0+.55,e0+.1)));boy.X.glow(off&&!lit?1.1:0);boy.face({open:fr?.06+.06*sin(t*50):max(.08,mo*1.05),wide:.9,smile:-.75,lid:u<.36&&off?.0:blink(u,.62),brow:-.62,browY:1.1,pupil:fr?.68:.85,lookX:fr?.8*pk:.5*sin(t*4.5),lookY:.05});if(fr)props.sweat(boy,t,1);if(lit){onCall(t,0);sweet(P,0,{grin:.5});if(fr){P.g.visible=false;call.look(0,8.6,9,0,8.6,0)}}
  // three pairs of eyes, one after the other
  [[A,-1.78,5.15,1.9,.0],[B,1.78,5.15,1.9,.25],[G,0,7.15,1.2,.5]].forEach(([Q,x,y,z,d],i)=>{const q=u-e0-d;if(q<=0)return;Q.g.visible=true;Q.g.position.set(x,y+.05*sin(t*3+i*2),z);Q.g.rotation.set(.08,-x*.05,0);Q.head.rotation.set(.02,0,.1*sin(t*2.6+i*2.1));Q.X.glow(1.25);for(const H of[Q.L,Q.R]){const s=H===Q.L?-1:1;H.to(s*1.15,1.35,1.0,[s,-.7,-.1],[-1.3,0,0]);H.pose(.3)}const l=max(1-sm(seg(q,.0,.1)),blink(q,.42,.55),blink(u,bt+.25,bt+1.0));Q.face({open:0,smile:1,wide:1.2,lid:l,brow:-.1,browY:.4,lookX:0,lookY:-.35})});return{eyes:1}},

/* 15. Lightning. There they are. */
flash(t,u,len){const mo=max(env('aaa'),.35);dark(t,5,.9);house.doorTo(1.2);show(boy.g,A.g,B.g,G.g);
  shoot(t,u,[[0,{x:0,y:7.3,z:4,dist:13.6,yaw:0,pitch:-3,roll:0}],[.12,{y:7.45,dist:12.4,yaw:-2,roll:-5},'back'],[.38,{dist:12.0,yaw:2,roll:4}],[len-.06,{y:7.55,z:4.4,dist:10.8,yaw:3,roll:6}],[len,{y:7.5,dist:11.4,yaw:-2,roll:-3},'in']],{shake:[[0,.55,.26]],beat:0});
  const j=back(seg(u,0,.12));[[A,-1.85,5.15,2.3,1],[B,1.85,5.15,2.3,-1],[G,0,7.15,1.5,0]].forEach(([Q,x,y,z,s],i)=>{Q.g.position.set(x*(1-.06*j),y+.25*j,z+.8*j);Q.g.rotation.set(.2,-x*.06,0);Q.head.rotation.set(-.05,0,.14*sin(t*9+i*2));for(const H of[Q.L,Q.R]){const q=H===Q.L?-1:1;H.to(q*1.35,2.15+.12*sin(t*21+i+q),.95,[q,-.7,-.1],[-1.4,0,q*.2]);H.pose(.42)}Q.X.glow(.5);Q.face({open:.62,wide:1.25,smile:1,lid:0,brow:-.1,browY:1,lookX:0,lookY:-.5,pupil:.85})});
  const fj=out(seg(u,0,.3));genie(t,V(lerp(.7,1.5,fj),lerp(3.6,3.75,fj)+.7*bell(u,0,.3),6.1),[-.45,-.35,.1+.5*(1-fj)],.86,V(1.5,4.7,3.6),5);
  boy.g.position.set(0,3.15+.7*bell(u,0,.3),5);boy.g.rotation.set(-.12,0,.03*sin(t*34));if(u<.3)stand(boy,.6);else plant(boy,.55);boy.head.rotation.set(-.25,.035*sin(t*36),.035*sin(t*31));for(const[H,x]of[[boy.L,-1],[boy.R,1]]){H.to(x*1.2,1.75+.1*sin(t*44+x),.55,[x,-.5,-.2],[-1.3,0,x*-.4]);H.pose(.0)}
  boy.face({open:1.05*mo+.1,wide:1.1,smile:-.2,lid:0,brow:-.65,browY:1.2,pupil:.55,lookX:0,lookY:.1});return{}},

/* 16. "Main ASLI hoon!" x 3. Poor boy. */
pull(t,u,len){tug(t,u,len,0);return{}},

/* 17. Everybody looks at us: "Jaldi BATAO! ASLI Mummy KAUN hai?!" */
ask(t,u,len){const mo=env('batao'),C=CUT.ask,w=[0,1,2,3,4,5].map(i=>WD('batao',i)-C),e=len-.42;tug(t,u,len,1,mo);
  shoot(t,u,[[0,{x:0,y:6.4,z:4.6,dist:10.5,yaw:10,pitch:-1,roll:-7}],[.18,{x:0,y:5.75,z:5,dist:7.6,yaw:0,roll:3},'out'],[w[2]-.12,{dist:6.7,yaw:-4,roll:-3}],[w[2]+.24,{x:0,y:7.3,z:3.4,dist:18.6,yaw:7,pitch:-3,roll:4},'io'],[w[4]-.05,{dist:17.9,yaw:-6,roll:-3}],[w[4]+.18,{dist:16.3,yaw:-2,roll:4},'back'],[e,{dist:17.2,yaw:7,roll:-2}],[e+.12,{y:7.35,dist:16.0,yaw:5,roll:2},'back'],[len,{y:7.4,z:0,dist:21.5,yaw:-3,pitch:-6,roll:0},'in']],{drift:.6,shake:[[w[4],.25,.25],[e+.02,.3,.3]]});const gl=bell(u,e,len-.04);for(const Q of[A,B,G])Q.X.glow(1.1*gl);return{tags:seg(u,w[2]+.1,w[2]+.5),big:1}}
};
// Mummy C comes out of the phone like a genie: the phone hangs in the air, its call is empty
function genie(t,p,rot,s,mid,glow){const g=phone.g;g.visible=true;g.position.copy(p);g.rotation.set(...rot);g.scale.setScalar(s);phone.halo.material.opacity=.13;phone.ui.visible=phone.name.visible=false;P.g.visible=false;call.look(0,8.2,6.3,0,8.45,0);g.updateMatrixWorld(true);G.g.updateMatrixWorld(true);
  plt.position.copy(g.localToWorld(V(0,.2,1.0)));plt.intensity=glow;tail.userData.set(G.g.localToWorld(V(0,-1.0,0)),V(0,-1,0),g.localToWorld(V(0,.1,.1)),V(0,0,1).applyQuaternion(g.quaternion),t,mid)}
// tug of war: A has his left hand, B his right, the genie from the phone has his ears. still=1: everything stops and looks at us
function tug(t,u,len,still,mo=0,low=0,o=null){night(t,{ph:true});house.doorTo(1.2);show(boy.g,A.g,B.g,G.g);const a=['s1','s2','s3'],m=o?o.m:a.map(n=>still?0:env(n)),s=a.map(n=>ST(n)-CUT.pull),on_=i=>still?0:back(seg(u,s[i]-.03,s[i]+.13))*(1-sm(seg(u,(s[i+1]??99)-.04,(s[i+1]??99)+.08))),p=o?o.p:[0,1,2].map(on_),st=still?exp(-u*5):0,ex=o?o.ex:0;
  if(!still&&!o)shoot(t,u,[[0,{x:0,y:7.2,z:4,dist:18.5,yaw:-10,pitch:-3,roll:8}],[s[0]+.14,{x:-1.3,y:7.0,dist:14.4,yaw:-7,roll:-6},'out'],[s[1]-.04,{dist:13.7,yaw:-3,roll:-4}],[s[1]+.14,{x:1.3,y:7.0,dist:14.4,yaw:7,roll:6},'back'],[s[2]-.04,{dist:13.7,yaw:3,roll:4}],[s[2]+.16,{x:0,y:7.6,dist:15.4,yaw:-3,pitch:-5,roll:-3},'back'],[len,{dist:14.6,yaw:3,roll:3}]],{shake:[[s[0],.3,.25],[s[1],.3,.25],[s[2],.35,.3]]});
  const bx=-.75*p[0]+.75*p[1],up=.55*p[2]+(still?.28:.12);boy.g.position.set(bx,3.15+.35*p[2]+(o?o.lift:0),5);boy.g.rotation.set(0,0,-bx*.2+(still?.02*sin(t*6):0));if(o)kick(t);else plant(boy,.5);boy.head.position.y=boy.hy+up*.75;boy.neck.scale.set(1-.15*up,1+up*2.1,1-.15*up);boy.neck.position.y=1.28+up*.42;boy.head.rotation.set(-.06-.08*mo,.05*sin(t*7),bx*.28+.03*sin(t*9));boy.X.earTo(.55+.75*p[2]+.12*sin(t*8));
  A.g.position.set(-2.42-.3*p[0]-ex,5.15,3.5);A.g.rotation.set(.02,still?.22:.5,(o?.07:.16)*p[0]+.04);A.head.rotation.set(-.04-.1*m[0],still?-.05:.1,.1*sin(t*7)*(still?0:1)+(still?.14:0));B.g.position.set(2.42+.3*p[1]+ex,5.15,3.5);B.g.rotation.set(.02,still?-.22:-.5,-(o?.07:.16)*p[1]-.04);B.head.rotation.set(-.04-.1*m[1],still?.05:-.1,-.1*sin(t*7+1)*(still?0:1)-(still?.14:0));
  G.g.position.set(.12*sin(t*2.4),(still?7.15:6.95)+.6*p[2]+.12*sin(t*3)-low,2.7);G.g.rotation.set(.12,0,.05*sin(t*2.2));G.head.rotation.set(.1-.1*m[2],.04*sin(t*5),still?.0:.08*sin(t*8));
  // arms like rubber
  const hl=V(-1.95-.5*p[0]+bx*.2-ex,4.7+.12*sin(t*9),5.1),hr=V(1.95+.5*p[1]+bx*.2+ex,4.7+.12*sin(t*9+1),5.1);for(const[H,h,x]of[[boy.L,hl,-1],[boy.R,hr,1]]){reach(boy,H,h,[x*.2,-1,-.2],[-.4,x*1.2,0],true);H.pose(.1)}
  const grip=(Q,H,h,x,y,z)=>{reach(Q,H,h.clone().add(V(x,y,z)),[H===Q.L?-1:1,-1,.1],[1.3,0,0],true);H.pose(.8)};grip(A,A.R,hl,.34,.07,.17);grip(A,A.L,hl,.02,.05,.19);grip(B,B.L,hr,-.34,.07,.17);grip(B,B.R,hr,-.02,.05,.19);keys(t,B.R,still?.3:1.6,[.12,-.2,.22]);
  for(const[H,x]of[[G.L,-1],[G.R,1]]){const e=on(boy,x*(1.06+.06*p[2]),.42+.4*p[2],0);reach(G,H,e,[x,.1,.3],[1.2,0,x*.3],true);H.pose(.75)}
  genie(t,V(1.28+bx*.95,2.72+.08*sin(t*3.1),6.05),[-.5,-.32,.14+.05*sin(t*2.3)],.86,V(1.25+bx*.6,4.1,3.7),1.5);
  if(still){sweet(A,0,{grin:.35,...atCam(A)});sweet(B,0,{grin:.35,...atCam(B)});sweet(G,0,{grin:.35,...atCam(G)});boy.face({open:max(.1,mo*1.12),wide:1,smile:-.6,brow:-.62,browY:1.1,lid:0,pupil:.8,...atCam(boy)})}
  else{const see=headOf(boy).add(V(0,.2,1));cross(A,m[0],{lid:p[0]>.4?.02:.1,...(p[0]>.4?atCam(A):gaze(A,see))});cross(B,m[1],{lid:p[1]>.4?.02:.1,...(p[1]>.4?atCam(B):gaze(B,see))});cross(G,m[2],{lid:.02,...(p[2]>.4?atCam(G):{lookX:0,lookY:-.7})});boy.face({open:.78+.27*sin(t*24),wide:1.08,smile:-.75,brow:-.66,browY:1.15,lid:0,pupil:.66,lookX:.75*(p[1]-p[0]),lookY:.75*p[2]})}
  props.sweat(boy,t,1)}
// his feet kick in the air while they pull
function kick(t){for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*21+(x>0?PI:0);H.to(x*.5,-2.62+.28*max(0,sin(a)),.1+.72*cos(a),[x*.15,.2,1],[.5*cos(a),0,0])}}
// time runs backwards. k: 0 = tug of war, 1 = exactly the first moment of the story
const grab=Q=>({p:Q.g.position.clone(),q:Q.g.quaternion.clone(),hp:Q.head.position.clone(),hq:Q.head.quaternion.clone(),n:Q.neck.scale.clone(),ny:Q.neck.position.y,l:[Q.L,Q.R,Q.FL,Q.FR].map(H=>H&&{t:H.J.t.clone(),e:H.J.e.clone(),q:H.end.quaternion.clone()})});
function blend(Q,a,b,kp,ka,arc=0){Q.g.position.copy(a.p).lerp(b.p,kp).add(V(0,arc*sin(PI*kp),0));Q.g.quaternion.copy(a.q).slerp(b.q,kp);Q.head.position.copy(a.hp).lerp(b.hp,ka);Q.head.quaternion.copy(a.hq).slerp(b.hq,ka);Q.neck.scale.copy(a.n).lerp(b.n,ka);Q.neck.position.y=lerp(a.ny,b.ny,ka);
  [Q.L,Q.R,Q.FL,Q.FR].forEach((H,i)=>{if(!H)return;const A=a.l[i],B_=b.l[i],p=A.t.clone().lerp(B_.t,ka),e=A.e.clone().lerp(B_.e,ka).sub(H.J.s.clone().lerp(p,.5));H.to(p.x,p.y,p.z,[e.x,e.y+1e-4,e.z],[0,0,0],true);H.end.quaternion.copy(A.q).slerp(B_.q,ka)})}
const mixFace=(a,b,k)=>Object.fromEntries(Object.keys({...a,...b}).map(n=>[n,lerp(a[n]??0,b[n]??0,k)]));
function rewind(t,u,k,o,cam0){const len=-CUT.open;tug(t,u,len,0,0,0,{...o,m:[0,0,0]});const all=[boy,A,B],a=all.map(grab),g0=G.g.position.clone(),f0={p:phone.g.position.clone(),q:phone.g.quaternion.clone(),s:phone.g.scale.x},e0=.55+.75*o.p[2];
  reset();SHOT.call(t,0,CUT.ha);const b=all.map(grab),f1={p:phone.g.position.clone(),q:phone.g.quaternion.clone(),s:phone.g.scale.x};
  const fly=CE.io(seg(k,.04,.9)),arm=sm(seg(k,.3,.94)),kc=seg(k,.04,.6),z=1-CE.io(kc),kh=CE.io(seg(k,.16,.86)),sn=seg(k,0,.7);cam0();
  night(t,{ph:true});plt.intensity=1.5*(1-sm(seg(k,.2,.7)));house.rainTo(1.1*(1-sm(k)));house.clock.userData.at(11.92,lerp(13.93,11.92,CE.io(seg(k,.0,.96))));house.doorTo(1.2*(1-CE.in(seg(k,.5,.86))));
  // both sisters are dragged away backwards, arms still reaching for him
  [[A,1,-1],[B,2,1]].forEach(([Q,i,sd])=>{const x=bell(k,.02,.8);blend(Q,a[i],b[i],fly,arm,.9);Q.g.rotateX(-.34*x);Q.g.rotateZ(sd*.12*x);
    if(arm<.98){const w=sm(seg(k,0,.14))*(1-arm);for(const[H,s]of[[Q.L,-1],[Q.R,1]]){const p=H.J.t.clone().lerp(V(s*.62,1.35+.25*sin(t*30+s+i),2.0),w),q=H.end.quaternion.clone();H.to(p.x,p.y,p.z,[s,-.8,-.1],[-.2,0,0],true);const v=H.end.quaternion.clone();H.end.quaternion.copy(q).slerp(v,w);H.pose(w>.3?.02:.7)}}
    const W={open:.62,wide:.85,smile:-.5,lid:0,brow:-.5,browY:1.1,lookX:0,lookY:-.1,pupil:.8},S={open:0,wide:1.12,smile:1,lid:.04,brow:-.12,browY:.55,pupil:1,...atCam(Q)};Q.face(mixFace(W,S,sm(seg(k,.55,.9))))});
  carry(props.belan,A,A.R,[.1,0,-.22+.06*sin(t*4)],[0,-.35,.1]);props.belan.visible=k>.62;keys(t,B.R,1+2*(1-k),[.02,-.2,.26]);if(k>.86){hip(A,A.L);for(const H of[B.L,B.R])H.pose(.85);A.R.pose(.95)}
  // the genie goes back into her phone, the phone goes back into his hand
  const pg=phone.g,gp=bell(k,.5,.72);pg.visible=true;pg.position.copy(f0.p).lerp(f1.p,kh).add(V(.25*bell(k,.1,.8),.3*bell(k,.1,.8),.2*bell(k,.1,.8)));pg.quaternion.copy(f0.q).slerp(f1.q,kh);pg.scale.setScalar(lerp(f0.s,f1.s,kh)*(1+.22*gp));pg.updateMatrixWorld(true);
  if(z>.03){G.g.visible=true;const c=pg.localToWorld(V(0,.25,.35));G.g.scale.set(z**1.15,z**.8,z);G.g.position.copy(c).lerp(g0,z**1.25);G.g.rotation.set(.12,2.2*(1-z),.35*(1-z));G.face({open:.75,wide:.9,smile:-.5,lid:0,brow:-.5,browY:1.2,pupil:.7,lookX:0,lookY:-.3});for(const[H,s]of[[G.L,-1],[G.R,1]]){H.to(s*1.0,2.1+.15*sin(t*37+s),.8,[s,-.5,-.1],[-1.3,0,s*-.3]);H.pose(.02)}G.g.updateMatrixWorld(true);
    phone.ui.visible=phone.name.visible=false;phone.halo.material.opacity=.13+.35*gp;P.g.visible=false;call.look(0,8.2,6.3,0,8.45,0);const w0=G.g.localToWorld(V(0,-1,0)),s0=pg.localToWorld(V(0,.1,.1));tail.userData.set(w0,V(0,-1,0),s0,V(0,0,1).applyQuaternion(pg.quaternion),t,w0.clone().lerp(s0,.55).add(V(.35*z,-.2*z,-.9*z)),.92*z,.06)}
  else{onCall(t,0,{pop:seg(k,.6,.86)});sweet(P,0,{grin:.22});phone.halo.material.opacity=.35*gp}
  // he snaps back like chewing gum
  const j=spring(sn*.55-.12,9,34),kb=sm(seg(k,.02,.4));blend(boy,a[0],b[0],kb,sm(seg(k,.0,.3)),.35);const lp=kh;{const H=boy.R,A_=a[0].l[1],B_=b[0].l[1],p=A_.t.clone().lerp(B_.t,lp);H.to(p.x,p.y,p.z,[1,-.7,-.2],[0,0,0],true);H.end.quaternion.copy(A_.q).slerp(B_.q,lp);H.pose(lerp(.1,.55,lp))}
  const f=k>.06&&k<.75?j*(1-seg(k,.5,.75)):0;boy.head.position.y+=-.22*f;boy.g.scale.set(1+.1*f,1-.12*f,1+.1*f);boy.X.earTo(e0*(1-sm(seg(k,.0,.2)))+.18*f);boy.head.rotation.y+=.5*sin(k*19)*(1-sm(seg(k,.1,.8)));boy.L.pose(lerp(.1,.25,kb));props.sweat(boy,t,1-sm(seg(k,.1,.5)));
  boy.face(mixFace({open:.8,wide:1.05,smile:-.7,brow:-.66,browY:1.2,lid:0,lookX:.7*sin(k*19+1),lookY:.1,pupil:.62},{open:.12,wide:.95,smile:-.6,brow:-.55,browY:1,lid:0,lookX:.1*sin(t*9),lookY:.15,pupil:.9},sm(seg(k,.35,.9))));
  return{tags:1-sm(seg(k,0,.2)),rew:1}}
const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
const shotPose=(t,q)=>{reset();return SHOT[q.s](t,t-CUT[q.s],q.len)||{}};let pose=shotPose;
function coverPose(t,q){reset();tug(t,1.6,q.len,1,.95,.5);phone.g.visible=tail.visible=false;plt.intensity=0;house.clock.visible=false;shoot(0,0,[[0,{x:0,y:8.08,z:3.4,dist:16.6,yaw:0,pitch:-3,roll:0}]],{drift:0,beat:0});return{tags:1}}

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
house.rain.userData.skip=tail.userData.skip=true;phone.screen.color.setScalar(1.05);
const hf={type:THREE.HalfFloatType},A4=new THREE.WebGLRenderTarget(1080,1920,{...hf,samples:4}),A1=new THREE.WebGLRenderTarget(1080,1920,hf),acc=new THREE.WebGLRenderTarget(1080,1920,hf);
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(5.))*k,1.);}',transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}),fs=new FullScreenQuad(addM);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,hf));comp.addPass(new TexturePass(acc.texture));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.13,.5,1.35));comp.addPass(new OutputPass());
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r-.5},SHUT=.3/30;
// how far does the picture move while the shutter is open: the space around the camera, plus every object big enough to notice
const pts=()=>[[0,0],[.35,.6],[-.35,.6],[.35,-.6],[-.35,-.6]].flatMap(([x,y])=>[.4,1].map(d=>V(x,y,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.userData.d*d).add(cam.position)));
const spots=()=>{sc.updateMatrixWorld(true);cam.updateMatrixWorld();const o=new Map();sc.traverseVisible(m=>{if(!m.isMesh||m.userData.skip)return;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,R=g.boundingSphere.radius*.7;if(m.isInstancedMesh)return;
  o.set(m,[[0,0,0],[R,0,0],[0,R,0]].map(([x,y,z])=>V(c.x+x,c.y+y,c.z+z).applyMatrix4(m.matrixWorld).project(cam)))});return o};
const seen=p=>p.z<1&&abs(p.x)<1.05&&abs(p.y)<1.05,gap=(a,b)=>Math.hypot((a.x-b.x)*540,(a.y-b.y)*960);
function moved(t,t1,q){const e=pose(t1,q);if(e.split)return[30,pose(t,q),0];const h=pose(t,q);cam.userData.d=max(2,cam.position.distanceTo(V(0,6,2))*.8);const a=pts().map(p=>[p,p.clone().project(cam)]),A=spots();pose(t1,q);let px=0,own=0;for(const[p,b]of a)px=max(px,gap(p.clone().project(cam),b));
  const B=spots();for(const[m,p]of A){const e=B.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<22)continue;for(let i=0;i<3;i++)if(seen(p[i])&&seen(e[i]))own=max(own,gap(p[i],e[i]))}return[max(px,own),h,px]}
const PRE=Math.round(T.pre*30),when=f=>(f-PRE)/30+1e-6;      // frame 0 is the start of the opening, the story begins at t = 0
window.motion=f=>{const t=when(f),q=at(t);tf=t;return moved(t,min(t+1/30,q.end-1e-4),q)[0]};      // pixels the picture moves in one frame
const samples=(px,h)=>h.split?5:px<4?1:min(20,1+Math.ceil(px/8));     // copies at most 8 px apart, so fast things smear instead of doubling
// biggest single jump inside one frame, in pixels, against the whole movement of that frame: a lonely jump means a double image
window.jumps=f=>{const t=when(f),q=at(t),t1=min(t+SHUT,q.end-1e-4),K=12;tf=t;let P=null,big=0,all=0;if(pose(t1,q).split)return[0,0];for(let i=0;i<=K;i++){pose(lerp(t,t1,i/K),q);if(!cam.userData.d)cam.userData.d=8;const A=spots();if(P){let s=0;const L=[];for(const[m,p]of P){const e=A.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<30||!seen(p[0])||!seen(e[0]))continue;L.push(gap(p[0],e[0]))}L.sort((a,b)=>b-a);s=L[Math.floor(L.length*.3)]||0;big=max(big,s);all+=s}P=A}return[Math.round(big),Math.round(all)]};
window.plan=f=>{const t=when(f),q=at(t);tf=t;const[px,h,c]=moved(t,min(t+SHUT*(q.s==='open'?(t<when(0)+.01?.01:t<T.rew?.4:1):1),q.end-1e-4),q);return[Math.round(c),Math.round(px),samples(px,h)]};
const shotCall=()=>{if(!phone.g.visible)return;r.autoClear=true;r.setRenderTarget(rt);r.clear();r.render(call.sc,call.cam)};      // the live picture on the phone
function paint(h,T4,j){      // one moment, whole picture or three bands
  if(!h.split){if(j)cam.setViewOffset(1080,1920,j[0],j[1],1080,1920);r.setRenderTarget(T4);r.clear();r.render(sc,cam);cam.clearViewOffset();return}
  h.split.forEach((f,i)=>{const[S,c]=f(),[y,H]=BANDS[i];if(j)c.setViewOffset(1080,H,j[0],j[1],1080,H);T4.viewport.set(0,1920-y-H,1080,H);T4.scissor.set(0,1920-y-H,1080,H);T4.scissorTest=true;r.setRenderTarget(T4);r.clear();r.render(S,c);c.clearViewOffset()});T4.viewport.set(0,0,1080,1920);T4.scissor.set(0,0,1080,1920);T4.scissorTest=false}
function draw(t){const q=at(t),t1=min(t+SHUT*(q.s==='open'?(t<when(0)+.01?.01:t<T.rew?.4:1):1),q.end-1e-4);tf=t;const[px,h]=moved(t,t1,q);
  const N=window.FAST?1:samples(px,h),T4=N<4||h.split?A4:A1;r.autoClear=true;r.setRenderTarget(acc);r.setClearColor(0,0);r.clear();
  for(let i=0;i<N;i++){const g=pose(lerp(t,t1,N>1?i/(N-1):0),q);if(!i)shotCall();paint(g,T4,N>1?[hal(i+1,2),hal(i+1,3)]:null);addM.uniforms.t.value=T4.texture;addM.uniforms.k.value=1/N;r.autoClear=false;r.setRenderTarget(acc);fs.render(r);r.autoClear=true}
  r.setRenderTarget(null);comp.render();return{q,N,px}}

// ---------- captions, title, badges
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),tag={A:$('tA'),B:$('tB'),C:$('tC')},pxl=p=>{const q=p.clone().project(cam);return[(q.x+1)*540,(1-q.y)*960]};
// a point of a head on the screen. Mummy C is inside the phone picture, so her point goes through that picture
const spot=(Q,x,y)=>{const p=on(Q,x,y,0);if(Q!==P)return pxl(p);const q=p.project(call.cam);phone.g.updateMatrixWorld(true);return pxl(phone.pic.localToWorld(V(q.x*.54,q.y*1.08,0)))};
function badge(k,Q,dx,dy,pop,big=1,low=1290){const e=tag[k];if(pop<=.02){e.style.display='none';return}const c=spot(Q,0,0),o=spot(Q,0,1),R=max(20,Math.hypot(o[0]-c[0],o[1]-c[1])),s=max(.74,min(1.25,R/210))*big;
  e.style.display='';e.style.left=max(150,min(930,c[0]+dx*R))+'px';e.style.top=max(430,min(low,c[1]+dy*R))+'px';e.style.transform=`translate(-50%,-50%) scale(${(s*pop).toFixed(3)}) rotate(${k==='B'?5:-5}deg)`}
window.FRAMES=PRE+Math.round(DUR*30);
function words(t,q,h={}){const{s,u,len}=q,c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';cap.style.top=s==='pull'||(s==='open'&&!h.rew)?'1450px':s==='chorus'?'1146px':s==='dark'&&t>=ST('beta')-.01?'1034px':'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  // title: big at the start, small while the story runs, big again for the question
  const big=s==='call'||s==='open',th=s==='open'?1+.05*exp(-mod(t,.5)*9):s==='ha'?1+.25*(1-seg(u,0,.2)):s==='ask'?.8+.32*back(seg(u,0,.22))+.04*exp(-(t%.5)*9):1;cnt.className=big?'big':'';cnt.style.display=s==='chorus'?'none':'';cnt.style.transform=`translateX(-50%) scale(${th.toFixed(3)})`;
  const ck=$('clue'),qk=s==='ask'?back(seg(u,.35,.55))*(1-sm(seg(u,len-.16,len-.02))):0;ck.style.display=qk>.02?'':'none';ck.style.transform=`translateX(-50%) scale(${qk.toFixed(3)})`;
  for(const k in tag)tag[k].style.display='none';const pop=(a,l=.16)=>back(seg(u,a,a+l)),B0=1+.1*exp(-(t%.5)*8);
  if(s==='ha')badge('A',A,-1.02,-1.08,pop(.1));if(s==='hb')badge('B',B,1.02,-1.08,pop(.1));if(s==='hc')badge('C',P,-1.0,-1.1,pop(.12));
  if(h.tag){const[k,Q]=h.tag,z={A:[-1.05,-1.1],B:[1.05,-1.05],C:[-1,-1.12]}[k];badge(k,Q||P,z[0],z[1],pop(.02))}
  if(s==='teen'&&h.tags>0){badge('A',A,0,1.72,back(h.tags/.5),1.05);badge('B',B,0,1.62,back((h.tags-.25)/.5),1.05);badge('C',P,0,2.35,back((h.tags-.5)/.5),1.05,1530)}
  if(s==='open'&&h.tags>.02){const x=['m1','m2','m3'].map(n=>h.tags*(1+.25*bell(t-WD(n,1),-.06,.3)));badge('A',A,-.1,1.75,x[0],1.12);badge('B',B,.1,1.75,x[1],1.12);badge('C',G,0,1.6,x[2],1.12)}
  if(s==='pull'){const x=['s1','s2','s3'].map(n=>1+.3*bell(t-ST(n),0,.35));badge('A',A,-.1,1.75,x[0]);badge('B',B,.1,1.75,x[1]);badge('C',G,0,1.6,x[2])}
  if(s==='ask'){const k=1-sm(seg(u,len-.12,len));badge('A',A,-.1,1.75,back(h.tags/.5)*B0*k,1.12);badge('B',B,.1,1.75,back((h.tags-.2)/.5)*B0*k,1.12);badge('C',G,0,1.6,back((h.tags-.4)/.5)*B0*k,1.12)}
  for(const i of[1,2])$('s'+i).style.display=s==='chorus'?'':'none';if(s==='chorus')BANDS.forEach(([y],i)=>{const e=tag['ABC'[i]];e.style.display='';e.style.left='165px';e.style.top=y+[250,120,130][i]+'px';e.style.transform=`translate(-50%,-50%) scale(${(1.05*pop(.02+i*.04)).toFixed(3)}) rotate(-5deg)`});
  const fl=$('fl'),o=s==='flash'?.62*(1-sm(seg(u,.02,.2))):0;fl.style.display=o>.01?'':'none';fl.style.opacity=o}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
// ---------- cover: everybody, all three name tags, the question
window.renderCover=()=>{const q=at(CUT.ask+1.6),t=CUT.ask+1.62;tf=t;pose=coverPose;draw(t);const h=coverPose(t,q);words(t,q,h);pose=shotPose;
  cap.innerHTML='';$('clue').style.display='none';cnt.className='big';cnt.style.cssText='top:258px;transform:translateX(-50%) scale(1.05)';badge('A',A,-.05,1.72,1,1.42,1700);badge('B',B,.05,1.72,1,1.42,1700);badge('C',G,0,1.55,1,1.42,1700)};
await Promise.all(['900 56px Inter','800 74px Inter','800 46px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
