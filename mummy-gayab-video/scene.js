import * as THREE from 'three';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';
import{makePerson}from'./characters.js';import{makeSky,makeDust}from'./city.js';import*as H from'./house.js';import{direct}from'./direct.js';import{texture,dress}from'./textures.js';
await Promise.all(['900 56px Inter','800 48px Inter'].map(f=>document.fonts.load(f)));await document.fonts.load('60px "Noto Color Emoji"').catch(()=>{});
const T=await(await fetch('audio/timing.json')).json(),lip=await(await fetch('audio/lip.json')).json();
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});r.setSize(1080,1920,false);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.8;
const sc=new THREE.Scene();sc.fog=new THREE.Fog('#a9d2f7',220,1000);const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const key=new THREE.DirectionalLight('#fff3e6',2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.04;key.shadow.radius=4;
const hemi=new THREE.HemisphereLight('#cfe4ff','#7f93ad',.8),rim=new THREE.DirectionalLight('#dbe9ff',1),lamp=new THREE.PointLight('#ffc27a',0,60,1.5);sc.add(key,key.target,hemi,rim,rim.target,lamp);
const P={sky:makeSky(),home:H.makeHome(),col:H.makeColony(),clothes:H.makeClothes(),dup:H.makeDupatta(),chA:{g:H.mumChappal()},chB:{g:H.mumChappal()},smoke:H.makeSmoke(130),soot:H.makeSmoke(170,'#5d5763'),steam:H.makeSmoke(34),magic:H.makeSmoke(110,'#ff8fd0',.2),cooker:H.makeCooker(),nood:H.makeNoodles(),chips:H.makeChips(),plates:H.makePlates(),water:H.makeWater(),tub:{g:H.makeTub()},ladle:{g:H.makeLadle()},toys:H.makeToys(),sock:{g:H.makeSock(1.15)},star:{g:H.makeStar()},dust:makeDust()},boy=makePerson();
const ss=P.ssock=H.shoulderSock();ss.scale.setScalar(1.12);boy.g.add(ss);sc.add(P.sky.m,boy.g);for(const k in P)if(k!=='sky'&&k!=='ssock')sc.add(P[k].g);
// surfaces
dress(boy.g,c=>c==='e8c02c'?['cloth',{bump:.007}]:c==='1d4f9e'?['denim',{bump:.012}]:0);
const WOOD=['c9743c','e08a4c','a4673a','c98046','b56f39','70431f','5b3a24'],FAB=['c94e3b','e2604a','f07a5f','ffd24a','36b3a8','4a8fe0','fff4e4'],WALL=['8fd3c8','ffd27a','9db8ee','ffe3ad','ffe9c4','fff3dd'];
dress(P.home.g,(c,o)=>o.material.map||o.material.isMeshBasicMaterial?0:WOOD.includes(c)?['wood',{scale:.8,bump:.035}]:FAB.includes(c)?['weave',{scale:2,bump:.005}]:WALL.includes(c)?['plaster',{scale:.7,bump:.05}]:['e9f1f4','c3ccd6','9aa9b5'].includes(c)?['metal',{}]:['3f9b45','57b554'].includes(c)?['leaf',{scale:1.6,bump:.1}]:0);
P.clothes.mats.forEach(m=>texture(m,'weave',{scale:2.2,bump:.004}));texture(P.dup.mat,'weave',{scale:1,bump:.008});dress(P.cooker.g,c=>c==='c9d2dc'?['metal',{}]:0);
await direct({r,sc,key,hemi,rim,lamp,T,lip,boy,P});
