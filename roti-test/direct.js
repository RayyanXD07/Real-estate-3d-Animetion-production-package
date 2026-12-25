// Direction: timing, acting, camera and captions for the roti test.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
export async function direct({r,sc,lip,rot,crumbs,boy,mum,PX,PZ,TH,MAX}){
const cam=new THREE.PerspectiveCamera(36,1080/1920,.1,120);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.16,.45,1.2));comp.addPass(new OutputPass());
const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,back=x=>{x=cl(x);const k=1.7;return 1+(k+1)*(x-1)**3+k*(x-1)**2},out=x=>1-Math.pow(1-cl(x),4);
const blink=(t,...at)=>Math.max(0,...at.map(b=>1-Math.abs(t-b)/.09)),env=(n,f)=>lip[n][Math.max(0,f)]||0,rad=Math.PI/180;
/* Camera language measured from the channel's videos:
   whip in from the side (about .2 s), keep circling the subject, punch in or out about every half second. */
function shot(u,o){const w=out(u/.23);let k=1;for(const[t,z]of o.punch||[])k*=lerp(1,z,back((u-t)/.13));k*=1-.035*u;
  const yaw=(lerp(o.yaw[0],o.yaw[1],u/o.len)+(1-w)*o.whip)*rad,pit=(o.pitch+(o.tilt||0)*u/o.len)*rad,d=o.dist*k*lerp(1.25,1,w);
  const L=new THREE.Vector3(...o.look),q=new THREE.Vector3(...(o.look2||o.look));L.lerp(q,o.look2T?sm((u-o.look2T)/.25):0);
  L.x+=(1-w)*(o.pan||0)+Math.sin(u*5.1)*.003*d;L.y+=Math.sin(u*6.7+1)*.0024*d;
  cam.fov=o.fov||38;cam.position.set(L.x+Math.sin(yaw)*Math.cos(pit)*d,L.y+Math.sin(pit)*d,L.z+Math.cos(yaw)*Math.cos(pit)*d);
  const sh=o.shake?o.shake(u):0;cam.position.y+=Math.sin(u*95)*sh;cam.position.x+=Math.cos(u*80)*sh*.6;
  cam.lookAt(L);cam.rotateZ((lerp(o.roll[0],o.roll[1],u/o.len)+(1-w)*8)*rad)}
// Mummy close | wide with roti | roti slams | boy | Mummy | tower
const CUT=[0,.6,1.36,2.22,4.76,5.92],DUR=6.93;
const CAPS=[[0,.6,'Beta!'],[.6,1.12,'Ek <b>ROTI</b>'],[1.12,2.22,'aur le lo!'],[2.24,3.2,'Mummy…'],[3.2,3.86,'Pet <b>PHAT</b>'],[3.86,4.76,'jaayega!'],[4.8,5.06,'Bas'],[5.06,5.92,'<b>EK AUR!</b>']];
const cap=document.getElementById('cap'),num=document.querySelector('#cnt b'),cnt=document.getElementById('cnt');
const DROP=1.2,LAND=1.5;
window.FRAMES=Math.round(DUR*30);
window.renderFrame=f=>{const t=f/30+1e-6;let s=0;while(s<5&&t>=CUT[s+1])s++;const u=t-CUT[s],len=(CUT[s+1]||DUR)-CUT[s];
  const tower=s===5?Math.pow(cl((u-.1)/.78),1.6):0,n=s===5?4+Math.floor(tower*96):t>=LAND?4:3,wob=Math.sin(t*10)*.1*tower;
  rot.forEach((m,i)=>{const d=m.userData,h=i/100;m.visible=i<n;m.position.set(PX+d.x+wob*h*h*12+Math.sin(i*.5)*.05,.1+i*TH,PZ+d.z);m.rotation.set(d.tx,d.a,wob*h*.8);m.scale.setScalar(1)});
  if(t<LAND){const fr=rot[MAX-1],q=cl((t-DROP)/(LAND-DROP));fr.visible=true;fr.position.set(lerp(PX-.35,PX,q),lerp(2.35,.1+3*TH,q*q),PZ-.35*(1-q));fr.rotation.set(-.25*(1-q),rot[3].userData.a,.35*(1-q)+Math.sin(t*14)*.05*(1-q))}
  const land=cl((t-LAND)/.35);if(t>=LAND&&land<1)for(let i=0;i<4;i++){const w=Math.sin(land*11)*(1-land);rot[i].scale.set(1+.1*w,1-.5*w,1+.1*w);rot[i].position.y+=Math.max(0,Math.sin(land*Math.PI))*.05*i}
  if(s===5)for(let k=0;k<14;k++){const m=rot[MAX-2-k],q=(u*3+k*.137)%1;m.visible=u>.03&&u<.9;m.position.set(PX+Math.sin(k*2.4)*1.1*(1-q),.2+n*TH+7*(1-q),PZ+Math.cos(k*1.9)*.8*(1-q));m.rotation.set(q*5+k,k,q*4)}
  crumbs.forEach((m,i)=>{const a=t-LAND,d=m.userData;m.visible=a>0&&a<.6;m.position.set(PX+Math.cos(d.a)*(.9+d.v*a),.45+d.h*a-7*a*a,PZ+Math.sin(d.a)*(.9+d.v*a));m.rotation.set(a*9+i,a*7,0)});
  // Mummy: strict first, sweet later
  const mo=Math.max(env('m1',f),env('m2',f-144));mum.g.position.y=2.1+.015*Math.sin(t*9);mum.g.visible=s!==3;
  if(s<3){const rel=sm((t-DROP)/.12);mum.head.rotation.set(.1-.12*mo,.18+.1*Math.sin(t*4),-.1+.1*Math.sin(t*6));
    mum.face({open:mo*1.05,wide:1.05,smile:0,lid:Math.max(.3,blink(t,1.0)),brow:.42,browY:-.7,lookX:.35,lookY:-.35});
    mum.R.to(.95,lerp(.35,1.0,rel)+(t<DROP?-.12*sm((t-.95)/.2):0),1.6,[1,-.7,-.3],[.15,.5,0])}
  else{mum.head.rotation.set(-.02-.08*mo,.05*Math.sin(t*5),.17*Math.sin(t*6.5+1));
    mum.face({open:mo,wide:1.2,smile:1,lid:Math.max(.12,blink(t,5.62,6.4)),brow:-.12,browY:.35,lookX:s===5?.7:.05,lookY:s===5?.7:-.05});
    mum.R.to(.95,lerp(.3,1.7,s===4?back((u-.08)/.2):1),1.25,[1,-.8,-.2],[-1.35,0,.2*Math.sin(t*12)])}
  mum.L.to(-.98,-.42,.45,[-1,-.2,-.6],[.6,1.2,0]);
  // Boy
  const bo=env('b',f-67),phat=s===3?sm((u-1.55)/.12):0,hit=s===2&&t>LAND,puff=1+.05*phat+(hit?.06*Math.sin(cl((t-LAND)/.25)*Math.PI):0);
  boy.head.scale.set(puff,2-puff+.03*Math.sin(t*8),puff);boy.head.position.y=2.42+.03*Math.sin(t*8)-(hit?.13*Math.sin(cl((t-LAND)/.3)*Math.PI):0);
  if(s<3){const h=t>LAND;boy.head.rotation.set(h?.24:-.05,-.32,h?Math.sin(t*50)*.03*(1-land):0);boy.face({open:h?.55*(1-.5*land):0,wide:.75,smile:-.8,lid:h?0:.12,brow:-.45,browY:h?.9:.2,lookX:-.75,lookY:h?-.95:.5})}
  else if(s===3){const a=sm((u-.15)/.15);boy.head.rotation.set(.05-.13*bo,lerp(-.3,.08,sm(u/.7)),.13*Math.sin(t*5.5)*(1-phat)+phat*Math.sin(t*48)*.035);
    boy.face({open:bo*lerp(.8,1.2,phat),wide:lerp(.78,1.12,phat),smile:-.9,lid:Math.max(lerp(.22,0,phat),blink(t,3.12)),brow:-.55,browY:lerp(.1,1,phat),lookX:lerp(-.7,0,a),lookY:lerp(-.7,.35,a)})}
  else{boy.head.rotation.set(lerp(.05,-.55,sm(tower*2.5)),-.4,Math.sin(t*40)*.02);boy.face({open:s===5?.4+.7*sm(tower*3):0,wide:.9,smile:-.8,lid:0,brow:-.5,browY:1,lookX:-.8,lookY:s===5?1:-.4})}
  const up=s===5?sm(u/.2):phat*.9;for(const[a,d]of[[boy.L,-1],[boy.R,1]])a.to(d*lerp(.62,s===3?.98:1.05,up),lerp(-.35,s===3?1.35:1.6,up)+.05*up*Math.sin(t*30),lerp(1.1,.8,up),[d,-.6,0],[up>.3?-1.2:0,0,0]);
  // Camera
  const M=[-1.95,4.87,-1.7],B=[1.6,2.75,-1.35];
  if(s===0)shot(u,{len,look:M,dist:6.3,yaw:[22,6],pitch:-5,whip:55,pan:-2.4,roll:[-9,-3],punch:[[.3,.86]]});
  else if(s===1)shot(u,{len,look:[-.35,2.9,-.8],dist:12.2,yaw:[-16,2],pitch:7,whip:-40,pan:2,roll:[5,0],punch:[[.42,.88]]});
  else if(s===2)shot(u,{len,look:[.62,2.0,-.4],dist:10.2,yaw:[-24,-6],pitch:13,tilt:-5,whip:-35,roll:[-6,4],punch:[[.13,.88],[.52,.93]],shake:v=>v>.13&&v<.42?.09*(1-(v-.13)/.29):0,fov:42});
  else if(s===3)shot(u,{len,look:B,dist:7.4,yaw:[-34,0],pitch:9,tilt:-13,whip:-50,pan:1.8,roll:[7,-7],punch:[[.5,.82],[1.0,1.17],[1.55,.86],[2.05,.97]],shake:v=>v>1.55&&v<2.1?.035:0});
  else if(s===4)shot(u,{len,look:M,dist:6.7,yaw:[30,-10],pitch:2,tilt:-6,whip:50,pan:-2,roll:[8,-5],punch:[[.27,.86],[.72,.92]]});
  else shot(u,{len,look:[0,2.4,-.6],look2:[-.05,6,-.6],look2T:.2,dist:13.2,yaw:[-14,16],pitch:6,tilt:-16,whip:-35,roll:[5,-4],punch:[[.12,.9],[.3,1.4],[.66,.9]],shake:()=>.04*tower});
  cam.updateProjectionMatrix();cam.updateMatrixWorld();comp.render();
  // Captions pop in 3 frames, like the originals
  const cp=CAPS.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=cp?cp[2]:'';if(cp){const a=(t-cp[0])*30;cap.style.transform=`scale(${a<.9?.9:a<1.9?1.04:1})`}
  num.textContent=n;const pop=s===5?1+.05*Math.abs(Math.sin(f*1.3)):t>LAND?1+.22*(1-cl((t-LAND)/.2)):1;
  cnt.style.transform=`translateX(-50%) scale(${pop})`;cnt.style.display=[1,2,5].includes(s)?'':'none';return true};
await document.fonts.load('900 80px Inter');window.ready=true}
