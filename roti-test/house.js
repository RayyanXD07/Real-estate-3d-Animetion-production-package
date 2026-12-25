// Outside shot: a small desi house, and the roti tower breaking out of its roof into the clouds.
import * as THREE from 'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{mat,mesh,S,canvasTex}from'./characters.js';
export function makeHouse(sc,x){
  const g=new THREE.Group();g.position.x=x;sc.add(g);
  const box=(w,h,d,c,p,o)=>{const m=mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.08),mat(c,o),p);g.add(m);return m};
  const cyl=(r1,r2,h,c,p,o)=>{const m=mesh(new THREE.CylinderGeometry(r1,r2,h,28),mat(c,o),p);g.add(m);return m};
  const [c,tx]=canvasTex(8,512);const gr=c.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#1f7fd6');gr.addColorStop(.55,'#63b4ee');gr.addColorStop(1,'#d9effb');c.fillStyle=gr;c.fillRect(0,0,8,512);
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(200,90),new THREE.MeshBasicMaterial({map:tx}));sky.position.set(0,24,-32);g.add(sky);
  const land=mesh(new THREE.PlaneGeometry(200,70),mat('#6fae45'),[0,0,0]);land.rotation.x=-Math.PI/2;g.add(land);
  const road=mesh(new THREE.PlaneGeometry(200,5),mat('#8b8378'),[0,.02,9]);road.rotation.x=-Math.PI/2;g.add(road);
  // our house
  box(9,6,7,'#f0b04a',[0,3,0]);box(9.6,.5,7.6,'#c8452e',[0,6.1,0]);
  for(const z of[-3.6,3.6])box(9.6,.9,.25,'#f4ead6',[0,6.7,z]);for(const q of[-4.7,4.7])box(.25,.9,7.4,'#f4ead6',[q,6.7,0]);
  box(1.7,3.2,.25,'#2f7f86',[0,1.6,3.55]);box(2.6,.25,1.4,'#c8452e',[0,3.6,4.1]);
  for(const q of[-2.9,2.9]){box(1.7,1.7,.2,'#f4ead6',[q,3.2,3.5]);box(1.35,1.35,.22,'#4d8fb8',[q,3.2,3.54],{roughness:.25});for(const k of[-.35,0,.35])box(.07,1.35,.08,'#f4ead6',[q+k,3.2,3.68])}
  cyl(.95,.95,1.7,'#17181b',[-3.2,7.35,-1.6]);cyl(.35,.95,.4,'#17181b',[-3.2,8.35,-1.6]);
  // neighbours, trees
  box(7,4.6,6,'#8ccfc4',[-11.5,2.3,-4]);box(7.5,.4,6.5,'#f4ead6',[-11.5,4.7,-4]);box(7,7.5,6,'#e58c8c',[11.8,3.75,-5]);box(7.5,.4,6.5,'#f4ead6',[11.8,7.6,-5]);
  for(const [X,Z] of[[-6.6,3],[6.9,2.6],[-17,2],[17,1]]){cyl(.22,.3,2,'#6d4526',[X,1,Z]);g.add(mesh(S,mat('#3f8f3a'),[X,3,Z],[1.5,1.6,1.5]),mesh(S,mat('#4ea346'),[X+.6,3.9,Z],[1,1.05,1]))}
  // clouds
  const white=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,emissive:'#cfe6f7',emissiveIntensity:.35});
  const clouds=[[-6.5,14,-6,1.3],[7,17,-5,1.5],[-5,21,3,1.0],[5.5,24,2,1.1],[-8,27,-4,1.7],[9,30,-6,1.6],[0,11.5,-14,1.5]].map(([X,Y,Z,k])=>{const q=new THREE.Group();q.position.set(X,Y,Z);q.userData.x=X;for(const [a,b,r] of[[0,0,1.2],[-1.3,-.2,.85],[1.3,-.15,.9],[.5,.5,.85],[-.6,.45,.75]])q.add(mesh(S,white,[a*k,b*k,0],[r*k,r*k*.75,r*k*.8]));g.add(q);return q});
  // aeroplane
  const plane=new THREE.Group(),pw=mat('#f7f7f7',{roughness:.35}),pr=mat('#e23b2e');const body=mesh(new THREE.CapsuleGeometry(.42,2.6,8,20),pw);body.rotation.z=Math.PI/2;plane.add(body,mesh(new RoundedBoxGeometry(.8,.1,4.2,2,.04),pr,[0,0,0]),mesh(new RoundedBoxGeometry(.5,.9,.1,2,.04),pr,[-1.55,.55,0]),mesh(new RoundedBoxGeometry(.45,.08,1.5,2,.03),pr,[-1.55,.15,0]));
  for(let i=0;i<5;i++)plane.add(mesh(S,mat('#3a5f78'),[-.8+i*.4,.12,.38],[.09,.11,.05]));g.add(plane);
  // roof pieces
  const bit=mat('#c8452e'),bits=Array.from({length:22},(_,i)=>{const m=mesh(new THREE.TetrahedronGeometry(.28+.22*((i*7)%5)/5),i%3?bit:mat('#f4ead6'));m.userData={a:i*2.4,v:2.5+(i*5)%7*.7,h:7+(i*3)%5*1.6};g.add(m);return m});
  const dust=Array.from({length:9},(_,i)=>{const m=mesh(S,new THREE.MeshStandardMaterial({color:'#eadfca',roughness:1,transparent:true,opacity:.85}));m.castShadow=false;m.userData.a=i*.7;g.add(m);return m});
  return{x,g,tower(rot,u,len,{cl,lerp,sm,back,t}){
    const POP=.3,a=u-POP,top=a<0?-1:Math.min(rot.length,14*back(a/.2)+118*Math.pow(cl((a-.15)/(len-POP-.15)),.85)),wob=Math.sin(t*6)*.12;
    rot.forEach((m,i)=>{const d=m.userData,h=i/100;m.visible=i<top;m.scale.set(1.75,2.1,1.75);m.position.set(x+d.x*2+Math.sin(i*.4)*.14+wob*h*h*6,6.2+i*.21,d.z*2);m.rotation.set(d.tx,d.a,wob*h*.5)});
    bits.forEach((m,i)=>{const d=m.userData;m.visible=a>0&&a<1.7;m.position.set(Math.cos(d.a)*(1.2+d.v*a),6.5+d.h*a-9*a*a,Math.sin(d.a)*(1.2+d.v*a));m.rotation.set(a*7+i,a*5,i)});
    dust.forEach(m=>{const q=cl(a/.7),d=m.userData;m.visible=a>0&&a<.7;m.position.set(Math.cos(d.a)*(1.4+3*q),6.8+.8*q,Math.sin(d.a)*(1.4+3*q));m.scale.setScalar(.5+1.1*Math.sqrt(q));m.material.opacity=.85*(1-q)});
    clouds.forEach((q,i)=>q.position.x=q.userData.x+u*(i%2?-.35:.35));
    const q=(u-1.25)/(len-1.05);plane.visible=u>1.2;plane.position.set(lerp(-11,10,q),19.5+3.2*q,5);plane.rotation.set(-.25,-.1,.2+.06*Math.sin(t*9))}}}
