// Mummy, Aunty and the boy at 10, 40, 80 and 1000 years. Flat, matte style, built from simple shapes.
import * as THREE from 'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
const V=THREE.Vector3,lerp=(a,b,t)=>a+(b-a)*t,R=[1,1.03,.96],PI=Math.PI;
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
export const mesh=(g,m,p,s)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);if(s)x.scale.set(...s);x.castShadow=x.receiveShadow=true;return x};
export const S=new THREE.SphereGeometry(1,40,28),lo=new THREE.SphereGeometry(1,30,20);
export const cap=(r,l,m,p,rot)=>{const x=mesh(new THREE.CapsuleGeometry(r,l,8,18),m,p);if(rot)x.rotation.set(...rot);return x};
export const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [c.getContext('2d'),t]};
const surfZ=(x,y,k=1)=>R[2]*k*Math.sqrt(Math.max(0,1-(x/(R[0]*k))**2-(y/(R[1]*k))**2));
// a patch that hugs the front of the head
function patch(x0,x1,y0,y1,tex,k){const g=new THREE.PlaneGeometry(1,1,28,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),y=lerp(y0,y1,p.getY(i)+.5);p.setXYZ(i,x,y,surfZ(x,y,k))}
  g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.7,depthWrite:false}))}

function drawMouth(c,{open=0,wide=1,smile=0,teeth=1}){
  const N=512;c.clearRect(0,0,N,N);const cx=N/2,W=lerp(112,140,Math.min(1,open*1.6))*wide,H=open*158,s=smile*42;c.lineCap='round';
  if(H<12){c.strokeStyle='#2c0c0c';c.lineWidth=15;c.beginPath();c.moveTo(cx-W*.85,190-s*.6);c.quadraticCurveTo(cx,190+s*1.3,cx+W*.85,190-s*.6);c.stroke();return}
  const y=118+H,path=()=>{c.beginPath();c.moveTo(cx-W,y-s*.5);c.bezierCurveTo(cx-W,y-H*1.25+Math.max(0,s)*.9,cx+W,y-H*1.25+Math.max(0,s)*.9,cx+W,y-s*.5);c.bezierCurveTo(cx+W,y+H*1.3,cx-W,y+H*1.3,cx-W,y-s*.5);c.closePath()};
  path();c.fillStyle='#2b060a';c.fill();c.save();path();c.clip();
  c.fillStyle='#e0557c';c.beginPath();c.ellipse(cx,y+H*.98,W*.66,H*.42,0,0,7);c.fill();
  if(teeth){const g=c.createLinearGradient(0,y-H,0,y-H*.2);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d5d9e0');c.fillStyle=g;
  const ty=y-H*.56+Math.max(0,s)*.25;c.beginPath();c.moveTo(cx-W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty-H*.42,cx+W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty+H*.62,cx-W*.9,ty+H*.1-s*.3);c.fill();}
  else{c.fillStyle='#e58a9a';c.beginPath();c.ellipse(cx,y-H*.86,W*.8,H*.34,0,0,7);c.fill();c.fillStyle='#fff8e6';c.beginPath();c.roundRect(cx+W*.18,y-H*.66,W*.26,H*.42,10);c.fill()}
  c.restore()}

function makeHead({skin,mum,bone,aunty}){
  const g=new THREE.Group(),sk=mat(skin),blk=mat('#0f0d0c',{roughness:.55}),X={},browM=X.browM=mat('#0f0d0c',{roughness:.6});
  g.add(bone?mesh(S,sk,[0,.1,-.02],[1,.93,.95]):mesh(S,sk,[0,0,0],R));
  if(!bone)for(const x of[-1,1])g.add(mesh(lo,sk,[x*1.0,-.08,-.04],[.11,.19,.11]));
  const nose=X.nose=mesh(lo,sk,[0,-.2,surfZ(0,-.2)+.04],[.145,.14,.13]);if(!bone)g.add(nose);
  const [bc,bt]=canvasTex(128,128);bc.fillStyle='rgba(240,120,98,.42)';bc.beginPath();bc.ellipse(64,64,56,56,0,0,7);bc.fill();
  if(!bone)for(const x of[-1,1])g.add(patch(x*.58-.17,x*.58+.17,-.52,-.33,bt,1.004));
  const [mc,mt]=canvasTex(512,512);const mouth=patch(-.52,.52,-.97,-.2,mt,1.012);mouth.renderOrder=2;if(!bone)g.add(mouth);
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
  if(bone){
    // skull: dark sockets, nose hole, upper teeth, a jaw that opens and can fall off, and his last tuft of hair
    const dk=mat('#2a1d16',{roughness:.9});for(const x of[-1,1]){const q=mesh(lo,dk,[x*.375,.05,surfZ(x*.375,.05)-.075],[.37,.44,.1]);q.rotation.y=x*.3;g.add(q);const n=mesh(lo,dk,[x*.065,-.3,.985],[.06,.1,.05]);n.rotation.z=x*.35;g.add(n)}
    for(const x of[-1,1]){const c=mesh(lo,sk,[x*.62,-.27,.5],[.27,.17,.27]);c.rotation.z=-x*.25;g.add(c)}
    const arch=(G,y0,h,w,d,up)=>{G.add(mesh(new RoundedBoxGeometry(w,h,d,5,.13),sk,[0,y0,.5]))};arch(g,-.5,.36,.92,.74);
    const tt=mat('#fffdf6',{roughness:.3}),row=(G,y,n,w,h)=>{G.add(mesh(new RoundedBoxGeometry(w*n*.94,h*.8,.3,3,.05),dk,[0,y,.66]));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w,z=.865-.42*x*x;const q=mesh(new RoundedBoxGeometry(w*.84,h,.12,3,.045),tt,[x,y,z]);q.rotation.y=x*.8;G.add(q)}};row(g,-.74,6,.142,.2);
    X.maw=mesh(new RoundedBoxGeometry(.78,.66,.34,4,.1),dk,[0,-.86,.3]);g.add(X.maw);
    const jw=X.jaw=new THREE.Group();g.add(jw);jw.add(mesh(new RoundedBoxGeometry(.86,.27,.7,5,.13),sk,[0,-1.08,.48]));for(const x of[-1,1]){const q=mesh(new THREE.CapsuleGeometry(.095,.5,6,12),sk,[x*.46,-.84,.2]);q.rotation.x=-.62;jw.add(q)}row(jw,-.94,6,.13,.17);
    const sp=X.spikes=new THREE.Group();g.add(sp);for(let i=0;i<4;i++){const a=(i-1.5)*.3,k=mesh(new THREE.ConeGeometry(.05,.3,8),blk),d=new V(Math.sin(a)*.6,.92,Math.cos(a)*.25).normalize();k.position.copy(d).multiplyScalar(1.08);k.quaternion.setFromUnitVectors(new V(0,1,0),d);sp.add(k)}
  }else if(!mum){
    const c=X.cap=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.37),blk,[0,.03,-.02],[1.02,1.0,1.02]);c.rotation.x=-.2;g.add(c);
    const sp=X.spikes=new THREE.Group();g.add(sp);
    for(let i=0;i<7;i++){const a=lerp(-.85,.85,i/6),k=mesh(new THREE.ConeGeometry(.055,.17,9),blk);
      const d=new V(Math.sin(a)*.62,.86,Math.cos(a)*.42).normalize();k.position.copy(d.clone().multiplyScalar(1.1));k.quaternion.setFromUnitVectors(new V(0,1,0),d.add(new V(0,.1,.35)).normalize());sp.add(k)}
    // everything that grows on him shares one hair colour, so it can turn white
    const hm=X.hairM=mat('#17120f',{roughness:.7});
    const sh=X.side=new THREE.Group();sh.visible=false;g.add(sh);X.sideM=mat('#17120f',{roughness:.75,side:THREE.DoubleSide});{const G=new THREE.PlaneGeometry(1,1,56,10),p=G.attributes.position,A=PI-1.36;for(let i=0;i<p.count;i++){const a=p.getX(i)*2*A,v=p.getY(i)*2,u=Math.abs(a)/A,th=PI*(lerp(.575,.44,u**1.5)-v*.15*Math.sqrt(1-u**5)),R=1.03+.05*(1-v*v)*(1-u**6);p.setXYZ(i,Math.sin(a)*Math.sin(th)*R,Math.cos(th)*R,-Math.cos(a)*Math.sin(th)*R-.01)}G.computeVertexNormals();sh.add(mesh(G,X.sideM))}
    X.tuft=new THREE.Group();sh.add(X.tuft);for(const x of[-1,1])for(let i=0;i<5;i++)X.tuft.add(mesh(lo,X.sideM,[x*(.99+.035*(i%2)),.3-.13*i+.05*(i%2),-.16-.1*(i%3)],[.1,.13,.17]));
    const cb=X.comb=new THREE.Group();cb.visible=false;g.add(cb);for(let i=0;i<6;i++){const a0=.42+.03*(i%3),a1=1.72+.12*((i*5)%4),z=.52-.17*i,r=Math.sqrt(Math.max(.1,1.05*1.05-(z*1.02)**2)),P=[];for(let k=0;k<=10;k++){const a=lerp(a0,a1,k/10),w=.018*Math.sin(k*1.3+i);P.push(new V(-Math.cos(a)*r*1.0,Math.sin(a)*r*1.03+.012,z-.1+w+.1*(k/10)))}cb.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),22,.024,7),X.sideM))}
    const ms=X.mous=new THREE.Group();ms.visible=false;ms.position.set(0,-.385,.99);g.add(ms);for(const x of[-1,1]){const a=mesh(new THREE.CapsuleGeometry(.085,.26,8,14),hm,[x*.17,-.01,-.02]);a.rotation.set(0,x*.32,x*1.22);const b=mesh(new THREE.CapsuleGeometry(.05,.17,6,12),hm,[x*.4,.0,-.1]);b.rotation.set(0,x*.4,-x*.55);ms.add(a,b)}
    // beard: a fringe along the jaw plus long strands that hang from the chin
    const bd=X.beard=new THREE.Group();bd.visible=false;g.add(bd);const fr=X.fringe=new THREE.Group();bd.add(fr);
    for(let i=0;i<=24;i++){const a=lerp(-1.42,1.42,i/24),u=Math.abs(a)/1.42,y=-.94+.86*u**1.9,q=Math.sqrt(Math.max(0,1-(y/1.03)**2)),b=mesh(lo,hm,[Math.sin(a)*q*1.01,y,Math.cos(a)*q*.98],[.19-.05*u,.21,.17]);b.rotation.z=-a*.5;fr.add(b)}
    const strand=(x,z,r,l,k)=>{const q=new THREE.CapsuleGeometry(r,1,6,12,14),p=q.attributes.position;for(let i=0;i<p.count;i++){const v=THREE.MathUtils.clamp(.5-p.getY(i),0,1),w=1-.6*v*v;p.setXYZ(i,p.getX(i)*w+.05*Math.sin(v*7+k)*v+x*(1-.55*v*v),(p.getY(i)-.5)*l,p.getZ(i)*w*.8+z+.04*Math.sin(v*5+k*2)*v)}q.computeVertexNormals();return q};
    const lg=X.long=new THREE.Group();lg.position.set(0,-.82,.62);bd.add(lg);[-3,-2,-1,0,1,2,3].forEach((i,k)=>lg.add(mesh(strand(i*.15,-.03*Math.abs(i),.125,1-.1*Math.abs(i),k*1.7),hm)));[-2.5,-1.5,-.5,.5,1.5,2.5].forEach((i,k)=>lg.add(mesh(strand(i*.17,-.16,.13,.9-.08*Math.abs(i),k*2.3+1),hm)));
    X.beardTo=(L,swing=-.2,side=0)=>{bd.visible=L>.01;if(!bd.visible)return;const f=Math.min(1,L*2.2);fr.scale.set(lerp(.86,1,f),lerp(.86,1,f),lerp(.86,1,f));lg.scale.set(lerp(.5,1,Math.min(1,L))+.06*L,L,lerp(.6,1,Math.min(1,L))+.05*L);lg.rotation.set(swing,0,side)};
    // wrinkles
    const [wc,wt]=canvasTex(512,512);wc.strokeStyle='rgba(120,66,34,.55)';wc.lineCap='round';wc.lineWidth=7;const ln=(...p)=>{wc.beginPath();wc.moveTo(p[0],p[1]);wc.quadraticCurveTo(p[2],p[3],p[4],p[5]);wc.stroke()};
    ln(140,62,256,36,372,62);ln(160,96,256,72,352,96);ln(182,128,256,108,330,128);for(const x of[-1,1]){ln(256+x*196,214,256+x*226,206,256+x*246,186);ln(256+x*198,232,256+x*226,232,256+x*250,226);ln(256+x*196,250,256+x*222,258,256+x*244,268);ln(256+x*64,326,256+x*120,362,256+x*128,420);ln(256+x*52,276,256+x*92,304,256+x*150,284)}wt.needsUpdate=true;
    const wr=X.wrinkle=patch(-.9,.9,-.8,.92,wt,1.006);wr.renderOrder=1;wr.visible=false;g.add(wr);
  }else{
    const c=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.45),blk,[0,.04,-.06],[1.02,1.03,1.02]);c.rotation.x=-.5;g.add(c);
    X.locks=[-1,1].map(x=>{
      const sw=mesh(lo,blk,[x*.5,.8,.42],[.6,.2,.27]);sw.rotation.set(.3,x*.42,-x*.56);g.add(sw);(X.swirl||=[]).push(sw);
      const q=new THREE.Group();q.position.set(x*1.0,.2,-.06);const lock=mesh(new THREE.CapsuleGeometry(.235,1.55,8,20),blk,[x*.02,-.8,0]);lock.rotation.z=x*.08;q.add(lock);g.add(q);return q});
    g.add(mesh(new THREE.CapsuleGeometry(.6,1.0,8,24),blk,[0,-.6,-.62],[1.5,1,.55]));
    const b=mesh(new THREE.CylinderGeometry(.1,.1,.03,24),new THREE.MeshBasicMaterial({color:'#dc0d18'}),[0,.76,.73]);b.rotation.x=PI/2-.55;g.add(b);
    // glasses: 0 = parked on the hair, 1 = on the nose
    const gl=X.glasses=new THREE.Group(),fm=mat('#17120f',{roughness:.35}),lens=new THREE.MeshBasicMaterial({color:'#e8f6ff',transparent:true,opacity:.045,depthWrite:false});g.add(gl);
    for(const x of[-1,1]){gl.add(mesh(new THREE.TorusGeometry(.345,.036,12,44),fm,[x*.385,0,0]));const l=mesh(new THREE.CircleGeometry(.34,32),lens,[x*.385,0,0]);l.castShadow=false;l.renderOrder=3;gl.add(l);gl.add(cap(.03,.95,fm,[x*.8,.03,-.5],[PI/2,0,x*.16]))}
    const bd=mesh(new THREE.TorusGeometry(.075,.032,8,16,PI),fm,[0,.02,0]);gl.add(bd);
    X.glassesTo=k=>{gl.position.set(0,lerp(1.13,-.02,k),lerp(.42,1.1,k)+.35*Math.sin(k*PI));gl.rotation.x=lerp(-.95,.06,k)};X.glassesTo(0)}
  if(mum){
    // dupatta over the head, for when someone's mother-in-law walks in
    const vm=mat('#ff7aa9',{roughness:.62,side:THREE.DoubleSide}),vl=X.veil=new THREE.Group();vl.visible=false;g.add(vl);const a=mesh(new THREE.SphereGeometry(1.24,44,22,0,PI*2,0,PI*.52),vm,[0,.04,-.12],[1.06,1.05,1.04]);a.rotation.x=-.62;vl.add(a);
    const bk=mesh(new THREE.CylinderGeometry(1.16,1.5,2.5,36,1,true,PI/2-.2,PI+.4),vm,[0,-1.0,-.2],[1.1,1,.78]);vl.add(bk);const hem=mesh(new THREE.TorusGeometry(1.285,.05,8,48,PI*1.08),mat('#ffd23f',{roughness:.5}),[0,.02,.02]);hem.rotation.set(-.34,0,-PI*.04);hem.scale.set(1.02,1.04,1);vl.add(hem);
    if(aunty){g.add(mesh(lo,blk,[0,.72,-1.02],[.52,.5,.46]));const gd=mat('#ffc83a',{roughness:.3,metalness:.35});for(const x of[-1,1]){const e=mesh(new THREE.TorusGeometry(.17,.045,10,24),gd,[x*1.07,-.42,.12]);e.rotation.y=PI/2-x*.5;g.add(e);g.add(mesh(lo,gd,[x*1.07,-.66,.14],[.075,.09,.075]))}X.fl=[-.5,0,.5].map(a=>{const f=mesh(lo,mat('#fff4e6'),[Math.sin(a)*.62,1.12,-.98+.1*Math.cos(a)],[.13,.13,.13]);g.add(f);return f})}}
  let last='';X.face=p=>{if(X.jaw){const o=p.open||0;X.jaw.position.y=-.24*o;X.jaw.rotation.x=.12*o}const{lookX=0,lookY=0,lid=.05,brow=0,browY=0,wink=0,teeth=1}=p,id=[p.open,p.wide,p.smile,teeth].join();if(!X.jaw&&id!==last){drawMouth(mc,p);mt.needsUpdate=true;last=id}
    for(const e of eyes){const ix=lookX*.075-e.sd*.018,iy=lookY*.095,z=(x,y)=>.13*Math.sqrt(Math.max(.05,1-(x/.25)**2-(y/.325)**2)),big=p.pupil||1,l=Math.max(lid,e.sd>0?wink:0);
      e.iris.scale.set(.165*big,.205*big,.055);e.iris.position.set(ix,iy,z(ix,iy)-.018);e.iris.rotation.set(-iy*1.2,ix*1.4,0);
      const hb=Math.min(1,big);e.h1.scale.set(.048*hb,.057*hb,.018);e.h2.scale.set(.02*hb,.026*hb,.012);e.h1.position.set(ix+.055*hb,iy+.095*hb,z(ix+.055,iy+.095)+.04);e.h2.position.set(ix-.05*hb,iy-.09*hb,z(ix-.05,iy-.09)+.04);
      e.lid.rotation.x=lerp(-1.3,1.45,l);e.h1.visible=l<.42;e.h2.visible=l<.75;
      const bx=e.sd*.385,by=.54+browY*.09;e.br.position.set(bx,by,surfZ(bx,by)+.05);e.br.rotation.set(-.4,e.sd*.35,e.sd*brow)}};
  X.face({});g.userData=X;return g}

const limb=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())};
function hand(skin,sd){const g=new THREE.Group(),m=mat(skin);g.add(mesh(S,m,[0,0,0],[.17,.09,.19]));
  const fs=[0,1,2,3].map(i=>{const p=new THREE.Group();p.position.set(-.115+i*.077,0,.14);const f=mesh(new THREE.CapsuleGeometry(.048,.15,6,12),m,[0,0,.09]);f.rotation.x=PI/2;p.add(f);g.add(p);return p});
  const t=mesh(new THREE.CapsuleGeometry(.05,.12,6,12),m,[.19,0,.07]);t.rotation.set(1.2,0,-.7);g.add(t);g.scale.x=sd;
  g.userData.pose=(curl=.15,point=curl,mid=curl,fold=0)=>{t.position.set(lerp(.19,.05,fold),-.13*fold,lerp(.07,.13,fold));t.rotation.set(1.2*(1-fold),0,lerp(-.7,1.45,fold));fs.forEach((p,i)=>{p.rotation.x=(i===3?point:i===2?mid:curl)*1.9;p.rotation.y=i>1&&mid<curl-.3?(i===3?.2:-.12):0})};g.userData.pose();return g}
function chappal(){const g=new THREE.Group();g.add(mesh(S,mat('#f3f0e6'),[0,0,.02],[.21,.045,.42]),mesh(S,mat('#1f6fd0'),[0,-.04,.02],[.215,.04,.425]));for(const x of[-1,1])g.add(cap(.03,.26,mat('#1f6fd0'),[x*.09,.1,.14],[1.0,0,x*.55]));return g}
export {chappal};

function limbs(g,sd,{L,r,root,m,end,pole0,knob}){
  const u=mesh(new THREE.CapsuleGeometry(r,L-.1,10,24),m),f=mesh(new THREE.CapsuleGeometry(r*.86,L-.1,10,24),m),j=mesh(S,m,null,[r*1.2,r*1.2,r*1.2]);g.add(u,f,end,j);if(knob)for(const q of[u,f])for(const e of[-1,1])for(const x of[-1,1])q.add(mesh(lo,m,[x*r*.8,e*(L/2-.03),0],[r*1.25,r*1.15,r*1.25]));const J={s:new V(),e:new V(),t:new V()};
  return{end,J,u,f,j,pose:end.userData.pose,to(x,y,z,pole=pole0,rot=[0,0,0]){const s=new V(...root),t=new V(x,y,z),D=t.clone().sub(s);const d=Math.max(.15,Math.min(D.length(),2*L-.02));D.normalize();t.copy(s).addScaledVector(D,d);
    const p=new V(...pole);p.addScaledVector(D,-p.dot(D)).normalize();const e=s.clone().addScaledVector(D,d/2).addScaledVector(p,Math.sqrt(Math.max(0,L*L-d*d/4)));
    limb(u,s,e);limb(f,e,t);j.position.copy(s);end.position.copy(t).addScaledVector(t.clone().sub(e).normalize(),end.userData.off??.2);end.rotation.set(...rot);J.s.copy(s);J.e.copy(e);J.t.copy(t)}}}

export function makePerson({mum=false,aunty=false,bone=false}={}){
  const g=new THREE.Group(),skin=bone?'#efe6d2':aunty?'#dc9c68':mum?'#eaae7a':'#e8a86e',top=mat(aunty?'#0d8f72':mum?'#c4115c':'#e8c02c',{roughness:.62});if(bone)return makeSkeleton(g,skin);
  const prof=mum?[[.98,-1.2],[.72,-.5],[.66,0],[.76,.6],[.86,1.05],[.74,1.42],[.4,1.62],[.27,1.68]]:[[.88,-1.3],[.86,-.6],[.8,0],[.78,.5],[.68,.9],[.42,1.12],[.27,1.18]];
  const pts=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(40);
  const lg=new THREE.LatheGeometry(pts,40),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i),a=Math.atan2(lp.getZ(i),lp.getX(i)),k=1+(y<(mum?1.3:.85)?.018*Math.sin(y*13+2*Math.sin(a*2)+a):0);lp.setX(i,lp.getX(i)*k);lp.setZ(i,lp.getZ(i)*k)}lg.computeVertexNormals();
  top.side=THREE.DoubleSide;g.add(mesh(lg,top,null,[1,1,.78]));
  g.add(mesh(new THREE.CylinderGeometry(.25,.27,.6,32),mat(skin),[0,mum?1.8:1.28,0]));
  const out={g};
  if(mum){const sm=mat(aunty?'#f39a1d':'#e84785',{roughness:.65});out.skirt=mesh(new THREE.CylinderGeometry(.74,1.7,4.2,56),sm,[0,-3.0,0],[1,1,.77]);g.add(out.skirt);
    const dp=pts.filter(p=>p.y<1.5).map(p=>new THREE.Vector2(p.x*1.045+.01,p.y));
    g.add(mesh(new THREE.LatheGeometry(dp,14,.38,.5),mat(aunty?'#7b3fd0':'#ff7aa9',{roughness:.6,side:THREE.DoubleSide}),null,[1,1,.78]))}
  else{g.add(mesh(S,mat('#1d4f9e'),[0,-1.12,0],[.78,.42,.6]));
    // uncle's belly pushes the T-shirt up
    const bl=out.belly=new THREE.Group();bl.visible=false;g.add(bl);bl.add(mesh(S,top,[0,-.3,.34],[1.16,.98,1.02]),mesh(S,mat(skin),[0,-.6,.36],[1.08,.86,1.0]),mesh(lo,mat('#a8683c'),[0,-.78,1.345],[.07,.09,.04]))}
  const head=makeHead({skin,mum,aunty});head.position.y=mum?2.95:2.42;g.add(head);out.head=head;out.X=head.userData;out.face=head.userData.face;
  const L=mum?.86:.62,sy=mum?1.28:.8,sx=mum?.86:.74,r=mum?.2:.175;
  [out.L,out.R]=[-1,1].map(sd=>limbs(g,sd,{L,r,root:[sd*sx,sy,0],m:top,end:hand(skin,sd),pole0:[sd*.8,-1,-.3]}));
  if(!mum){const jean=mat('#1d4f9e',{roughness:.7});[out.FL,out.FR]=[-1,1].map(sd=>{const ft=new THREE.Group();ft.userData.off=.12;ft.add(mesh(lo,mat(skin),[0,.02,.13],[.17,.13,.33]));const ch=chappal();ch.position.set(0,-.12,.13);ft.add(ch);(out.chap||=[]).push(ch);
    return limbs(g,sd,{L:.86,r:.25,root:[sd*.4,-1.2,0],m:jean,end:ft,pole0:[sd*.15,.2,1]})})}
  if(aunty)g.scale.set(1.1,1,1.12);return out}

// the boy after 1000 years: same eyes, same hair tuft, rags of the same yellow T-shirt
function makeSkeleton(g,skin){
  const bm=mat(skin,{roughness:.7}),out={g};for(let i=0;i<9;i++)g.add(mesh(lo,bm,[0,-1.05+i*.27,-.12+.05*Math.sin(i*.5)],[.15,.12,.15]));
  const ribs=out.ribs=new THREE.Group();g.add(ribs);for(let i=0;i<5;i++){const w=[.62,.7,.72,.66,.54][i];const t=mesh(new THREE.TorusGeometry(1,.075,8,34,PI*1.86),bm,[0,.72-i*.27,.04],[w,w*.72,1]);t.rotation.set(PI/2+.12,0,PI*1.5+PI*.07);ribs.add(t)}
  g.add(cap(.09,1.35,bm,[0,.88,.02],[0,0,PI/2]),mesh(new THREE.CapsuleGeometry(.09,.9,6,12),bm,[0,.28,.58],[1,1,.7]));for(const x of[-1,1]){const p=mesh(lo,bm,[x*.3,-1.12,0],[.34,.26,.24]);p.rotation.z=x*.5;g.add(p)}
  // torn shirt: a cylinder with a ragged lower edge
  const rag=(r0,r1,h,y,c,n)=>{const q=new THREE.CylinderGeometry(r0,r1,h,n,1,true),p=q.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const a=Math.atan2(p.getX(i),p.getZ(i)),k=Math.round(a/(2*PI)*n);p.setY(i,p.getY(i)+(k%2?.3:-.06)+.1*Math.sin(k*2.3))}q.computeVertexNormals();const m=mesh(q,mat(c,{side:THREE.DoubleSide,roughness:.8}),[0,y,0],[1,1,.8]);g.add(m);return m};
  out.shirt=rag(.5,.86,.62,.78,'#c9a42a',22);out.pants=rag(.6,.74,.5,-1.12,'#27508c',18);
  const head=makeHead({skin,bone:true});head.position.y=2.42;g.add(head);g.add(mesh(new THREE.CylinderGeometry(.13,.15,.7,16),bm,[0,1.35,-.05]));out.head=head;out.X=head.userData;out.face=head.userData.face;
  [out.L,out.R]=[-1,1].map(sd=>{const h=hand(skin,sd);h.scale.multiplyScalar(.92);return limbs(g,sd,{L:.62,r:.085,root:[sd*.74,.8,0],m:bm,end:h,pole0:[sd*.8,-1,-.3],knob:1})});
  [out.FL,out.FR]=[-1,1].map(sd=>{const ft=new THREE.Group();ft.userData.off=.12;ft.add(mesh(lo,bm,[0,.0,.13],[.16,.1,.33]));const ch=chappal();ch.position.set(0,-.12,.13);ft.add(ch);(out.chap||=[]).push(ch);return limbs(g,sd,{L:.86,r:.095,root:[sd*.34,-1.2,0],m:bm,end:ft,pole0:[sd*.15,.2,1],knob:1})});
  return out}
