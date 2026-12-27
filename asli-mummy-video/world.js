// Places and props: the home at night with its kitchen door and front door, the storm outside, the phone with the video call, keys, rolling pin, stars.
import * as THREE from 'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{mat,mesh,cap,S,lo,canvasTex}from'./characters.js';
const PI=Math.PI,{sin,cos,abs,min,max,sqrt,floor}=Math,V=THREE.Vector3,cl=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=x=>{x=cl(x);return x*x*(3-2*x)};
let seed=23;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k),basic=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:col(c,k),...o});
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};
const slab=(w,h,d,r,m,p,b=min(.12,d*.3))=>{const g=new THREE.ExtrudeGeometry(rr(w,h,r),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2+b);return mesh(g,m,p)};
const rb=(w,h,d,c,p,r=.08,o)=>mesh(new RoundedBoxGeometry(w,h,d,3,min(r,w/2.01,h/2.01,d/2.01)),typeof c==='string'?mat(c,o):c,p);
const decal=(w,h,r,m,p)=>{const g=new THREE.ShapeGeometry(rr(w,h,r),12),a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/w+.5,a.getY(i)/h+.5);const x=mesh(g,m,p);x.castShadow=x.receiveShadow=false;return x};
const plane=(w,h,m,p,rot)=>{const x=mesh(new THREE.PlaneGeometry(w,h),m,p);if(rot)x.rotation.set(...rot);x.castShadow=false;return x};
const tex=(w,h,f)=>{const[c,t]=canvasTex(w,h);f(c,w,h);t.needsUpdate=true;return t};
const cyl=(a,b,h,c,p,n=28)=>mesh(new THREE.CylinderGeometry(a,b,h,n),typeof c==='string'?mat(c):c,p);
export const KX=-3.4,DX=3.4,WZ=-4,OH=10.4,OW=1.8;      // middle of the kitchen door and of the front door, depth of the wall, height and half width of both openings
const WALL='#5d7cb4',DADO='#3c5290',WOOD='#8a4f26';

// the red clock and the family photo hang in the hall. The same two hang behind Mummy C, who says she is at the market
export function makeClock(k=1){const g=new THREE.Group(),f=cyl(1.05,1.05,.22,'#d3202c',[0,0,0],44);f.rotation.x=PI/2;g.add(f,mesh(new THREE.CircleGeometry(.84,44),mat('#fff3d2',{emissive:'#fff3d2',emissiveIntensity:.12}),[0,0,.12]));
  for(let i=0;i<12;i++){const q=mesh(new THREE.BoxGeometry(.07,i%3?.12:.22,.02),mat('#2a1c14'),[sin(i*PI/6)*.68,cos(i*PI/6)*.68,.135]);q.rotation.z=-i*PI/6;g.add(q)}
  const hh=new THREE.Group(),mh=new THREE.Group();hh.position.z=.15;mh.position.z=.17;hh.add(mesh(new THREE.BoxGeometry(.1,.46,.03),mat('#17120f'),[0,.2,0]));mh.add(mesh(new THREE.BoxGeometry(.07,.66,.03),mat('#17120f'),[0,.3,0]));hh.rotation.z=-11.92/12*PI*2;mh.rotation.z=-.92*PI*2;g.add(hh,mh,cyl(.08,.08,.06,'#d3202c',[0,0,.17]));
  for(const x of[-1,1]){const b=mesh(lo,mat('#d3202c'),[x*.62,1.02,0],[.3,.3,.22]);g.add(b)}g.scale.setScalar(k);g.userData.at=(h,m=h)=>{hh.rotation.z=-h/12*PI*2;mh.rotation.z=-(m-floor(m))*PI*2};return g}
export function makePhoto(map,k=1){const g=new THREE.Group();g.add(rb(2.5,1.9,.16,'#f0b429',[0,0,0],.06),plane(2.12,1.52,new THREE.MeshStandardMaterial({roughness:.8,map}),[0,0,.09]));g.scale.setScalar(k);return g}
// marigolds and mango leaves over a door
const ruffle=r=>{const g=new THREE.SphereGeometry(r,36,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,a=Math.atan2(z,x),b=Math.asin(max(-1,min(1,y))),k=.93+.09*abs(sin(a*7+y*5))*cos(b)+.05*abs(sin(b*9));p.setXYZ(i,x*r*k,y*r*k,z*r*k)}g.computeVertexNormals();return g};
function toran(c){const g=new THREE.Group(),n=13,o=new THREE.Object3D(),F=new THREE.InstancedMesh(ruffle(.18),mat('#ff9a1f',{roughness:.8}),n*2),L=new THREE.InstancedMesh(lo,mat('#3f9a3a',{roughness:.7}),n-1);let q=0;
  for(let i=0;i<n;i++){const k=i/(n-1),x=c+lerp(-1.95,1.95,k),y=OH+.18-.26*sin(k*PI*3)**2;for(let j=0;j<2;j++){o.position.set(x,y-j*.27,WZ+.62);o.scale.setScalar(j?.72:1);o.rotation.set(i,j,0);o.updateMatrix();F.setMatrixAt(q,o.matrix);F.setColorAt(q++,col((i+j)%2?'#ff8a12':'#ffcf2e'))}
    if(i<n-1){o.position.set(x+.16,y-.42,WZ+.6);o.scale.set(.09,.36,.03);o.rotation.set(0,0,.12*sin(i*2));o.updateMatrix();L.setMatrixAt(i,o.matrix)}}
  for(const m of[F,L]){m.frustumCulled=false;m.castShadow=true;g.add(m)}return g}

export function makeHouse(photo){
  const g=new THREE.Group(),X={g};
  // hall: floor, rug, wall with two openings
  g.add(plane(44,34,new THREE.MeshStandardMaterial({roughness:.75,map:(()=>{const t=tex(256,256,(c,W)=>{c.fillStyle='#b98f6b';c.fillRect(0,0,W,W);c.fillStyle='#ad8260';c.fillRect(0,0,128,128);c.fillRect(128,128,128,128);c.strokeStyle='#8f6a4c';c.lineWidth=4;c.strokeRect(0,0,128,128);c.strokeRect(128,128,128,128);c.strokeRect(0,128,128,128);c.strokeRect(128,0,128,128)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,7);return t})()}),[0,0,12],[-PI/2,0,0]));
  g.add(plane(10.5,8,new THREE.MeshStandardMaterial({roughness:.95,map:tex(768,560,(c,w,h)=>{c.fillStyle='#b92f3b';c.fillRect(0,0,w,h);c.strokeStyle='#f0c25a';c.lineWidth=10;c.strokeRect(26,26,w-52,h-52);c.lineWidth=4;c.strokeRect(46,46,w-92,h-92);c.fillStyle='#f0c25a';for(let i=0;i<9;i++)for(let j=0;j<6;j++){c.save();c.translate(110+i*69,96+j*74);c.rotate(PI/4);c.fillRect(-9,-9,18,18);c.restore()}})}),[0,.03,4.6],[-PI/2,0,0]));
  const ws=new THREE.Shape(),r=.45;ws.moveTo(-17,0);for(const c of[KX,DX]){ws.lineTo(c-OW,0);ws.lineTo(c-OW,OH-r);ws.quadraticCurveTo(c-OW,OH,c-OW+r,OH);ws.lineTo(c+OW-r,OH);ws.quadraticCurveTo(c+OW,OH,c+OW,OH-r);ws.lineTo(c+OW,0)}ws.lineTo(17,0);ws.lineTo(17,20);ws.lineTo(-17,20);ws.closePath();
  const wg=new THREE.ExtrudeGeometry(ws,{depth:.5,bevelEnabled:false,curveSegments:8});wg.translate(0,0,WZ-.5);const wm=mat(WALL,{roughness:.95}),dm=mat(DADO,{roughness:.95}),wt=mat('#e9e2d0',{roughness:.7});g.add(mesh(wg,wm));
  for(const[a,b]of[[-17,KX-OW],[KX+OW,DX-OW],[DX+OW,17]])g.add(plane(b-a,3.1,dm,[(a+b)/2,1.55,WZ+.015]),rb(b-a,.16,.12,wt,[(a+b)/2,3.12,WZ+.04],.04));
  const wd=mat(WOOD,{roughness:.6});for(const c of[KX,DX]){for(const x of[-1,1])g.add(rb(.4,OH+.2,.95,wd,[c+x*(OW+.12),OH/2+.05,WZ-.14],.07));g.add(rb(OW*2+.64,.46,1.0,wd,[c,OH+.16,WZ-.14],.07),toran(c))}
  g.add(plane(34,20,mat('#46609a',{roughness:.95}),[-14,10,12],[0,PI/2,0]),plane(34,20,mat('#46609a',{roughness:.95}),[14,10,12],[0,-PI/2,0]),plane(44,20,mat('#46609a',{roughness:.95}),[0,10,28],[0,PI,0]),plane(44,34,mat('#7f8fb8',{roughness:.95}),[0,18,12],[PI/2,0,0]));
  // tube light: it flickers and dies
  X.tube=mesh(new THREE.CapsuleGeometry(.13,3.6,8,16),basic('#f2fbff',1.5),[0,14.6,WZ+.36]);X.tube.rotation.z=PI/2;X.tube.castShadow=false;g.add(rb(4.5,.42,.22,wt,[0,14.6,WZ+.1],.08),X.tube);for(const x of[-1,1])g.add(cyl(.17,.17,.3,wt,[x*2.02,14.6,WZ+.36],18));
  X.clock=makeClock(1);X.clock.position.set(0,12.2,WZ+.14);X.photo=makePhoto(photo,.95);X.photo.position.set(0,9.6,WZ+.1);X.photo.rotation.z=.04;g.add(X.clock,X.photo);
  g.add(rb(.95,.62,.12,wt,[1.02,6.1,WZ+.06],.05));for(let i=0;i<3;i++)g.add(rb(.18,.3,.08,'#2a2a30',[.76+i*.26,6.1,WZ+.14],.03));
  // steel cupboard on the left, clay water pot on the right
  const st=mat('#7f93a6',{roughness:.45,metalness:.25});g.add(rb(4.2,9.6,2.2,st,[-8.6,4.9,WZ+1.15],.1),rb(.08,9.1,.06,'#5c6d7d',[-8.6,4.9,WZ+2.27],.02));for(const x of[-1,1])g.add(rb(.14,1.1,.16,'#d8dee4',[-8.6+x*.35,5.0,WZ+2.32],.05));
  g.add(cyl(1.0,.85,.3,wd,[7.6,3.4,WZ+1.7]),cyl(.16,.16,3.3,wd,[7.6,1.65,WZ+1.7],14),mesh(S,mat('#b4582c',{roughness:.85}),[7.6,4.6,WZ+1.7],[1.15,1.08,1.15]),cyl(.5,.42,.4,'#b4582c',[7.6,5.75,WZ+1.7]),cyl(.62,.62,.12,'#d5dae2',[7.6,6.0,WZ+1.7]),cyl(.26,.2,.6,'#d5dae2',[7.6,6.35,WZ+1.7]));
  // ---- kitchen
  const kt=X.kitchen=new THREE.Group();g.add(kt);const kw=mat('#f0a94e',{roughness:.95});
  kt.add(plane(7.9,8,mat('#a8704a',{roughness:.85}),[KX-.65,.01,-8.4],[-PI/2,0,0]),plane(7.9,20,kw,[KX-.65,10,-12.4]),plane(9,20,mat('#d98f3c',{roughness:.95}),[KX-4.6,10,-8.5],[0,PI/2,0]),plane(8,20,mat('#d98f3c',{roughness:.95}),[KX+3.3,10,-8.45],[0,-PI/2,0]),plane(7.9,8,mat('#c98a3f'),[KX-.65,15,-8.45],[PI/2,0,0]),plane(8.2,24,mat('#2b356f',{roughness:1}),[KX+3.36,10,-8.5],[0,PI/2,0]));
  kt.add(plane(7.9,3.6,new THREE.MeshStandardMaterial({roughness:.5,map:(()=>{const t=tex(256,128,c=>{c.fillStyle='#fff0cf';c.fillRect(0,0,256,128);for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#e07b3a':'#fff6df';c.beginPath();c.arc(32+i*64,32+j*64,13,0,7);c.fill();c.strokeStyle='#d9b98a';c.lineWidth=3;c.strokeRect(i*64,j*64,64,64)}});t.wrapS=THREE.RepeatWrapping;t.repeat.x=1.5;return t})()}),[KX-.65,5.9,-12.35]));
  kt.add(rb(7.7,3.7,2.3,'#a8472c',[KX-.65,1.85,-11.1],.08),rb(7.8,.24,2.6,'#2f2a33',[KX-.65,3.82,-11.0],.06));for(let i=0;i<3;i++)kt.add(rb(1.9,2.9,.1,'#c65a37',[KX-2.0+i*2.1,1.9,-9.92],.06),mesh(lo,mat('#f3d58a'),[KX-1.3+i*2.1,2.6,-9.82],[.1,.1,.1]));
  kt.add(rb(3.4,.24,1.7,'#17181d',[KX+.55,4.05,-11],.06));for(const x of[-.75,.95])for(let i=0;i<8;i++){const a=i/8*PI*2,f=mesh(new THREE.ConeGeometry(.07,.34,7),basic(i%2?'#4fb6ff':'#ff9a2e',1.6),[KX+.55+x+cos(a)*.34,4.3,-11+sin(a)*.34]);f.castShadow=false;kt.add(f)}
  const sl=mat('#c9d2dc',{metalness:.45,roughness:.32});X.cooker=new THREE.Group();X.cooker.position.set(KX-.2,4.5,-11);X.cooker.add(cyl(.72,.66,1.0,sl,[0,.45,0],36),cyl(.6,.76,.22,sl,[0,1.05,0],36),rb(.9,.18,.24,'#1b1c22',[.95,.95,0],.06),cyl(.07,.1,.34,'#1b1c22',[0,1.3,0],14));kt.add(X.cooker,cyl(.86,.5,.55,'#2b2c33',[KX+1.5,4.6,-11],32));
  kt.add(rb(5.9,.2,1.2,wd,[KX,8.6,-11.8],.05));['#c9d2dc','#e8c25a','#c9d2dc','#d3202c','#c9d2dc'].forEach((c,i)=>kt.add(cyl(.42,.42,1.0,mat(c,{metalness:.35,roughness:.35}),[KX-2.2+i*1.1,9.22,-11.8],26),cyl(.45,.45,.16,'#8d97a3',[KX-2.2+i*1.1,9.78,-11.8],26)));
  const sh=mesh(new THREE.CylinderGeometry(.25,.95,.8,30,1,true),mat('#d3202c',{side:THREE.DoubleSide}),[KX,12.1,-8]);kt.add(sh,cap(.03,2.6,mat('#1b1c22'),[KX,13.7,-8]));X.bulb=mesh(lo,basic('#ffe2a0',2),[KX,11.8,-8],[.3,.34,.3]);X.bulb.castShadow=false;kt.add(X.bulb);
  // ---- front door with a barred window
  const lf=X.leaf=new THREE.Group();lf.position.set(DX+OW-.08,0,WZ-.3);g.add(lf);const W=OW*2-.18,H=OH-.12,ds=new THREE.Shape();ds.moveTo(-W,0.06);ds.lineTo(0,.06);ds.lineTo(0,H);ds.lineTo(-W,H);ds.closePath();const hw=1.32,h0=6.35,h1=9.75,mx=-W/2,hp=new THREE.Path();hp.moveTo(mx-hw,h0);hp.lineTo(mx-hw,h1);hp.lineTo(mx+hw,h1);hp.lineTo(mx+hw,h0);hp.closePath();ds.holes.push(hp);
  const dg=new THREE.ExtrudeGeometry(ds,{depth:.26,bevelEnabled:false});dg.translate(0,0,-.13);const dw=mat('#7a3f1d',{roughness:.6}),d2=mat('#94552c',{roughness:.6});lf.add(mesh(dg,dw));
  for(const y of[1.55,4.25])lf.add(rb(2.5,2.1,.34,d2,[mx,y,0],.08));for(const[w,h,x,y]of[[hw*2+.3,.16,mx,h0],[hw*2+.3,.16,mx,h1],[.16,h1-h0,mx-hw,(h0+h1)/2],[.16,h1-h0,mx+hw,(h0+h1)/2]])lf.add(rb(w,h,.36,d2,[x,y,0],.04));
  const ir=mat('#8d99ad',{metalness:.5,roughness:.4});X.bars=[-.86,.86].map(x=>{const b=cap(.055,h1-h0-.1,ir,[mx+x,(h0+h1)/2,0]);lf.add(b);return b});
  lf.add(rb(.9,.2,.2,ir,[-W+.5,5.55,.24],.05),mesh(new THREE.TorusGeometry(.2,.05,8,22),ir,[-W+.42,4.9,.24]));
  X.doorTo=a=>{lf.rotation.y=a};X.win=new V(DX,(h0+h1)/2,WZ-.3);
  // ---- the storm outside
  const o=X.out=new THREE.Group();g.add(o);X.sky=basic('#ffffff',1,{map:tex(256,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#101a4a');q.addColorStop(.6,'#2a3a86');q.addColorStop(1,'#46539e');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='rgba(12,16,52,.55)';for(let i=0;i<26;i++){c.beginPath();c.ellipse(rnd()*w,rnd()*h*.6,26+rnd()*34,9+rnd()*10,0,0,7);c.fill()}})});
  o.add(plane(46,30,X.sky,[DX+2,13,-24]),plane(46,22,mat('#26306a',{roughness:1}),[DX+2,-.02,-15.2],[-PI/2,0,0]),rb(40,4.4,.6,'#2c3672',[DX,2.2,-15],.05));for(const x of[-1,1])o.add(rb(1,5.0,1,'#38448a',[DX+1+x*2.6,2.5,-14.9],.08),mesh(lo,basic('#ffd98a',1.5),[DX+1+x*2.6,5.35,-14.9],[.42,.42,.42]));      // lamps stay below the window, or one of them looks like a flame on her thumb
  for(const[x,y,z,q]of[[-4,8.5,-18,3.6],[-1,7,-19,3],[9,9,-18.5,4.2],[13,7.5,-18,3.4]])o.add(mesh(S,basic('#0f1740'),[DX+x,y,z],[q,q*.95,q*.5]));
  const nR=260,rg=new THREE.BoxGeometry(.03,1.1,.03),R=X.rain=new THREE.InstancedMesh(rg,basic('#a9c8ff',1.15,{transparent:true,opacity:.62,depthWrite:false}),nR),Dn=Array.from({length:nR},()=>({x:rnd(),y:rnd(),z:rnd(),v:.8+.5*rnd()})),ob=new THREE.Object3D();R.frustumCulled=false;o.add(R);
  X.rainTo=(t,x0=.7,x1=11,z0=-5.6,z1=-13)=>{Dn.forEach((d,i)=>{const y=((d.y*15-t*26*d.v)%15+15)%15;ob.position.set(lerp(x0,x1,d.x)-y*.06,y,lerp(z0,z1,d.z));ob.rotation.z=.06;ob.updateMatrix();R.setMatrixAt(i,ob.matrix)});R.instanceMatrix.needsUpdate=true};X.rainTo(0);
  const bm=basic('#e6f0ff',3.2),bt=X.bolt=new THREE.Group();let px=1.2,py=24;for(let i=0;i<9;i++){const nx=px+(rnd()-.5)*2.4,ny=py-2.0,l=Math.hypot(nx-px,ny-py),q=mesh(new THREE.BoxGeometry(.22*(1-i*.07),l*1.06,.08),bm,[(px+nx)/2,(py+ny)/2,0]);q.rotation.z=Math.atan2(nx-px,py-ny);q.castShadow=false;bt.add(q);if(i===4){const e=mesh(new THREE.BoxGeometry(.1,3,.06),bm,[nx+.8,ny-1,0]);e.rotation.z=.6;e.castShadow=false;bt.add(e)}px=nx;py=ny}bt.position.set(DX+2.6,0,-22);bt.visible=false;o.add(bt);
  X.flash=k=>{X.sky.color.setRGB(1+2.2*k,1+2.3*k,1+2.6*k);bt.visible=k>.25};
  X.reset=()=>{X.doorTo(0);X.flash(0);X.tube.material.color.copy(col('#f2fbff',1.5));X.bulb.material.color.copy(col('#ffe2a0',2));X.cooker.rotation.z=0};return X}

// ---------- the phone. Its screen shows a live picture of the call
export function makePhone(map){
  const g=new THREE.Group(),X={g};g.add(slab(1.2,2.3,.16,.24,mat('#18b06a',{roughness:.45}),[0,0,0]),slab(.5,.5,.08,.13,mat('#0d7d49'),[-.28,.78,-.1]));for(const[x,y]of[[-.4,.9],[-.16,.9],[-.4,.66]]){const l=mesh(new THREE.CylinderGeometry(.085,.085,.05,20),mat('#10151c',{roughness:.2}),[x,y,-.15]);l.rotation.x=PI/2;g.add(l)}
  const sm_=X.screen=new THREE.MeshBasicMaterial({map});X.pic=decal(1.08,2.16,.2,sm_,[0,0,.085]);g.add(X.pic);
  const ui=tex(540,1080,c=>{const q=c.createLinearGradient(0,0,0,250);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,540,250);c.textAlign='center';
    const z=c.createLinearGradient(0,820,0,1080);z.addColorStop(0,'rgba(0,0,0,0)');z.addColorStop(1,'rgba(0,0,0,.65)');c.fillStyle=z;c.fillRect(0,820,540,260);for(const[x,f]of[[130,'rgba(255,255,255,.28)'],[270,'#ff3040'],[410,'rgba(255,255,255,.28)']]){c.fillStyle=f;c.beginPath();c.arc(x,960,56,0,7);c.fill()}c.fillStyle='#fff';c.save();c.translate(270,972);c.rotate(2.36);c.lineWidth=17;c.lineCap='round';c.strokeStyle='#fff';c.beginPath();c.arc(20,20,40,PI*1.02,PI*1.48);c.stroke();c.restore();c.font='54px "Noto Color Emoji"';c.fillText('🎤',130,980);c.fillText('📷',410,980)});
  X.ui=decal(1.08,2.16,.2,new THREE.MeshBasicMaterial({map:ui,transparent:true,depthWrite:false}),[0,0,.092]);X.ui.renderOrder=2;g.add(X.ui);
  const nm=tex(540,1080,c=>{c.fillStyle='#fff';c.textAlign='center';c.font='800 74px Inter';c.fillText('MUMMY ❤️',270,120);c.font='600 40px Inter';c.fillStyle='#8dffb8';c.fillText('Video call',270,178)});X.name=decal(1.08,2.16,.2,new THREE.MeshBasicMaterial({map:nm,transparent:true,depthWrite:false}),[0,0,.096]);X.name.renderOrder=3;g.add(X.name);
  X.halo=plane(5,5,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,map:tex(128,128,c=>{const q=c.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(150,255,215,1)');q.addColorStop(.35,'rgba(60,220,170,.42)');q.addColorStop(1,'rgba(10,120,90,0)');c.fillStyle=q;c.fillRect(0,0,128,128)})}),[0,0,.2]);X.halo.receiveShadow=false;X.halo.renderOrder=5;g.add(X.halo);return X}

// ---------- the other end of the call: "market", with our own clock and photo on the wall
export function makeCall(mum,photo){
  const sc=new THREE.Scene(),X={sc};sc.background=new THREE.Color(WALL);sc.add(plane(30,30,mat(WALL,{roughness:.95}),[0,8,-3]),plane(30,3.1,mat(DADO,{roughness:.95}),[0,1.6,-2.97]));
  const c=X.clock=makeClock(.92);c.position.set(-1.55,10.35,-2.8);const p=makePhoto(photo,.78);p.position.set(1.75,10.3,-2.85);p.rotation.z=.04;sc.add(c,p,mum.g);
  const h=new THREE.HemisphereLight('#e4e9ff','#a08a9a',.72),k=new THREE.DirectionalLight('#ffeeda',1.55);k.position.set(-4,14,12);sc.add(h,k,k.target);k.target.position.set(0,7,0);X.key=k;X.hemi=h;
  X.cam=new THREE.PerspectiveCamera(36,.5,.1,60);X.look=(x,y,z,tx=0,ty=8,tz=0,roll=0,asp=.5,fov=36)=>{const q=X.cam;q.aspect=asp;q.fov=fov;q.position.set(x,y,z);q.up.set(0,1,0);q.lookAt(tx,ty,tz);q.rotateZ(roll);q.updateProjectionMatrix();q.updateMatrixWorld()};X.look(0,8.2,8);return X}

// ---------- small things
export function makeProps(){const g=new THREE.Group(),X={g};
  // rolling pin
  const wd=mat('#c98645',{roughness:.6}),bl=X.belan=new THREE.Group();bl.add(cyl(.2,.2,1.5,wd,[0,.55,0],22),cyl(.085,.085,.5,mat('#9a5f30'),[0,-.4,0],14),cyl(.085,.085,.4,mat('#9a5f30'),[0,1.45,0],14),mesh(lo,mat('#9a5f30'),[0,1.68,0],[.12,.12,.12]));bl.visible=false;g.add(bl);
  // a big bunch of keys: so why does she knock?
  const gd=mat('#ffc83a',{roughness:.3,metalness:.4,emissive:'#6b4300',emissiveIntensity:.35}),ks=X.keys=new THREE.Group();ks.add(mesh(new THREE.TorusGeometry(.26,.045,10,30),gd,[0,-.22,0]));X.key=[-.5,-.12,.28,.62].map((a,i)=>{const k=new THREE.Group();k.position.set(sin(a)*.25,-.22-cos(a)*.25,0);k.add(mesh(new THREE.TorusGeometry(.13,.045,8,22),gd,[0,-.12,0]),rb(.075,.62,.06,gd,[0,-.52,0],.02),rb(.2,.09,.06,gd,[.09,-.76,0],.02),rb(.16,.09,.06,gd,[.08,-.6,0],.02));k.userData.a=a*.7;k.rotation.z=a*.7;ks.add(k);return k});ks.visible=false;g.add(ks);
  X.jingle=(t,k=1)=>X.key.forEach((q,i)=>q.rotation.z=q.userData.a+k*.35*sin(t*(17+i*3)+i*2));
  // stars round a dizzy head
  const ss=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2-PI/2,r=i%2?.45:1;ss[i?'lineTo':'moveTo'](cos(a)*r,-sin(a)*r)}ss.closePath();const sg=new THREE.ExtrudeGeometry(ss,{depth:.3,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2});sg.translate(0,0,-.15);const sy=mat('#ffd23f',{roughness:.5,emissive:'#ffb400',emissiveIntensity:.35});
  X.stars=Array.from({length:6},(_,i)=>{const m=mesh(sg,sy);m.visible=false;g.add(m);return m});X.dizzy=(p,t,k,R=1.55)=>X.stars.forEach((m,i)=>{m.visible=k>.02;const a=t*5.2+i/6*PI*2;m.position.set(p.x+cos(a)*R,p.y+.16*sin(a*2+1),p.z+sin(a)*R*.8);m.rotation.set(0,t*4+i,.3*sin(t*5+i));m.scale.setScalar(max(.01,.24*k))});
  // drops of sweat
  const dg=new THREE.SphereGeometry(1,16,12);{const p=dg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>0){const k=1-y*.75;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);p.setY(i,y*1.7)}}dg.computeVertexNormals()}const dm=mat('#8fd8ff',{roughness:.15,emissive:'#2a7fd0',emissiveIntensity:.35});
  X.drops=Array.from({length:8},()=>{const m=mesh(dg,dm);m.visible=false;g.add(m);return m});X.sweat=(P,t,k)=>X.drops.forEach((m,i)=>{const q=((t*1.5+i*.31)%1),a=(i%2?1:-1)*(.75+.1*(i%3));m.visible=k>0&&q<.85;P.head.updateWorldMatrix(true,false);const p=P.head.localToWorld(new V(a*(1.0+.75*q),.62+.75*q-1.7*q*q,.45));m.position.copy(p);m.rotation.z=-a*(1.1-1.9*q);m.scale.setScalar(max(.01,.095*k*(1-q*.5)))});
  // ring that spreads from a sound, soft smoke
  X.rings=[0,1,2,3].map(()=>{const m=mesh(new THREE.RingGeometry(.88,1,56),new THREE.MeshBasicMaterial({color:col('#fff6c4',1.7),transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=false;m.visible=false;m.renderOrder=8;g.add(m);return m});
  X.pulse=(i,p,q,R,cam,c='#fff6c4')=>{const m=X.rings[i];m.visible=q>0&&q<1;if(!m.visible)return;m.material.color.copy(col(c,1.6));m.position.copy(p);m.quaternion.copy(cam.quaternion);m.scale.setScalar(.2+R*(1-(1-q)**3));m.material.opacity=(1-q)*.85};
  const st=tex(128,128,c=>{for(const[x,y,r]of[[64,70,46],[42,56,30],[86,54,32],[62,40,30],[84,82,28],[42,84,28]]){const q=c.createRadialGradient(x,y,r*.25,x,y,r);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.7,'rgba(255,255,255,.6)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill()}});
  X.puff=Array.from({length:30},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:st,color:'#fff',transparent:true,opacity:.8,depthWrite:false}));m.visible=false;m.userData={a:rnd()*PI*2,h:rnd(),s:.9+rnd()*.9,p:rnd()};g.add(m);return m});
  X.dust=(p,q,R=3,n=18,c='#ffffff',o=0,rise=.42)=>X.puff.forEach((m,i)=>{if(i<o||i>=o+n||!(q>0&&q<1))return;const d=m.userData,e=1-(1-q)**3;m.visible=true;m.material.color.set(c);m.position.set(p.x+cos(d.a)*R*e*(.4+.6*d.p),p.y+d.h*R*rise*e+q*.5,p.z+sin(d.a)*R*e*(.4+.6*d.p));m.scale.setScalar(d.s*(.5+R*.34*e));m.material.opacity=.85*(1-q**2);m.material.rotation=d.a});
  X.steam=(p,t,n=8,o=22,h=3,k=1)=>X.puff.forEach((m,i)=>{if(i<o||i>=o+n)return;const d=m.userData,q=(t*1.3+d.p)%1;m.visible=true;m.material.color.set('#ffffff');m.position.set(p.x+cos(d.a)*(.08+.5*q),p.y+h*q,p.z+sin(d.a)*.4*q);m.scale.setScalar(.25+1.1*q);m.material.opacity=.5*(1-q)*k;m.material.rotation=d.a+t});
  X.reset=()=>{for(const m of[bl,ks,...X.stars,...X.drops,...X.rings,...X.puff])m.visible=false};return X}
