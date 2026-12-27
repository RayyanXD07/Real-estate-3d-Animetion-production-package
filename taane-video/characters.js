// Mummy, the boy (button eyes, a head that opens, a mouth full of dahi), the dahi pot, the donkey he turns into, his brain on four legs, and a cow.
// Flat, matte style, built from simple shapes.
import * as THREE from 'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';import{mergeVertices}from'three/addons/utils/BufferGeometryUtils.js';
const V=THREE.Vector3,lerp=(a,b,t)=>a+(b-a)*t,cl=x=>Math.max(0,Math.min(1,x)),R=[1,1.03,.96],PI=Math.PI,{sin,cos,abs,sqrt,max,min}=Math;
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
export const mesh=(g,m,p,s)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);if(s)x.scale.set(...s);x.castShadow=x.receiveShadow=true;return x};
export const S=new THREE.SphereGeometry(1,40,28),lo=new THREE.SphereGeometry(1,30,20);
export const cap=(r,l,m,p,rot)=>{const x=mesh(new THREE.CapsuleGeometry(r,l,8,18),m,p);if(rot)x.rotation.set(...rot);return x};
export const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [c.getContext('2d'),t]};
const surfZ=(x,y,k=1)=>R[2]*k*sqrt(max(0,1-(x/(R[0]*k))**2-(y/(R[1]*k))**2));
// a clay pot full of dahi, chalk pattern and all: "DAHI" stands on its belly
export function makePot(){
  const g=new THREE.Group(),pts=new THREE.SplineCurve([[.02,-.46],[.2,-.455],[.36,-.36],[.455,-.17],[.465,.02],[.4,.18],[.33,.27],[.335,.33],[.41,.37],[.415,.42],[.36,.43],[.32,.36]].map(p=>new THREE.Vector2(...p))).getSpacedPoints(36);
  const [q,tx]=canvasTex(1024,512);q.fillStyle='#b4582c';q.fillRect(0,0,1024,512);q.fillStyle='#8f4220';q.fillRect(0,0,1024,96);q.strokeStyle=q.fillStyle='#f3ead6';q.lineWidth=9;for(const y of[166,322]){q.beginPath();q.moveTo(0,y);q.lineTo(1024,y);q.stroke()}for(let i=0;i<32;i++){q.beginPath();q.arc(16+i*32,140,7,0,7);q.arc(16+i*32,348,7,0,7);q.fill()}
  q.font='900 124px Inter';q.textAlign='center';q.textBaseline='middle';q.fillText('DAHI',512,249);
  g.add(mesh(new THREE.LatheGeometry(pts,48,PI,PI*2),new THREE.MeshStandardMaterial({map:tx,roughness:.82,side:THREE.DoubleSide})));
  const wh=mat('#ebe5d5',{roughness:.5}),c=new THREE.Group();c.position.y=.37;g.add(c);c.add(mesh(S,wh,[0,0,0],[.36,.15,.36]),mesh(lo,wh,[.03,.12,0],[.2,.09,.2]),mesh(lo,wh,[-.02,.2,.02],[.1,.08,.1]));
  // red chilli and coriander on top
  const rd=mat('#c5381c'),gn=mat('#3f8f3a');for(let i=0;i<13;i++){const a=i*2.4,d=.07+.02*i*.75,x=d*cos(a),z=d*sin(a),y=.15*sqrt(max(0,1-(d/.36)**2))+(d<.2?.03:0);c.add(mesh(lo,i%3?rd:gn,[x,y+.012,z],[i%3?.02:.034,.012,i%3?.02:.022]))}
  // one fat blob runs over the rim
  g.add(mesh(lo,wh,[-.27,.36,.27],[.12,.1,.12]),mesh(lo,wh,[-.31,.24,.31],[.075,.15,.06]));
  // j: how much the dahi wobbles
  g.userData.wob=(j=0)=>c.scale.set(1-.12*j,1+.55*j,1-.12*j);return g}
// a patch that hugs the front of the head
function patch(x0,x1,y0,y1,tex,k){const g=new THREE.PlaneGeometry(1,1,28,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),y=lerp(y0,y1,p.getY(i)+.5);p.setXYZ(i,x,y,surfZ(x,y,k))}
  g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.7,depthWrite:false}))}
// cut a shape with a flat plane at height y: [part above, part below]
function slice(geo,M,y0){const g=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(M),p=g.attributes.position,n=g.attributes.normal,O=[{p:[],n:[]},{p:[],n:[]}];
  for(let i=0;i<p.count;i+=3){const T=[0,1,2].map(k=>({p:new V().fromBufferAttribute(p,i+k),n:new V().fromBufferAttribute(n,i+k)}));
    O.forEach((o,j)=>{const s=j?-1:1,L=[];for(let k=0;k<3;k++){const a=T[k],b=T[(k+1)%3],da=(a.p.y-y0)*s,db=(b.p.y-y0)*s;if(da>=0)L.push(a);if(da*db<0){const t=da/(da-db);L.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize()})}}
      for(let k=1;k+1<L.length;k++)for(const q of[L[0],L[k],L[k+1]]){o.p.push(q.p.x,q.p.y,q.p.z);o.n.push(q.n.x,q.n.y,q.n.z)}})}
  return O.map(o=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));return q})}

function drawMouth(c,{open=0,wide=1,smile=0,teeth=1}){
  const N=512;c.clearRect(0,0,N,N);const cx=N/2,W=lerp(112,140,min(1,open*1.6))*wide,H=open*158,s=smile*42;c.lineCap='round';
  if(H<12){c.strokeStyle='#2c0c0c';c.lineWidth=15;c.beginPath();c.moveTo(cx-W*.85,190-s*.6);c.quadraticCurveTo(cx,190+s*1.3,cx+W*.85,190-s*.6);c.stroke();return}
  const y=118+H,path=()=>{c.beginPath();c.moveTo(cx-W,y-s*.5);c.bezierCurveTo(cx-W,y-H*1.25+max(0,s)*.9,cx+W,y-H*1.25+max(0,s)*.9,cx+W,y-s*.5);c.bezierCurveTo(cx+W,y+H*1.3,cx-W,y+H*1.3,cx-W,y-s*.5);c.closePath()};
  path();c.fillStyle='#2b060a';c.fill();c.save();path();c.clip();
  c.fillStyle='#e0557c';c.beginPath();c.ellipse(cx,y+H*.98,W*.66,H*.42,0,0,7);c.fill();
  if(teeth){const g=c.createLinearGradient(0,y-H,0,y-H*.2);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d5d9e0');c.fillStyle=g;
  const ty=y-H*.56+max(0,s)*.25;c.beginPath();c.moveTo(cx-W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty-H*.42,cx+W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty+H*.62,cx-W*.9,ty+H*.1-s*.3);c.fill();}
  c.restore()}

// ---------- a shirt button, sewn on with a cross of thread
export function makeButton(c,rim,thread,r=.4){const g=new THREE.Group(),m=mat(c,{roughness:.42}),k=mat(rim,{roughness:.45}),dk=mat('#1a0d12',{roughness:.9});
  const sh=new THREE.Shape();sh.absarc(0,0,.8,0,PI*2);for(const[x,y]of[[-.24,.24],[.24,.24],[-.24,-.24],[.24,-.24]]){const h=new THREE.Path();h.absarc(x,y,.125,0,PI*2,true);sh.holes.push(h)}
  const d=mesh(new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:26}),m,[0,0,-.02]);g.add(d);const ring=mesh(new THREE.TorusGeometry(.83,.17,14,44),k,[0,0,.05]);g.add(ring);const bk=mesh(new THREE.CircleGeometry(.8,32),dk,[0,0,-.015]);g.add(bk);
  const th=mat(thread,{roughness:.8});for(const a of[1,-1]){const q=mesh(new THREE.CapsuleGeometry(.062,.62,6,10),th,[0,0,.16]);q.rotation.z=a*PI/4;g.add(q)}g.scale.setScalar(r);return g}

const CUT=.7,LID=[0,CUT,-.7];
function makeHead({skin,mum}){
  const g=new THREE.Group(),sk=mat(skin),blk=mat('#0f0d0c',{roughness:.55}),X={},browM=X.browM=mat('#0f0d0c',{roughness:.6});
  const skull=X.skull=mesh(S,sk,[0,0,0],R);g.add(skull);
  for(const x of[-1,1])g.add(mesh(lo,sk,[x*1.0,-.08,-.04],[.11,.19,.11]));
  g.add(X.nose=mesh(lo,sk,[0,-.2,surfZ(0,-.2)+.04],[.145,.14,.13]));
  const [bc,bt]=canvasTex(128,128);bc.fillStyle='rgba(240,120,98,.42)';bc.beginPath();bc.ellipse(64,64,56,56,0,0,7);bc.fill();
  for(const x of[-1,1])g.add(patch(x*.58-.17,x*.58+.17,-.52,-.33,bt,1.004));
  const [mc,mt]=canvasTex(512,512);const mouth=X.mouth=patch(-.52,.52,-.97,-.2,mt,1.012);mouth.renderOrder=2;g.add(mouth);
  const eyes=[-1,1].map(sd=>{
    const e=new THREE.Group(),x=sd*.375,y=.06;e.position.set(x,y,surfZ(x,y)-.02);e.rotation.set(-.05,sd*.13,0);g.add(e);
    e.add(mesh(lo,sk,[0,-.015,-.05],[.3,.375,.13]));
    e.add(mesh(lo,mat('#ffffff',{roughness:.3}),[0,0,0],[.25,.325,.13]));
    const iris=mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshBasicMaterial({color:'#200f09'}),null,[.165,.205,.055]);e.add(iris);iris.castShadow=false;
    const w=new THREE.MeshBasicMaterial({color:'#ffffff'});const h1=mesh(lo,w,null,[.048,.057,.018]),h2=mesh(lo,w,null,[.02,.026,.012]);h1.castShadow=h2.castShadow=false;e.add(h1,h2);
    const lp=new THREE.Group();lp.scale.set(.275,.352,.19);e.add(lp);const lid=new THREE.Group();lp.add(lid);
    lid.add(mesh(new THREE.SphereGeometry(1,30,16,0,PI*2,0,PI/2),mat(skin,{side:THREE.DoubleSide})));
    const lash=mesh(new THREE.TorusGeometry(1.03,mum?.08:.045,8,32,PI),blk);lash.rotation.x=PI/2;lid.add(lash);
    if(mum){const f=mesh(new THREE.CapsuleGeometry(.075,.24,6,10),blk,[sd*1.1,.06,.05]);f.rotation.z=-sd*.95;lid.add(f)}
    const br=new THREE.Group();g.add(br);const c=mesh(new THREE.CapsuleGeometry(.047,.3,6,12),browM);c.rotation.z=PI/2;br.add(c);
    return{sd,g:e,iris,h1,h2,lid,br}});X.eyes=eyes;
  if(!mum){
    const c=X.cap=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.37),blk,[0,.03,-.02],[1.02,1.0,1.02]);c.rotation.x=-.2;g.add(c);
    const spikes=()=>{const sp=new THREE.Group();for(let i=0;i<7;i++){const a=lerp(-.85,.85,i/6),k=mesh(new THREE.ConeGeometry(.055,.17,9),blk);
      const d=new V(sin(a)*.62,.86,cos(a)*.42).normalize();k.position.copy(d.clone().multiplyScalar(1.1));k.quaternion.setFromUnitVectors(new V(0,1,0),d.add(new V(0,.1,.35)).normalize());sp.add(k)}return sp};
    X.spikes=spikes();g.add(X.spikes);
    // the same head, cut open: the lower part stays, the hair is a lid with its hinge at the back
    c.updateMatrix();skull.updateMatrix();const op=X.open=new THREE.Group();op.visible=false;g.add(op);const lid=X.lid=new THREE.Group();lid.position.set(...LID);op.add(lid);const up=new THREE.Group();up.position.set(0,-LID[1],-LID[2]);lid.add(up);
    const dbl=c=>mat(c,{side:THREE.DoubleSide}),[su,sd]=slice(skull.geometry,skull.matrix,CUT),[cu,cd]=slice(c.geometry,c.matrix,CUT);op.add(mesh(sd,dbl(skin)),mesh(cd,dbl('#0f0d0c')));up.add(mesh(su,dbl(skin)),mesh(cu,dbl('#0f0d0c')),spikes());
    const r=sqrt(1-(CUT/1.03)**2),pk=mat('#c85a72',{roughness:.7}),dk=mat('#5a1526',{roughness:.9,side:THREE.DoubleSide}),rim=(G,y)=>{const t=mesh(new THREE.TorusGeometry(r*1.0,.055,10,44),pk,[0,y,-.01],[1,.96,1]);t.rotation.x=PI/2;G.add(t)};rim(op,CUT);rim(up,CUT+.02);
    const bowl=mesh(new THREE.SphereGeometry(r*.99,36,16,0,PI*2,PI/2,PI/2),dk,[0,CUT,-.01],[1,.8,.96]);op.add(bowl);const pl=mesh(new THREE.CircleGeometry(r*.98,36),dk,[0,CUT+.03,-.01]);pl.rotation.x=PI/2;up.add(pl);
    for(const x of[-1,1])op.add(cap(.05,.13,mat('#c9ced6',{metalness:.5,roughness:.35}),[x*.2,CUT,-.76],[0,0,PI/2]));
    // "TO-LET" board in the empty skull, like on every second house
    const tl=X.tolet=new THREE.Group();tl.position.set(0,CUT-.16,.06);op.add(tl);const [q,qt]=canvasTex(360,190);q.fillStyle='#dccb9c';q.fillRect(0,0,360,190);q.strokeStyle='#a30812';q.lineWidth=16;q.strokeRect(9,9,342,172);q.fillStyle='#a30812';q.font='900 88px Inter';q.textAlign='center';q.textBaseline='middle';q.fillText('TO-LET',180,100);
    const bm=mat('#fffdf4'),bd=mesh(new THREE.BoxGeometry(1.04,.55,.05),[bm,bm,bm,bm,new THREE.MeshStandardMaterial({map:qt,roughness:.8}),bm],[0,.62,0]);tl.add(bd,cap(.03,.4,mat('#9a6a3a'),[0,.16,-.03]));tl.visible=false;
    // k: 0 shut, 1 wide open
    X.lidTo=(k,on=true)=>{op.visible=on;skull.visible=c.visible=X.spikes.visible=!on;lid.rotation.x=-1.95*k};
    // buttons instead of eyes
    X.btn=[makeButton('#e5262f','#ff6a5c','#fff3d8',.43),makeButton('#1f7fe0','#6db8ff','#fff3d8',.36)].map((b,i)=>{const x=(i?1:-1)*.385,y=.07;b.position.set(x,y,surfZ(x,y)+.03);b.rotation.set(-.06,(i?1:-1)*.3,0);b.visible=false;g.add(b);b.userData.p=b.position.clone();b.userData.s=b.scale.x;return b});
    X.eyesOn=v=>eyes.forEach(e=>e.g.visible=v);
    // cheeks full of dahi, and the dahi itself
    X.puff=[-1,1].map(x=>{const q=mesh(lo,sk,[x*.6,-.4,.52]);q.visible=false;g.add(q);return q});X.puffTo=k=>X.puff.forEach(q=>{q.visible=k>.02;q.scale.set(.4*k,.36*k,.4*k)});
    const lip=X.lip=mesh(new THREE.TorusGeometry(.43,.075,12,40),mat('#c98a63',{roughness:.7}),[0,-.68,.74],[1,.86,.7]);lip.rotation.x=.42;lip.visible=false;g.add(lip);const gap=mesh(new THREE.CircleGeometry(.43,36),mat('#2b060a',{roughness:.9}),[0,0,.02]);gap.castShadow=false;lip.add(gap);const dh=X.dahi=makePot();dh.position.set(0,-.74,1.0);dh.rotation.x=.52;dh.visible=false;g.add(dh);X.dahiTo=(k,j=0)=>{dh.visible=lip.visible=k>.02;dh.scale.setScalar(max(.01,.82*k));dh.position.z=lerp(.55,1.0,cl(k));dh.userData.wob(j)};
    // the tenant: the pot moves into the empty head (dimaag ka dahi)
    const hp=X.pot=makePot();hp.position.set(0,CUT+.2,.02);hp.scale.setScalar(.92);hp.rotation.set(.2,0,-.08);hp.visible=false;op.add(hp)
  }else{
    const c=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.45),blk,[0,.04,-.06],[1.02,1.03,1.02]);c.rotation.x=-.5;g.add(c);
    X.locks=[-1,1].map(x=>{
      const sw=mesh(lo,blk,[x*.5,.8,.42],[.6,.2,.27]);sw.rotation.set(.3,x*.42,-x*.56);g.add(sw);
      const q=new THREE.Group();q.position.set(x*1.0,.2,-.06);const lock=mesh(new THREE.CapsuleGeometry(.235,1.55,8,20),blk,[x*.02,-.8,0]);lock.rotation.z=x*.08;q.add(lock);g.add(q);return q});
    g.add(mesh(new THREE.CapsuleGeometry(.6,1.0,8,24),blk,[0,-.6,-.62],[1.5,1,.55]));
    const b=mesh(new THREE.CylinderGeometry(.1,.1,.03,24),new THREE.MeshBasicMaterial({color:'#dc0d18'}),[0,.76,.73]);b.rotation.x=PI/2-.55;g.add(b);
    // glasses: 0 = parked on the hair, 1 = on the nose
    const gl=X.glasses=new THREE.Group(),fm=mat('#17120f',{roughness:.35}),lens=new THREE.MeshBasicMaterial({color:'#e8f6ff',transparent:true,opacity:.045,depthWrite:false});g.add(gl);
    for(const x of[-1,1]){gl.add(mesh(new THREE.TorusGeometry(.345,.036,12,44),fm,[x*.385,0,0]));const l=mesh(new THREE.CircleGeometry(.34,32),lens,[x*.385,0,0]);l.castShadow=false;l.renderOrder=3;gl.add(l);gl.add(cap(.03,.95,fm,[x*.8,.03,-.5],[PI/2,0,x*.16]))}
    gl.add(mesh(new THREE.TorusGeometry(.075,.032,8,16,PI),fm,[0,.02,0]));
    X.glassesTo=k=>{gl.position.set(0,lerp(1.13,-.02,k),lerp(.42,1.1,k)+.35*sin(k*PI));gl.rotation.x=lerp(-.95,.06,k)};X.glassesTo(0);
    // rupee signs in her eyes
    X.rs=[-1,1].map(sd=>{const [c,t]=canvasTex(160,200);c.fillStyle='#04542a';c.font='900 200px Inter';c.textAlign='center';c.textBaseline='middle';c.fillText('₹',80,106);const m=mesh(new THREE.PlaneGeometry(.44,.55),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),[sd*.375,.06,surfZ(.375,.06)+.135]);m.rotation.set(-.05,sd*.13,0);m.castShadow=false;m.renderOrder=4;m.visible=false;g.add(m);return m});
    X.greed=k=>{X.rs.forEach(m=>{m.visible=k>0;m.scale.setScalar(max(.01,k))});eyes.forEach(e=>e.iris.visible=e.h1.visible=e.h2.visible=k<=0)}}
  let last='';X.face=p=>{const{lookX=0,lookY=0,lid=.05,brow=0,browY=0,wink=0,teeth=1}=p,id=[p.open,p.wide,p.smile,teeth].join();if(id!==last){drawMouth(mc,p);mt.needsUpdate=true;last=id}
    for(const e of eyes){const ix=lookX*.075-e.sd*.018,iy=lookY*.095,z=(x,y)=>.13*sqrt(max(.05,1-(x/.25)**2-(y/.325)**2)),big=p.pupil||1,l=max(lid,e.sd>0?wink:0);
      e.iris.scale.set(.165*big,.205*big,.055);e.iris.position.set(ix,iy,z(ix,iy)-.018);e.iris.rotation.set(-iy*1.2,ix*1.4,0);
      const hb=min(1,big);e.h1.scale.set(.048*hb,.057*hb,.018);e.h2.scale.set(.02*hb,.026*hb,.012);e.h1.position.set(ix+.055*hb,iy+.095*hb,z(ix+.055,iy+.095)+.04);e.h2.position.set(ix-.05*hb,iy-.09*hb,z(ix-.05,iy-.09)+.04);
      e.lid.rotation.x=lerp(-1.3,1.45,l);e.h1.visible=l<.42;e.h2.visible=l<.75;
      const bx=e.sd*.385,by=.54+browY*.09;e.br.position.set(bx,by,surfZ(bx,by)+.05);e.br.rotation.set(-.4,e.sd*.35,e.sd*brow)}};
  X.face({});g.userData=X;return g}

const limb=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())};
function hand(skin,sd){const g=new THREE.Group(),m=mat(skin);g.add(mesh(S,m,[0,0,0],[.17,.09,.19]));
  const fs=[0,1,2,3].map(i=>{const p=new THREE.Group();p.position.set(-.115+i*.077,0,.14);const f=mesh(new THREE.CapsuleGeometry(.048,.15,6,12),m,[0,0,.09]);f.rotation.x=PI/2;p.add(f);g.add(p);return p});
  const t=mesh(new THREE.CapsuleGeometry(.05,.12,6,12),m,[.19,0,.07]);t.rotation.set(1.2,0,-.7);g.add(t);g.scale.x=sd;
  g.userData.pose=(curl=.15,point=curl,mid=curl,fold=0)=>{t.position.set(lerp(.19,.05,fold),-.13*fold,lerp(.07,.13,fold));t.rotation.set(1.2*(1-fold),0,lerp(-.7,1.45,fold));fs.forEach((p,i)=>{p.rotation.x=(i===3?point:i===2?mid:curl)*1.9;p.rotation.y=i>1&&mid<curl-.3?(i===3?.2:-.12):0})};g.userData.pose();return g}
export function chappal(){const g=new THREE.Group();g.add(mesh(S,mat('#f3f0e6'),[0,0,.02],[.21,.045,.42]),mesh(S,mat('#1f6fd0'),[0,-.04,.02],[.215,.04,.425]));for(const x of[-1,1])g.add(cap(.03,.26,mat('#1f6fd0'),[x*.09,.1,.14],[1.0,0,x*.55]));return g}

function limbs(g,sd,{L,r,root,m,end,pole0}){
  const u=mesh(new THREE.CapsuleGeometry(r,L-.1,10,24),m),f=mesh(new THREE.CapsuleGeometry(r*.86,L-.1,10,24),m),j=mesh(S,m,null,[r*1.2,r*1.2,r*1.2]);g.add(u,f,end,j);const J={s:new V(),e:new V(),t:new V()};
  return{end,J,u,f,j,pose:end.userData.pose,to(x,y,z,pole=pole0,rot=[0,0,0]){const s=new V(...root),t=new V(x,y,z),D=t.clone().sub(s);const d=max(.15,min(D.length(),2*L-.02));D.normalize();t.copy(s).addScaledVector(D,d);
    const p=new V(...pole);p.addScaledVector(D,-p.dot(D)).normalize();const e=s.clone().addScaledVector(D,d/2).addScaledVector(p,sqrt(max(0,L*L-d*d/4)));
    limb(u,s,e);limb(f,e,t);j.position.copy(s);end.position.copy(t).addScaledVector(t.clone().sub(e).normalize(),end.userData.off??.2);end.rotation.set(...rot);J.s.copy(s);J.e.copy(e);J.t.copy(t)}}}

export function makePerson({mum=false}={}){
  const g=new THREE.Group(),skin=mum?'#eaae7a':'#e8a86e',top=mat(mum?'#c4115c':'#e8c02c',{roughness:.62});
  const prof=mum?[[.98,-1.2],[.72,-.5],[.66,0],[.76,.6],[.86,1.05],[.74,1.42],[.4,1.62],[.27,1.68]]:[[.88,-1.3],[.86,-.6],[.8,0],[.78,.5],[.68,.9],[.42,1.12],[.27,1.18]];
  const pts=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(40);
  const lg=new THREE.LatheGeometry(pts,40),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i),a=Math.atan2(lp.getZ(i),lp.getX(i)),k=1+(y<(mum?1.3:.85)?.018*sin(y*13+2*sin(a*2)+a):0);lp.setX(i,lp.getX(i)*k);lp.setZ(i,lp.getZ(i)*k)}lg.computeVertexNormals();
  top.side=THREE.DoubleSide;g.add(mesh(lg,top,null,[1,1,.78]));
  g.add(mesh(new THREE.CylinderGeometry(.25,.27,.6,32),mat(skin),[0,mum?1.8:1.28,0]));
  const out={g};
  if(mum){out.skirt=mesh(new THREE.CylinderGeometry(.74,1.7,4.2,56),mat('#e84785',{roughness:.65}),[0,-3.0,0],[1,1,.77]);g.add(out.skirt);
    const dp=pts.filter(p=>p.y<1.5).map(p=>new THREE.Vector2(p.x*1.045+.01,p.y));
    g.add(mesh(new THREE.LatheGeometry(dp,14,.38,.5),mat('#ff7aa9',{roughness:.6,side:THREE.DoubleSide}),null,[1,1,.78]))}
  else g.add(mesh(S,mat('#1d4f9e'),[0,-1.12,0],[.78,.42,.6]));
  const head=makeHead({skin,mum});head.position.y=mum?2.95:2.42;g.add(head);out.head=head;out.X=head.userData;out.face=head.userData.face;
  const L=mum?.86:.62,sy=mum?1.28:.8,sx=mum?.86:.74,r=mum?.2:.175;
  [out.L,out.R]=[-1,1].map(sd=>limbs(g,sd,{L,r,root:[sd*sx,sy,0],m:top,end:hand(skin,sd),pole0:[sd*.8,-1,-.3]}));
  if(!mum){const jean=mat('#1d4f9e',{roughness:.7});[out.FL,out.FR]=[-1,1].map(sd=>{const ft=new THREE.Group();ft.userData.off=.12;ft.add(mesh(lo,mat(skin),[0,.02,.13],[.17,.13,.33]));const ch=chappal();ch.position.set(0,-.12,.13);ft.add(ch);
    return limbs(g,sd,{L:.86,r:.25,root:[sd*.4,-1.2,0],m:jean,end:ft,pole0:[sd*.15,.2,1]})})}
  return out}

// ---------- simple eyes for animals: look, lid 0 open .. 1 shut
function eye(r,skin,o={}){const g=new THREE.Group();g.add(mesh(lo,mat('#ffffff',{roughness:.3}),null,[r,r*(o.tall||1.15),r*.62]));const p=mesh(lo,new THREE.MeshBasicMaterial({color:'#1b0e09'}),null,[r*.5,r*.6,r*.2]),w=mesh(lo,new THREE.MeshBasicMaterial({color:'#fff'}),null,[r*.16,r*.18,r*.08]);p.castShadow=w.castShadow=false;g.add(p,w);
  const l=new THREE.Group();l.scale.set(r*1.1,r*(o.tall||1.15)*1.1,r*.85);g.add(l);const c=mesh(new THREE.SphereGeometry(1,26,14,0,PI*2,0,PI/2),mat(skin,{side:THREE.DoubleSide}));const h=new THREE.Group();h.add(c);const la=mesh(new THREE.TorusGeometry(1.03,.07,8,26,PI),mat('#17120f'));la.rotation.x=PI/2;h.add(la);l.add(h);
  g.userData.set=(x=0,y=0,lid=.1)=>{const px=x*r*.4,py=y*r*.45;p.position.set(px,py,r*.5);w.position.set(px+r*.17,py+r*.24,r*.68);w.visible=lid<.45;h.rotation.x=lerp(-1.35,1.4,lid)};g.userData.set();return g}
// a leg that hangs from the hip: one swinging piece with a hoof
const leg=(r,l,m,hoof,p)=>{const g=new THREE.Group();g.position.set(...p);g.add(mesh(new THREE.CapsuleGeometry(r,l,8,16),m,[0,-l/2,0]),mesh(new THREE.CylinderGeometry(r*1.08,r*1.3,r*1.5,18),mat(hoof,{roughness:.5}),[0,-l-r*.55,.03]));return g};

// ---------- the donkey: same T-shirt, same hair, same buttons
export function makeDonkey(){
  const g=new THREE.Group(),X={g},gr='#8d8a9a',gm=mat(gr,{roughness:.75}),lt=mat('#cfc4b6',{roughness:.85}),blk=mat('#0f0d0c',{roughness:.6}),ye=mat('#e8c02c',{roughness:.62}),jn=mat('#1d4f9e',{roughness:.7});
  const b=X.body=new THREE.Group();g.add(b);const tr=mesh(new THREE.CapsuleGeometry(.92,1.5,10,30),gm,[0,2.75,0]);tr.rotation.x=PI/2;b.add(tr);
  const tube=(r0,r1,h,m,z)=>{const q=mesh(new THREE.CylinderGeometry(r0,r1,h,36,1,true),m,[0,2.75,z]);q.rotation.x=PI/2;m.side=THREE.DoubleSide;b.add(q);return q};tube(.99,1.0,1.55,ye,.42);tube(1.0,.92,.75,jn,-.78);b.add(mesh(S,jn,[0,2.75,-1.02],[.95,.95,.72]),mesh(S,ye,[0,2.78,1.1],[.97,.96,.66]));{const t=mesh(new THREE.TorusGeometry(.99,.06,10,40),mat('#7a4a24'),[0,2.75,-.38]);b.add(t)}
  X.legs=[[-.52,.95],[.52,.95],[-.5,-1.1],[.5,-1.1]].map(([x,z],i)=>{const l=leg(.24,1.65,gm,'#3a3540',[x,2.2,z]);l.add(mesh(new THREE.CapsuleGeometry(.31,.42,8,18),i<2?ye:jn,[0,-.2,0]));b.add(l);return l});
  // the hoof he begs with
  const am=X.arm=new THREE.Group();am.position.set(.6,2.5,1.25);b.add(am);am.add(mesh(new THREE.CapsuleGeometry(.24,.75,8,16),gm,[0,-.42,0]),mesh(new THREE.CapsuleGeometry(.31,.42,8,18),ye,[0,-.15,0]));const fa=X.fore=new THREE.Group();fa.position.set(0,-.88,0);am.add(fa);fa.add(mesh(new THREE.CapsuleGeometry(.22,.6,8,16),gm,[0,-.36,0]),mesh(new THREE.CylinderGeometry(.26,.31,.36,18),mat('#3a3540',{roughness:.5}),[0,-.86,.03]));am.visible=false;
  const nk=X.neck=new THREE.Group();nk.position.set(0,3.1,1.1);b.add(nk);nk.add(cap(.56,1.15,gm,[0,.72,.24],[.32,0,0]));const col=mesh(new THREE.TorusGeometry(.62,.14,10,30),ye,[0,.24,.1]);col.rotation.x=PI/2+.32;nk.add(col);for(let i=0;i<6;i++){const q=mesh(new THREE.ConeGeometry(.17,.5,9),blk,[0,.35+i*.24,-.36+i*.075]);q.rotation.x=-1.0+i*.08;nk.add(q)}
  const h=X.head=new THREE.Group();h.position.set(0,1.75,.62);nk.add(h);h.add(mesh(S,gm,[0,.08,0],[.92,.9,.86]));
  h.add(mesh(S,lt,[0,-.36,.78],[.66,.5,.74]));for(const x of[-1,1]){h.add(mesh(lo,mat('#4a3f49'),[x*.24,-.16,1.42],[.1,.075,.07]));const t=mesh(new RoundedBoxGeometry(.24,.34,.12,3,.05),mat('#fffdf4',{roughness:.3}),[x*.13,-.82,1.18]);t.rotation.x=-.12;h.add(t)}
  const dark=mesh(S,mat('#2b060a'),[0,-.62,.74],[.5,.26,.58]);h.add(dark);const jw=X.jaw=new THREE.Group();jw.position.set(0,-.62,.3);h.add(jw);jw.add(mesh(S,lt,[0,-.12,.46],[.5,.2,.6]),mesh(lo,mat('#e0557c'),[0,.02,.5],[.3,.1,.42]));
  X.ears=[-1,1].map(x=>{const e=new THREE.Group();e.position.set(x*.5,.72,-.12);const o=mesh(lo,gm,[0,.72,0],[.25,.86,.16]),i=mesh(lo,mat('#f0a7ad'),[0,.7,.09],[.15,.66,.1]);e.add(o,i);h.add(e);e.userData.x=x;return e});
  const c=mesh(new THREE.SphereGeometry(.95,36,20,0,PI*2,0,PI*.3),blk,[0,.12,-.02],[1,1,1]);c.rotation.x=-.16;h.add(c);for(let i=0;i<7;i++){const a=lerp(-.85,.85,i/6),k=mesh(new THREE.ConeGeometry(.07,.26,9),blk),d=new V(sin(a)*.6,.86,cos(a)*.42).normalize();k.position.copy(d.clone().multiplyScalar(1.02)).add(new V(0,.1,0));k.quaternion.setFromUnitVectors(new V(0,1,0),d.add(new V(0,.1,.35)).normalize());h.add(k)}
  X.btn=[makeButton('#e5262f','#ff6a5c','#fff3d8',.38),makeButton('#1f7fe0','#6db8ff','#fff3d8',.32)].map((q,i)=>{const x=i?1:-1;q.position.set(x*.4,.24,.79);q.rotation.set(-.12,x*.36,0);h.add(q);return q});
  X.brow=[-1,1].map(x=>{const q=mesh(new THREE.CapsuleGeometry(.05,.34,6,12),blk);q.rotation.z=PI/2;const p=new THREE.Group();p.add(q);h.add(p);p.userData.x=x;return p});
  // the dahi pot still sits where his brain was
  const hp=X.pot=makePot();hp.position.set(0,1.2,.02);hp.scale.setScalar(.86);hp.rotation.set(.16,0,-.1);h.add(hp);
  const tl=X.tail=new THREE.Group();tl.position.set(0,3.2,-1.65);b.add(tl);tl.add(cap(.08,1.2,gm,[0,-.55,-.25],[.4,0,0]),mesh(lo,blk,[0,-1.25,-.55],[.17,.34,.17]));
  X.set=({t=0,open=0,brow=-.3,browY=.6,ear=0,neck=0,yaw=0,tilt=0,nod=0,beg=0,trot=0,spin=0}={})=>{jw.rotation.x=.08+.62*open;h.rotation.set(nod-.16*open,yaw,tilt);nk.rotation.set(neck,0,0);X.ears.forEach(e=>{const x=e.userData.x;e.rotation.set(.12*sin(t*7+x),0,-x*(.32+ear)+.1*sin(t*5.3+x*2))});
    X.brow.forEach(p=>{const x=p.userData.x;p.position.set(x*.4,.6+browY*.09,.72);p.rotation.set(-.35,x*.35,x*brow)});X.btn.forEach((q,i)=>q.rotation.z=(i?-1:1)*spin);tl.rotation.set(.1,0,.5*sin(t*8));X.legs.forEach((l,i)=>l.rotation.x=trot?.55*sin(trot+[0,PI,PI,0][i]):0);b.position.y=trot?.12*abs(sin(trot)):0;
    am.visible=beg>0;X.legs[1].visible=beg<=0;am.rotation.set(-1.15*beg,0,.12);fa.rotation.x=-.45*beg};X.set();return X}

// ---------- his brain: four little legs, a cow bell, and a big appetite
export function makeBrain(){
  const g=new THREE.Group(),X={g},pk=mat('#f590ae',{roughness:.62}),dk=mat('#d95d86',{roughness:.7}),b=X.body=new THREE.Group();g.add(b);b.position.y=.78;
  // two halves, folded like the real thing: waves from many directions make the winding grooves
  {let s=5;const q=()=>(s=(s*16807)%2147483647)/2147483647,W=Array.from({length:14},()=>{const u=q()*2-1,a=q()*6.283,w=sqrt(1-u*u);return{x:w*cos(a),y:u,z:w*sin(a),p:q()*6.283}}),A=new THREE.Color('#ff9fba'),B=new THREE.Color('#b8325f'),C=new THREE.Color();
   for(const sd of[-1,1]){const G=new THREE.IcosahedronGeometry(1,26),P=G.attributes.position,K=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let f=0;for(const w of W)f+=cos(11.5*(w.x*x*sd+w.y*y+w.z*z)+w.p+sd);const h=min(1,abs(f)/1.9)**.55,r=.86+.17*h;P.setXYZ(i,x*r,y*r,z*r);C.copy(B).lerp(A,h).toArray(K,i*3)}
     G.setAttribute('color',new THREE.BufferAttribute(K,3));G.computeVertexNormals();const g2=mergeVertices((G.deleteAttribute('normal'),G.deleteAttribute('uv'),G),1e-4);g2.computeVertexNormals();b.add(mesh(g2,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58}),[sd*.27,.05,0],[.43,.5,.66]))}}
  X.eyes=[-1,1].map(x=>{const e=eye(.17,'#f590ae');e.position.set(x*.21,.13,.6);e.rotation.y=x*.12;b.add(e);return e});
  const mo=X.mouth=new THREE.Group();mo.position.set(0,-.19,.6);b.add(mo);mo.add(mesh(lo,mat('#7a1f3a'),null,[.13,.05,.05]));const gs=mat('#4fae3a');X.grass=new THREE.Group();mo.add(X.grass);for(let i=0;i<5;i++){const q=mesh(new THREE.ConeGeometry(.03,.34,6),gs,[(i-2)*.05,.02,.12]);q.rotation.set(1.3,0,(i-2)*-.35);X.grass.add(q)}X.grass.visible=false;
  X.legs=[[-.24,.3],[.24,.3],[-.24,-.3],[.24,-.3]].map(([x,z])=>{const l=leg(.075,.34,pk,'#5a2a3a',[x,-.3,z]);b.add(l);return l});
  const cb=mesh(new THREE.TorusGeometry(.2,.028,8,24),mat('#c8202f'),[0,-.3,.5]);b.add(cb);const bl=X.bell=new THREE.Group();bl.position.set(0,-.44,.62);b.add(bl);const gd=mat('#ffc83a',{roughness:.3,metalness:.35});bl.add(mesh(new THREE.CylinderGeometry(.05,.11,.16,18),gd,[0,-.05,0]),mesh(lo,gd,[0,-.15,0],[.035,.035,.035]));
  const tl=X.tail=new THREE.Group();tl.position.set(0,.1,-.58);b.add(tl);tl.add(cap(.03,.4,pk,[0,.12,-.16],[-.9,0,0]),mesh(lo,dk,[0,.26,-.36],[.07,.09,.07]));
  X.set=({t=0,run=0,chew=0,look=[0,0],lid=.1,eat=0}={})=>{X.legs.forEach((l,i)=>l.rotation.x=run?.95*sin(run+[0,PI,PI,0][i]):0);b.position.y=.78+(run?.12*abs(sin(run)):.012*sin(t*9));b.rotation.x=run?.1*sin(run*2):0;X.eyes.forEach(e=>e.userData.set(look[0],look[1],lid));mo.scale.set(1+.35*sin(chew),1+.6*abs(sin(chew*.5)),1);mo.position.x=.03*sin(chew);X.grass.visible=eat>0;X.grass.rotation.z=.14*sin(chew);bl.rotation.set(.3*sin(t*13),0,.45*sin(t*11));tl.rotation.set(0,0,.7*sin(t*9))};X.set();return X}

// ---------- a cow who has seen everything, until today
export function makeCow(){
  const g=new THREE.Group(),X={g},wh=mat('#fbf6ec',{roughness:.75}),br=mat('#8a4a22',{roughness:.8}),pk=mat('#f3a6a6',{roughness:.65}),hn=mat('#e8dcc0'),b=X.body=new THREE.Group();g.add(b);
  const tr=mesh(new THREE.CapsuleGeometry(1.12,1.9,10,30),wh,[0,2.75,0]);tr.rotation.x=PI/2;b.add(tr);for(const[x,y,z,a,c,d]of[[.55,3.15,.2,.72,.62,.85],[-.62,2.9,-.7,.62,.66,.75],[.3,3.35,-1.35,.7,.55,.6],[-.5,3.3,1.0,.6,.5,.5]])b.add(mesh(S,br,[x,y,z],[a,c,d]));b.add(mesh(S,pk,[0,1.72,-.8],[.42,.32,.45]));
  X.legs=[[-.6,1.05],[.6,1.05],[-.6,-1.25],[.6,-1.25]].map(([x,z])=>{const l=leg(.27,1.5,wh,'#3a2a22',[x,2.05,z]);b.add(l);return l});
  const nk=X.neck=new THREE.Group();nk.position.set(0,3.3,1.6);b.add(nk);nk.add(cap(.6,.9,wh,[0,.35,.35],[.8,0,0]));const h=X.head=new THREE.Group();h.position.set(0,.95,1.05);nk.add(h);h.add(mesh(S,wh,[0,.05,0],[.78,.82,.8]),mesh(S,br,[-.42,.3,.12],[.46,.52,.56]));
  h.add(mesh(S,pk,[0,-.42,.62],[.68,.44,.52]));for(const x of[-1,1]){h.add(mesh(lo,mat('#7a3f48'),[x*.26,-.3,1.08],[.1,.08,.06]));const o=mesh(new THREE.ConeGeometry(.14,.62,14),hn,[x*.45,.98,-.05]);o.rotation.z=-x*.45;h.add(o);const e=mesh(lo,x<0?br:wh,[x*.98,.3,-.08],[.42,.2,.14]);e.rotation.z=x*-.25;h.add(e)}
  X.eyes=[-1,1].map(x=>{const e=eye(.23,x<0?'#8a4a22':'#fbf6ec');e.position.set(x*.36,.2,.68);e.rotation.y=x*.22;h.add(e);return e});
  const jw=X.jaw=new THREE.Group();jw.position.set(0,-.62,.5);h.add(jw);jw.add(mesh(S,pk,[0,-.06,.12],[.5,.2,.42]));const gs=mat('#4fae3a');for(let i=0;i<7;i++){const q=mesh(new THREE.ConeGeometry(.045,.75,6),gs,[(i-3)*.12,-.02,.5]);q.rotation.set(1.5+.15*(i%2),0,(i-3)*-.3);jw.add(q)}
  const rp=mesh(new THREE.TorusGeometry(.66,.05,8,30),mat('#c8202f'),[0,.22,.3]);rp.rotation.x=.8;nk.add(rp);const bl=X.bell=new THREE.Group();bl.position.set(0,-.3,.95);nk.add(bl);const gd=mat('#ffc83a',{roughness:.3,metalness:.35});bl.add(mesh(new THREE.CylinderGeometry(.13,.27,.38,20),gd,[0,-.1,0]),mesh(lo,gd,[0,-.33,0],[.08,.08,.08]));
  const tl=X.tail=new THREE.Group();tl.position.set(0,3.4,-2.05);b.add(tl);tl.add(cap(.06,1.3,wh,[0,-.6,-.12],[.18,0,0]),mesh(lo,br,[0,-1.4,-.26],[.15,.32,.15]));
  X.set=({t=0,chew=0,yaw=0,nod=0,look=[0,0],lid=.42}={})=>{jw.position.x=.1*sin(chew);jw.position.y=-.62-.06*abs(sin(chew));h.rotation.set(nod,yaw,.05*sin(chew*.5));X.eyes.forEach(e=>e.userData.set(look[0],look[1],lid));bl.rotation.z=.25*sin(t*4);tl.rotation.z=.4*sin(t*3)};X.set();return X}
