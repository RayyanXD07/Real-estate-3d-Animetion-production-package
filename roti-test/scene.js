import * as THREE from 'three';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{direct}from'./full.js';import{makeHouse}from'./house.js';import{makePerson,mat,mesh,canvasTex}from'./characters.js';
const time=await(await fetch('audio/timing.json')).json();const lip=await(await fetch('audio/lip.json')).json();
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});r.setSize(1080,1920,false);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.8;
const sc=new THREE.Scene();sc.background=new THREE.Color('#d9cdb8');const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.45;
const key=new THREE.DirectionalLight('#fff1dc',2.0);key.position.set(5,11,9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:11,bottom:-6,near:1,far:40});key.shadow.bias=-.0004;key.shadow.normalBias=.03;key.shadow.radius=5;sc.add(key);
sc.add(new THREE.HemisphereLight('#ffffff','#d8c4a8',.75));const rim=new THREE.DirectionalLight('#bcd8ff',.8);rim.position.set(-6,6,-3);sc.add(rim);
const box=(w,h,d,c,p,o)=>{const m=mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(w,h,d)*.18),mat(c,{roughness:.7,clearcoat:.05,...o}),p);sc.add(m);return m};
// room
const wall=mesh(new THREE.PlaneGeometry(60,60),mat('#d8c8ad',{roughness:.95,clearcoat:0}),[0,10,-6]);sc.add(wall);
box(1.7,6.5,.15,'#e2602b',[3.4,5.2,-5.85]);box(1.2,1.5,.15,'#7fc4bd',[-3.6,7.4,-5.85]);box(2.2,.2,.8,'#8a5530',[-.3,7.2,-5.6]);
for(let i=0;i<3;i++){const c=mesh(new THREE.CylinderGeometry(.25,.25,.75,28),mat('#c9ced6',{metalness:.85,roughness:.25}),[-1+i*.68,7.7,-5.5]);sc.add(c)}
box(7,3,1.4,'#a3172f',[2.5,-.3,-4.6]);box(7.4,1.4,2,'#8c1228',[2.5,-1.7,-3.9]);
box(9,.32,3.6,'#7a4522',[0,-.17,.35]);box(8.8,6,.3,'#5e3318',[0,-3.3,1.7]);
const steel=mat('#d5dae0',{metalness:.9,roughness:.22});
const PX=-.2,PZ=.75;const plate=mesh(new THREE.LatheGeometry([[0,0],[.98,0],[1.14,.13],[1.2,.13],[1.03,-.03],[0,-.03]].map(p=>new THREE.Vector2(...p)),64),steel,[PX,.04,PZ]);sc.add(plate);
sc.add(mesh(new THREE.CylinderGeometry(.3,.25,.8,36),steel,[2.35,.4,.9]));
// ceiling, and the hole the tower makes in it
const ceil=mesh(new THREE.BoxGeometry(60,.5,11),mat('#cdbb9c',{roughness:.95}),[0,10.75,-1]);ceil.castShadow=false;sc.add(ceil);
const hole=new THREE.Group();{const jag=(r,n,c,y)=>{const sh=new THREE.Shape();for(let i=0;i<n;i++){const a=i/n*6.283,q=r*(1+.16*Math.sin(i*5.3)+.1*Math.cos(i*2.1));sh[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.rotation.x=Math.PI/2;m.position.y=y;hole.add(m)};jag(2.15,17,'#6b5136',10.48);jag(1.8,15,'#8fd0f7',10.46)}hole.position.set(PX,0,PZ);sc.add(hole);
const inside=sc.children.filter(o=>o.isMesh);
// rotis
const [c,rt]=canvasTex(512,512);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;c.fillStyle='#ecc98e';c.fillRect(0,0,512,512);
for(let i=0;i<60;i++){const x=rnd()*512,y=rnd()*512,R=10+rnd()*34,g=c.createRadialGradient(x,y,1,x,y,R);const a=.25+rnd()*.5;g.addColorStop(0,`rgba(125,66,20,${a})`);g.addColorStop(1,'rgba(160,95,40,0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}
const rg=new THREE.LatheGeometry([[0,.055],[.6,.06],[.84,.045],[.9,0],[.84,-.045],[0,-.05]].map(p=>new THREE.Vector2(...p)),48);{const p=rg.attributes.position,u=rg.attributes.uv;for(let i=0;i<p.count;i++){u.setXY(i,p.getX(i)/1.9+.5,p.getZ(i)/1.9+.5);const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.02*Math.sin(3*a)+.012*Math.sin(7*a);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}rg.computeVertexNormals()}
const rm=new THREE.MeshPhysicalMaterial({map:rt,roughness:.8,side:THREE.DoubleSide});
const MAX=130,rot=Array.from({length:MAX},(_,i)=>{const m=mesh(rg,rm);m.userData={x:(rnd()-.5)*.16,z:(rnd()-.5)*.16,a:rnd()*6.3,tx:(rnd()-.5)*.05};sc.add(m);return m}),TH=.1;
const plaster=mat('#cdbb9c');const crumbs=Array.from({length:16},()=>{const m=mesh(new THREE.TetrahedronGeometry(.05+rnd()*.05),rm);m.userData={a:rnd()*6.28,v:1.5+rnd()*2.5,h:1.5+rnd()*2.2,roti:rm,plaster};sc.add(m);return m});
// people
const boy=makePerson(),mum=makePerson({mum:true});boy.g.position.set(1.6,.55,-1.35);boy.g.rotation.y=-.22;mum.g.position.set(-1.95,2.1,-1.7);mum.g.rotation.y=.35;sc.add(boy.g,mum.g);
const ext=makeHouse(sc,100);ext.inside=inside;sc.add(key.target);
await direct({r,sc,key,lip,time,rot,crumbs,hole,ext,boy,mum,PX,PZ,TH,MAX});
