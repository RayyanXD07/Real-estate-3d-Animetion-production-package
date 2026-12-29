// The zombies of the series: blind milky eyes, huge ears. They cannot see anyone, they only hear.
import * as THREE from 'three';
import{mat,mesh,cap,S,lo,canvasTex,hand,limbs,patch,surfZ}from'./characters.js';
const V=THREE.Vector3,PI=Math.PI,{sin,cos,abs,min,max,sqrt,floor}=Math,cl=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=x=>{x=cl(x);return x*x*(3-2*x)};
let seed=41;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

// closed: a crooked line. Open: a scream, narrow above and wide below, the corners hang down
function jaw(c,open,wide=1){const cx=256,W=(136+20*open)*wide,H=24+open*300,y=58,dr=H*lerp(.16,.5,open),top=x=>y+dr*Math.abs(x)**2.2,q=()=>{c.beginPath();c.moveTo(cx-W,y+dr);c.bezierCurveTo(cx-W*.82,y+dr*.25,cx-W*.5,y-2,cx-8,y+4);c.bezierCurveTo(cx+W*.5,y-6,cx+W*.85,y+dr*.2,cx+W,y+dr*.9);c.bezierCurveTo(cx+W*1.12,y+H*.96,cx+W*.62,y+H*1.1,cx,y+H*1.07);c.bezierCurveTo(cx-W*.66,y+H*1.12,cx-W*1.14,y+H*.94,cx-W,y+dr);c.closePath()};
  c.clearRect(0,0,512,512);c.lineJoin='round';q();c.fillStyle='#220a16';c.fill();c.save();q();c.clip();if(open>.2){c.fillStyle='#a34a6c';c.beginPath();c.ellipse(cx+8,y+H*1.05,W*.6,H*.26,0,0,7);c.fill()}
  const h=min(66,16+H*.28),T=(x,yy,w,k,r,up)=>{c.save();c.translate(x,yy);c.rotate(r);c.fillStyle='#f3e9b0';c.beginPath();c.moveTo(-w/2,up?-k*.3:k*.3);c.lineTo(w/2,up?-k*.3:k*.3);c.lineTo(w*.3,up?k*.72:-k*.72);c.quadraticCurveTo(0,up?k*.95:-k*.95,-w*.3,up?k*.72:-k*.72);c.closePath();c.fill();c.restore()};
  [[-.8,40,-.3],[-.46,54,-.12],[-.06,46,.05],[.5,58,.14],[.82,38,.32]].forEach(([x,w,r],i)=>T(cx+x*W,top(x)+8,w,h*(i%2?1.25:.9),r,true));if(open>.15)[[-.62,46,.1],[-.14,40,-.08],[.44,50,.06]].forEach(([x,w,r],i)=>T(cx+x*W,y+H*1.05,w,h*(i%2?.8:1.05),r,false));
  c.restore();q();c.lineWidth=13;c.strokeStyle='#556a38';c.stroke()}
const scar=()=>{const[c,t]=canvasTex(256,256);c.lineCap='round';c.strokeStyle='#5b3440';c.lineWidth=11;c.beginPath();c.moveTo(36,176);c.quadraticCurveTo(120,60,222,104);c.stroke();c.lineWidth=9;for(let i=0;i<5;i++){const k=(i+.6)/5.4,x=lerp(lerp(36,120,k),lerp(120,222,k),k),y=lerp(lerp(176,60,k),lerp(60,104,k),k),a=Math.atan2(lerp(60-176,104-60,k),lerp(120-36,222-120,k))+PI/2;c.beginPath();c.moveTo(x-cos(a)*26,y-sin(a)*26);c.lineTo(x+cos(a)*26,y+sin(a)*26);c.stroke()}return t};
const spot=()=>{const[c,t]=canvasTex(128,128);c.fillStyle='rgba(66,88,44,.62)';c.beginPath();c.ellipse(64,64,54,40,.4,0,7);c.fill();c.beginPath();c.ellipse(88,42,22,18,0,0,7);c.fill();return t};
const HAIR='#1d1a1e';
// an ear: round at the head, bent upwards, sharp at the tip. x runs from the head (-1) to the tip (1)
const earGeo=(a,b,torn=0)=>{const g=new THREE.SphereGeometry(1,a,b,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),u=(x+1)/2,k=1-.8*sm((u-.25)/.75);let y=p.getY(i)*k;y+=.62*u*u;if(torn&&u>.55&&y<.62*u*u)y+=.16*max(0,sin(u*26))*(.62*u*u-y)*3;p.setXYZ(i,x,y,p.getZ(i)*(1-.5*u))}g.computeVertexNormals();return g};

function zHead({skin,dark,hair}){
  const g=new THREE.Group(),sk=mat(skin,{roughness:.8}),dk=mat(dark,{roughness:.9}),bk=mat(HAIR,{roughness:.8}),X={};g.add(mesh(S,sk,null,[1,1.03,.96]));
  const ey=X.eye=mat('#fff3c4',{emissive:'#ffdf74',emissiveIntensity:.8,roughness:.35});
  X.lid=[-1,1].map(sd=>{const a=sd<0?1.14:.9,e=new THREE.Group(),x=sd*.39,y=.12;e.position.set(x,y,surfZ(x,y)-.04);e.rotation.set(-.05,sd*.16,-sd*.1);g.add(e);e.add(mesh(lo,dk,[0,0,-.02],[.36*a,.41*a,.12]),mesh(lo,ey,[0,0,.03],[.25*a,.29*a,.15]));
    const l=new THREE.Group();l.scale.set(.27*a,.31*a,.175);l.position.z=.03;l.add(mesh(new THREE.SphereGeometry(1,26,14,0,PI*2,0,PI/2),mat(skin,{side:THREE.DoubleSide,roughness:.8})));e.add(l);return l});
  g.add(mesh(lo,sk,[0,-.2,surfZ(0,-.2)+.01],[.15,.12,.1]));for(const x of[-.065,.065])g.add(mesh(lo,mat('#2a2f1c'),[x,-.225,surfZ(0,-.2)+.1],[.04,.06,.025]));
  const[mc,mt]=canvasTex(512,512),m=patch(-.62,.62,-1.0,-.28,mt,1.012);m.renderOrder=2;g.add(m);let last=-1;X.jaw=(o,w=1)=>{const k=Math.round(o*60)/60+w*10;if(k!==last){jaw(mc,o,w);mt.needsUpdate=true;last=k}};X.jaw(.3);
  g.add(patch(.12,.74,.46,.86,scar(),1.006),patch(-.86,-.5,-.42,-.06,spot(),1.006),patch(.5,.8,-.62,-.3,spot(),1.006));
  // the ears: big, thin, never still
  X.ear=[-1,1].map(sd=>{const p=new THREE.Group();p.position.set(sd*.9,.02,-.02);const E=earGeo(36,24,1),o=mesh(E,sk,[sd*.6,.04,0],[sd*.78,.5,.11]),n=mesh(E,mat('#7d4a52',{roughness:.95,side:THREE.DoubleSide}),[sd*.56,.07,.05],[sd*.56,.32,.08]);p.add(o,n);g.add(p);return p});sk.side=THREE.DoubleSide;
  X.brow=[-1,1].map(sd=>{const c=mesh(new THREE.CapsuleGeometry(.085,.36,6,12),sk);c.rotation.order='ZXY';g.add(c);return c});
  X.ears=(k=0,t=0,w=1)=>X.ear.forEach((p,i)=>{const sd=i?1:-1,tw=w*(.1*sin(t*9+i*2)+.07*sin(t*23+i));p.rotation.set(0,sd*lerp(.35,-.25,k)+tw,sd*(lerp(-.42,.42,k)+tw*.6));p.scale.setScalar(lerp(.9,1.22,k))});X.ears();
  X.lids=(a=.35,b=a,mad=0)=>X.lid.forEach((l,i)=>{l.rotation.order='ZXY';l.rotation.x=lerp(-1.3,1.4,i?b:a);l.rotation.z=(i?1:-1)*.5*mad;const sd=i?1:-1,br=X.brow[i],x=sd*lerp(.4,.36,mad),y=lerp(.56,.43,mad);br.position.set(x,y,surfZ(x,y)+.035);br.rotation.set(-.35,sd*.35,PI/2+sd*lerp(-.12,.5,mad))});X.lids(.3,.5);
  if(hair==='uncle'){const c=mesh(new THREE.SphereGeometry(1.045,36,22,0,PI*2,PI*.3,PI*.3),bk,[0,.02,-.12],[1.02,1.03,1.0]);c.rotation.x=-.55;g.add(c);for(let i=0;i<4;i++){const s=mesh(new THREE.TorusGeometry(1.03,.035,8,30,PI*.62),bk,[0,.06,.34-i*.2]);s.rotation.set(-.12+i*.03,0,PI*.2+i*.05);g.add(s)}}
  else if(hair==='long'){const c=mesh(new THREE.SphereGeometry(1.06,36,22,0,PI*2,0,PI*.46),bk,[0,.04,-.08],[1.03,1.03,1.03]);c.rotation.x=-.5;g.add(c);for(const x of[-1,1]){const q=mesh(new THREE.CapsuleGeometry(.24,1.7,8,16),bk,[x*.93,-.75,-.12]);q.rotation.z=x*.1;g.add(q)}g.add(mesh(new THREE.CapsuleGeometry(.6,1.1,8,20),bk,[0,-.6,-.6],[1.5,1,.55]))}
  else if(hair==='cap'){const c=mesh(new THREE.SphereGeometry(1.06,36,20,0,PI*2,0,PI*.38),mat('#8a6a35',{roughness:.8}),[0,.03,-.02],[1.03,1.05,1.03]);c.rotation.x=-.18;g.add(c,mesh(new THREE.CylinderGeometry(.74,.8,.07,30),mat('#2a221c'),[0,.52,.55],[1,1,.7]),mesh(lo,mat('#ffc83a',{metalness:.4,roughness:.4}),[0,.78,.8],[.13,.13,.06]))}
  else{const c=mesh(new THREE.SphereGeometry(1.05,36,20,0,PI*2,0,PI*.37),bk,[0,.03,-.05],[1.02,1.02,1.02]);c.rotation.set(-.25,0,.12);g.add(c);for(const[x,z,r]of[[-.4,.55,.5],[.1,.68,-.3],[.5,.45,-.7]]){const q=cap(.09,.3,bk,[x,.93,z],[1.1,0,r]);g.add(q)}}
  g.userData=X;return g}

const checks=(()=>{let t;return()=>{if(t)return t;const[c,q]=canvasTex(256,256);c.fillStyle='#3a62a8';c.fillRect(0,0,256,256);c.fillStyle='rgba(18,28,70,.55)';for(let i=0;i<4;i++){c.fillRect(i*64,0,26,256);c.fillRect(0,i*64,256,26)}c.fillStyle='rgba(240,240,255,.45)';for(let i=0;i<4;i++){c.fillRect(i*64+42,0,5,256);c.fillRect(0,i*64+42,256,5)}q.wrapS=q.wrapT=THREE.RepeatWrapping;q.repeat.set(3,2);return t=q}})();
export function makeZombie({skin='#a3c06f',dark='#53683a',top='#e2e0cc',low='#4a4458',hair='uncle',sleeve=false,lungi=false,shirt=true}={}){
  const g=new THREE.Group(),out={g,sx:.94,sy:1.2,hy:2.86},tm=mat(top,{roughness:.9,side:THREE.DoubleSide}),sk=mat(skin,{roughness:.8});g.rotation.order='YXZ';
  const pts=new THREE.SplineCurve([[.96,-1.45],[.92,-.7],[.86,0],[.95,.6],[1.0,1.02],[.8,1.38],[.44,1.58],[.3,1.66]].map(p=>new THREE.Vector2(...p))).getPoints(36),b=new THREE.LatheGeometry(pts,48),p=b.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.022*sin(y*11+2*sin(a*2)+a)+.015*sin(a*9);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);if(y<-1.0)p.setY(i,y+.34*abs(((a*2.2+3)%1+1)%1-.5)*(-1-y)/.45*2)}b.computeVertexNormals();g.add(mesh(b,tm,null,[1,1,.78]));
  const dirt=mat('#8b8a5c',{roughness:.95,transparent:true,opacity:.75});for(const[x,y,r]of[[-.35,.35,.2],[.4,-.35,.26],[.05,-.9,.18]]){const z=.78*sqrt(max(0,.93*.93-x*x))+.012,d=mesh(new THREE.CircleGeometry(r,20),dirt,[x,y,z],[1,.8,1]);d.rotation.y=x*.95;d.castShadow=false;g.add(d)}
  g.add(mesh(new THREE.CylinderGeometry(.24,.28,.7,26),sk,[0,1.78,.05]));const head=out.head=zHead({skin,dark,hair});head.position.set(0,out.hy,.16);g.add(head);out.X=head.userData;
  [out.L,out.R]=[-1,1].map(sd=>{const l=limbs(g,sd,{L:.92,r:.18,root:[sd*.94,1.2,0],m:sk,end:hand(skin,sd),pole0:[sd*.7,-1,-.2]});l.end.scale.multiplyScalar(1.6);if(sleeve){l.u.material=tm;l.j.material=tm}return l});
  const lm=lungi?new THREE.MeshStandardMaterial({roughness:.9,map:checks(),side:THREE.DoubleSide}):mat(low,{roughness:.85});if(lungi)g.add(mesh(new THREE.CylinderGeometry(.84,1.12,2.9,40,1,true),lm,[0,-2.45,0],[1,1,.8]));
  out.leg=[-1,1].map(sd=>{const h=new THREE.Group();h.position.set(sd*.42,-1.25,0);h.add(mesh(new THREE.CapsuleGeometry(lungi?.2:.3,3.0,8,18),lungi?sk:lm,[0,-1.75,0]),mesh(lo,sk,[0,-3.68,.2],[.26,.2,.5]));g.add(h);return h});
  // the zombie walk: a: arms up 0..1, k: size of the steps
  out.walk=(t,a=1,k=1)=>{out.leg[0].rotation.x=.42*k*sin(t*4);out.leg[1].rotation.x=-.3*k*sin(t*4);g.rotation.z=.09*sin(t*4+.6);for(const[H,x,o]of[[out.L,-1,0],[out.R,1,1.7]]){H.to(x*(.7-.1*a),lerp(-.5,1.12+.1*x,a)+.1*sin(t*4+o),lerp(.45,1.72,a),[x*.6,-1,0],[lerp(.4,.75,a)+.2*sin(t*5+o),0,x*.2]);H.pose(.25+.1*sin(t*3+o))}head.rotation.set(.12+.06*sin(t*4),.12*sin(t*2.1),.2+.1*sin(t*2.7))};
  return out}

// two rows of crooked teeth, one piece
const teethGeo=()=>{const P=[],N=[],I=[];for(const[x,w,y,h]of[[-.72,.2,1,.62],[-.36,.24,1,.86],[.04,.2,1,.6],[.62,.26,1,.9],[-.5,.2,-1,.5],[-.05,.22,-1,.7],[.42,.2,-1,.5]]){const b=P.length/3,z=1-.35*x*x;P.push(x-w/2,y,z,x+w/2,y,z,x+w*.3,y-Math.sign(y)*h,z+.05,x-w*.3,y-Math.sign(y)*h,z+.05);for(let i=0;i<4;i++)N.push(0,0,1);I.push(...(y>0?[b,b+3,b+1,b+1,b+3,b+2]:[b,b+1,b+3,b+1,b+2,b+3]))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g};
// ---------- the crowd: hundreds of them, every part drawn in one go
const SH=['#c94f3d','#3f7fc0','#e0b13c','#7a4fa0','#dfe0d2','#3f9b7a','#c9762f','#a83a63','#5b6a86','#cfc7a2'],PT=['#3b3a52','#4a3a30','#2f4a66','#5a5348'],SK=['#a3c06f','#8fb06a','#b3c67c','#7fa577','#9aba84'];
export function makeHorde(n=190){
  const g=new THREE.Group(),X={g},sg=(r,a,b)=>new THREE.SphereGeometry(r,a,b),m=o=>new THREE.MeshStandardMaterial({roughness:.85,...o}),eye=new THREE.MeshBasicMaterial({color:new THREE.Color('#ffe07a').multiplyScalar(1.5),fog:false});
  const P={torso:[new THREE.CapsuleGeometry(.82,1.5,5,16),m(),1],leg:[new THREE.CapsuleGeometry(.3,2.9,4,10),m(),2],arm:[new THREE.CapsuleGeometry(.2,1.9,4,10),m(),2],head:[sg(1,32,24),m(),1],ear:[earGeo(20,14),m({side:THREE.DoubleSide}),2],hair:[new THREE.SphereGeometry(1.06,22,10,0,PI*2,0,PI*.4),m({color:HAIR}),1],sock:[sg(1,20,14),m({color:'#3c4d2a'}),2],eye:[sg(1,20,14),eye,2],jaw:[sg(1,20,14),m({color:'#2a0c18'}),1],teeth:[teethGeo(),m({color:'#e9dfa8'}),1],brow:[new THREE.CapsuleGeometry(.1,.42,4,10),m(),2],shade:[new THREE.CircleGeometry(1.5,18),new THREE.MeshBasicMaterial({color:'#1a0d1c',transparent:true,opacity:.42,depthWrite:false}),1]},I={};
  for(const k in P){const[a,b,c]=P[k],q=I[k]=new THREE.InstancedMesh(a,b,n*c);q.frustumCulled=false;q.castShadow=false;q.receiveShadow=false;g.add(q)}
  const C=c=>new THREE.Color(c),Z=X.Z=Array.from({length:n},(_,i)=>{const z=-13-150*((i+.5)/n)**1.15,w=min(12.2,8+abs(z)*.08);return{x:lerp(-w,w,rnd()),z,ry:rnd()*PI*2,s:.94+.2*rnd(),ph:rnd()*20,sp:.75+.6*rnd(),r:rnd(),d:rnd(),bald:rnd()<.28}});
  Z.forEach((o,i)=>{const s=C(SK[floor(rnd()*5)]);I.torso.setColorAt(i,C(SH[floor(rnd()*10)]));I.head.setColorAt(i,s);for(const j of[0,1]){I.arm.setColorAt(i*2+j,s);I.ear.setColorAt(i*2+j,s);I.brow.setColorAt(i*2+j,s);I.leg.setColorAt(i*2+j,C(PT[(i*7)%4]))}});
  const R=new THREE.Object3D(),O=new THREE.Object3D(),M=new THREE.Matrix4(),H=new THREE.Object3D(),HM=new THREE.Matrix4();R.rotation.order=H.rotation.order=O.rotation.order='YXZ';
  const set=(k,i,B,p,r,s)=>{O.position.set(...p);O.rotation.set(...r);O.scale.set(...s);O.updateMatrix();M.multiplyMatrices(B,O.matrix);I[k].setMatrixAt(i,M)},wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
  // hear(o): 0 has not heard it, 1 looks at the place f. rush: how far they have come nearer
  X.to=(t,{hear=()=>0,f=new V(0,8,-4),rush=0,skip=()=>false}={})=>{Z.forEach((o,i)=>{const k=hear(o),w=t*4*o.sp+o.ph,gone=skip(o),toF=Math.atan2(f.x-o.x,f.z-o.z),dy=wrap(toF-o.ry),body=o.ry+.12*sin(t*.9+o.ph)+dy*sm((k-.25)/.75),rs=rush*(.75+.5*o.r),st=(1-sm(k*3))*.6+(rush>0?1.5:0),d=t*.7*(1-sm(k*2));
      R.position.set(o.x+sin(o.ry)*d+sin(toF)*rs,(rush>0?.35*abs(sin(w*3)):0),o.z+cos(o.ry)*d+cos(toF)*rs);R.rotation.set((rush>0?.3:.1)+.05*sin(w),body,.09*sin(w+.5)*(1-k*.6));R.scale.setScalar(gone?.0001:o.s*1.12);R.updateMatrix();const B=R.matrix,sw=rush>0?w*3:w;
      set('torso',i,B,[0,4.55,0],[.08,0,0],[1,1,.8]);for(const j of[0,1]){const x=j?1:-1,a=sin(sw+(j?PI:0))*.42*st;set('leg',i*2+j,B,[x*.42,1.8,sin(a)*-1.3],[-a,0,0],[1,1,1]);const up=lerp(o.d>.45?1:.25,1.1,sm(k*2-.6)),q=PI/2*up*.92+.12*sin(w*1.3+j*2);set('arm',i*2+j,B,[x*(.98-.12*up),5.35-1.05*cos(q),1.05*sin(q)],[-q,0,x*.06],[1,1,1])}
      const back=k<1&&k>0?1+.18*sin(k*PI):1,yaw=max(-1.7,min(1.7,wrap(toF-body)))*sm(k*1.35)*back+.25*sin(t*1.3+o.ph)*(1-sm(k*2));H.position.set(0,6.72,.2);H.rotation.set(lerp(.34+.08*sin(w),-.1,sm(k*1.5)),yaw,lerp(.28*sin(o.ph),0,sm(k*1.5)));H.updateMatrix();HM.multiplyMatrices(B,H.matrix);
      set('head',i,HM,[0,0,0],[0,0,0],[1,1.03,.96]);set('hair',i,HM,[0,.04,-.05],[-.28,0,.1],o.bald?[.001,.001,.001]:[1.01,1.02,1.01]);const jo=lerp(.12,.34,rush>0?.85+.15*sin(w*5):max(.25+.25*sin(w),.75*sm(k*2-.9)));set('jaw',i,HM,[0,-.5,.72],[.3,0,0],[.4,jo,.2]);set('teeth',i,HM,[0,-.5,.75],[.3,0,0],[.34,jo*.86,.2]);
      const e=sm(k*3),tw=.1*sin(t*11+o.ph)*(1-k);for(const j of[0,1]){const x=j?1:-1;{const a=lerp(-.3,.4,e)+tw,q=.62*(1+.35*e);set('ear',i*2+j,HM,[x*(.86+q*.92*cos(a)),.02+q*.92*sin(a),-.04],[0,x*lerp(.35,-.2,e),x*a],[x*q,.42*(1+.2*e),.11])};set('sock',i*2+j,HM,[x*.38,.12,.8],[0,x*.3,0],[.33,.37,.12]);const q=1+.35*sm(k*2);set('eye',i*2+j,HM,[x*.38,.12,.87],[0,x*.3,0],[.2*q,.23*q,.1]);set('brow',i*2+j,HM,[x*lerp(.4,.36,e),lerp(.55,.4,e),lerp(.86,.93,e)],[0,x*.3,PI/2+x*lerp(-.1,.48,e)],[1,1,1])}
      const sh=new THREE.Matrix4().makeRotationX(-PI/2);O.position.set(R.position.x,.05,R.position.z);O.rotation.set(-PI/2,0,0);O.scale.setScalar(gone?.0001:1);O.updateMatrix();I.shade.setMatrixAt(i,O.matrix)});
    for(const k in I)I[k].instanceMatrix.needsUpdate=true};
  X.to(0);return X}
