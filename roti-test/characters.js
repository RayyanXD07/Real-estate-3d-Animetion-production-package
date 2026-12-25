import * as THREE from 'three';
const lerp=(a,b,t)=>a+(b-a)*t, R=[1,1.03,.96];
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...(({clearcoat,clearcoatRoughness,...r})=>r)(o)});
const mesh=(g,m,p,s)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);if(s)x.scale.set(...s);x.castShadow=x.receiveShadow=true;return x};
const S=new THREE.SphereGeometry(1,40,28);
const surfZ=(x,y,k=1)=>R[2]*k*Math.sqrt(Math.max(0,1-(x/(R[0]*k))**2-(y/(R[1]*k))**2));
// a patch that hugs the front of the head
function patch(x0,x1,y0,y1,tex,k){const g=new THREE.PlaneGeometry(1,1,28,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),y=lerp(y0,y1,p.getY(i)+.5);p.setXYZ(i,x,y,surfZ(x,y,k))}
  g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:tex,transparent:true,roughness:.7,depthWrite:false}));return m}
const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [c.getContext('2d'),t]};

function drawMouth(c,{open=0,wide=1,smile=0}){
  const N=512;c.clearRect(0,0,N,N);const cx=N/2,W=lerp(112,140,Math.min(1,open*1.6))*wide,H=open*158,s=smile*42;c.lineCap='round';
  if(H<12){c.strokeStyle='#2c0c0c';c.lineWidth=15;c.beginPath();c.moveTo(cx-W*.85,190-s*.6);c.quadraticCurveTo(cx,190+s*1.3,cx+W*.85,190-s*.6);c.stroke();return}
  const y=118+H,path=()=>{c.beginPath();c.moveTo(cx-W,y-s*.5);c.bezierCurveTo(cx-W,y-H*1.25+Math.max(0,s)*.9,cx+W,y-H*1.25+Math.max(0,s)*.9,cx+W,y-s*.5);c.bezierCurveTo(cx+W,y+H*1.3,cx-W,y+H*1.3,cx-W,y-s*.5);c.closePath()};
  path();c.fillStyle='#2b060a';c.fill();c.save();path();c.clip();
  c.fillStyle='#e0557c';c.beginPath();c.ellipse(cx,y+H*.98,W*.66,H*.42,0,0,7);c.fill();
  const g=c.createLinearGradient(0,y-H,0,y-H*.2);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d5d9e0');c.fillStyle=g;
  const ty=y-H*.56+Math.max(0,s)*.25;c.beginPath();c.moveTo(cx-W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty-H*.42,cx+W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty+H*.62,cx-W*.9,ty+H*.1-s*.3);c.fill();
  c.restore()}

const lo=new THREE.SphereGeometry(1,30,20);
function makeHead({skin,mum}){
  const g=new THREE.Group(),sk=mat(skin),blk=mat('#0f0d0c',{roughness:.55});
  g.add(mesh(S,sk,[0,0,0],R));
  for(const x of[-1,1])g.add(mesh(lo,sk,[x*1.0,-.08,-.04],[.11,.19,.11]));
  g.add(mesh(lo,sk,[0,-.2,surfZ(0,-.2)+.04],[.145,.14,.13]));
  const [bc,bt]=canvasTex(128,128);bc.fillStyle='rgba(240,120,98,.42)';bc.beginPath();bc.ellipse(64,64,56,56,0,0,7);bc.fill();
  for(const x of[-1,1])g.add(patch(x*.58-.17,x*.58+.17,-.52,-.33,bt,1.004));
  const [mc,mt]=canvasTex(512,512);const mouth=patch(-.52,.52,-.97,-.2,mt,1.012);mouth.renderOrder=2;g.add(mouth);
  const eyes=[-1,1].map(sd=>{
    const e=new THREE.Group(),x=sd*.375,y=.06;e.position.set(x,y,surfZ(x,y)-.02);e.rotation.set(-.05,sd*.13,0);g.add(e);
    e.add(mesh(lo,sk,[0,-.015,-.05],[.3,.375,.13]));
    e.add(mesh(lo,mat('#ffffff',{roughness:.3}),[0,0,0],[.25,.325,.13]));
    const iris=mesh(lo,new THREE.MeshPhysicalMaterial({color:'#24130d',roughness:.45,clearcoat:.3,clearcoatRoughness:.2,envMapIntensity:.25}),null,[.165,.205,.055]);e.add(iris);iris.castShadow=false;
    const w=new THREE.MeshBasicMaterial({color:'#ffffff'});const h1=mesh(lo,w,null,[.048,.057,.018]),h2=mesh(lo,w,null,[.02,.026,.012]);h1.castShadow=h2.castShadow=false;e.add(h1,h2);
    const lp=new THREE.Group();lp.scale.set(.275,.352,.19);e.add(lp);const lid=new THREE.Group();lp.add(lid);
    lid.add(mesh(new THREE.SphereGeometry(1,30,16,0,Math.PI*2,0,Math.PI/2),mat(skin,{side:THREE.DoubleSide})));
    const lash=mesh(new THREE.TorusGeometry(1.03,mum?.08:.045,8,32,Math.PI),blk);lash.rotation.x=Math.PI/2;lid.add(lash);
    if(mum){const f=mesh(new THREE.CapsuleGeometry(.075,.24,6,10),blk,[sd*1.1,.06,.05]);f.rotation.z=-sd*.95;lid.add(f)}
    const br=new THREE.Group();g.add(br);const cap=mesh(new THREE.CapsuleGeometry(.047,.3,6,12),blk);cap.rotation.z=Math.PI/2;br.add(cap);
    return{sd,iris,h1,h2,lid,br}});
  if(!mum){
    const cap=mesh(new THREE.SphereGeometry(1.05,40,24,0,Math.PI*2,0,Math.PI*.37),blk,[0,.03,-.02],[1.02,1.0,1.02]);cap.rotation.x=-.2;g.add(cap);
    for(let i=0;i<7;i++){const a=lerp(-.85,.85,i/6),k=mesh(new THREE.ConeGeometry(.055,.17,9),blk);
      const d=new THREE.Vector3(Math.sin(a)*.62,.86,Math.cos(a)*.42).normalize();k.position.copy(d.clone().multiplyScalar(1.1));k.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.add(new THREE.Vector3(0,.1,.35)).normalize());g.add(k)}
  }else{
    const cap=mesh(new THREE.SphereGeometry(1.05,40,24,0,Math.PI*2,0,Math.PI*.45),blk,[0,.04,-.06],[1.02,1.03,1.02]);cap.rotation.x=-.5;g.add(cap);
    for(const x of[-1,1]){
      const sw=mesh(lo,blk,[x*.5,.8,.42],[.6,.2,.27]);sw.rotation.set(.3,x*.42,-x*.56);g.add(sw);
      const lock=mesh(new THREE.CapsuleGeometry(.235,1.55,8,20),blk,[x*1.02,-.6,-.06]);lock.rotation.z=x*.08;g.add(lock)}
    g.add(mesh(new THREE.CapsuleGeometry(.6,1.0,8,24),blk,[0,-.6,-.62],[1.5,1,.55]));
    const bz=.76;const b=mesh(new THREE.CylinderGeometry(.1,.1,.03,24),new THREE.MeshBasicMaterial({color:'#dc0d18'}),[0,bz,.73]);b.rotation.x=Math.PI/2-.55;g.add(b);
  }
  g.userData.set=p=>{const{lookX=0,lookY=0,lid=.05,brow=0,browY=0}=p;drawMouth(mc,p);mt.needsUpdate=true;
    for(const e of eyes){const ix=lookX*.075-e.sd*.018,iy=lookY*.095,z=(x,y)=>.13*Math.sqrt(Math.max(.05,1-(x/.25)**2-(y/.325)**2));
      e.iris.position.set(ix,iy,z(ix,iy)-.018);e.iris.rotation.set(-iy*1.2,ix*1.4,0);
      e.h1.position.set(ix+.055,iy+.095,z(ix+.055,iy+.095)+.04);e.h2.position.set(ix-.05,iy-.09,z(ix-.05,iy-.09)+.04);
      e.lid.rotation.x=lerp(-1.3,1.45,lid);e.h1.visible=lid<.42;e.h2.visible=lid<.75;
      const bx=e.sd*.385,by=.54+browY*.09;e.br.position.set(bx,by,surfZ(bx,by)+.05);e.br.rotation.set(-.4,e.sd*.35,e.sd*brow)}};
  g.userData.set({});return g}

const limb=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())};
function hand(skin){const g=new THREE.Group(),m=mat(skin);g.add(mesh(S,m,[0,0,0],[.17,.09,.19]));
  for(let i=0;i<4;i++){const f=mesh(new THREE.CapsuleGeometry(.047,.15,6,12),m,[-.115+i*.077,-.01,.22]);f.rotation.x=Math.PI/2+.25;g.add(f)}
  const t=mesh(new THREE.CapsuleGeometry(.05,.12,6,12),m,[.19,0,.07]);t.rotation.set(1.2,0,-.7);g.add(t);return g}

export function makePerson({mum=false}={}){
  const g=new THREE.Group(),skin=mum?'#eaae7a':'#e8a86e',top=mat(mum?'#c4115c':'#e8c02c',{roughness:.62,clearcoat:.1});
  const prof=mum?[[.98,-1.2],[.72,-.5],[.66,0],[.76,.6],[.86,1.05],[.74,1.42],[.4,1.62],[.27,1.68]]:[[.88,-1.3],[.86,-.6],[.8,0],[.78,.5],[.68,.9],[.42,1.12],[.27,1.18]];
  const pts=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(40);
  const lg=new THREE.LatheGeometry(pts,40),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i),a=Math.atan2(lp.getZ(i),lp.getX(i)),k=1+(y<(mum?1.3:.85)?.018*Math.sin(y*13+2*Math.sin(a*2)+a):0);lp.setX(i,lp.getX(i)*k);lp.setZ(i,lp.getZ(i)*k)}lg.computeVertexNormals();const torso=mesh(lg,top,null,[1,1,.78]);g.add(torso);const belly=mesh(S,top,[0,-.25,.1],[.01,.01,.01]);belly.visible=false;g.add(belly);
  const ny=mum?1.8:1.28;g.add(mesh(new THREE.CylinderGeometry(.25,.27,.6,32),mat(skin),[0,ny,0]));
  if(mum){g.add(mesh(new THREE.CylinderGeometry(.74,1.7,4.2,56),mat('#e84785',{roughness:.65,clearcoat:.1}),[0,-3.0,0],[1,1,.77]));
    const dp=pts.filter(p=>p.y<1.5).map(p=>new THREE.Vector2(p.x*1.045+.01,p.y));
    g.add(mesh(new THREE.LatheGeometry(dp,14,.38,.5),mat('#ff7aa9',{roughness:.6,side:THREE.DoubleSide}),null,[1,1,.78]))}
  const head=makeHead({skin,mum});head.position.y=mum?2.95:2.42;g.add(head);
  const L=mum?.86:.62,sy=mum?1.28:.8,sx=mum?.86:.74,r=mum?.2:.175;
  const arms=[-1,1].map(sd=>{const u=mesh(new THREE.CapsuleGeometry(r,L-.1,10,24),top),f=mesh(new THREE.CapsuleGeometry(r*.86,L-.1,10,24),top),h=hand(skin),j=mesh(S,top,null,[r*1.2,r*1.2,r*1.2]);g.add(u,f,h,j);
    return{to(x,y,z,pole=[sd*.8,-1,-.3],rot=[0,0,0]){const s=new THREE.Vector3(sd*sx,sy,0),t=new THREE.Vector3(x,y,z),D=t.clone().sub(s);const d=Math.min(D.length(),2*L-.02);D.normalize();t.copy(s).addScaledVector(D,d);
      const p=new THREE.Vector3(...pole);p.addScaledVector(D,-p.dot(D)).normalize();const e=s.clone().addScaledVector(D,d/2).addScaledVector(p,Math.sqrt(L*L-d*d/4));
      limb(u,s,e);limb(f,e,t);j.position.copy(s);h.position.copy(t).addScaledVector(t.clone().sub(e).normalize(),.2);h.rotation.set(...rot)}}});
  return{g,head,belly,face:head.userData.set,L:arms[0],R:arms[1]}}
export {mesh,S,canvasTex};
