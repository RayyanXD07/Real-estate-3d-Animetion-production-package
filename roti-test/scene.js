import * as THREE from 'three';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{makePerson,mat,mesh,canvasTex}from'./characters.js';
const lip=await(await fetch('audio/lip.json')).json();
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});r.setSize(1080,1920,false);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.86;
const sc=new THREE.Scene();sc.background=new THREE.Color('#d9cdb8');const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.36;
const key=new THREE.DirectionalLight('#fff1dc',2.6);key.position.set(5,11,9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:11,bottom:-6,near:1,far:32});key.shadow.bias=-.0004;key.shadow.normalBias=.03;key.shadow.radius=5;sc.add(key);
const rim=new THREE.DirectionalLight('#bcd8ff',.8);rim.position.set(-6,6,-3);sc.add(rim);
const box=(w,h,d,c,p,o)=>{const m=mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(w,h,d)*.18),mat(c,{roughness:.7,clearcoat:.05,...o}),p);sc.add(m);return m};
// room
const wall=mesh(new THREE.PlaneGeometry(60,60),mat('#dccdb2',{roughness:.95,clearcoat:0}),[0,10,-6]);sc.add(wall);
box(1.7,6.5,.15,'#e2602b',[3.4,5.2,-5.85]);box(1.2,1.5,.15,'#7fc4bd',[-3.6,7.4,-5.85]);box(2.2,.2,.8,'#8a5530',[-.3,7.2,-5.6]);
for(let i=0;i<3;i++){const c=mesh(new THREE.CylinderGeometry(.25,.25,.75,28),mat('#c9ced6',{metalness:.85,roughness:.25}),[-1+i*.68,7.7,-5.5]);sc.add(c)}
box(7,3,1.4,'#a3172f',[2.5,-.3,-4.6]);box(7.4,1.4,2,'#8c1228',[2.5,-1.7,-3.9]);
box(9,.32,3.6,'#7a4522',[0,-.17,.35]);box(8.8,6,.3,'#5e3318',[0,-3.3,1.7]);
const steel=mat('#d5dae0',{metalness:.9,roughness:.22});
const PX=-.2,PZ=.75;const plate=mesh(new THREE.LatheGeometry([[0,0],[.98,0],[1.14,.13],[1.2,.13],[1.03,-.03],[0,-.03]].map(p=>new THREE.Vector2(...p)),64),steel,[PX,.04,PZ]);sc.add(plate);
sc.add(mesh(new THREE.CylinderGeometry(.3,.25,.8,36),steel,[2.35,.4,.9]));
// rotis
const [c,rt]=canvasTex(512,512);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;c.fillStyle='#ecc98e';c.fillRect(0,0,512,512);
for(let i=0;i<60;i++){const x=rnd()*512,y=rnd()*512,R=10+rnd()*34,g=c.createRadialGradient(x,y,1,x,y,R);const a=.25+rnd()*.5;g.addColorStop(0,`rgba(125,66,20,${a})`);g.addColorStop(1,'rgba(160,95,40,0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}
const rg=new THREE.LatheGeometry([[0,.055],[.6,.06],[.84,.045],[.9,0],[.84,-.045],[0,-.05]].map(p=>new THREE.Vector2(...p)),48);{const p=rg.attributes.position,u=rg.attributes.uv;for(let i=0;i<p.count;i++){u.setXY(i,p.getX(i)/1.9+.5,p.getZ(i)/1.9+.5);const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.02*Math.sin(3*a)+.012*Math.sin(7*a);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}rg.computeVertexNormals()}
const rm=new THREE.MeshPhysicalMaterial({map:rt,roughness:.8,side:THREE.DoubleSide});
const MAX=130,rot=Array.from({length:MAX},(_,i)=>{const m=mesh(rg,rm);m.userData={x:(rnd()-.5)*.16,z:(rnd()-.5)*.16,a:rnd()*6.3,tx:(rnd()-.5)*.05};sc.add(m);return m}),TH=.1;
// people
const boy=makePerson(),mum=makePerson({mum:true});boy.g.position.set(1.6,.55,-1.35);boy.g.rotation.y=-.22;mum.g.position.set(-1.95,2.1,-1.7);mum.g.rotation.y=.35;sc.add(boy.g,mum.g);
const cam=new THREE.PerspectiveCamera(34,1080/1920,.1,80);
const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,back=x=>{x=cl(x);const k=1.9;return 1+(k+1)*(x-1)**3+k*(x-1)**2};
const blink=(t,...at)=>Math.max(0,...at.map(b=>1-Math.abs(t-b)/.09));
const env=(n,f)=>lip[n][Math.max(0,f)]||0;
const CUT=[2.32,4.98,6.28];export const DUR=7.6;
const CAPS=[[.05,.6,'Beta!'],[.6,2.3,'Ek <b>ROTI</b> aur le lo!'],[2.4,3.35,'Mummy…'],[3.35,4.96,'Pet <b>PHAT</b> jaayega!'],[5.04,6.28,'Bas <b>EK AUR!</b>']];
const cap=document.getElementById('cap'),num=document.querySelector('#cnt b'),cnt=document.getElementById('cnt');
window.renderFrame=f=>{const t=f/30,s=t<CUT[0]?1:t<CUT[1]?2:t<CUT[2]?3:4,u=t-(s>1?CUT[s-2]:0);
  // roti count: start 3, one drops at 1.15s, then explosion in shot 4
  const DROP=1.2,LAND=1.5;let n=3,falling=[];
  if(t>=LAND)n=4;const g4=s===4?Math.pow(cl((u-.12)/.95),1.7):0;if(s===4)n=4+Math.floor(g4*96);
  const wob=s===4?Math.sin(t*9)*.10*g4:0;
  rot.forEach((m,i)=>{const d=m.userData;m.visible=i<n;const y=.1+i*TH,h=i/100;m.position.set(PX+d.x+wob*h*h*12+Math.sin(i*.5)*.05,y,PZ+d.z);m.rotation.set(d.tx,d.a,wob*h*.8);m.scale.setScalar(1)});
  const fr=rot[MAX-1];if(t<LAND){const q=cl((t-DROP)/(LAND-DROP)),hx=PX-.35,hy=2.35;fr.visible=true;fr.position.set(lerp(hx,PX,q),lerp(hy,.1+3*TH,q*q),PZ-.35*(1-q));fr.rotation.set(q<1?-.25*(1-q):0,rot[3].userData.a,.35*(1-q))}
  const land=cl((t-LAND)/.35);if(t>=LAND&&land<1){const m=rot[3];const w=Math.sin(land*9)*(1-land);m.scale.set(1+.1*w,1-.5*w,1+.1*w)}
  if(s===4)for(let k=0;k<14;k++){const m=rot[MAX-2-k],q=((u*2.6+k*.137)%1);m.visible=u>.05&&u<1.12;const topY=.1+n*TH;m.position.set(PX+Math.sin(k*2.4)*.9*(1-q),topY+7*(1-q)+.1,PZ+Math.cos(k*1.9)*.7*(1-q));m.rotation.set(q*5+k,k,q*4)}
  // Mummy
  const mo=Math.max(env('m1',f-2),env('m2',f-152));const br=Math.sin(t*2.6)*.02;
  mum.g.scale.y=1+br*.4;
  if(s===1){const rel=sm((t-DROP)/.25);mum.head.rotation.set(.22-.05*mo,.38,-.08+.04*Math.sin(t*5));
    mum.face({open:mo*.95,wide:.95-.15*mo,smile:.15,lid:Math.max(.3,blink(t,1.95)),brow:.34,browY:-.45,lookX:.7,lookY:-.55});
    mum.R.to(.95,lerp(.35,.75,rel),1.6,[1,-.7,-.3],[.15,.5,0]);mum.L.to(-.98,-.42,.45,[-1,-.2,-.6],[.6,1.2,0])}
  else{const p=sm(u/.25);mum.head.rotation.set(.05-.06*mo,.1,.13*Math.sin(t*4.2));
    mum.face({open:mo*.85,wide:1.08,smile:.95,lid:Math.max(s===3?.2:.12,blink(t,5.0,6.75)),brow:-.1,browY:.4,lookX:s===4?.5:.12,lookY:s===4?.6:0});
    mum.R.to(1.05,lerp(.9,1.75,s===3?back((u-.1)/.3):1),1.15,[1,-.8,-.2],[-1.35,0,0]);mum.L.to(-.98,-.42,.45,[-1,-.2,-.6],[.6,1.2,0])}
  // Boy
  const bo=env('b',f-72),sh=s===2&&u>1.7?Math.sin(t*46)*.012:0;
  if(s===1){const l=t>LAND?1:0;boy.head.position.y=2.42-.1*Math.sin(cl((t-LAND)/.3)*Math.PI);boy.head.rotation.set(l?.22:-.1,-.35,0);
    boy.face({open:l?.3*(1-cl((t-LAND)/.5))+.0:0,wide:.75,smile:-.6,lid:Math.max(l?.02:.12,blink(t,.5)),brow:-.0-.35*-1*-1,browY:l?.8:.1,lookX:-.8,lookY:l?-.8:.6})}
  else if(s===2){boy.head.position.y=2.42;boy.head.rotation.set(-.03-.07*bo+sh,lerp(-.25,-.02,sm(u/.4)),sh*2+.05*Math.sin(t*3));
    const a=sm((u-1.62)/.15);boy.face({open:bo*lerp(.8,1.12,a),wide:lerp(.62,.86,a),smile:-1.25,lid:Math.max(lerp(.16,0,a),blink(t,3.3)),brow:-.42,browY:lerp(.2,.85,a),lookX:lerp(-.7,-.1,sm((u-.3)/.2)),lookY:lerp(-.5,.15,sm((u-.3)/.2))})}
  else{const up=s===4?g4:0;boy.head.rotation.set(lerp(.1,-.5,sm(up*2)),-.4,0);boy.face({open:s===4?.35+.55*sm(up*2):0,wide:.75,smile:-1.2,lid:0,brow:-.4,browY:1,lookX:-.7,lookY:s===4?.9:-.4})}
  const hy=s===4?1.35*sm(u/.3):0;boy.L.to(-.62,lerp(-.35,1.55,hy/1.35),lerp(1.1,.75,hy/1.35),[-1,-.6,0],[hy?-1.2:0,0,0]);boy.R.to(.62,lerp(-.35,1.55,hy/1.35),lerp(1.1,.75,hy/1.35),[1,-.6,0],[hy?-1.2:0,0,0]);
  // camera
  const shake=t>LAND&&t<LAND+.25?Math.sin(t*90)*.03*(1-(t-LAND)/.25):0;
  if(s===1){const z=lerp(17,15.6,sm(t/2.3));cam.fov=34;cam.position.set(.35,3.6+shake,z);cam.lookAt(-.2,2.55+shake,-.6)}
  else if(s===2){const z=lerp(6.6,5.2,sm(u/2.5));cam.fov=36;cam.position.set(1.0,3.0+sh,z-1.35+.6);cam.lookAt(1.5,2.72,-1.35)}
  else if(s===3){const z=lerp(6.1,5.3,sm(u/1.3));cam.fov=36;cam.position.set(-1.0,4.85,z-1.2);cam.lookAt(-1.85,4.7,-1.7)}
  else{const k=sm(u/1.1);cam.fov=lerp(38,46,k);cam.position.set(.2,lerp(3,4.3,k),lerp(15,18,k));cam.lookAt(-.1,lerp(2.6,5.4,k),-.5)}
  cam.updateProjectionMatrix();r.render(sc,cam);
  // text
  const cp=CAPS.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=cp?cp[2]:'';if(cp)cap.style.transform=`scale(${lerp(.72,1,back((t-cp[0])/.16))})`;
  num.textContent=n;const pop=s===4?1+.06*Math.abs(Math.sin(f*1.3)):t>LAND?1+.28*(1-cl((t-LAND)/.3)):1;cnt.style.transform=`translateX(-50%) scale(${pop})`;cnt.style.display=(s===2||s===3)?'none':'';return true};
await document.fonts.load('900 80px Inter');window.ready=true;
