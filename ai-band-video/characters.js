// The boy and Mummy, the same two as in the other videos. Flat, matte style, built from simple shapes.
import * as THREE from 'three';
const V=THREE.Vector3,lerp=(a,b,t)=>a+(b-a)*t,cl=x=>Math.max(0,Math.min(1,x)),R=[1,1.03,.96],PI=Math.PI,{sin,cos,abs,sqrt,max,min}=Math;
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
export const mesh=(g,m,p,s)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);if(s)x.scale.set(...s);x.castShadow=x.receiveShadow=true;return x};
export const S=new THREE.SphereGeometry(1,40,28),lo=new THREE.SphereGeometry(1,30,20);
export const cap=(r,l,m,p,rot)=>{const x=mesh(new THREE.CapsuleGeometry(r,l,8,18),m,p);if(rot)x.rotation.set(...rot);return x};
export const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [c.getContext('2d'),t]};
export const surfZ=(x,y,k=1)=>R[2]*k*sqrt(max(0,1-(x/(R[0]*k))**2-(y/(R[1]*k))**2));
// a patch that hugs the front of the head
export function patch(x0,x1,y0,y1,tex,k){const g=new THREE.PlaneGeometry(1,1,28,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),y=lerp(y0,y1,p.getY(i)+.5);p.setXYZ(i,x,y,surfZ(x,y,k))}
  g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.7,depthWrite:false}))}
export function drawMouth(c,{open=0,wide=1,smile=0,teeth=1,fang=0}){
  const N=512;c.clearRect(0,0,N,N);const cx=N/2,W=lerp(112,140,min(1,open*1.6))*wide,H=open*158,s=smile*42;c.lineCap='round';
  if(H<12){c.strokeStyle='#2c0c0c';c.lineWidth=15;c.beginPath();c.moveTo(cx-W*.85,190-s*.6);c.quadraticCurveTo(cx,190+s*1.3,cx+W*.85,190-s*.6);c.stroke();return}
  const y=118+H,path=()=>{c.beginPath();c.moveTo(cx-W,y-s*.5);c.bezierCurveTo(cx-W,y-H*1.25+max(0,s)*.9,cx+W,y-H*1.25+max(0,s)*.9,cx+W,y-s*.5);c.bezierCurveTo(cx+W,y+H*1.3,cx-W,y+H*1.3,cx-W,y-s*.5);c.closePath()};
  path();c.fillStyle='#2b060a';c.fill();c.save();path();c.clip();
  c.fillStyle='#e0557c';c.beginPath();c.ellipse(cx,y+H*.98,W*.66,H*.42,0,0,7);c.fill();
  if(fang){c.fillStyle='#f6edcb';const S_=max(0,s),e=(q,k)=>[cx+W*(3*(1-q)*q*q+q**3-(1-q)**3-3*(1-q)**2*q),y-s*.5*((1-q)**3+q**3)+k*3*(1-q)*q];for(const[k,n,l]of[[-H*1.25+S_*.9,9,.62],[H*1.3,8,.42]])for(let i=0;i<n;i++){const a=.05+.9*i/n,b=.05+.9*(i+1)/n,A=e(a,k),B=e(b,k),m=(a+b)/2,M=e(m,k),d=(k<0?1:-1)*H*l*(.55+.45*sin(m*PI))*(i%2?1:.72);c.beginPath();c.moveTo(A[0],A[1]-(k<0?14:-14));c.lineTo(B[0],B[1]-(k<0?14:-14));c.lineTo(B[0]-3,B[1]);c.lineTo(M[0],M[1]+d);c.lineTo(A[0]+3,A[1]);c.closePath();c.fill()}}
  else if(teeth){const g=c.createLinearGradient(0,y-H,0,y-H*.2);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d5d9e0');c.fillStyle=g;
  const ty=y-H*.56+max(0,s)*.25;c.beginPath();c.moveTo(cx-W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty-H*.42,cx+W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty+H*.62,cx-W*.9,ty+H*.1-s*.3);c.fill();}
  c.restore()}


function makeHead({skin,mum}){
  const g=new THREE.Group(),sk=mat(skin),blk=mat('#0f0d0c',{roughness:.55}),X={},browM=X.browM=mat('#0f0d0c',{roughness:.6});
  const skull=X.skull=mesh(S,sk,[0,0,0],R);g.add(skull);
  X.ears=[-1,1].map(x=>{const e=mesh(lo,sk,[x*1.0,-.08,-.04],[.11,.19,.11]);g.add(e);return e});X.earTo=k=>X.ears.forEach((e,i)=>{e.scale.set(.11+.03*k,.19+.34*k,.11);e.position.set((i?1:-1)*(1+.12*k),-.08+.42*k,-.04);e.rotation.z=(i?-1:1)*.25*k});
  g.add(X.nose=mesh(lo,sk,[0,-.2,surfZ(0,-.2)+.04],[.145,.14,.13]));
  const [bc,bt]=canvasTex(128,128);bc.fillStyle='rgba(240,120,98,.42)';bc.beginPath();bc.ellipse(64,64,56,56,0,0,7);bc.fill();
  for(const x of[-1,1])g.add(patch(x*.58-.17,x*.58+.17,-.52,-.33,bt,1.004));
  const [mc,mt]=canvasTex(512,512);const mouth=X.mouth=patch(-.52,.52,-.97,-.2,mt,1.012);mouth.renderOrder=2;g.add(mouth);
  const wh=X.white=mat('#ffffff',{roughness:.3,emissive:'#dff0ff',emissiveIntensity:0});X.glow=k=>{wh.emissiveIntensity=k};X.blind=(k,g=.55)=>{wh.color.set('#ffffff').lerp(new THREE.Color('#fff3c4'),k);wh.emissive.set('#dff0ff').lerp(new THREE.Color('#ffdf74'),k);wh.emissiveIntensity=g*k;X.milk=k;for(const e of X.eyes)e.iris.material.color.set('#200f09').lerp(new THREE.Color('#f7dd8c').multiplyScalar(.9+g*.5),min(1,k*1.15))};
  const eyes=[-1,1].map(sd=>{
    const e=new THREE.Group(),x=sd*.375,y=.06;e.position.set(x,y,surfZ(x,y)-.02);e.rotation.set(-.05,sd*.13,0);g.add(e);
    e.add(mesh(lo,sk,[0,-.015,-.05],[.3,.375,.13]));
    e.add(mesh(lo,wh,[0,0,0],[.25,.325,.13]));
    const iris=mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshBasicMaterial({color:'#200f09'}),null,[.165,.205,.055]);e.add(iris);iris.castShadow=false;
    const w=new THREE.MeshBasicMaterial({color:'#ffffff'});const h1=mesh(lo,w,null,[.048,.057,.018]),h2=mesh(lo,w,null,[.02,.026,.012]);h1.castShadow=h2.castShadow=false;e.add(h1,h2);
    const lp=new THREE.Group();lp.scale.set(.275,.352,.19);e.add(lp);const lid=new THREE.Group();lp.add(lid);
    lid.add(mesh(new THREE.SphereGeometry(1,30,16,0,PI*2,0,PI/2),mat(skin,{side:THREE.DoubleSide})));
    const lash=mesh(new THREE.TorusGeometry(1.03,mum?.08:.045,8,32,PI),blk);lash.rotation.x=PI/2;lid.add(lash);
    if(mum){const f=mesh(new THREE.CapsuleGeometry(.075,.24,6,10),blk,[sd*1.1,.06,.05]);f.rotation.z=-sd*.95;lid.add(f)}
    const br=new THREE.Group();g.add(br);const c=mesh(new THREE.CapsuleGeometry(.047,.3,6,12),browM);c.rotation.z=PI/2;br.add(c);
    return{sd,g:e,iris,h1,h2,lid,br}});X.eyes=eyes;
  if(!mum){
    const c=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.37),blk,[0,.03,-.02],[1.02,1.0,1.02]);c.rotation.x=-.2;g.add(c);
    const spikes=()=>{const sp=new THREE.Group();for(let i=0;i<7;i++){const a=lerp(-.85,.85,i/6),k=mesh(new THREE.ConeGeometry(.06,.135,10),blk);
      const d=new V(sin(a)*.62,.86,cos(a)*.42).normalize();k.position.copy(d.clone().multiplyScalar(1.1));k.quaternion.setFromUnitVectors(new V(0,1,0),d.add(new V(0,.1,.35)).normalize());sp.add(k)}return sp};
    g.add(spikes());
  }else{
    const c=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.45),blk,[0,.04,-.06],[1.02,1.03,1.02]);c.rotation.x=-.5;g.add(c);
    X.locks=[-1,1].map(x=>{
      const sw=mesh(lo,blk,[x*.5,.8,.42],[.6,.2,.27]);sw.rotation.set(.3,x*.42,-x*.56);g.add(sw);
      const q=new THREE.Group();q.position.set(x*1.0,.2,-.06);const lock=mesh(new THREE.CapsuleGeometry(.235,1.55,8,20),blk,[x*.02,-.8,0]);lock.rotation.z=x*.08;q.add(lock);g.add(q);return q});
    g.add(mesh(new THREE.CapsuleGeometry(.6,1.0,8,24),blk,[0,-.6,-.62],[1.5,1,.55]));
    const b=mesh(new THREE.CylinderGeometry(.1,.1,.03,24),new THREE.MeshBasicMaterial({color:'#dc0d18'}),[0,.76,.73]);b.rotation.x=PI/2-.55;g.add(b);X.bindi=b;
    // glasses: 0 = parked on the hair, 1 = on the nose
    const gl=X.glasses=new THREE.Group(),fm=mat('#17120f',{roughness:.35}),lens=new THREE.MeshBasicMaterial({color:'#e8f6ff',transparent:true,opacity:.045,depthWrite:false});g.add(gl);
    for(const x of[-1,1]){gl.add(mesh(new THREE.TorusGeometry(.345,.036,12,44),fm,[x*.385,0,0]));const l=mesh(new THREE.CircleGeometry(.34,32),lens,[x*.385,0,0]);l.castShadow=false;l.renderOrder=3;gl.add(l);gl.add(cap(.03,.95,fm,[x*.8,.03,-.5],[PI/2,0,x*.16]))}
    gl.add(mesh(new THREE.TorusGeometry(.075,.032,8,16,PI),fm,[0,.02,0]));
    X.glassesTo=k=>{gl.position.set(0,lerp(1.13,-.02,k),lerp(.42,1.1,k)+.35*sin(k*PI));gl.rotation.x=lerp(-.95,.06,k)};X.glassesTo(0);}
  let last='';X.face=p=>{const{lookX=0,lookY=0,lid=.05,brow=0,browY=0,wink=0,teeth=1}=p,id=[p.open,p.wide,p.smile,teeth,p.fang].join();if(id!==last){drawMouth(mc,p);mt.needsUpdate=true;last=id}
    for(const e of eyes){const ix=lookX*.075-e.sd*.018,iy=lookY*.095,z=(x,y)=>.13*sqrt(max(.05,1-(x/.25)**2-(y/.325)**2)),big=p.pupil||1,l=max(lid,e.sd>0?wink:0);
      e.iris.scale.set(.165*big,.205*big,.055);e.iris.position.set(ix,iy,z(ix,iy)-.018);e.iris.rotation.set(-iy*1.2,ix*1.4,0);
      const hb=min(1,big);e.h1.scale.set(.048*hb,.057*hb,.018);e.h2.scale.set(.02*hb,.026*hb,.012);e.h1.position.set(ix+.055*hb,iy+.095*hb,z(ix+.055,iy+.095)+.04);e.h2.position.set(ix-.05*hb,iy-.09*hb,z(ix-.05,iy-.09)+.04);
      e.lid.rotation.x=lerp(-1.3,1.45,l);e.h1.visible=l<.42&&!(X.milk>.4);e.h2.visible=l<.75&&!(X.milk>.4);
      const bx=e.sd*.385,by=.54+browY*.09;e.br.position.set(bx,by,surfZ(bx,by)+.05);e.br.rotation.set(-.4,e.sd*.35,e.sd*brow)}};
  // puffed cheeks and a red face
  const pc=[-1,1].map(x=>{const c=mesh(lo,sk,[x*.6,-.4,.52]);g.add(c);return c}),SK=[];X.puff=k=>pc.forEach((c,i)=>{c.visible=k>.02;c.scale.setScalar(.001+.46*k);c.position.set((i?1:-1)*(.56+.16*k),-.4,.5+.08*k)});X.puff(0);
  g.traverse(o=>{if(o.material&&o.material.color&&o.material.color.getHexString()===new THREE.Color(skin).getHexString()&&!SK.includes(o.material))SK.push(o.material)});const c0=new THREE.Color(skin),c1=new THREE.Color('#f0533c');X.flush=k=>SK.forEach(m=>m.color.copy(c0).lerp(c1,k));
  X.face({});g.userData=X;return g}

const limb=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())};
export function hand(skin,sd){const g=new THREE.Group(),m=mat(skin);g.add(mesh(S,m,[0,0,0],[.17,.09,.19]));
  const fs=[0,1,2,3].map(i=>{const p=new THREE.Group();p.position.set(-.115+i*.077,0,.14);const f=mesh(new THREE.CapsuleGeometry(.048,.15,6,12),m,[0,0,.09]);f.rotation.x=PI/2;p.add(f);g.add(p);return p});
  const t=mesh(new THREE.CapsuleGeometry(.05,.12,6,12),m,[.19,0,.07]);t.rotation.set(1.2,0,-.7);g.add(t);g.scale.x=sd;
  g.userData.f=fs;g.userData.pose=(curl=.15,point=curl,mid=curl,fold=0,splay=0)=>{t.position.set(lerp(.19,.05,fold),-.13*fold,lerp(.07,.13,fold));t.rotation.set(1.2*(1-fold),0,lerp(-.7,1.45,fold));fs.forEach((p,i)=>{p.rotation.x=(i===3?point:i===2?mid:curl)*1.9;p.rotation.y=splay?(i-1.5)*.3*splay:i>1&&mid<curl-.3?(i===3?.2:-.12):0})};g.userData.pose();return g}
// long green fingers with dark nails, hidden inside a normal hand until they are needed
export function claw(H,sd,skin='#a3c06f'){const g=new THREE.Group(),m=mat(skin,{roughness:.75}),nm=mat('#2b2a1c',{roughness:.45}),old=[...H.end.children];g.visible=false;H.end.add(g);g.add(mesh(S,m,[0,0,.02],[.21,.1,.25]));
  const F=[0,1,2,3].map(i=>{const L=[.92,1.08,1.04,.8][i],a=new THREE.Group(),b=new THREE.Group(),c=new THREE.Group();a.position.set(-.165+i*.108,0,.18);g.add(a);const p=(q,r,l,z)=>{const f=mesh(new THREE.CapsuleGeometry(r,l,6,12),m,[0,0,z]);f.rotation.x=PI/2;q.add(f)};p(a,.056,.3*L,.16*L);b.position.z=.36*L;a.add(b);b.add(mesh(lo,m,null,[.064,.064,.064]));p(b,.048,.26*L,.15*L);c.position.z=.33*L;b.add(c);const n=mesh(new THREE.ConeGeometry(.046,.26,12),nm,[0,.004,.1]);n.rotation.x=PI/2;c.add(n);return[a,b,i]});
  const T=new THREE.Group();T.position.set(.18,0,.04);const t=mesh(new THREE.CapsuleGeometry(.058,.28,6,12),m,[0,0,.16]);t.rotation.x=PI/2;const tn=mesh(new THREE.ConeGeometry(.05,.24,12),nm,[0,0,.44]);tn.rotation.x=PI/2;T.add(t,tn);g.add(T);
  // curl: 0 flat, 1 closed. wave: every finger can have its own bend
  H.claw=(on,curl=.25,spread=.5,wave=()=>0)=>{g.visible=on;old.forEach(o=>o.visible=!on);if(!on)return;for(const[a,b,i]of F){const k=curl+wave(i);a.rotation.set(k*1.1,(i-1.5)*.3*spread,0);b.rotation.x=k*1.5}T.rotation.set(.2+curl*.7,.75+.3*spread,0)};return H}
export function chappal(){const g=new THREE.Group();g.add(mesh(S,mat('#f3f0e6'),[0,0,.02],[.21,.045,.42]),mesh(S,mat('#1f6fd0'),[0,-.04,.02],[.215,.04,.425]));for(const x of[-1,1])g.add(cap(.03,.26,mat('#1f6fd0'),[x*.09,.1,.14],[1.0,0,x*.55]));return g}

export function limbs(g,sd,{L,r,root,m,end,pole0}){
  const u=mesh(new THREE.CapsuleGeometry(r,L-.1,10,24),m),f=mesh(new THREE.CapsuleGeometry(r*.86,L-.1,10,24),m),j=mesh(S,m,null,[r*1.2,r*1.2,r*1.2]);g.add(u,f,end,j);const J={s:new V(),e:new V(),t:new V()};
  return{end,J,u,f,j,pose:end.userData.pose,to(x,y,z,pole=pole0,rot=[0,0,0],st=false){const s=new V(...root),t=new V(x,y,z),D=t.clone().sub(s),k=st?max(1,(D.length()+.02)/(2*L)):1,L2=L*k;for(const m of[u,f])m.scale.set(1/sqrt(k),k,1/sqrt(k));const d=max(.15,min(D.length(),2*L2-.02));D.normalize();t.copy(s).addScaledVector(D,d);
    const p=new V(...pole);p.addScaledVector(D,-p.dot(D)).normalize();const e=s.clone().addScaledVector(D,d/2).addScaledVector(p,sqrt(max(0,L2*L2-d*d/4)));
    limb(u,s,e);limb(f,e,t);j.position.copy(s);end.position.copy(t).addScaledVector(t.clone().sub(e).normalize(),end.userData.off??.2);end.rotation.set(...rot);J.s.copy(s);J.e.copy(e);J.t.copy(t)}}}

export function makePerson({mum=false,genie=false}={}){
  const g=new THREE.Group(),skin=mum?'#eaae7a':'#e8a86e',top=mat(mum?'#c4115c':'#e8c02c',{roughness:.62});
  const prof=mum?[[.98,-1.2],[.72,-.5],[.66,0],[.76,.6],[.86,1.05],[.74,1.42],[.4,1.62],[.27,1.68]]:[[.88,-1.3],[.86,-.6],[.8,0],[.78,.5],[.68,.9],[.42,1.12],[.27,1.18]];
  const pts=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(40);
  const lg=new THREE.LatheGeometry(pts,40),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i),a=Math.atan2(lp.getZ(i),lp.getX(i)),k=1+(y<(mum?1.3:.85)?.018*sin(y*13+2*sin(a*2)+a):0);lp.setX(i,lp.getX(i)*k);lp.setZ(i,lp.getZ(i)*k)}lg.computeVertexNormals();
  top.side=THREE.DoubleSide;g.add(mesh(lg,top,null,[1,1,.78]));
  const neck=mesh(new THREE.CylinderGeometry(.25,.27,.6,32),mat(skin),[0,mum?1.8:1.28,0]);g.add(neck);
  const out={g,neck};
  if(mum){if(!genie){out.skirt=mesh(new THREE.CylinderGeometry(.74,1.7,4.2,56),mat('#e84785',{roughness:.65}),[0,-3.0,0],[1,1,.77]);g.add(out.skirt)}
    const dp=pts.filter(p=>p.y<1.5).map(p=>new THREE.Vector2(p.x*1.045+.01,p.y));
    g.add(mesh(new THREE.LatheGeometry(dp,14,.38,.5),mat('#ff7aa9',{roughness:.6,side:THREE.DoubleSide}),null,[1,1,.78]))}
  else g.add(mesh(S,mat('#1d4f9e'),[0,-1.12,0],[.78,.42,.6]));
  const head=makeHead({skin,mum});head.position.y=mum?2.95:2.42;g.add(head);out.head=head;out.X=head.userData;out.face=head.userData.face;
  const L=mum?.86:.62,sy=mum?1.28:.8,sx=mum?.86:.74,r=mum?.2:.175;
  out.sx=sx;out.sy=sy;out.mum=mum;out.hy=head.position.y;[out.L,out.R]=[-1,1].map(sd=>limbs(g,sd,{L,r,root:[sd*sx,sy,0],m:top,end:hand(skin,sd),pole0:[sd*.8,-1,-.3]}));
  if(!mum){const jean=mat('#1d4f9e',{roughness:.7});[out.FL,out.FR]=[-1,1].map(sd=>{const ft=new THREE.Group();ft.userData.off=.12;ft.add(mesh(lo,mat(skin),[0,.02,.13],[.17,.13,.33]));const ch=chappal();ch.position.set(0,-.12,.13);ft.add(ch);
    return limbs(g,sd,{L:.86,r:.25,root:[sd*.4,-1.2,0],m:jean,end:ft,pole0:[sd*.15,.2,1]})})}
  return out}
