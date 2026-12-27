import * as THREE from 'three';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';
import{makePerson,makeTail}from'./characters.js';import{makeHouse,makePhone,makeCall,makeProps}from'./world.js';import{direct}from'./direct.js';
const T=await(await fetch('audio/timing.json')).json(),lip=await(await fetch('audio/lip.json')).json(),O=await(await fetch('audio/opening.json')).json();      // O: the two seconds in front of the story, at times below zero
T.cuts={open:-O.pre,...T.cuts};Object.assign(T.lines,O.lines);Object.assign(T.words,O.words);Object.assign(lip,O.lip);T.caps=[...O.caps,...T.caps];T.pre=O.pre;T.rew=O.rew;
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});r.setSize(1080,1920,false);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.8;
const sc=new THREE.Scene();sc.background=new THREE.Color('#070b22');const pm=new THREE.PMREMGenerator(r),env=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environment=env;sc.environmentIntensity=.3;
const key=new THREE.DirectionalLight('#fff1dc',2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-12,right:12,top:13,bottom:-10,near:1,far:60});key.shadow.bias=-.0004;key.shadow.normalBias=.035;key.shadow.radius=5;sc.add(key,key.target);
const hemi=new THREE.HemisphereLight('#c3d0ff','#8a6a58',.6),rim=new THREE.DirectionalLight('#8fb0ff',.9);sc.add(hemi,rim,rim.target);
// kitchen glow, storm light through the door, light of the phone
const kit=new THREE.PointLight('#ffb060',60,17,2),dor=new THREE.PointLight('#84a8ff',40,17,2),plt=new THREE.PointLight('#dcebff',0,11,2);sc.add(kit,dor,plt);
const boy=makePerson(),A=makePerson({mum:true}),B=makePerson({mum:true}),G=makePerson({mum:true,genie:true}),P=makePerson({mum:true});
// family photo for the wall: Mummy (with her bindi) and the boy
const shot=new THREE.WebGLRenderTarget(848,608,{type:THREE.HalfFloatType,samples:4});{const s=new THREE.Scene(),h=new THREE.HemisphereLight('#ffffff','#b9a7d8',.9),k=new THREE.DirectionalLight('#fff0dc',1.7),c=new THREE.PerspectiveCamera(34,848/608,.1,50);s.background=new THREE.Color('#5fb3a8');s.environment=env;s.environmentIntensity=.35;k.position.set(-4,14,12);s.add(h,k,k.target,A.g,boy.g);
  A.g.position.set(-.95,5.15,0);A.g.rotation.y=.12;A.head.rotation.set(0,.08,-.12);A.face({open:.3,smile:1,wide:1.1,brow:-.1,browY:.5});for(const[H,x]of[[A.L,-1],[A.R,1]])H.to(x*.95,-.3,.3,[x,-.2,-.3]);boy.g.position.set(1.15,4.95,.9);boy.g.rotation.y=-.12;boy.head.rotation.set(0,-.05,.12);boy.face({open:.55,smile:1,wide:1.05,brow:-.1,browY:.6});boy.L.to(-.8,-.2,.4);boy.R.to(1.05,1.75,.7,[1,-.6,-.2],[-1.3,0,-.2]);boy.R.pose(1,0,0);
  c.position.set(.1,7.65,8.6);c.lookAt(.1,7.55,0);r.setRenderTarget(shot);r.render(s,c);r.setRenderTarget(null)}
const call=makeCall(P,shot.texture);call.sc.environment=env;call.sc.environmentIntensity=.3;
const rt=new THREE.WebGLRenderTarget(960,1920,{type:THREE.HalfFloatType,samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});rt.texture.anisotropy=8;
const house=makeHouse(shot.texture),phone=makePhone(rt.texture),props=makeProps(),tail=makeTail();
for(const p of[boy,A,B,G,house,phone,props])sc.add(p.g);sc.add(tail);
await direct({r,sc,key,hemi,rim,kit,dor,plt,T,lip,boy,A,B,G,P,tail,house,phone,call,rt,props});
