// The boy and Mummy. Flat, matte style. Built from simple shapes so any part can stretch into the phone.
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

/* Suction: every point slides toward the phone. Near points go first, so the body stretches like a noodle.
   uS 0 = normal, 1 = fully inside. */
export const suction=()=>({uP:{value:new V()},uA:{value:new V(0,0,1)},uS:{value:0},uR:{value:6}});
export function makeSuckable(root,u){const seen=new Set();root.traverse(o=>{const m=o.material;if(!m||seen.has(m))return;seen.add(m);
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
uniform vec3 uP,uA;uniform float uS,uR;
vec3 suck(vec3 w){if(uS<=0.)return w;vec3 d=w-uP;float r=length(d);if(r<1e-4)return w;
 float q=clamp(uS/mix(.2,1.,clamp(r/uR,0.,1.)),0.,1.),r2=r*(1.-q*q*(.3+.7*q)),k=min(uS*5.,1.),c=dot(d/r,uA);
 vec3 l=d/r-uA*c;float an=k*.45*(1.-smoothstep(0.,uR*.5,r2));l=l*cos(an)+cross(uA,l)*sin(an);
 return uP+r2*(uA*c+l*mix(1.,mix(.16,1.,smoothstep(0.,uR*.62,r2)),k));}`)
   .replace('#include <project_vertex>',`vec4 wpS=modelMatrix*vec4(transformed,1.);wpS.xyz=suck(wpS.xyz);vec4 mvPosition=viewMatrix*wpS;gl_Position=projectionMatrix*mvPosition;`)
   .replace('#include <worldpos_vertex>',`#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0
vec4 worldPosition=wpS;
#endif`)};m.customProgramCacheKey=()=>'suck'})}

// a little phone screen, mirrored in shiny eyes
const reflTex=(()=>{const[c,t]=canvasTex(96,168),s=new Path2D(),q=new Path2D();s.roundRect(3,3,90,162,22);c.fillStyle='#ffffff';c.fill(s);q.roundRect(11,13,74,142,14);const g=c.createLinearGradient(0,14,60,154);g.addColorStop(0,'#35b8ff');g.addColorStop(.55,'#a77bff');g.addColorStop(1,'#ff5fa8');c.fillStyle=g;c.fill(q);c.fillStyle='#fff';c.beginPath();c.moveTo(35,60);c.lineTo(69,84);c.lineTo(35,108);c.closePath();c.fill();t.needsUpdate=true;return t})();
function drawMouth(c,{open=0,wide=1,smile=0,zig=0}){
  const N=512;c.clearRect(0,0,N,N);const cx=N/2,W=lerp(112,140,Math.min(1,open*1.6))*wide,H=open*158,s=smile*42;c.lineCap='round';
  if(zig){c.fillStyle='#ffffff';c.strokeStyle='#2c0c0c';c.lineWidth=13;c.lineJoin='round';c.beginPath();const n=9;for(let i=0;i<=n;i++)c.lineTo(cx-150+300*i/n,150+(i%2?26:0));for(let i=n;i>=0;i--)c.lineTo(cx-150+300*i/n,232+(i%2?26:0));c.closePath();c.fill();c.stroke();c.beginPath();for(let i=0;i<=n;i++)c.lineTo(cx-150+300*i/n,191+(i%2?26:0));c.stroke();return}
  if(H<12){c.strokeStyle='#2c0c0c';c.lineWidth=15;c.beginPath();c.moveTo(cx-W*.85,190-s*.6);c.quadraticCurveTo(cx,190+s*1.3,cx+W*.85,190-s*.6);c.stroke();return}
  const y=118+H,path=()=>{c.beginPath();c.moveTo(cx-W,y-s*.5);c.bezierCurveTo(cx-W,y-H*1.25+Math.max(0,s)*.9,cx+W,y-H*1.25+Math.max(0,s)*.9,cx+W,y-s*.5);c.bezierCurveTo(cx+W,y+H*1.3,cx-W,y+H*1.3,cx-W,y-s*.5);c.closePath()};
  path();c.fillStyle='#2b060a';c.fill();c.save();path();c.clip();
  c.fillStyle='#e0557c';c.beginPath();c.ellipse(cx,y+H*.98,W*.66,H*.42,0,0,7);c.fill();
  const g=c.createLinearGradient(0,y-H,0,y-H*.2);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d5d9e0');c.fillStyle=g;
  const ty=y-H*.56+Math.max(0,s)*.25;c.beginPath();c.moveTo(cx-W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty-H*.42,cx+W*.9,ty+H*.1-s*.3);c.quadraticCurveTo(cx,ty+H*.62,cx-W*.9,ty+H*.1-s*.3);c.fill();
  c.restore()}

function makeHead({skin,mum}){
  const g=new THREE.Group(),sk=mat(skin),blk=mat('#0f0d0c',{roughness:.55}),X={};
  g.add(mesh(S,sk,[0,0,0],R));
  for(const x of[-1,1])g.add(mesh(lo,sk,[x*1.0,-.08,-.04],[.11,.19,.11]));
  const nose=X.nose=mesh(lo,sk,[0,-.2,surfZ(0,-.2)+.04],[.145,.14,.13]);g.add(nose);
  const [bc,bt]=canvasTex(128,128);bc.fillStyle='rgba(240,120,98,.42)';bc.beginPath();bc.ellipse(64,64,56,56,0,0,7);bc.fill();
  for(const x of[-1,1])g.add(patch(x*.58-.17,x*.58+.17,-.52,-.33,bt,1.004));
  const [mc,mt]=canvasTex(512,512);const mouth=patch(-.52,.52,-.97,-.2,mt,1.012);mouth.renderOrder=2;g.add(mouth);
  const eyes=[-1,1].map(sd=>{
    const e=new THREE.Group(),x=sd*.375,y=.06;e.position.set(x,y,surfZ(x,y)-.02);e.rotation.set(-.05,sd*.13,0);g.add(e);
    e.add(mesh(lo,sk,[0,-.015,-.05],[.3,.375,.13]));
    e.add(mesh(lo,mat('#ffffff',{roughness:.3}),[0,0,0],[.25,.325,.13]));
    const iris=mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshBasicMaterial({color:'#200f09'}),null,[.165,.205,.055]);e.add(iris);iris.castShadow=false;
    const w=new THREE.MeshBasicMaterial({color:'#ffffff'});const h1=mesh(lo,w,null,[.048,.057,.018]),h2=mesh(lo,w,null,[.02,.026,.012]);h1.castShadow=h2.castShadow=false;e.add(h1,h2);const rf=new THREE.Mesh(new THREE.PlaneGeometry(.15,.262),new THREE.MeshBasicMaterial({map:reflTex,transparent:true,color:new THREE.Color(1.12,1.12,1.12)}));rf.visible=false;e.add(rf);
    const lp=new THREE.Group();lp.scale.set(.275,.352,.19);e.add(lp);const lid=new THREE.Group();lp.add(lid);
    lid.add(mesh(new THREE.SphereGeometry(1,30,16,0,PI*2,0,PI/2),mat(skin,{side:THREE.DoubleSide})));
    const lash=mesh(new THREE.TorusGeometry(1.03,mum?.08:.045,8,32,PI),blk);lash.rotation.x=PI/2;lid.add(lash);
    if(mum){const f=mesh(new THREE.CapsuleGeometry(.075,.24,6,10),blk,[sd*1.1,.06,.05]);f.rotation.z=-sd*.95;lid.add(f)}
    const br=new THREE.Group();g.add(br);const c=mesh(new THREE.CapsuleGeometry(.047,.3,6,12),blk);c.rotation.z=PI/2;br.add(c);
    return{sd,g:e,iris,h1,h2,lid,br,rf}});X.eyes=eyes;
  if(!mum){
    const c=mesh(new THREE.SphereGeometry(1.05,40,24,0,PI*2,0,PI*.37),blk,[0,.03,-.02],[1.02,1.0,1.02]);c.rotation.x=-.2;g.add(c);
    const sp=X.spikes=new THREE.Group();g.add(sp);
    for(let i=0;i<7;i++){const a=lerp(-.85,.85,i/6),k=mesh(new THREE.ConeGeometry(.055,.17,9),blk);
      const d=new V(Math.sin(a)*.62,.86,Math.cos(a)*.42).normalize();k.position.copy(d.clone().multiplyScalar(1.1));k.quaternion.setFromUnitVectors(new V(0,1,0),d.add(new V(0,.1,.35)).normalize());sp.add(k)}
    // burnt hair after the electric shock
    const z=X.zap=new THREE.Group();z.visible=false;g.add(z);
    for(let i=0;i<34;i++){const a=i*2.39996,h=1-(i+.5)/34*.95,q=Math.sqrt(1-h*h),d=new V(Math.cos(a)*q,h*.9+.12,Math.sin(a)*q-.12).normalize();if(d.z>.62&&d.y<.72)continue;const L=.75+.35*((i*7)%5)/5,k=mesh(new THREE.ConeGeometry(.1,L,7),blk);
      k.position.copy(d).multiplyScalar(.98+L/2);k.quaternion.setFromUnitVectors(new V(0,1,0),d);z.add(k)}
    const [sc,st]=canvasTex(256,256);for(const[x,y,r,a]of[[60,150,46,.8],[196,160,50,.75],[128,40,60,.7],[70,60,40,.6],[190,70,44,.65],[128,225,40,.7],[30,100,34,.6],[226,110,34,.6]]){const q=sc.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,`rgba(38,30,28,${a})`);q.addColorStop(.6,`rgba(38,30,28,${a*.75})`);q.addColorStop(1,'rgba(38,30,28,0)');sc.fillStyle=q;sc.fillRect(0,0,256,256)}
    const soot=X.soot=patch(-.86,.86,-.88,.7,st,1.006);soot.renderOrder=1;soot.visible=false;g.add(soot);
    // dog filter
    const dog=X.dog=new THREE.Group();dog.visible=false;g.add(dog);const br=mat('#8a4f24'),pk=mat('#f29aa8');
    X.ears=[-1,1].map(x=>{const e=new THREE.Group();e.position.set(x*.62,.86,.2);e.add(mesh(lo,br,[x*.2,.12,0],[.3,.5,.13]),mesh(lo,pk,[x*.2,.12,.08],[.17,.33,.09]));e.rotation.z=-x*.5;dog.add(e);return e});
    dog.add(mesh(lo,mat('#f7ead8'),[0,-.36,.86],[.36,.24,.17]),mesh(lo,mat('#18110f',{roughness:.25}),[0,-.2,1.06],[.19,.14,.12]));
    const tg=X.tongue=new THREE.Group();tg.position.set(0,-.62,.86);const tm=mat('#ff6f91');tg.add(mesh(new THREE.CapsuleGeometry(.17,.42,8,18),tm,[0,-.26,.06],[1,1,.4]),mesh(new THREE.CapsuleGeometry(.018,.36,4,8),mat('#d94a6d'),[0,-.22,.135]));dog.add(tg);
    for(const x of[-1,1])for(const[a,b]of[[.22,-.36],[.3,-.42],[.24,-.46]])dog.add(mesh(lo,mat('#3a2415'),[x*a,b,1.0-Math.abs(a-.2)*.5],[.018,.018,.012]));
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
    const bd=mesh(new THREE.TorusGeometry(.075,.032,8,16,PI),fm,[0,.02,0]);gl.add(bd);
    X.glassesTo=k=>{gl.position.set(0,lerp(1.13,-.02,k),lerp(.42,1.1,k)+.35*Math.sin(k*PI));gl.rotation.x=lerp(-.95,.06,k)};X.glassesTo(0)}
  let last='';X.face=p=>{const{lookX=0,lookY=0,lid=.05,brow=0,browY=0,wink=0,refl=0}=p,id=[p.open,p.wide,p.smile,p.zig].join();if(id!==last){drawMouth(mc,p);mt.needsUpdate=true;last=id}
    for(const e of eyes){const ix=lookX*.075-e.sd*.018,iy=lookY*.095,z=(x,y)=>.13*Math.sqrt(Math.max(.05,1-(x/.25)**2-(y/.325)**2)),big=p.pupil||1,l=Math.max(lid,e.sd>0?wink:0);
      e.iris.scale.set(.165*big,.205*big,.055);e.iris.position.set(ix,iy,z(ix,iy)-.018);e.iris.rotation.set(-iy*1.2,ix*1.4,0);
      const hb=Math.min(1,big);e.h1.scale.set(.048*hb,.057*hb,.018);e.h2.scale.set(.02*hb,.026*hb,.012);e.h1.position.set(ix+.055*hb,iy+.095*hb,z(ix+.055,iy+.095)+.04);e.h2.position.set(ix-.05*hb,iy-.09*hb,z(ix-.05,iy-.09)+.04);
      e.lid.rotation.x=lerp(-1.3,1.45,l);e.h1.visible=l<.42;e.h2.visible=l<.75&&!refl;e.rf.visible=!!refl&&l<.6;if(refl){e.rf.position.set(ix-.012,iy-.035,z(ix,iy-.035)+.052);e.rf.rotation.set(-iy*1.2,ix*1.4,-.08);e.h1.position.set(ix+.085,iy+.125,z(ix+.085,iy+.125)+.045)}
      const bx=e.sd*.385,by=.54+browY*.09;e.br.position.set(bx,by,surfZ(bx,by)+.05);e.br.rotation.set(-.4,e.sd*.35,e.sd*brow)}};
  X.face({});g.userData=X;return g}

const limb=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())};
function hand(skin,sd){const g=new THREE.Group(),m=mat(skin);g.add(mesh(S,m,[0,0,0],[.17,.09,.19]));
  const fs=[0,1,2,3].map(i=>{const p=new THREE.Group();p.position.set(-.115+i*.077,0,.14);const f=mesh(new THREE.CapsuleGeometry(.048,.15,6,12),m,[0,0,.09]);f.rotation.x=PI/2;p.add(f);g.add(p);return p});
  const t=mesh(new THREE.CapsuleGeometry(.05,.12,6,12),m,[.19,0,.07]);t.rotation.set(1.2,0,-.7);g.add(t);g.scale.x=sd;
  g.userData.pose=(curl=.15,point=curl)=>fs.forEach((p,i)=>p.rotation.x=(i===3?point:curl)*1.9);g.userData.pose();return g}
function chappal(){const g=new THREE.Group();g.add(mesh(S,mat('#f3f0e6'),[0,0,.02],[.21,.045,.42]),mesh(S,mat('#1f6fd0'),[0,-.04,.02],[.215,.04,.425]));for(const x of[-1,1])g.add(cap(.03,.26,mat('#1f6fd0'),[x*.09,.1,.14],[1.0,0,x*.55]));return g}
export {chappal};

function limbs(g,sd,{L,r,root,m,end,pole0}){
  const u=mesh(new THREE.CapsuleGeometry(r,L-.1,10,24),m),f=mesh(new THREE.CapsuleGeometry(r*.86,L-.1,10,24),m),j=mesh(S,m,null,[r*1.2,r*1.2,r*1.2]);g.add(u,f,end,j);const J={s:new V(),e:new V(),t:new V()};
  return{end,J,pose:end.userData.pose,to(x,y,z,pole=pole0,rot=[0,0,0]){const s=new V(...root),t=new V(x,y,z),D=t.clone().sub(s);const d=Math.max(.15,Math.min(D.length(),2*L-.02));D.normalize();t.copy(s).addScaledVector(D,d);
    const p=new V(...pole);p.addScaledVector(D,-p.dot(D)).normalize();const e=s.clone().addScaledVector(D,d/2).addScaledVector(p,Math.sqrt(Math.max(0,L*L-d*d/4)));
    limb(u,s,e);limb(f,e,t);j.position.copy(s);end.position.copy(t).addScaledVector(t.clone().sub(e).normalize(),end.userData.off??.2);end.rotation.set(...rot);J.s.copy(s);J.e.copy(e);J.t.copy(t)}}}

export function makePerson({mum=false}={}){
  const g=new THREE.Group(),skin=mum?'#eaae7a':'#e8a86e',top=mat(mum?'#c4115c':'#e8c02c',{roughness:.62});
  const prof=mum?[[.98,-1.2],[.72,-.5],[.66,0],[.76,.6],[.86,1.05],[.74,1.42],[.4,1.62],[.27,1.68]]:[[.88,-1.3],[.86,-.6],[.8,0],[.78,.5],[.68,.9],[.42,1.12],[.27,1.18]];
  const pts=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(40);
  const lg=new THREE.LatheGeometry(pts,40),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i),a=Math.atan2(lp.getZ(i),lp.getX(i)),k=1+(y<(mum?1.3:.85)?.018*Math.sin(y*13+2*Math.sin(a*2)+a):0);lp.setX(i,lp.getX(i)*k);lp.setZ(i,lp.getZ(i)*k)}lg.computeVertexNormals();
  top.side=THREE.DoubleSide;g.add(mesh(lg,top,null,[1,1,.78]));
  g.add(mesh(new THREE.CylinderGeometry(.25,.27,.6,32),mat(skin),[0,mum?1.8:1.28,0]));
  const out={g};
  if(mum){const sm=mat('#e84785',{roughness:.65});out.skirt=mesh(new THREE.CylinderGeometry(.74,1.7,4.2,56),sm,[0,-3.0,0],[1,1,.77]);g.add(out.skirt);
    const lap=out.lap=new THREE.Group();lap.visible=false;lap.add(mesh(new RoundedBoxGeometry(2.5,1.3,3.2,6,.58),sm,[0,-1.6,.95]),mesh(new RoundedBoxGeometry(2.62,3.4,1.35,6,.56),sm,[0,-2.65,1.92]));g.add(lap);
    const dp=pts.filter(p=>p.y<1.5).map(p=>new THREE.Vector2(p.x*1.045+.01,p.y));
    g.add(mesh(new THREE.LatheGeometry(dp,14,.38,.5),mat('#ff7aa9',{roughness:.6,side:THREE.DoubleSide}),null,[1,1,.78]))}
  else{g.add(mesh(S,mat('#1d4f9e'),[0,-1.12,0],[.78,.42,.6]))}
  const head=makeHead({skin,mum});head.position.y=mum?2.95:2.42;g.add(head);out.head=head;out.X=head.userData;out.face=head.userData.face;
  const L=mum?.86:.62,sy=mum?1.28:.8,sx=mum?.86:.74,r=mum?.2:.175;
  [out.L,out.R]=[-1,1].map(sd=>limbs(g,sd,{L,r,root:[sd*sx,sy,0],m:top,end:hand(skin,sd),pole0:[sd*.8,-1,-.3]}));
  if(!mum){const jean=mat('#1d4f9e',{roughness:.7});[out.FL,out.FR]=[-1,1].map(sd=>{const ft=new THREE.Group();ft.userData.off=.12;ft.add(mesh(lo,mat(skin),[0,.02,.13],[.17,.13,.33]));const ch=chappal();ch.position.set(0,-.12,.13);ft.add(ch);(out.chap||=[]).push(ch);
    return limbs(g,sd,{L:.86,r:.25,root:[sd*.4,-1.2,0],m:jean,end:ft,pole0:[sd*.15,.2,1]})})}
  out.suck=suction();makeSuckable(g,out.suck);return out}
