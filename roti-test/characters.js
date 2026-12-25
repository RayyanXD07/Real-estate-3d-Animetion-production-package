import * as THREE from 'three';
const lerp=(a,b,t)=>a+(b-a)*t, R=[1,1.03,.96];
export const mat=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.42,clearcoat:.35,clearcoatRoughness:.35,...o});
const mesh=(g,m,p,s)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);if(s)x.scale.set(...s);x.castShadow=x.receiveShadow=true;return x};
const S=new THREE.SphereGeometry(1,48,36);
const surfZ=(x,y,k=1)=>R[2]*k*Math.sqrt(Math.max(0,1-(x/(R[0]*k))**2-(y/(R[1]*k))**2));
// a patch that hugs the front of the head
function patch(x0,x1,y0,y1,tex,k){const g=new THREE.PlaneGeometry(1,1,28,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),y=lerp(y0,y1,p.getY(i)+.5);p.setXYZ(i,x,y,surfZ(x,y,k))}
  g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:tex,transparent:true,roughness:.4,depthWrite:false}));return m}
const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [c.getContext('2d'),t]};

function drawMouth(c,{open=0,wide=1,smile=0}){
  const N=512;c.clearRect(0,0,N,N);const W=150*wide,cx=N/2,y0=190-smile*10,s=smile*62,H=open*250;
  c.lineCap='round';c.lineJoin='round';
  if(H<16){c.strokeStyle='#3a1614';c.lineWidth=17;c.beginPath();c.moveTo(cx-W*.8,y0-s*.5+25);c.quadraticCurveTo(cx,y0+s*1.3+25,cx+W*.8,y0-s*.5+25);c.stroke();return}
  const path=()=>{c.beginPath();c.moveTo(cx-W,y0-s*.4);c.quadraticCurveTo(cx,y0+s*.35-26,cx+W,y0-s*.4);
    c.bezierCurveTo(cx+W*1.12,y0+H*.75,cx+W*.6,y0+H+16,cx,y0+H+16);c.bezierCurveTo(cx-W*.6,y0+H+16,cx-W*1.12,y0+H*.75,cx-W,y0-s*.4);c.closePath()};
  path();c.fillStyle='#3a0f12';c.fill();c.save();path();c.clip();
  c.fillStyle='#ee6f80';c.beginPath();c.ellipse(cx,y0+H+22,W*.66,Math.min(70,H*.42),0,0,7);c.fill();
  c.fillStyle='#fbfbf7';c.beginPath();const th=Math.min(48,H*.36);
  c.moveTo(cx-W*1.1,y0-s*.4-20);c.lineTo(cx+W*1.1,y0-s*.4-20);c.lineTo(cx+W*.94,y0-s*.4+th*.7);c.quadraticCurveTo(cx,y0+s*.35-26+th*1.35,cx-W*.94,y0-s*.4+th*.7);c.fill();
  c.restore();path();c.strokeStyle='#4a1717';c.lineWidth=9;c.stroke()}

function makeHead({skin,mum}){
  const g=new THREE.Group(),sk=mat(skin,{roughness:.38}),blk=mat('#15120f',{roughness:.5,clearcoat:.25});
  g.add(mesh(S,sk,[0,0,0],R));
  for(const x of[-1,1])g.add(mesh(S,sk,[x*1.0,-.06,-.02],[.13,.2,.12]));
  g.add(mesh(S,sk,[0,-.1,surfZ(0,-.1)+.05],[.145,.14,.14]));
  const [bc,bt]=canvasTex(128,128);const gr=bc.createRadialGradient(64,64,4,64,64,60);gr.addColorStop(0,'rgba(240,105,90,.5)');gr.addColorStop(.65,'rgba(240,105,90,.3)');gr.addColorStop(1,'rgba(240,105,90,0)');bc.fillStyle=gr;bc.fillRect(0,0,128,128);
  for(const x of[-1,1])g.add(patch(x*.62-.2,x*.62+.2,-.44,-.14,bt,1.006));
  const [mc,mt]=canvasTex(512,512);const mouth=patch(-.52,.52,-.93,-.12,mt,1.012);mouth.renderOrder=2;g.add(mouth);
  const eyes=[-1,1].map(sd=>{
    const e=new THREE.Group(),x=sd*.385,y=.2;e.position.set(x,y,surfZ(x,y)-.03);e.rotation.set(-.12,sd*.3,0);g.add(e);
    e.add(mesh(S,mat('#ffffff',{roughness:.16,clearcoat:1,clearcoatRoughness:.08}),[0,0,0],[.29,.35,.15]));
    const iris=mesh(S,mat('#2a1710',{roughness:.12,clearcoat:1,clearcoatRoughness:.05}),null,[.185,.225,.06]);e.add(iris);iris.castShadow=false;
    const w=new THREE.MeshBasicMaterial({color:'#ffffff'});const h1=mesh(S,w,null,[.058,.07,.02]),h2=mesh(S,w,null,[.026,.032,.015]);h1.castShadow=h2.castShadow=false;e.add(h1,h2);
    const lp=new THREE.Group();lp.scale.set(.312,.375,.2);e.add(lp);
    const lid=new THREE.Group();lp.add(lid);
    lid.add(mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:skin,roughness:.4,side:THREE.DoubleSide})));
    const lash=mesh(new THREE.TorusGeometry(1.01,mum?.075:.035,10,48,Math.PI),blk);lash.rotation.x=Math.PI/2;lid.add(lash);
    const br=new THREE.Group();g.add(br);const cap=mesh(new THREE.CapsuleGeometry(mum?.048:.065,mum?.26:.3,8,16),blk);cap.rotation.z=Math.PI/2;br.add(cap);
    return{sd,iris,h1,h2,lid,br}});
  if(!mum){
    const cap=mesh(new THREE.SphereGeometry(1.045,56,32,0,Math.PI*2,0,Math.PI*.385),blk,[0,.02,-.03],[1,1.03,1]);cap.rotation.x=-.42;g.add(cap);
    for(let i=0;i<9;i++){const a=lerp(-1.02,1.02,i/8),c=mesh(new THREE.ConeGeometry(.075,.27,12),blk);
      const d=new THREE.Vector3(Math.sin(a)*.72,.86,Math.cos(a)*.42).normalize();c.position.copy(d.clone().multiplyScalar(1.12));c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.add(new THREE.Vector3(0,.25,.12)).normalize());g.add(c)}
  }else{
    const cap=mesh(new THREE.SphereGeometry(1.06,56,32,0,Math.PI*2,0,Math.PI*.47),blk,[0,.03,-.06],[1.02,1.03,1.02]);cap.rotation.x=-.62;g.add(cap);
    for(const x of[-1,1]){
      const sw=mesh(S,blk,[x*.47,.83,.5],[.56,.2,.27]);sw.rotation.set(.35,x*.42,-x*.52);g.add(sw);
      const lock=mesh(new THREE.CapsuleGeometry(.215,1.5,10,24),blk,[x*1.0,-.55,-.12]);lock.rotation.z=x*.07;g.add(lock)}
    g.add(mesh(new THREE.CapsuleGeometry(.6,1.0,10,28),blk,[0,-.6,-.62],[1.45,1,.55]));
    const bz=.7;g.add(mesh(S,new THREE.MeshPhysicalMaterial({color:'#d8101a',roughness:.3}),[0,bz,surfZ(0,bz,1.03)+.0],[.085,.085,.03]));
  }
  g.userData.set=p=>{const{lookX=0,lookY=0,lid=.05,brow=0,browY=0}=p;drawMouth(mc,p);mt.needsUpdate=true;
    for(const e of eyes){const ix=lookX*.1,iy=lookY*.11,z=(x,y)=>.15*Math.sqrt(Math.max(.05,1-(x/.29)**2-(y/.35)**2));
      e.iris.position.set(ix,iy,z(ix,iy)-.02);e.iris.rotation.set(-iy*1.2,ix*1.4,0);
      e.h1.position.set(ix+.07,iy+.1,z(ix+.07,iy+.1)+.045);e.h2.position.set(ix-.065,iy-.09,z(ix-.065,iy-.09)+.045);
      e.lid.rotation.x=lerp(-1.25,1.45,lid);
      const bx=e.sd*.4,by=.63+browY*.1;e.br.position.set(bx,by,surfZ(bx,Math.min(by,.8))+.05);e.br.rotation.set(-.4,e.sd*.35,e.sd*brow)}};
  g.userData.set({});return g}

const limb=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())};
function hand(skin){const g=new THREE.Group(),m=mat(skin);g.add(mesh(S,m,[0,0,0],[.17,.09,.19]));
  for(let i=0;i<4;i++){const f=mesh(new THREE.CapsuleGeometry(.047,.15,6,12),m,[-.115+i*.077,-.01,.22]);f.rotation.x=Math.PI/2+.25;g.add(f)}
  const t=mesh(new THREE.CapsuleGeometry(.05,.12,6,12),m,[.19,0,.07]);t.rotation.set(1.2,0,-.7);g.add(t);return g}

export function makePerson({mum=false}={}){
  const g=new THREE.Group(),skin=mum?'#e2a673':'#e6ab78',top=mat(mum?'#c90c55':'#edb510',{roughness:.62,clearcoat:.1});
  const prof=mum?[[.98,-1.2],[.72,-.5],[.66,0],[.76,.6],[.86,1.05],[.74,1.42],[.4,1.62],[.27,1.68]]:[[.88,-1.3],[.86,-.6],[.8,0],[.78,.5],[.68,.9],[.42,1.12],[.27,1.18]];
  const pts=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(40);
  g.add(mesh(new THREE.LatheGeometry(pts,56),top,null,[1,1,.78]));
  const ny=mum?1.8:1.28;g.add(mesh(new THREE.CylinderGeometry(.25,.27,.6,32),mat(skin),[0,ny,0]));
  if(mum){g.add(mesh(new THREE.CylinderGeometry(.86,1.75,4.2,56),mat('#e84785',{roughness:.65,clearcoat:.1}),[0,-3.0,0],[1,1,.8]));
    const sh=new THREE.Shape();sh.moveTo(-.24,0);sh.lineTo(.24,0);sh.lineTo(.34,-2.3);sh.lineTo(-.18,-2.5);
    const d=mesh(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelSize:.02,bevelThickness:.02}),mat('#ff7aa9',{roughness:.6}),[.5,1.42,.46]);d.rotation.set(-.06,.2,.1);g.add(d)}
  const head=makeHead({skin,mum});head.position.y=mum?2.95:2.42;g.add(head);
  const L=mum?.86:.62,sy=mum?1.28:.8,sx=mum?.86:.74,r=mum?.2:.175;
  const arms=[-1,1].map(sd=>{const u=mesh(new THREE.CapsuleGeometry(r,L-.1,10,24),top),f=mesh(new THREE.CapsuleGeometry(r*.86,L-.1,10,24),top),h=hand(skin),j=mesh(S,top,null,[r*1.2,r*1.2,r*1.2]);g.add(u,f,h,j);
    return{to(x,y,z,pole=[sd*.8,-1,-.3],rot=[0,0,0]){const s=new THREE.Vector3(sd*sx,sy,0),t=new THREE.Vector3(x,y,z),D=t.clone().sub(s);const d=Math.min(D.length(),2*L-.02);D.normalize();t.copy(s).addScaledVector(D,d);
      const p=new THREE.Vector3(...pole);p.addScaledVector(D,-p.dot(D)).normalize();const e=s.clone().addScaledVector(D,d/2).addScaledVector(p,Math.sqrt(L*L-d*d/4));
      limb(u,s,e);limb(f,e,t);j.position.copy(s);h.position.copy(t).addScaledVector(t.clone().sub(e).normalize(),.2);h.rotation.set(...rot)}}});
  return{g,head,face:head.userData.set,L:arms[0],R:arms[1]}}
export {mesh,S,canvasTex};
