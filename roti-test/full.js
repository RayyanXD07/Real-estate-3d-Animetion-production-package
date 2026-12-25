// Direction for the full roti video: timing, acting, camera and captions.
// Line start times come from audio/timing.json, so new voice takes move the shots with them.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
export async function direct({r,sc,key,lip,time,rot,crumbs,hole,ext,boy,mum,PX,PZ,TH,MAX}){
const cam=new THREE.PerspectiveCamera(36,1080/1920,.1,200);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.16,.45,1.2));comp.addPass(new OutputPass());
const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,back=x=>{x=cl(x);const k=1.7;return 1+(k+1)*(x-1)**3+k*(x-1)**2},out=x=>1-Math.pow(1-cl(x),4);
const rad=Math.PI/180,sin=Math.sin,cos=Math.cos;
/* Camera language measured from the channel's videos:
   whip in from the side (about .2 s), keep circling the subject, punch in or out about every half second. */
function shot(u,o){const w=out(u/.23);let k=1;for(const[t,z]of o.punch||[])k*=lerp(1,z,back((u-t)/.13));k*=1-.03*u;
  const p=u/o.len,yaw=(lerp(o.yaw[0],o.yaw[1],p)+(1-w)*(o.whip||0))*rad,pit=(o.pitch+(o.tilt||0)*p)*rad,d=o.dist*k*lerp(1.25,1,w);
  const L=new THREE.Vector3(...o.look);if(o.look2)L.lerp(new THREE.Vector3(...o.look2),sm((u-o.look2T)/(o.look2D||.25)));
  L.x+=(1-w)*(o.pan||0)+sin(u*5.1)*.003*d;L.y+=sin(u*6.7+1)*.0024*d;
  cam.fov=o.fov||38;cam.position.set(L.x+sin(yaw)*cos(pit)*d,L.y+sin(pit)*d,L.z+cos(yaw)*cos(pit)*d);
  const sh=o.shake?o.shake(u):0;cam.position.y+=sin(u*95)*sh;cam.position.x+=cos(u*80)*sh*.6;
  cam.lookAt(L);cam.rotateZ((lerp(o.roll[0],o.roll[1],p)+(1-w)*8)*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
// both eyes look at the lens
const atCam=P=>{P.head.updateWorldMatrix(true,false);const v=P.head.worldToLocal(cam.position.clone()).normalize(),c=x=>Math.max(-.8,Math.min(.8,x));return{lookX:c(v.x/Math.max(.35,v.z)*1.1),lookY:c(v.y/Math.max(.35,v.z)*1.1)}};

const S=n=>time.lines[n][0],E=n=>S(n)+time.lines[n][1];
const CUT={beta:0,serve:.6,slam:1.36,boy1:2.22,sweet:4.76,tower:5.92,house:time.house,roof1:S('boybas')-.05,roof2:time.roof2,scold1:S('mumbaat')-.05,scold2:time.scold2,eat:time.eat,full:S('boykha')-.05,shock1:S('mumhaay')-.05,shock2:time.shock2,loop:time.loop};
const names=Object.keys(CUT),DUR=time.dur;
const cap=document.getElementById('cap'),num=document.querySelector('#cnt b'),cnt=document.getElementById('cnt');
const DROP=1.2,LAND=1.5,CRACK=CUT.tower+1.0,M=[-1.95,4.87,-1.7],B=[1.6,2.75,-1.35],X=ext.x;
window.FRAMES=Math.round(DUR*30);
window.renderFrame=f=>{const t=f/30+1e-6;let i=names.length-1;while(CUT[names[i]]>t)i--;const s=names[i],u=t-CUT[s],len=(CUT[names[i+1]]||DUR)-CUT[s],p=u/len;
  const is=(...a)=>a.includes(s),env=n=>lip[n][Math.round((t-S(n))*30)]||0,blink=(...at)=>Math.max(0,...at.map(b=>1-Math.abs(u-b)/.09));
  const outside=s==='house';ext.g.visible=outside;ext.inside.forEach(o=>o.visible=!outside);
  key.target.position.set(outside?X:0,0,0);key.position.set(outside?X+5:5,11,9);key.target.updateMatrixWorld();

  // ---- camera
  const hit=(a,b,g)=>v=>v>a&&v<b?g*(1-(v-a)/(b-a)):0;
  const C={
    beta:{look:M,dist:6.3,yaw:[22,6],pitch:-5,whip:55,pan:-2.4,roll:[-9,-3],punch:[[.3,.86]]},
    serve:{look:[-.35,2.9,-.8],dist:12.2,yaw:[-16,2],pitch:7,whip:-40,pan:2,roll:[5,0],punch:[[.42,.88]]},
    slam:{look:[.62,2.0,-.4],dist:10.2,yaw:[-24,-6],pitch:13,tilt:-5,whip:-35,roll:[-6,4],punch:[[.13,.88],[.52,.93]],shake:hit(.13,.42,.09),fov:42},
    boy1:{look:B,dist:7.4,yaw:[-34,0],pitch:9,tilt:-13,whip:-50,pan:1.8,roll:[7,-7],punch:[[.5,.82],[1.0,1.17],[1.55,.86],[2.05,.97]],shake:v=>v>1.55&&v<2.1?.035:0},
    sweet:{look:M,dist:6.7,yaw:[30,-10],pitch:2,tilt:-6,whip:50,pan:-2,roll:[8,-5],punch:[[.27,.86],[.72,.92]]},
    tower:{look:[0,2.4,-.6],look2:[-.05,6.9,-.4],look2T:.2,look2D:.6,dist:13.2,yaw:[-14,16],pitch:6,tilt:-20,whip:-35,roll:[5,-4],punch:[[.12,.9],[.3,1.35],[1.0,.86]],shake:v=>v>1?.14*(1-cl((v-1)/.4)):.03},
    house:{look:[X,6.6,0],look2:[X+.5,21,0],look2T:1.15,look2D:1.4,dist:42,yaw:[-26,24],pitch:5,tilt:-13,whip:-30,roll:[-5,5],punch:[[.3,.84],[.8,1.12],[1.35,.85],[1.9,1.12],[2.45,.88]],shake:hit(.3,.8,.3)},
    roof1:{look:[.75,3.75,-.6],dist:13.4,yaw:[26,14],pitch:-14,whip:40,roll:[8,2],punch:[[.4,.92]]},
    roof2:{look:[1.6,2.8,-1.35],dist:7.6,yaw:[34,12],pitch:-2,tilt:5,whip:40,roll:[-7,5],punch:[[.3,.84],[.75,1.12]],shake:hit(.55,.85,.07)},
    scold1:{look:[M[0],M[1]-.05,M[2]],dist:6.9,yaw:[-34,-12],pitch:-6,whip:-45,roll:[9,-3],punch:[[.3,.84],[.75,.94]]},
    scold2:{look:[M[0]+.1,M[1]-.5,M[2]],dist:8.6,yaw:[-8,-26],pitch:-14,whip:30,roll:[-8,4],punch:[[.38,.82],[.85,1.1]],shake:hit(.4,.7,.06)},
    eat:{look:[1.55,2.3,-1.35],dist:8.6,yaw:[34,6],pitch:4,tilt:4,whip:45,roll:[-6,6],punch:[[.35,.82],[.8,1.2],[1.25,.84],[1.7,1.2]],shake:()=>.022},
    full:{look:[1.6,2.3,-1.3],dist:9.8,yaw:[-28,14],pitch:8,tilt:-6,whip:-45,roll:[6,-5],punch:[[.45,.84],[1.0,.94]]},
    shock1:{look:M,dist:6.8,yaw:[28,4],pitch:-4,whip:50,pan:-2,roll:[-8,4],punch:[[.3,.85],[.7,.95]],shake:hit(.3,.6,.05)},
    shock2:{look:[.12,2.9,-.9],dist:14.6,yaw:[-18,10],pitch:6,whip:-40,roll:[5,-3],punch:[[.45,.9],[.95,.93]]},
    loop:{look:[.62,2.0,-.4],dist:10.4,yaw:[-24,4],pitch:14,tilt:-6,whip:-35,roll:[-6,4],punch:[[.16,.95],[.36,.95],[.56,.95]],shake:v=>[.14,.34,.54].reduce((a,q)=>a+hit(q,q+.15,.05)(v),0),fov:42}}[s];
  shot(u,{...C,len});

  // ---- roti
  let n=4,count=4,wob=0;const tower=s==='tower'?Math.pow(cl((u-.1)/.95),1.5):0;
  if(t<LAND)n=count=3;
  if(s==='tower'){n=4+Math.floor(tower*110);count=Math.min(100,4+Math.floor(tower*100));wob=sin(t*10)*.07*tower}
  if(is('roof1','roof2','scold1','scold2')){n=114;count=999;wob=sin(t*4)*.03}
  if(s==='eat'){const q=Math.pow(1-cl(u/(len-.12)),1.15);n=Math.floor(114*q);count=Math.floor(999*q);wob=sin(t*30)*.03*q}
  if(is('full','shock1','shock2'))n=count=0;
  if(s==='loop')n=count=[.16,.36,.56].filter(q=>u>=q).length;
  if(outside)count=Math.floor(lerp(100,999,sm((u-.3)/(len-.7))));
  rot.forEach((m,i)=>{const d=m.userData,h=i/100;m.visible=!outside&&i<n;m.position.set(PX+d.x+wob*h*h*12+sin(i*.5)*.05*Math.min(1,i/8),.1+i*TH,PZ+d.z);m.rotation.set(d.tx,d.a,wob*h*.8);m.scale.setScalar(1)});
  if(t<LAND){const fr=rot[MAX-1],q=cl((t-DROP)/(LAND-DROP));fr.visible=true;fr.position.set(lerp(PX-.35,PX,q),lerp(2.35,.1+3*TH,q*q),PZ-.35*(1-q));fr.rotation.set(-.25*(1-q),rot[3].userData.a,.35*(1-q)+sin(t*14)*.05*(1-q))}
  const land=cl((t-LAND)/.35);if(t>=LAND&&land<1)for(let i=0;i<4;i++){const w=sin(land*11)*(1-land);rot[i].scale.set(1+.1*w,1-.5*w,1+.1*w);rot[i].position.y+=Math.max(0,sin(land*Math.PI))*.05*i}
  if(s==='tower')for(let k=0;k<14;k++){const m=rot[MAX-2-k],q=(u*3+k*.137)%1;m.visible=u>.03&&u<1;m.position.set(PX+sin(k*2.4)*1.1*(1-q),.2+n*TH+5*(1-q),PZ+cos(k*1.9)*.8*(1-q));m.rotation.set(q*5+k,k,q*4)}
  if(s==='eat'&&u<len-.1)for(let k=0;k<7;k++){const m=rot[MAX-2-k],q=(u*3.4+k/7)%1,y0=Math.min(5.2,.3+n*TH);m.visible=true;m.position.set(lerp(PX+.2,1.62,q),lerp(y0,2.45,q)+1.1*sin(q*Math.PI),lerp(PZ,-.3,q));m.rotation.set(q*7+k,k,q*6);m.scale.setScalar(lerp(.8,.25,q*q))}
  if(s==='loop'){const k=[0,.2,.4].findIndex((q,i)=>u<q+.16);if(k>=0&&u>k*.2){const q=(u-k*.2)/.16,m=rot[k];m.visible=true;m.position.y+=2.6*(1-q*q);m.rotation.z=.3*(1-q)}}
  if(outside)ext.tower(rot,u,len,{cl,lerp,sm,back,t});
  // crumbs, ceiling bits
  hole.visible=t>=CRACK&&t<CUT.full;
  crumbs.forEach((m,i)=>{const d=m.userData;m.visible=false;m.scale.setScalar(1);m.material=d.roti;
    const burst=(a,x,y,z,g=1)=>{if(a>0&&a<.6){m.visible=true;m.position.set(x+cos(d.a)*(.9*g+d.v*a),y+d.h*a-7*a*a,z+sin(d.a)*(.9*g+d.v*a));m.rotation.set(a*9+i,a*7,0)}};
    if(t<2.3)burst(t-LAND,PX,.45,PZ);
    if(s==='loop')burst(u-.56,PX,.4,PZ);
    if(s==='eat'){const a=(u*2.6+i/crumbs.length)%1*.5;m.visible=u>.1;m.position.set(1.6+cos(d.a)*d.v*a*1.6,2.35+d.h*a-7*a*a,-.25+Math.abs(sin(d.a))*d.v*a);m.rotation.set(a*9+i,a*7,0);m.scale.setScalar(.8)}
    if((s==='tower'&&t>CRACK)||is('roof1','roof2')){const a=s==='tower'?t-CRACK-i*.012:(u*.9+i*.137)%1.3;if(a>0){m.visible=true;m.material=d.plaster;const big=1.6+d.v*.7;m.scale.setScalar(big);m.position.set(PX+cos(d.a)*(1.1+d.v*.35),10.3-(s==='tower'?5*a*a+1.5*a:7*a*a),PZ-.2+sin(d.a)*(.8+d.v*.2));m.rotation.set(a*6+i,a*5,i)}}});

  if(s==='roof2'){const m=crumbs[0],a=u-.55;m.visible=true;m.material=m.userData.plaster;m.scale.setScalar(5);m.position.set(1.62+(a>0?1.9*a:0),a<0?4.2-a*9:4.2+2.6*a-9*a*a,-1.1+(a>0?.8*a:0));m.rotation.set(u*6,u*4,1)}
  // ---- Mummy
  mum.g.visible=!outside&&!is('boy1','roof2','eat','full');
  const mo=Math.max(env('m1'),env('m2'),env('mumbaat'),env('mumhaay'));mum.g.position.y=2.1+.015*sin(t*9);mum.g.rotation.y=is('scold1','scold2')?-.1:.35;
  const hipL=()=>mum.L.to(-.98,-.42,.45,[-1,-.2,-.6],[.6,1.2,0]);
  if(is('beta','serve','slam','loop')){const rel=s==='loop'?1:sm((t-DROP)/.12);mum.head.rotation.set(.1-.12*mo,.18+.1*sin(t*4),-.1+.1*sin(t*6));
    mum.face({open:mo*1.05,wide:1.05,smile:0,lid:.24,brow:.42,browY:-.7,...(s==='beta'?atCam(mum):{lookX:.5,lookY:-.4})});
    mum.R.to(.95,lerp(.35,1.0,rel)+(t<DROP?-.12*sm((t-.95)/.2):0),1.6,[1,-.7,-.3],[.15,.5,0]);hipL()}
  else if(is('scold1','scold2')){const wag=sin(t*16);mum.head.rotation.set(.06-.14*mo,-.08+.12*sin(t*5),.1*sin(t*7));
    mum.face({open:mo*1.1,wide:1.1,smile:-.15,lid:Math.max(.26,blink(.65)),brow:.5,browY:-.85,...atCam(mum)});
    mum.R.to(.75+.14*wag,1.45+.05*wag,1.45,[1,-.8,-.2],[-1.35,0,.25*wag]);hipL()}
  else if(is('shock1','shock2')){const a=back(u/.2),q=s==='shock1'?a:1;mum.head.rotation.set(-.06-.06*mo,(s==='shock2'?.32:.04)+.05*sin(t*5),.14*sin(t*6));
    mum.face({open:Math.max(.12,mo*1.1),wide:.95,smile:-.3,lid:blink(1.1),brow:-.4,browY:.9,...(s==='shock1'?atCam(mum):{lookX:.6,lookY:-.4})});
    if(s==='shock1'){mum.R.to(.98,lerp(.4,1.75,q),.95,[1,-.7,0],[-1.2,0,-.3]);mum.L.to(-.98,lerp(.4,1.75,q),.95,[-1,-.7,0],[-1.2,0,.3])}
    else{const e=back((u-.35)/.2);mum.R.to(lerp(.98,1.5,e),lerp(1.75,1.15,e),lerp(.95,1.25,e),[.6,-1,0],[0,.4,0]);mum.L.to(-.98,1.75,.95,[-1,-.7,0],[-1.2,0,.3])}}
  else{mum.head.rotation.set(-.02-.08*mo,.05*sin(t*5),.17*sin(t*6.5+1));
    mum.face({open:mo,wide:1.2,smile:1,lid:Math.max(.1,blink(.86)),brow:-.12,browY:.35,...(s==='sweet'?atCam(mum):{lookX:.6,lookY:.75})});
    mum.R.to(.95,lerp(.3,1.7,s==='sweet'?back((u-.08)/.2):1),1.25,[1,-.8,-.2],[-1.35,0,.2*sin(t*12)]);hipL()}

  // ---- boy
  boy.g.visible=!outside&&!is('beta','sweet','scold1','scold2','shock1');
  const bo=Math.max(env('b'),env('boybas'),env('boykha')),phat=s==='boy1'?sm((u-1.55)/.12):0,fat=s==='eat'?sm(u/len):is('full','shock1','shock2')?1:0,hitB=s==='slam'&&t>LAND?sin(cl((t-LAND)/.3)*Math.PI):0;
  let puff=1+.05*phat+.06*hitB,hx=0;if(s==='eat'){puff=1.04+.05*Math.abs(sin(t*25))}if(fat===1)puff=1.05;
  boy.head.scale.set(puff+.05*fat,2-puff+.03*sin(t*8),puff);boy.head.position.y=2.42-.1*fat+.03*sin(t*8)-.13*hitB;
  boy.belly.visible=fat>.02;const jig=1+.03*sin(t*14)*fat;boy.belly.scale.set(lerp(.8,1.42,fat)*jig,lerp(.8,1.22,fat)/jig,lerp(.55,1.02,fat)*jig);
  const both=(x,y,z,rx=0,pole=-.6)=>{boy.L.to(-x,y,z,[-1,pole,0],[rx,0,0]);boy.R.to(x,y,z,[1,pole,0],[rx,0,0])};
  if(is('serve','slam','loop')){const h=s==='loop'?u>.1:t>LAND;boy.head.rotation.set(h?.24:-.05,-.32,h&&s!=='loop'?sin(t*50)*.03*(1-land):0);
    boy.face({open:h?.55*(1-.5*(s==='loop'?0:land)):0,wide:.75,smile:-.8,lid:h?0:.12,brow:-.45,browY:h?.9:.2,lookX:-.75,lookY:h?-.95:.5});both(.62,-.35,1.1);if(s==='loop')boy.belly.visible=false}
  else if(s==='boy1'){const a=sm((u-.15)/.15);boy.head.rotation.set(.05-.13*bo,lerp(-.3,.0,sm(u/.7)),.13*sin(t*5.5)*(1-phat)+phat*sin(t*48)*.035);const g=atCam(boy);
    boy.face({open:bo*lerp(.8,1.2,phat),wide:lerp(.78,1.12,phat),smile:-.9,lid:Math.max(lerp(.16,0,phat),blink(.9)),brow:-.5,browY:lerp(.1,1,phat),lookX:lerp(-.7,g.lookX,a),lookY:lerp(-.7,g.lookY,a)});
    const w=phat*.9;both(lerp(.62,.98,w),lerp(-.35,1.35,w)+.05*w*sin(t*30),lerp(1.1,.8,w),w>.3?-1.2:0)}
  else if(s==='tower'){boy.head.rotation.set(lerp(.05,-.55,sm(tower*2.5)),-.4,sin(t*40)*.02);boy.face({open:.4+.7*sm(tower*3),wide:.9,smile:-.8,lid:0,brow:-.5,browY:1,lookX:-.6,lookY:.9});
    const w=sm(u/.2);both(lerp(.62,1.05,w),lerp(-.35,1.6,w)+.05*sin(t*30),lerp(1.1,.8,w),-1.2)}
  else if(is('roof1','roof2')){const c=s==='roof2'?sm(u/.2):0,bonk=s==='roof2'?sin(cl((u-.55)/.25)*Math.PI):0;boy.head.rotation.set(lerp(-.5,-.02,c)-.1*bo+.2*bonk,lerp(-.3,.2,c),.12*sin(t*6)+sin(t*45)*.02);boy.head.position.y-=.12*bonk;const g=atCam(boy);
    boy.face({open:Math.max(bo*1.1,.1),wide:.95,smile:-.8,lid:bonk*.9,brow:-.5,browY:1,lookX:lerp(-.5,g.lookX,c),lookY:lerp(.9,g.lookY,c)});
    boy.L.to(-1.4,1.3+.05*sin(t*30),.5,[-1,-.6,0],[-1.2,0,0]);boy.R.to(1.5,1.5+.08*sin(t*18),.3,[1,-.5,0],[-1.2,0,0])}
  else if(s==='eat'){const ch=Math.abs(sin(t*25));boy.head.rotation.set(-.08+.1*sin(t*25),.1,.06*sin(t*12));
    boy.face({open:.25+.75*ch,wide:1.15,smile:.1,lid:.05,brow:.3,browY:.1,lookX:-.25,lookY:-.35});const a=sin(t*22);
    boy.L.to(-.7-.25*fat,1.05+.35*a,1.45,[-1,-.5,0],[-1,.4,0]);boy.R.to(.7+.25*fat,1.05-.35*a,1.45,[1,-.5,0],[-1,-.4,0])}
  else{boy.head.rotation.set(-.1-.1*bo+.03*sin(t*5),-.05,.12*sin(t*4));boy.face({open:bo*1.0,wide:.95,smile:s==='shock2'?-1:-.3,lid:Math.max(s==='shock2'?.05:.32,blink(.75)),brow:-.45,browY:s==='shock2'?.9:.15,...(s==='full'?atCam(boy):{lookX:-.75,lookY:.4})});
    both(1.28,.35+.05*sin(t*14),.75,.3,-.2)}
  comp.render();

  // ---- captions (small, one or two words, pop in over 3 frames) and counter
  const cp=time.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=cp?cp[2]:'';if(cp){const a=(t-cp[0])*30;cap.style.transform=`scale(${a<.9?.9:a<1.9?1.04:1})`}
  num.textContent=count;let pop=1;if(is('tower','house','eat'))pop=1+.05*Math.abs(sin(f*1.3));else if(s==='slam'&&t>LAND)pop=1+.22*(1-cl((t-LAND)/.2));else if(s==='loop'){const q=[.16,.36,.56].filter(q=>u>=q).pop();if(q)pop=1+.2*(1-cl((u-q)/.15))}
  cnt.style.transform=`translateX(-50%) scale(${pop})`;cnt.style.display=is('serve','slam','tower','house','roof1','eat','full','shock2','loop')?'':'none';return true};
// Reel / Shorts cover: a posed still. Everything important sits between y=240 and y=1680, which the 3:4 profile grid keeps.
window.renderCover=()=>{window.renderFrame(Math.round((CUT.roof2+.95)*30));
  crumbs.forEach(m=>m.visible=false);hole.visible=false;mum.g.visible=boy.g.visible=true;
  rot.forEach((m,i)=>{const d=m.userData;m.visible=i<120;m.position.set(2.15+d.x*1.4+sin(i*.33)*.09-.0016*(i-40)*(i>40),-.4+i*.115,-3.6+d.z);m.rotation.set(d.tx,d.a,0);m.scale.set(1.1,1.15,1.1)});
  ext.inside[0].material.color.set('#2f93c2');ext.inside.slice(1,7).forEach(o=>o.visible=false);ext.inside.forEach(o=>{if(o.position.y===10.75)o.visible=false});
  for(let i=0;i<4;i++){const m=rot[MAX-1-i],d=m.userData;m.visible=true;m.position.set(PX+d.x,.1+i*TH,PZ+d.z);m.rotation.set(0,d.a,0);m.scale.setScalar(1)}
  boy.g.position.set(.42,.35,-.7);boy.g.rotation.y=0;mum.g.position.set(-1.3,1.8,-2.7);mum.g.rotation.y=.12;
  cam.fov=36;cam.position.set(.1,3.0,11.6);cam.lookAt(.1,3.12,-1);cam.rotateZ(-2.5*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  boy.head.position.y=2.42;boy.head.scale.set(1.12,1.14,1.12);boy.head.rotation.set(-.04,0,.07);boy.face({open:1.0,wide:1.0,smile:-.8,lid:0,brow:-.55,browY:1,...atCam(boy)});
  boy.L.to(-1.18,1.75,.75,[-1,-.6,0],[-1.2,0,.25]);boy.R.to(1.18,1.75,.75,[1,-.6,0],[-1.2,0,-.25]);
  mum.head.rotation.set(.02,.06,-.1);mum.face({open:.55,wide:1.2,smile:1,lid:.12,brow:-.1,browY:.3,...atCam(mum)});
  mum.L.to(-.98,-.42,.45,[-1,-.2,-.6],[.6,1.2,0]);mum.R.to(1.3,1.2,.9,[1,-.8,-.2],[.1,.4,0]);
  comp.render();cap.innerHTML='<span style="display:block">BAS EK</span><b style="display:block">ROTI AUR!</b>';
  Object.assign(cap.style,{top:'1290px',fontSize:'158px',lineHeight:'1.02',letterSpacing:'-5px',webkitTextStroke:'26px #0b0c10',transform:'rotate(-3deg)'});
  num.textContent='999';cnt.style.display='';cnt.style.top='290px';cnt.style.left='61%';cnt.style.transform='translateX(-50%) rotate(3deg) scale(1.2)';return true};
await document.fonts.load('900 80px Inter');window.ready=true}
