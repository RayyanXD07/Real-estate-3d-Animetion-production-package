// Acting, camera and on-screen text for every shot.
// Every pose depends only on the time, so frames can be drawn in any order and several moments can be mixed for motion blur.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{TexturePass}from'three/addons/postprocessing/TexturePass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
import{W,GZ,HOLE,makeRings}from'./world.js';import{chappal,mat,mesh,lo}from'./characters.js';import{earGeo}from'./zombie.js';
export async function direct({r,sc,key,hemi,rim,glow,lamp,T,lip,boy,mum,hero,Z,room,street,horde,rings}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,rad=PI/180,{sin,cos,abs,min,max,floor,exp,tan}=Math;
const cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,seg=(u,a,b)=>cl((u-a)/(b-a));
const mod=(a,b)=>a>=0?a%b:(a%b+b)%b,back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2},out=x=>1-(1-cl(x))**4,bell=(u,a,b)=>sin(seg(u,a,b)*PI);

// ---------- camera: key frames around a point, always floating, with a small zoom bump on every beat (.5 s).
// h is how much height the picture shows at that point. So a change of fov alone keeps the people the same size while everything behind them grows
const cam=new THREE.PerspectiveCamera(40,1080/1920,.1,1600),CH=['x','y','z','yaw','pitch','h','roll','fov'];
const CE={sm,lin:x=>x,out:x=>sm(x**.74),io:x=>x*x*x*(x*(6*x-15)+10),in:x=>x**2.3,back:x=>sm(x)+.13*x*sin(PI*x)**2};
function track(u,K){let a=null,p={fov:34,roll:0,yaw:0,pitch:0};for(const[t,v,e]of K){const n={...p,...v};if(!a||t<=u+1e-6){a=[t,n];p=n;continue}const q=CE[e||'sm'](seg(u,a[0],t)),o={};for(const c of CH)o[c]=lerp(a[1][c],n[c],q);return o}return a[1]}
function shoot(t,u,K,{shake=[],beat=.045,drift=1,low=.5}={}){
  const c=track(u,K),bt=mod(t,.5),p=min(1,bt/.06)*exp(-max(0,bt-.06)*8),d=c.h*(1-beat*p)/2/tan(c.fov*rad/2),k=drift*min(1,c.fov/36);
  const yaw=(c.yaw+k*2.4*sin(t*1.9))*rad,pit=(c.pitch+k*1.2*sin(t*2.7+1))*rad;let sx=0,sy=0,sr=0;
  for(const[a,g,l,v=1]of shake)if(tf-t+u>=a&&u<a+l){      // a jolt starts between two frames, never while the shutter is open (that would show everything twice)
    const q=.42*g*(1-(u-a)/l)**1.5;if(v<1){const w=u-a;sx+=q*sin(w*97*v+.9);sy+=q*cos(w*83*v+.5);sr+=q*3*sin(w*71*v+.6)}else{sx+=q*sin(t*97);sy+=q*cos(t*83+1);sr+=q*3*sin(t*71)}}      // 4th number under 1: a heavy, slower swing for the big hits. At full speed a big jolt flips from picture to picture and looks like flicker
  cam.fov=c.fov;cam.aspect=1080/1920;cam.position.set(c.x+sin(yaw)*cos(pit)*d,max(low,c.y+sin(pit)*d),c.z+cos(yaw)*cos(pit)*d);
  cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);cam.rotateZ((c.roll+k*1.5*sin(t*2.2+2)+sr)*rad);cam.translateX(sx*c.h*.085);cam.translateY(sy*c.h*.085);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.userData.d=max(2,d)}

// ---------- helpers for acting
const ST=n=>T.lines[n][0],LEN=n=>T.lines[n][1],WD=(n,i)=>ST(n)+T.words[n][i],END=n=>ST(n)+LEN(n),CUT=T.cuts,names=Object.keys(CUT),DUR=T.dur;
let tf=0;const env=(...n)=>max(0,...n.map(k=>lip[k][Math.round((tf-ST(k))*30)]||0));
const gaze=(Q,v)=>{Q.head.updateWorldMatrix(true,false);const q=Q.head.worldToLocal(v.clone()).normalize(),c=x=>max(-.85,min(.85,x));return{lookX:c(q.x/max(.35,q.z)*1.1),lookY:c(q.y/max(.35,q.z)*1.1)}},atCam=Q=>gaze(Q,cam.position);
const blink=(u,...at)=>max(0,...at.map(b=>1-abs(u-b)/.08)),show=(...a)=>a.forEach(o=>o.visible=true);
const shoulder=(Q,H)=>V((H===Q.L?-1:1)*Q.sx,Q.sy,0),toL=(Q,p)=>{Q.g.updateMatrixWorld(true);return Q.g.worldToLocal(p.clone())};
function reach(Q,H,p,pole,rot,st=false){const s=shoulder(Q,H),d=toL(Q,p).sub(s),n=max(.25,d.length()-.2);d.normalize();s.addScaledVector(d,n);H.to(s.x,s.y,s.z,pole,rot,st)}
function pointAt(Q,H,p,len=1.5,pole){const s=shoulder(Q,H),d=toL(Q,p).sub(s).normalize();s.addScaledVector(d,len);H.to(s.x,s.y,s.z,pole);H.end.quaternion.setFromUnitVectors(V(0,0,1),d);H.pose(1,0)}
const SL=Math.sign(boy.L.end.scale.x)||1;
function pointL(x,y,z,d,K=1.5){boy.L.end.scale.set(SL*K,K,K);boy.L.to(x,y,z,[-1,-.8,-.2]);boy.L.end.quaternion.setFromUnitVectors(V(0,0,1),V(...d).normalize());boy.L.pose(1,0,1,1)}      // his left hand points past the camera, to where the zombie is
const PRAY=[[-PI/2,0,PI/2],[-PI/2,0,-PI/2]],pray=(Q,y=.55,z=1.0,x=.1)=>{Q.L.to(-x,y,z,[-1,-.5,0],PRAY[0]);Q.R.to(x,y,z,[1,-.5,0],PRAY[1]);Q.L.pose(0);Q.R.pose(0)};
const hip=(Q,H)=>{const x=H===Q.L?-1:1;H.to(x*.78,-.12,.42,[x,-.1,-.35],[.3,x*1.2,0]);H.pose(.7)},hand=(Q,H)=>{Q.g.updateMatrixWorld(true);return V().setFromMatrixPosition(H.end.matrixWorld)};
const headOf=Q=>Q.head.getWorldPosition(V()),on=(Q,x,y,z)=>{Q.g.updateMatrixWorld(true);return Q.head.localToWorld(V(x,y,z))};
const put=(Q,x,z,ry=0,dy=0)=>{Q.g.visible=true;Q.g.position.set(x,(Q===boy?3.15:5.15)+dy,z);Q.g.rotation.set(0,ry,0)};
function plant(w=.42,z=boy.g.position.z){boy.g.updateMatrixWorld(true);const x=boy.g.position.x,l=boy.g.worldToLocal(V(x-w,.29,z)),q=boy.g.worldToLocal(V(x+w,.29,z)),a=-boy.g.rotation.x;boy.FL.to(l.x,l.y,l.z,undefined,[a,0,0]);boy.FR.to(q.x,q.y,q.z,undefined,[a,0,0])}
const kick=(t,k=1)=>{for(const[H,x]of[[boy.FL,-1],[boy.FR,1]]){const a=t*22+(x>0?PI:0);H.to(x*.42,-2.86+.75*k*max(0,sin(a)),.5*k*cos(a))}};

// ---------- light and places
for(const Q of[boy,mum])Q.g.rotation.order='YXZ';      // x is always leaning forward, wherever they face
function inside(t,f=[0,6,0],{k=1,from=[-7,11,17],red=0}={}){const q=room.flick(t);key.color.set('#ffe2bd');key.intensity=1.5*k*(.92+.08*q);key.target.position.set(...f);key.position.set(f[0]+from[0],f[1]+from[1],f[2]+from[2]);hemi.color.set('#a9b6ff');hemi.groundColor.set('#8a4a3c');hemi.intensity=.62*k;
  rim.color.set('#ff8436');rim.intensity=2.4;rim.target.position.set(...f);rim.position.set(f[0]-6,f[1]+13,f[2]-30);glow.position.set(0,8,-6.2);glow.color.set('#ff8a48');glow.intensity=15;lamp.position.set(3.9,3.6,1.4);lamp.intensity=26*q;sc.environmentIntensity=.22;street.g.visible=room.g.visible=true}
function outside(f=[0,5,-30]){key.color.set('#ffd9b0');key.intensity=1.15;key.target.position.set(...f);key.position.set(f[0]-10,f[1]+22,f[2]+26);hemi.color.set('#ff9a6a');hemi.groundColor.set('#5a2c50');hemi.intensity=.95;rim.color.set('#ffb45a');rim.intensity=2.6;rim.target.position.set(...f);rim.position.set(f[0]+8,f[1]+34,f[2]-90);glow.position.set(8.4,5,-24);glow.color.set('#ff7a30');glow.intensity=260;lamp.intensity=0;sc.environmentIntensity=.25;street.g.visible=true}
const CROWD=[[-2.9,-9.4,.3],[3.4,-15,-.4],[-1.4,-20,.1],[6.4,-23,-.7]];      // four of them near the window
function near(t,k=1,o={}){Z.forEach((z,i)=>{const[x,y,r]=CROWD[i],s=o.slide?o.slide[i]:0;z.g.visible=!(o.hide||[]).includes(i);z.g.position.set(x+(i%2?-1:1)*(t*.55)+s,5.15+.1*abs(sin(t*4+i)),y+t*.35);z.g.rotation.set(.1,r+(i%2?-1:1)*.75+.1*sin(t*2+i),0);z.walk(t*.9+i*1.7,.75+.25*sin(i*3),1);z.X.jaw(.35+.2*sin(t*3+i));z.X.ears(.2+.2*sin(t*2+i),t+i);z.X.lids(.25,.4)})}
const clear=o=>abs(o.x)<8&&o.z>-24;      // room for the four big ones
function reset(){SLP.visible=star.visible=false;for(const o of[...LN,...ZE,...thin.L])o.visible=false;for(const[m]of[...SHD,...DST])m.visible=false;for(const Q of[boy,mum]){Q.X.puff(0);Q.X.flush(0);Q.X.mouth.visible=true}room.doorTo(tf);room.rattle(tf,0);street.alarm(0,0);for(const p of[boy,mum,hero,...Z])p.g.visible=false;mum.R.end.scale.setScalar(1);boy.L.end.scale.set(SL,1,1);for(const l of rings.L)l.visible=false;room.g.visible=horde.g.visible=true;room.door.visible=false;room.win.visible=true;boy.X.mouth.visible=true;mum.X.glassesTo(0);room.glass.reset();for(const z of[hero,...Z]){z.X.squash(0);z.L.pads(false);z.R.pads(false)}mum.X.locks.forEach((l,i)=>l.rotation.set(0,0,0));for(const Q of[boy,mum]){Q.g.scale.setScalar(1);Q.head.rotation.set(0,0,0);Q.head.position.set(0,Q.hy,0);Q.L.pose();Q.R.pose()}hero.head.position.set(0,hero.hy,.16);boy.FL.to(-.42,-2.86,0);boy.FR.to(.42,-2.86,0);room.curtain(0,tf,{wind:.2,w:1.7});room.curtain(1,tf,{wind:.16,w:1.7});room.flame.scale.set(.15,.3*(1+.12*sin(tf*19)),.15)}
const MX=1.55,MZ=-1.75,BX=-1.95,BZ=2.5;      // where Mummy and the boy stand
const word=(n,i,a=.16)=>out(seg(tf,WD(n,i)-.04,WD(n,i)+a));
const shh=k=>{const K=lerp(1,1.75,k),p=on(mum,-.12*K,-1.06,1.14);mum.R.end.scale.set(K,K,K);reach(mum,mum.R,p.lerp(V(MX+1.1,6.2,MZ+1.0),1-k),[1,-.75,-.1],[-1.5,0,PI-.06]);mum.R.pose(1,0,1)};      // finger on the lips
const locks=(t,a,k)=>mum.X.locks.forEach((l,i)=>{l.rotation.z=a+.05*sin(t*7+i);l.rotation.x=-.3*k});
// a zombie at the glass. up: 0 below the sill, 1 standing. near: 1 means its nose is flat on the glass
function atGlass(Q,t,{x=0,up=1,near=1,top=5.0,tilt=.2,ry=0,rz=0,hx=-.12,hy=0,hz=.1,jaw=.3,wide=1,ear=.5,lid=.12,lid2=.26,mad=0,sq=near,shake=1}={}){const a=tilt*near+.04,w=shake*sin(t*5+x*2);Q.g.visible=up>.01;Q.g.rotation.set(a,ry,rz+.03*shake*sin(t*3+x));Q.head.rotation.set(hx+.04*shake*sin(t*6+x),hy+.05*shake*sin(t*4.3+x),hz+.05*w);
  Q.g.position.set(x+.04*w,lerp(-1.2,top,up),GZ-1.0-(1-near)*.75-2.86*sin(a)-.16*cos(a));Q.X.ears(ear,t+x,1.2);Q.X.lids(lid,lid2,mad);Q.X.jaw(jaw,wide);Q.X.squash(cl(sq*3-2))}
// a palm flat on the glass, fingers up, spread. on: 0 on its way, 1 it touches
function palm(Q,H,x,y,r=0,on=1,sp=1){reach(Q,H,V(x,y,GZ-.13-.6*(1-on)),[H===Q.L?-1:1,-.8,-.4],[-PI/2+.5*(1-on),0,r],true);H.pose(lerp(.3,-.02,on),undefined,undefined,0,sp);H.pads(on>.95)}

// all five of them at the glass. hit(i): how close number i is, turn: 1 all heads to the boy, up: they look up, snap: palms slap
const WALL=[[hero,1.05,4.95,[.42,8.75],[2.3,6.5]],[Z[0],-1.75,4.9,[-2.75,8.5],[-.7,6.3]],[Z[1],-.55,6.2,[-1.5,10.2],[.62,10.15]],[Z[2],2.95,4.1,[2.95,8.6],[1.8,5.35]],[Z[3],-3.05,4.05,[-2.95,5.25],[-1.75,5.3]]];
function wall(t,{hit=()=>1,jaw=.4,mad=0,turn=0,up=0,ear=.6,lean=0,snap=0,calm=0}={}){WALL.forEach(([Q,x,top,l,r],i)=>{const k=cl(hit(i)),n=i===2?.45:1;atGlass(Q,t+i*.7,{x:x+(i?0:.12*lean),top,near:lerp(.1,1,k)*n,tilt:.16,rz:[.02,-.05,.1,.12,-.12][i],hx:lerp(-.1,-.5,up)+(calm&&!i?-.04:0),hy:lerp([.1,.35,-.3,-.35,.4][i],[-.12,.12,.05,-.3,.3][i],turn),hz:lerp([.12,-.2,.22,-.25,.2][i],0,turn*.8)+(i?0:.25*lean),jaw:cl(jaw*[1,.9,1.05,.8,.95][i]),lid:lerp(.12,.1,mad),lid2:lerp(.28,.1,mad),mad,ear:ear*[1,.9,1,.85,.9][i],sq:n>.9?k:0,shake:calm&&!i?.35:1+.6*mad});
  for(const[H,q,o]of[[Q.L,l,0],[Q.R,r,1.3]]){const d=calm?.1*sin(t*1.7+i+o):.07*sin(t*7+i*2+o);palm(Q,H,q[0],q[1]+d,(H===Q.L?.14:-.14)+.12*sin(i*3+o),k*(i===2?1:1))}})}
const pushing=t=>{horde.to(t,{hear:()=>1,f:V(0,8,-1),rush:36,stop:9.5});near(t,1,{hide:[0,1,2,3]});glow.position.set(0,12.5,-7.6);glow.intensity=11};      // behind them the rest of the street
const TAXI=V(-3.4,3,-70),nearTaxi=o=>Math.hypot(o.x-TAXI.x,o.z-TAXI.z)<10||(o.z>-70&&o.z<-46&&abs(o.x+3.4-(o.z+70)*.36)<6.5),far=t=>{horde.to(t,{hear:()=>1,f:TAXI,rush:400,ring:7.6,skip:nearTaxi,run:false});near(t,1,{hide:[0,1,2,3]});street.alarm(mod(t,.25)<.14?1:.12,t)};      // everybody stands round the taxi
function rear(t,f,o={}){inside(t,f,{from:[5,8,-16],k:1.12,...o});rim.position.set(f[0]+3,17,f[2]+26);rim.color.set('#ffb25a');rim.intensity=1.5;horde.g.visible=street.g.visible=false;room.door.visible=true;room.win.visible=false}
const sound=(a,p,r,sp)=>rings.L.forEach((l,i)=>{const b=a-i*.09;if(b<=0||b>.5)return;l.visible=true;l.position.copy(p);l.position.z-=b*5;l.lookAt(cam.position);l.scale.set(r+b*sp,r+b*sp,.6);l.material.opacity=.6*sin(seg(b,0,.5)*PI)});
const thin=makeRings(4,.007);sc.add(thin.g);
// exact direction of a hand in the room: f = where the fingers point, u = where the back of the hand looks
const aim=(Q,H,f,u)=>{const z=V(...f).normalize(),x=V(...u).cross(z).normalize(),y=z.clone().cross(x);Q.g.updateMatrixWorld(true);H.end.quaternion.copy(Q.g.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))))};
// her chappal: in the hand, in the air, under the door
const SLP=chappal();SLP.visible=false;sc.add(SLP);const slipper=(p,rot,k=2)=>{SLP.visible=true;SLP.position.copy(p);SLP.rotation.set(...rot);SLP.scale.setScalar(k)};
const HAND=V(1.0,8.5,.9),H0=V(HOLE[0],HOLE[1],GZ),MID=V(5.7,21.5,-33),TAX=V(-3.5,4.5,-69.4),way=s=>s<1?HAND.clone().lerp(H0,s):(k=>H0.clone().multiplyScalar((1-k)**2).addScaledVector(MID,2*k*(1-k)).addScaledVector(TAX,k*k))(min(1,s-1)),flight=u=>way(u<.6?(u-.1)*2:1+.18*(u-.6)+1.035*(u-.6)**2);
function rig(p,look,fov,roll=0){cam.fov=fov;cam.aspect=1080/1920;cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(look);cam.rotateZ(roll*rad);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.userData.d=max(2,p.distanceTo(look))}
const lights=()=>[key,hemi,rim,glow,lamp].map(l=>({i:l.intensity,c:l.color.clone(),p:l.position.clone(),q:l.target?l.target.position.clone():null,g:l.groundColor?l.groundColor.clone():null})),mixLights=(a,k)=>[key,hemi,rim,glow,lamp].forEach((l,i)=>{const o=a[i];l.intensity=lerp(o.i,l.intensity,k);l.color.lerpColors(o.c,l.color.clone(),k);l.position.lerpVectors(o.p,l.position.clone(),k);if(o.q)l.target.position.lerpVectors(o.q,l.target.position.clone(),k);if(o.g)l.groundColor.lerpColors(o.g,l.groundColor.clone(),k)});
// small things: a glint, wind lines behind the chappal, glass splinters, dust from the door frame
const bas=(c,o={})=>new THREE.MeshBasicMaterial({color:c,fog:false,side:THREE.DoubleSide,...o}),star=new THREE.Group();{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=i*PI/4,q=i%2?.12:1;s[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}s.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(s),bas(new THREE.Color(3,2.8,2)));star.add(m)}sc.add(star);
const glint=(O,x,y,a)=>{star.visible=a>0&&a<.3;if(!star.visible)return;O.updateMatrixWorld(true);star.position.copy(O.localToWorld(V(x,.1,y)));star.position.addScaledVector(cam.position.clone().sub(star.position).normalize(),.5);star.quaternion.copy(cam.quaternion);star.rotateZ(a*5);star.scale.setScalar(.95*bell(a,0,.3))};
const LN=[0,1,2,3].map(i=>{const m=mesh(new THREE.CylinderGeometry(.016,.002,1,6),bas('#fff6e0',{transparent:true,opacity:.4,depthWrite:false}));m.castShadow=false;sc.add(m);return m}),trail=u=>LN.forEach((m,i)=>{const a=flight(u-.03-.006*i),b=flight(u-.075-.012*i),o=V(.36*cos(i*1.57+.6),.36*sin(i*1.57+.6),0);a.add(o);b.add(o);m.visible=true;m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize());m.scale.set(1,max(.1,a.distanceTo(b)),1)});
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,SHD=[...Array(20)].map(()=>{const s=new THREE.Shape([V(0,0),V(.1+.22*rnd(),.05+.1*rnd()),V(.05*rnd(),.16+.24*rnd())].map(p=>new THREE.Vector2(p.x,p.y))),m=mesh(new THREE.ShapeGeometry(s),bas('#dff2ff',{transparent:true,opacity:.75}));m.castShadow=false;sc.add(m);return[m,rnd(),rnd(),rnd(),rnd()]}),shards=u=>SHD.forEach(([m,a,b,c,d])=>{const v=u-.02-.5*Math.floor(a*3)/3-.05*b;m.visible=v>0&&v<.6;m.position.set(lerp(-2.6,2.6,c)+(c-.5)*2.4*v,lerp(6.2,10.2,b)+2*v*d-13*v*v,GZ+.25+3.6*v*(.4+a));m.rotation.set(v*13*a+a*6,v*9*b,v*11*c)});
const DST=[...Array(26)].map(()=>{const m=mesh(lo,bas('#d9c7ac',{transparent:true,opacity:.6}),[0,0,0]);m.castShadow=false;sc.add(m);return[m,rnd(),rnd(),rnd()]}),dust=(u,K)=>DST.forEach(([m,a,b,c],i)=>{const v=u-K[i%K.length]-.03*c;m.visible=v>0&&v<.7;m.position.set(lerp(-2.7,1.5,a),10.4-1.2*v-9*v*v*(.4+.6*b),16.2-.8*b);m.scale.setScalar((.05+.08*c)*(1-v))});
// the last picture: Mummy's ears
const ZE=[-1,1].map(x=>{const p=new THREE.Group(),E=earGeo(36,24,1);p.position.set(x*.98,.12,.12);p.add(mesh(E,mat('#a3c06f',{roughness:.8,side:THREE.DoubleSide}),[x*.62,.04,0],[x*.8,.52,.12]),mesh(E,mat('#7d4a52',{roughness:.95,side:THREE.DoubleSide}),[x*.58,.07,.05],[x*.58,.33,.09]));mum.head.add(p);p.visible=false;return p}),zEars=(a,b,t)=>ZE.forEach((p,i)=>{const k=i?a:b;p.visible=k>.02;p.scale.setScalar(max(.01,k));p.rotation.set(0,(i?1:-1)*-.15,(i?1:-1)*(.12+.12*sin(t*21+i)))});

const SHOT={
// 1. Mummy looks out of the window, then turns to her son
look(t,u,len){inside(t,[0,6.4,0]);street.to(t);near(t);horde.to(t,{skip:clear});const tr=sm(seg(u,.1,.4)),A=WD('awaaz',1),M=WD('awaaz',2);
  shoot(t,u,[[0,{x:-.05,y:7.05,z:-1,yaw:-4,pitch:2,h:13.0,fov:36}],[.12,{h:12.7}],[.45,{x:.55,y:7.35,h:11.0,yaw:4,roll:1.5}],[A+.25,{x:.85,y:7.5,h:9.4,yaw:6,roll:-1}],[M,{h:9.0}],[M+.16,{x:1.0,y:7.65,h:7.1,yaw:0,roll:2},'out'],[len,{h:6.6,yaw:-4,roll:0}]],{shake:[[.36,.25,.25],[M+.02,.4,.3]]});
  put(mum,MX+.35*(1-tr),MZ-.25*(1-tr),lerp(PI+.9,2*PI-.36,tr),.12*bell(u,.1,.42));mum.g.rotation.x=.1*tr;const mo=env('awaaz');locks(t,-.3*bell(u,.16,.62)+.14*bell(u,.5,.9),-1.3*(1-tr));mum.head.rotation.set(lerp(.02,.12,tr)+.05*mo,lerp(.62,-.06,tr),.03*sin(t*9));
  mum.face({open:max(mo,.18*(1-tr)),wide:1.0,smile:-.35,lid:.02,brow:-.35,browY:.95,pupil:.82,...(tr<.5?{lookX:.3,lookY:0}:gaze(mum,V(BX,5.9,BZ+.6)))});
  const c=1-sm(seg(u,.06,.24)),cp=V(3.12,8.0,-2.75);room.curtain(1,t,{wind:.16,w:lerp(1.7,1.8,c),q:[3.1,8.0,-2.9],k:c});if(c>.02)reach(mum,mum.R,cp.clone().lerp(V(MX+1,5.8,MZ+.9),1-c),[.4,-1,-.2],[-.6,0,0]);else mum.R.to(.9,-.2,.6);
  mum.L.to(lerp(-.75,-1.35,tr),lerp(-.35,.55,tr),lerp(.5,1.2,tr),[-1,-.6,0],[-.9,0,0]);mum.L.pose(.05);const f=back(seg(u,A-.12,A+.1));if(f>.02)shh(f);
  put(boy,BX,BZ,PI-.5+.1*sin(t*2));boy.head.rotation.set(-.14,-.12,0);plant();boy.face({});boy.L.to(-.85,-.3,.35);boy.R.to(.85,-.3,.35)},
// 2. out through the window: the street is full of them
street(t,u,len){outside([0,4,-34]);glow.intensity=200;street.to(t);near(t,1,{hide:[2]});horde.to(t,{skip:o=>abs(o.x)<8&&o.z>-24});
  shoot(t,u,[[0,{x:1.0,y:7.6,z:-15.8,yaw:-3,pitch:2,h:8.4,fov:46}],[.5,{x:-.2,y:5.2,z:-36,yaw:2,pitch:9,h:28,fov:46,roll:-4},'io'],[len,{x:.6,y:5.6,z:-60,yaw:-4,pitch:9.5,h:41,fov:50,roll:2}]],{beat:.03,shake:[[.0,.3,.3]]});room.g.visible=cam.position.z>-3.2},
// 3. behind her a hand, another hand, a head. The camera is where the boy stands
hand(t,u,len){const a=back(seg(u,.02,.13)),b=back(seg(u,.27,.38)),p=sm(seg(u,.42,len-.02));inside(t,[.3,7,-2]);street.to(t);near(t,1,{hide:[0,2]});horde.to(t,{skip:clear});
  shoot(t,u,[[0,{x:.5,y:7.2,z:-1.8,yaw:-6,pitch:-4,h:9.7,fov:38}],[.3,{x:.5,y:6.85,h:8.8,yaw:-8,pitch:-6,roll:2},'out'],[.52,{x:.5,y:6.9,h:8.6}],[len,{x:.55,y:7.4,h:8.2,yaw:-10,pitch:-6,roll:-3}]],{shake:[[.08,.26,.2],[.33,.26,.2]]});
  put(mum,MX,MZ,-.18);mum.g.rotation.x=.08;mum.head.rotation.set(.16,.0,.05+.03*sin(t*4));mum.face({open:.06,smile:.2,lid:.12+.8*blink(u,.55),brow:.25,browY:.35,...atCam(mum)});mum.L.to(-.9,-.3,.3,[-1,-.3,-.3]);shh(1);
  const n=.3+.7*sm(seg(u,.72,.9));atGlass(hero,t,{x:-1.15,up:.04+.96*p,near:n*p,top:4.95,tilt:.16,hz:.2,hx:-.05,jaw:.12+.16*sm(seg(u,.8,len)),lid:.1,lid2:.24,ear:.35+.4*p});room.glass.fog(0,-1.1,7.15,.75,.5*sm(seg(u,.8,len)));
  const dr=.25*sm(seg(u,.4,len));palm(hero,hero.L,-1.95,lerp(4.2,6.9,a)-dr,.16,cl(a));palm(hero,hero.R,-.42,lerp(4.0,6.5,b)-dr,-.16,cl(b));if(u<.02)hero.L.end.visible=false;else hero.L.end.visible=true},
// 4. the boy sees it. But he must not make a sound
mmm(t,u,len){inside(t,[BX,5.4,BZ],{from:[5,8,-16],k:1.12});rim.position.set(BX+3,17,BZ+26);rim.color.set('#ffb25a');rim.intensity=1.5;horde.g.visible=street.g.visible=false;room.door.visible=true;room.win.visible=false;const p=sm(seg(u,0,.5)),k=back(seg(u,.02,.16));
  shoot(t,u,[[0,{x:BX,y:5.5,z:BZ,yaw:176,pitch:3,h:7.0,fov:22}],[len,{h:4.8,fov:74,yaw:184,roll:-5},'lin']],{drift:.5,shake:[[.02,.35,.3]]});
  put(boy,BX,BZ,PI+.04);boy.g.position.x+=.03*sin(t*70);boy.head.rotation.set(.02,.03*sin(t*31),.04*sin(t*37));boy.face({open:0,wide:.7,smile:-.6,lid:0,brow:-.52,browY:.3,pupil:lerp(.95,.5,p),lookX:.1,lookY:.35});plant();boy.X.mouth.visible=u<.08;
  for(const[H,x]of[[boy.L,-1],[boy.R,1]]){const q=on(boy,x*.16,-.6,1.1),e=V().copy(boy.g.localToWorld(V(x*1.15,.5,1.0)));if(x<0&&u>.34){const g=back(seg(u,.34,.48));pointL(lerp(-.3,-.74,g),lerp(.95,1.0,g),lerp(1.0,.8,g)+.05*sin(t*38),[-.55,.7,.45],lerp(1,1.5,g))}else{reach(boy,H,e.lerp(q,k),[x,-.7,.1],[-1.2,-x*1.2,x*.3]);H.pose(.12)}}},
// 5. "What happened, beta?" She still does not turn round
kya(t,u,len){const mo=env('kya'),p=sm(seg(u,.1,len));inside(t,[.3,7,-2]);street.to(t);near(t,1,{hide:[0,2]});horde.to(t,{skip:clear});
  shoot(t,u,[[0,{x:.45,y:7.5,z:-1.8,yaw:-8,pitch:-5,h:8.6,fov:34}],[.5,{x:.5,h:8.1,yaw:-6}],[len,{x:.72,y:7.65,h:7.2,yaw:-3,pitch:-6,roll:3},'in']],{shake:[[len-.3,.3,.3]]});
  put(mum,MX,MZ,-.14);mum.g.rotation.x=.1;mum.head.rotation.set(.14,.02,-.2*sm(seg(u,0,.25)));mum.face({open:mo,wide:1.0,smile:.35,lid:.05+.9*blink(u,.62),brow:-.12,browY:.6,...atCam(mum)});const w=sm(seg(u,.02,.25));mum.L.to(lerp(-.9,-1.15,w),lerp(-.3,.35,w),lerp(.3,1.1,w),[-1,-.5,0],[-1.3,-.4,0]);mum.L.pose(.05);mum.R.to(.9,-.3,.3,[1,-.3,-.3]);
  const br=.5+.5*sin(u*7.5-1.2);atGlass(hero,t,{x:lerp(-1.15,-1.0,p),near:1,top:4.95,tilt:.18,ry:.12,hy:.16,hz:.2-.1*p,hx:-.08,jaw:.2+.62*p,lid:.1,lid2:lerp(.24,.1,p),mad:p,ear:.75});room.glass.fog(0,-.95,7.05,.85+.35*p,.3+.35*br*(.5+.5*p));
  palm(hero,hero.L,-1.95,6.65-.5*p,.16);const q=sm(seg(u,.12,.5));palm(hero,hero.R,lerp(-.42,.5,q),lerp(6.25,8.35,q)-.9*sm(seg(u,.55,len))+.03*sin(t*40)*p,lerp(-.16,-.5,q),1-.8*bell(u,.12,.5))},
// 6. he cannot hold it any longer
shout(t,u,len){const w=WD('peeche',1)-CUT.shout,mo=env('peeche'),k=back(seg(u,w-.08,w+.1));inside(t,[BX,5.4,BZ],{from:[5,8,-16],k:1.12});rim.position.set(BX+3,17,BZ+26);rim.color.set('#ffb25a');rim.intensity=1.5;horde.g.visible=street.g.visible=false;room.door.visible=true;room.win.visible=false;
  shoot(t,u,[[0,{x:BX,y:5.1,z:BZ,yaw:177,pitch:4,h:7.4,fov:54}],[w-.06,{h:6.9,yaw:179}],[w+.12,{y:5.3,h:5.5,yaw:182,roll:-6,fov:58},'out'],[len,{h:4.9,y:5.25,yaw:184,roll:5}]],{shake:[[.04,.5,.3],[w,.5,.35]]});
  put(boy,BX,BZ,PI+.03,.25*bell(u,w-.05,w+.3));boy.head.rotation.set(-.12*mo,0,.05*sin(t*40)*mo);boy.face({open:min(1.15,mo*1.2),wide:1.15,smile:-.2,lid:0,brow:-.5,browY:.3,pupil:.62,lookX:.05,lookY:.2});plant();
  pointL(lerp(-1.0,-.84,k),lerp(.3,.9,k),lerp(.55,.95,k),[-.55,lerp(.4,.7,k),.45],lerp(1.15,1.65,k));reach(boy,boy.R,on(boy,.66,-.62,.98),[1,-.9,0],[-1.2,-.9,.5]);boy.R.pose(.12);
  rings.L.forEach((l,i)=>{const a=u-w-i*.13;if(a<=0||a>.55)return;l.visible=true;const q=on(boy,0,-.55,1.1+a*5);l.position.copy(q);l.lookAt(cam.position);l.scale.set(1.25+a*5,1.25+a*5,.6);l.material.opacity=.6*sin(seg(a,0,.55)*PI)})},
// 7. the whole street has heard him
turn(t,u,len){outside([0,4,-34]);street.to(t);near(t,1,{hide:[0,1,2,3]});const R=u*150;horde.to(t,{hear:o=>cl((R-(-o.z-10))/26),skip:o=>o.z>-18});room.g.visible=false;
  shoot(t,u,[[0,{x:0,y:4.6,z:-41,yaw:0,pitch:15,h:33,fov:46}],[.62,{y:5,h:31.5,yaw:3,roll:-1.5}],[len,{y:5.6,z:-36,h:24,yaw:-1,roll:1.5}]],{beat:.02,shake:[[.0,.25,.3]]});
  rings.L.forEach((l,i)=>{const a=R-i*16;if(a<=1||a>120)return;l.visible=true;l.position.set(0,7,-8-a);l.rotation.set(0,0,0);l.scale.setScalar(4+a*.16);l.material.opacity=.7*(1-a/120)})},
// 8. and here they come
rush(t,u,len){outside([0,4,-24]);street.to(t);room.g.visible=false;const go=9+u*46;horde.to(t,{hear:()=>1,rush:go,f:V(0,8,2),skip:o=>-o.z<24+go*1.22});
  Z.forEach((z,i)=>{const p=u*1.02+[.0,.1,-.12,.04][i],y=lerp(-36,-6,p);z.g.visible=y<-7.5;z.g.position.set([-3.6,3.5,-1.0,1.7][i]*lerp(1.5,.9,p),5.15+.55*abs(sin(t*13+i*1.4)),y);z.g.rotation.set(.32,.12*sin(t*9+i),0);z.walk(t*3.1+i*1.7,1.15,1.5);z.head.rotation.set(-.3,0,.18*sin(t*12+i));z.X.jaw(.82+.18*sin(t*17+i));z.X.ears(1,t+i);z.X.lids(.14,.14,1)});
  shoot(t,u,[[0,{x:0,y:6.4,z:-26,yaw:0,pitch:5,h:20,fov:50}],[.6,{y:6.8,z:-19,h:15,roll:-4,yaw:3}],[len,{z:-14,h:12,roll:5,yaw:-3}]],{shake:[[.0,1,.6],[.45,1.2,.55]]});
  const p=cl((u-.46)/(len-.52));hero.g.visible=p>0;if(p>0){const f=V(0,0,-1).applyQuaternion(cam.quaternion),d=lerp(13,.42,p**1.35);hero.g.position.set(0,0,0);hero.g.rotation.set(.35,0,.12*sin(t*11));hero.head.rotation.set(-.5,0,.14*sin(t*13));hero.X.jaw(1.02,1.1);hero.X.lids(.14,.14,1);hero.X.ears(1,t);for(const[H,x]of[[hero.L,-1],[hero.R,1]]){H.to(x*1.25,2.3+.25*sin(t*15+x),1.8,[x,-.6,0],[-.9,0,-x*.2]);H.pose(.12,.05,.1)}
    const m=on(hero,0,-.62,.92);hero.g.position.copy(cam.position).addScaledVector(f,d).sub(m)}return{black:sm(seg(u,len-.09,len-.03))}},
// 9. they all run into the glass. She spins round, and there they are
slam(t,u,len){const D=[0,.02,.13,.2,.27],hit=i=>out(seg(u,D[i],D[i]+.07));inside(t,[.8,7,-2.6]);street.to(t);pushing(t);const tn=sm(seg(u,.14,.48)),j=bell(u,.03,.3);wall(t,{hit,jaw:.6,mad:.6*(1-sm(seg(u,.45,.9)))});room.glass.crack(.05+.27*out(seg(u,.03,.4)));room.rattle(t,exp(-u*4));
  shoot(t,u,[[0,{x:.35,y:7.3,z:-2.6,yaw:-3,pitch:1,h:11.8,fov:36}],[.12,{h:11.2}],[.56,{x:1.2,y:7.7,h:8.0,yaw:-26,pitch:2}],[len,{x:1.2,y:7.75,h:7.3,yaw:-30}]],{shake:[[.0,1.3,.5,.46],[.2,.6,.4,.46]]});
  put(mum,lerp(1.5,2.1,tn),lerp(-1.5,-2.4,tn),lerp(-.1,-2.05,tn),.5*j);mum.g.rotation.x=.2*sm(seg(u,.4,.62));locks(t,.5*j+.2*bell(u,.3,.8),-1.1*bell(u,.12,.55));mum.head.rotation.set(-.12,-.1*(1-tn),0);mum.face({open:.75*(1-sm(seg(u,.5,.75)))+.12,wide:.8,smile:-.5,lid:0,brow:-.45,browY:.8,pupil:lerp(.8,.55,tn),lookX:0,lookY:.1});
  const h=1-sm(seg(u,.45,.8));mum.L.to(lerp(-.8,-1.35,h),lerp(-.2,1.35,h),.5,[-1,-.5,0],[-.8,0,-.3]);mum.R.to(lerp(.8,1.35,h),lerp(-.2,1.35,h),.5,[1,-.5,0],[-.8,0,.3]);mum.L.pose(.05,.05,.05,0,1);mum.R.pose(.05,.05,.05,0,1)},
// 10. nose to nose, and nothing happens. They are blind, they only hear
dekh(t,u,len){const A=WD('dekh',1)-CUT.dekh,Q=WD('dekh',4)-CUT.dekh,E=WD('dekh',5)-CUT.dekh,mo=env('dekh'),e=back(seg(u,E-.06,E+.14)),tn=sm(seg(u,.0,.3)),wv=sm(seg(u,.0,.16))*(1-sm(seg(u,Q-.25,Q)));inside(t,[.8,7,-2.6]);street.to(t);pushing(t);
  wall(t,{jaw:.22+.1*sin(t*3)**2,ear:lerp(.45,1.15,e),mad:0,lean:.35*e,calm:1});room.glass.crack(.32);room.glass.fog(0,.95,7.0,.6,.25+.2*sin(t*4));
  shoot(t,u,[[0,{x:1.2,y:7.75,z:-2.6,yaw:-30,pitch:2,h:7.3,fov:36}],[.5,{x:1.25,h:6.7,yaw:-27}],[A+.12,{h:6.4,roll:1}],[1.0,{h:6.5,yaw:-24,roll:-2}],[Q,{h:6.4,yaw:-25}],[E+.12,{x:1.55,y:7.6,h:7.5,yaw:-22,roll:3},'out'],[len,{x:1.6,h:7.1,yaw:-19,roll:1}]],{shake:[[E,.35,.3]]});
  put(mum,2.05,-2.3,lerp(-2.05,-.78,tn));mum.g.rotation.x=.2*(1-tn)+.04;mum.g.rotation.z=.04*sin(t*3);mum.head.rotation.set(-.02+.06*mo,lerp(-.1,.3,tn),.1*sin(t*4.5)*tn);mum.face({open:mo,wide:.95,smile:.05,lid:.05+.85*blink(u,.2),brow:-.3,browY:lerp(.7,1,e),pupil:.8,...(tn<.4?{lookX:0,lookY:.1}:atCam(mum))});
  reach(mum,mum.L,V(.42+.42*sin(u*16),7.55+.07*sin(u*32),-3.05).lerp(V(1.1,5.9,-2.3),1-wv),[-.6,-1,-.2],[0,0,0],true);aim(mum,mum.L,[-.12+.4*cos(u*16),1,-.05],[-.25,0,1]);mum.L.pose(.04,.04,.04,0,.9);
  const c=on(mum,1.24,-.05,.4),f=on(mum,.95,-1.75,.95);reach(mum,mum.R,f.lerp(c,cl(e)),[1,-.7,-.2],[-1.0,0,.3]);if(e>.3)aim(mum,mum.R,[.15,1,-.25],[-.5,0,1]);mum.R.pose(.16)},
// 11. of all moments: a hiccup
hic(t,u,len){const w=ST('hic')-CUT.hic,mo=env('hic'),j=bell(u,w,w+.3),k=1-back(seg(u,w-.02,w+.1));rear(t,[BX,5.4,BZ]);
  shoot(t,u,[[0,{x:BX,y:5.35,z:BZ,yaw:176,pitch:3,h:6.2,fov:40}],[w-.04,{h:5.5,yaw:178}],[w+.09,{y:5.62,h:4.7,yaw:182,roll:5},'out'],[len,{h:4.3,yaw:184,roll:2}]],{shake:[[w,.5,.3]]});
  put(boy,BX,BZ,PI+.03,.42*j);boy.head.rotation.set(-.2*j,.02*sin(t*30)*k,.05*j);boy.face({open:max(.75*mo,.55*j),wide:.75,smile:-.3,lid:.75*bell(u,w-.02,w+.1),brow:-.5,browY:.35+.4*j,pupil:u>w+.06?.55:.8,lookX:.05,lookY:.25});plant();
  for(const[H,x]of[[boy.L,-1],[boy.R,1]]){const q=on(boy,x*.16,-.6,1.1).lerp(boy.g.localToWorld(V(x*1.15,.25,.75)),1-k);reach(boy,H,q,[x,-.7,.1],[-1.2,-x*1.2*k,x*.3]);H.pose(.12,.12,.12,0,1-k)}
  sound(u-w,on(boy,0,-.55,1.1),.8,4)},
// 12. every head snaps round to him
heads(t,u,len){const k=out(seg(u,.02,.17));inside(t,[.4,7,-2.6]);street.to(t);pushing(t);wall(t,{hit:i=>1-.45*bell(u,.0+.02*i,.16+.02*i),jaw:.25+.7*k,mad:k,turn:k,ear:.55+.7*k});room.glass.crack(lerp(.32,.55,sm(seg(u,.12,.42))));room.rattle(t,exp(-abs(u-.15)*7));
  shoot(t,u,[[0,{x:.55,y:7.3,z:-4,yaw:5,pitch:0,h:10.4,fov:42}],[.14,{x:.75,h:9.3,yaw:2},'out'],[.3,{x:.85,h:9.0}],[len,{x:1.0,y:7.45,h:7.9,yaw:-3,roll:-4},'in']],{shake:[[.13,.9,.45,.46]]});
  put(mum,1.85,-2.1,-.75);mum.head.rotation.set(.05,.3,.05*sin(t*20));mum.face({open:.1,wide:.6,smile:-.7,lid:0,brow:-.5,browY:.8,pupil:.6,...gaze(mum,V(BX,5.6,BZ))});for(const[H,x]of[[mum.L,-1],[mum.R,1]]){reach(mum,H,on(mum,x*.98,-.25,.62),[x,-.6,.1],[-1.3,-x*.5,x*.5]);H.pose(.1)}},
// 13. "Hold your breath!"
saans(t,u,len){const a=back(seg(u,-.02,.2)),mo=env('saans'),R_=WD('saans',1)-CUT.saans,i=sm(seg(u,R_+.1,len));rear(t,[-1.2,6,BZ]);
  shoot(t,u,[[0,{x:-.55,y:6.3,z:BZ,yaw:172,pitch:3,h:9.4,fov:38}],[.22,{x:-.75,h:8.4,yaw:175}],[R_-.02,{h:8.1}],[R_+.13,{x:-.85,y:6.35,h:7.2,yaw:180,roll:-4},'out'],[len,{x:-1.0,y:6.2,h:6.7,yaw:184}]],{shake:[[.05,.4,.25],[R_,.3,.25]]});
  put(boy,BX,BZ,PI+.1);boy.head.rotation.set(-.12-.08*i,-.22,.05*sin(t*30)*(1-i));boy.face({open:0,smile:-.4,wide:.7,lid:0,brow:-.5,browY:.5,pupil:.7,...gaze(boy,on(mum,0,0,.8))});plant();boy.X.mouth.visible=a<.5;boy.L.to(-.85,-.2,.4,[-1,-.4,-.2]);boy.R.to(.85,-.2,.4,[1,-.4,-.2]);
  put(mum,lerp(4.4,.3,a),BZ-.55,PI+lerp(1.1,.36,a),.25*bell(u,0,.2)-.35*a);mum.g.rotation.x=.24*a;mum.head.rotation.set(.12+.05*mo,.42,-.08);locks(t,.1+.3*bell(u,.1,.45),-.7*bell(u,.08,.5));mum.face({open:mo,wide:.95,smile:-.05,lid:.05+.85*blink(u,1.02),brow:-.28,browY:.7,pupil:.82,...gaze(mum,on(boy,0,.1,1))});
  reach(mum,mum.R,on(boy,.05,-.6,1.13),[.3,-1,.7],[0,0,0],true);aim(mum,mum.R,[-1,.12,.2],[0,.1,-1]);mum.R.pose(.12);const f=back(seg(u,.12,.32));reach(mum,mum.L,on(mum,-.2,-1.0,1.2).lerp(mum.g.localToWorld(V(-1,.1,.6)),1-f),[-1,-.7,0],[-1.5,0,.1]);mum.L.pose(1,0,1)},
// 14. he holds it. He really tries
puff(t,u,len){const w=ST('hik')-CUT.puff,mo=env('hik'),p=sm(seg(u,-.05,w*.75)),x=u>=w?1:0,b=bell(u,w,w+.35),q=1-back(seg(u,w,w+.07));rear(t,[BX,5.4,BZ]);
  shoot(t,u,[[0,{x:BX,y:5.65,z:BZ,yaw:178,pitch:3,h:5.4,fov:40}],[w-.03,{y:5.6,h:4.1,yaw:181,roll:-3},'in'],[w+.09,{y:5.75,h:6.4,yaw:176,roll:5},'out'],[len,{h:6.9,yaw:174}]],{shake:[[w,1.1,.35,.5]]});
  put(boy,BX,BZ,PI+.03,.6*b);boy.g.position.x+=.035*sin(t*76)*p*(1-x);boy.head.rotation.set(-.25*b,0,.05*sin(t*64)*p*(1-x));boy.X.puff(p*cl(q));boy.X.flush(.85*p*(x?cl(1-(u-w)*3):1));boy.face({open:x?max(mo,.9*b):0,wide:x?1:.45,smile:-.5,lid:x?.7*bell(u,w-.01,w+.09):0,brow:lerp(-.35,-.55,p),browY:.3+.5*p+.3*b,pupil:lerp(.85,.45,p),lookX:0,lookY:.1});plant();
  for(const[H,s]of[[boy.L,-1],[boy.R,1]]){H.to(s*lerp(.95,1.3,b),lerp(-.05,.95,b),lerp(.55,.5,b),[s,-.4,-.2],[-.4,0,0]);H.pose(x?.05:.95,undefined,undefined,0,x)}
  sound(u-w,on(boy,0,-.55,1.1),1.3,9)},
// 15. the glass is about to break
krack(t,u,len){const g=u<.12?.55+.17*out(u/.12):u<.36?.72+.1*out((u-.3)/.06):.82+.14*out((u-.5)/.08);inside(t,[0,7,-2.6]);street.to(t);pushing(t);wall(t,{hit:i=>1-.5*bell(u,.02*i,.14+.02*i)-.5*bell(u,.28+.02*i,.42+.02*i),jaw:.98,mad:1,turn:1,ear:1.2});room.glass.crack(g);room.rattle(t,1.2-u);
  shoot(t,u,[[0,{x:.5,y:7.3,z:-4.2,yaw:-10,pitch:0,h:10.2,fov:44}],[.16,{x:.2,y:7.6,h:7.2,yaw:-4,roll:4},'out'],[.44,{x:-.1,h:6.2,yaw:2,roll:-3}],[len,{x:-.4,y:7.9,h:4.1,yaw:6,roll:3},'in']],{shake:[[.0,1.2,.3,.5],[.3,1,.25,.5],[.5,1.2,.25,.5]]});shards(u)},
// 16. so she takes the only weapon she trusts
chap(t,u,len){const A=WD('chap',1)-CUT.chap,Q=WD('chap',2)-CUT.chap,mo=env('chap'),up=back(seg(u,.1,.34)),g=back(seg(u,Q-.05,Q+.12)),x=1.5,z=1.6;rear(t,[x,6.5,z]);
  shoot(t,u,[[0,{x:x-.5,y:3.9,z:z-.6,yaw:166,pitch:-3,h:5.2,fov:42}],[.1,{y:3.7,h:4.9}],[.34,{x:x-.55,y:7.55,h:7.6,yaw:174,pitch:-10,roll:-3},'out'],[A,{h:7.4}],[A+.12,{x:x-.6,y:7.7,h:6.5,yaw:180,pitch:-9,roll:3},'out'],[Q,{h:6.4}],[Q+.14,{x:x-.45,y:7.8,h:5.7,yaw:186,pitch:-7,roll:-3},'out'],[len,{h:5.3,yaw:190}]],{shake:[[.12,.4,.25],[A,.45,.25],[Q,.35,.25]]});
  put(mum,x,z,PI+.12);mum.g.rotation.x=lerp(.62,.0,up);mum.head.rotation.set(lerp(.3,.1,up)+.05*mo,-.08,.1*g);locks(t,.12*up+.3*bell(u,.2,.7),-.6*bell(u,.16,.7));mum.X.glassesTo(g);mum.face({open:mo,wide:1.05,smile:.45*up,lid:lerp(.05,.24,g),brow:lerp(.2,.62,up),browY:lerp(.3,.1,up),pupil:1,...atCam(mum)});
  const h=V(x-1.5,6.85+.08*sin(t*14),z-1.0),d=V(x-1.0,2.9,z-1.0);reach(mum,mum.R,d.lerp(h,up),[.8,-1,-.2],[-1.5,0,0],true);mum.R.pose(.95);slipper(hand(mum,mum.R).add(V(-.04,lerp(.1,.86,up),-.24)),[-PI/2+.12*sin(t*9),0,.18+.1*sin(t*7)],lerp(1.5,2.1,up));hip(mum,mum.L);
  glint(SLP,.1,.36,u-.34);
  put(boy,x-2.35,z+3.0,PI-.3);boy.head.rotation.set(-.32,-.1,0);boy.face({open:.35+.2*sin(t*3),smile:.7,wide:.9,lid:0,brow:-.15,browY:.9,pupil:1.12,...gaze(boy,on(mum,0,0,.5))});plant();boy.L.to(-.35,.55,.85,[-1,-.6,0],[-1,0,.4]);boy.R.to(.35,.55,.85,[1,-.6,0],[-1,0,-.4])},
// 17. through the broken corner, over all their heads
fly(t,u,len){const p=flight(u),lag=lerp(.31,.17,sm(seg(u,.6,1.2))),c=flight(u-lag),q=sm(seg(u,.62,.98)),th=seg(u,0,.14);inside(t,[1,7,-2]);const a=lights();outside([0,4,-34]);mixLights(a,q);street.to(t);room.g.visible=true;
  c.y+=lerp(.12,.7,q)*(1-bell(u,.72,1.02))+5.5*sm(seg(u,1.0,1.42));c.z+=5*sm(seg(u,1.05,len));c.x-=lerp(.55,0,sm(seg(u,.1,.7)));rig(c,flight(u+.02).lerp(TAX,.5*sm(seg(u,1.0,len))),lerp(50,58,q),6*sin(u*4.2)-4*q);
  near(t,1,{hide:[0,1,2,3]});horde.to(t,{hear:()=>1,f:p,rush:34,stop:9,run:false,skip:o=>o.z>-8||nearTaxi(o)});if(u<.95)wall(t,{jaw:.5,turn:1,up:sm(seg(u,.25,.6)),mad:.3,ear:1});room.glass.crack(.96);room.glass.prints(.7);
  put(mum,2.85,1.3,PI+.35);mum.g.visible=u<.8;mum.g.rotation.x=.35*sm(th);reach(mum,mum.R,th<1?HAND.clone().add(V(.35,1.2,2.2)).lerp(HAND,sm(th)):HAND.clone().add(V(.2,-1.8*sm(seg(u,.14,.4)),-.3)),[1,-.3,-.3],[-1,0,0],true);mum.R.pose(.1);mum.L.to(-1.2,.1,.4);mum.face({});
  slipper(p,[u*8.5,.25*sin(u*5),.3],2.1);if(u>.12)trail(u)},
// 18. bonk. And now the taxi screams
alarm(t,u,len){const on_=u>.07?(mod(u-.07,.25)<.14?1:.12):0,ds=o=>Math.hypot(o.x-TAXI.x,o.z-TAXI.z);outside([-3.4,4,-68]);room.g.visible=false;street.to(t);street.alarm(on_,t);glow.position.set(-3.4,8.5,-70);glow.color.set('#ffa53a');glow.intensity=260*on_;
  horde.to(t,{hear:o=>cl((u*190-ds(o))/16),f:TAXI,rush:max(0,u-.2)*66,run:u>.2,ring:7.6,skip:nearTaxi});
  shoot(t,u,[[0,{x:-3.4,y:3.4,z:-69,yaw:22,pitch:12,h:10.5,fov:42}],[.1,{h:9.6}],[.36,{x:-3.4,y:2.6,z:-70,h:22,yaw:15,pitch:42,roll:-3}],[.62,{h:27,yaw:4,pitch:50}],[len,{x:-3.0,h:39,yaw:-12,pitch:54,roll:2},'io']],{shake:[[.02,1,.4,.46]]});
  const v=u-.03,b=V(TAX.x+3*v,TAX.y+max(0,11*v-13*v*v),TAX.z+5*v);slipper(v<.02?flight(1.5+v):b,[12.7+v*13,v*5,.3],2.1);if(b.y<TAX.y+.01&&v>.2)SLP.visible=false;
  thin.L.forEach((l,i)=>{const a=u-.08-i*.25;if(a<=0||a>.9)return;l.visible=true;l.position.set(TAXI.x,5,TAXI.z);l.rotation.set(PI/2,0,0);l.scale.setScalar(4+a*46);l.material.opacity=.8*(1-a/.9)})},
// 19. the window is empty
phew(t,u,len){const s=sm(seg(u,.06,.4)),o_=bell(u,.1,.62);inside(t,[0,6.4,-1]);street.to(t);far(t);room.glass.crack(.96);room.glass.prints(.8);
  shoot(t,u,[[0,{x:-.1,y:7.0,z:-1.5,yaw:7,pitch:1,h:12.2,fov:36}],[.35,{h:10.6,yaw:3}],[.75,{y:6.8,h:9.5,yaw:-2}],[len,{h:9.0,yaw:-4}]],{shake:[]});
  put(mum,1.5,-1.35,-.2,-.1*s);mum.g.rotation.x=-.04+.1*s;mum.head.rotation.set(-.22*o_+.12*s,-.1,.1*s);mum.face({open:.42*o_,wide:.55,smile:.3,lid:lerp(.05,.62,s)-.5*sm(seg(u,.8,.95)),brow:-.3,browY:.5,...gaze(mum,V(BX,5.6,-.6))});reach(mum,mum.L,on(mum,-.55,.62,1.22).lerp(on(mum,.4,.66,1.22),.5-.5*cos(u*7)),[-1,-.5,.3],[-1.2,.6,0],true);aim(mum,mum.L,[.9,.35,0],[0,.2,1]);mum.L.pose(.12);mum.R.to(.85,-.25,.35,[1,-.4,-.3]);
  put(boy,-1.75,-.55,.25,-.08*s);boy.g.rotation.x=.05;boy.head.rotation.set(-.2*o_+.1*s,.1,-.1*s);boy.face({open:.45*o_,wide:.55,smile:.3,lid:lerp(.05,.6,s)-.5*sm(seg(u,.8,.95)),brow:-.35,browY:.5,...atCam(boy)});plant();boy.L.to(-.8,-.35,.35);boy.R.to(.8,-.35,.35)},
// 20. knock, knock, knock
knock(t,u,len){const K=[.0,.25,.5],s=max(...K.map(k=>u>=k?exp(-(u-k)*13):0));rear(t,[0,6,9],{from:[7,17,-9]});room.doorTo(t,{s:1.3*s});const tn=sm(seg(u,.02,.2));
  shoot(t,u,[[0,{x:-.3,y:6.2,z:9,yaw:183,pitch:4,h:15.5,fov:40}],[.06,{h:14.2},'out'],[.25,{h:13.9}],[.31,{x:-.5,y:6,z:12,h:11.8},'out'],[.5,{h:11.5}],[.56,{x:-.6,y:5.7,z:16,h:10.6,yaw:180},'out'],[len,{h:8.3,roll:2}]],{shake:[[.0,.9,.22,.5],[.25,.9,.22,.5],[.5,1,.3,.5]]});
  put(mum,2.1,7.0,lerp(PI+.3,.16,tn),.25*bell(u,0,.2));mum.face({});locks(t,.4*bell(u,.05,.4),.5*bell(u,.05,.4));mum.L.to(-.9,.3,.7,[-1,-.5,0]);mum.R.to(.9,.3,.7,[1,-.5,0]);put(boy,-2.7,7.2,lerp(PI-.3,-.1,tn),.35*bell(u,0,.22));boy.face({});plant();boy.L.to(-.85,.2,.5);boy.R.to(.85,.2,.5);dust(u,K)},
// 21. "Zombies do not knock, Mummy!"
nahi(t,u,len){const mo=env('knock'),K=WD('knock',2)-CUT.nahi,N_=WD('knock',3)-CUT.nahi,Z_=WD('knock',1)-CUT.nahi,q=back(seg(u,N_-.08,N_+.14)),l=sm(seg(u,Z_-.12,Z_+.04));inside(t,[-.4,6,4],{from:[-5,9,15]});street.to(t);far(t);room.glass.crack(.96);room.glass.prints(.8);
  shoot(t,u,[[0,{x:-.3,y:6.4,z:4,yaw:-9,pitch:2,h:9.6,fov:36}],[.1,{h:9.0},'out'],[Z_,{x:-.45,y:6.2,h:8.2,yaw:-4}],[K-.03,{h:8.0}],[K+.1,{x:-.5,y:6.15,h:7.1,yaw:0,roll:-4},'out'],[N_+.05,{h:6.9}],[len,{x:-.5,y:6.1,h:6.2,yaw:6,roll:2}]],{shake:[[K,.45,.3]]});
  put(boy,-1.3,4.3,.12,.12*bell(u,K-.04,K+.2));boy.head.rotation.set(lerp(-.34,-.05,l),lerp(.55,.0,l)+.24*q*sin(max(0,u-N_)*14),.04*sin(t*6));boy.face({open:mo,wide:1.0,smile:-.1,lid:.04+.85*blink(u,Z_-.05),brow:-.42,browY:.75,pupil:.86,...(l<.5?gaze(boy,on(mum,0,0,.7)):atCam(boy))});plant();
  boy.R.to(lerp(.7,1.15,q),lerp(.25,.45,q),lerp(.75,.7,q),[1,-.7,0],[-.4,0,-1.2*q]);boy.R.pose(.1);const w=l*(1-q);boy.L.to(lerp(-.75,-1.15,q),lerp(.2,.45,q),.75,[-1,-.7,0],[-.4,0,1.2*q]);boy.L.pose(.1);if(w>.5)pointAt(boy,boy.L,V(-.6,6.4,17),1.12,[-1,-.8,0]);
  put(mum,.62,2.7,-.16);mum.g.rotation.x=.06;mum.head.rotation.set(.1,lerp(-.2,-.05,l),.04*sin(t*3));mum.face({open:.08,wide:.6,smile:-.45,lid:.02+.85*blink(u,.9),brow:-.42,browY:.8,pupil:.66,...(l<.5?gaze(mum,on(boy,0,0,.6)):atCam(mum))});reach(mum,mum.R,V(-.72,4.45,4.05),[-.2,-1,-.3],[-.3,0,.2],true);mum.R.pose(.3);mum.L.to(-.35,.6,.8,[-1,-.8,0],[-1.1,0,-.6])},
// 22. two feet behind the door. And something comes back
under(t,u,len){const f=sm(seg(u,.06,.3)),k=out(seg(u,.46,.95)),x=lerp(-1.0,-.25,k),z=lerp(17.4,13.6,k);rear(t,[-.6,2,14],{from:[3,9,-13],k:.75});room.doorTo(t,{s:.35*bell(u,.4,.52),feet:f});
  shoot(t,u,[[0,{x:-.5,y:2.2,z:15.6,yaw:184,pitch:10,h:7.6,fov:40}],[.3,{y:1.8,h:6.2,pitch:14}],[.46,{y:1.4,z:15.2,h:5.6,pitch:20}],[.8,{x:-.35,y:.7,z:14.2,yaw:180,pitch:36,h:5.0,roll:-4}],[len,{x:-.25,y:.4,z:13.8,h:4.1,yaw:176,pitch:44,roll:2}]],{shake:[[.46,.45,.25]],low:.35});
  slipper(V(x,.13,z),[0,-.4+2.2*k,0],2.1);SLP.visible=u>.45},
// 23. "Beta!" The handle moves
voice(t,u,len){const e=env('bahar');rear(t,[-1,5.5,15],{from:[4,8,-13],k:.85});room.doorTo(t,{s:.12*e,turn:max(0,sin(u*17))*seg(u,.03,.12),feet:1});
  shoot(t,u,[[0,{x:-1.5,y:5.3,z:16.3,yaw:172,pitch:2,h:6.2,fov:40}],[len,{x:-1.62,y:5.1,h:3.4,yaw:184,roll:5},'in']],{shake:[]})},
// 24. that is Mummy's voice. But Mummy is standing right here
faces(t,u,len){const a=sm(seg(u,.06,.3)),b=sm(seg(u,.55,.85));inside(t,[0,6.4,4],{from:[-5,9,15]});street.to(t);far(t);room.glass.crack(.96);room.glass.prints(.8);
  shoot(t,u,[[0,{x:-.15,y:6.7,z:4,yaw:8,pitch:0,h:8.8,fov:38}],[.12,{h:8.1},'out'],[.5,{x:-.1,h:7.6,yaw:3}],[.62,{x:-.1,y:6.65,h:7.0,roll:-5},'out'],[len,{x:-.1,y:6.7,h:6.3,yaw:-4,roll:4}]],{shake:[[.0,.4,.3]]});
  put(boy,-1.15,4.4,lerp(.05,.5,a));boy.head.rotation.set(-.42*a,.55*a,.03*sin(t*30));boy.face({open:.28*a,wide:.6,smile:-.6,lid:0,brow:-.52,browY:.8,pupil:.6,...(a<.5?atCam(boy):gaze(boy,on(mum,0,-.1,.9)))});plant();boy.L.to(-.7,.35,.75,[-1,-.6,0],[-.8,0,0]);boy.R.to(.7,.35,.75,[1,-.6,0],[-.8,0,0]);
  put(mum,.85,3.1,-.16);mum.head.rotation.set(.12,.3*sin(max(0,u-.45)*13)*(u>.45?1:0),.03);mum.face({open:0,smile:-.4,wide:.6,lid:.85*blink(u,.4),brow:-.5,browY:.9,pupil:.62,...(b>.5?gaze(mum,on(boy,0,.1,.9)):atCam(mum))});mum.X.mouth.visible=false;for(const[H,x]of[[mum.L,-1],[mum.R,1]]){reach(mum,H,on(mum,x*.17,-.62,1.13),[x,-.7,.1],[-1.2,-x*1.2,x*.3]);H.pose(.12)}},
// 25. so, open or not? He asks the viewer. He does not see what happens behind him
end(t,u,len){const mo=env('khol'),N_=WD('khol',2)-CUT.end,E=END('khol')-CUT.end+.1,t0=sm(seg(u,0,.18)),k1=back(seg(u,E,E+.16)),k2=back(seg(u,E+.25,E+.41)),z=sm(seg(u,E-.02,E+.3)),s=max(exp(-abs(u-E-.62)*14),0);rear(t,[-.4,6,6.6],{from:[6,15,-12]});room.doorTo(t,{s:.5*s,feet:1});
  shoot(t,u,[[0,{x:-.3,y:6.1,z:6.6,yaw:176,pitch:2,h:9.6,fov:36}],[.12,{h:8.8},'out'],[N_-.04,{x:-.25,y:5.95,h:7.8,yaw:180}],[N_+.1,{h:7.3,roll:3},'out'],[E,{x:-.2,y:6.0,h:7.1,yaw:182}],[E+.26,{x:.42,y:6.3,h:8.6,yaw:184,roll:-3},'out'],[len,{x:.45,y:6.45,h:8.0,yaw:186,roll:1}]],{shake:[[E,.6,.3],[E+.25,.45,.3]]});
  const q=sm(seg(u,E-.04,E+.3));put(boy,lerp(-1.3,-.84,q),6.2,lerp(PI*.35,PI-.12,t0),-.4*q);boy.head.rotation.set(-.02,.06*sin(t*3),.05*sin(t*4));boy.face({open:mo,wide:1.0,smile:-.15,lid:.04+.85*blink(u,.1),brow:-.45,browY:.7,pupil:.9,...atCam(boy)});plant();const p=back(seg(u,.05,.25)),n=back(seg(u,N_-.08,N_+.1));boy.L.to(lerp(-.8,-1.2,p),lerp(0,.6,p),.65,[-1,-.7,0],[-.5,0,1.1*p]);boy.R.to(lerp(.8,1.2,n),lerp(0,.6,n),.65,[1,-.7,0],[-.5,0,-1.1*n]);boy.L.pose(.08);boy.R.pose(.08);
  put(mum,.72,7.9,PI-.05,-.75);mum.g.rotation.x=.16;mum.head.rotation.set(-.02+.08*k2,.05,lerp(0,.14,z)*sin(t*2+1));mum.face({open:0,wide:lerp(.7,1.15,k2),smile:lerp(-.3,1.1,cl(k2)),lid:lerp(.05,.2,cl(k2)),brow:lerp(-.4,.5,cl(k2)),browY:lerp(.7,.2,cl(k2)),pupil:lerp(.9,.55,cl(k2)),...(k2>.5?gaze(mum,on(boy,0,.2,0)):atCam(mum))});for(const[H,x]of[[mum.L,-1],[mum.R,1]])H.to(x*.3,.35,.85,[x,-.8,0],[-.9,-x*.6,x*.5]);
  zEars(k1,k2,t);locks(t,.16*bell(u,E,E+.3)+.05,0);return{a:back(seg(u,WD('khol',0)-CUT.end,WD('khol',0)-CUT.end+.16)),b:back(seg(u,N_-.02,N_+.14))}}};

const at=t=>{let i=names.length-1;while(i>0&&CUT[names[i]]>t)i--;const s=names[i],e=CUT[names[i+1]]??DUR;return{s,u:t-CUT[s],len:e-CUT[s],end:e}};
const shotPose=(t,q)=>{reset();const h=SHOT[q.s](t,t-CUT[q.s],q.len)||{};street.clearLens(cam.position);return h};let pose=shotPose;

// ---------- picture: several moments are averaged inside every frame (motion blur), then glow and colour
const hf={type:THREE.HalfFloatType},A4=new THREE.WebGLRenderTarget(1080,1920,{...hf,samples:4}),A1=new THREE.WebGLRenderTarget(1080,1920,hf),acc=new THREE.WebGLRenderTarget(1080,1920,hf);
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(5.))*k,1.);}',transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}),fs=new FullScreenQuad(addM);
const comp=new EffectComposer(r,new THREE.WebGLRenderTarget(1080,1920,hf));comp.addPass(new TexturePass(acc.texture));comp.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.13,.5,1.35));comp.addPass(new OutputPass());
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r-.5},SHUT=.3/30;
// how far does the picture move while the shutter is open: the space around the camera, plus every object big enough to notice
const pts=()=>[[0,0],[.35,.6],[-.35,.6],[.35,-.6],[-.35,-.6]].flatMap(([x,y])=>[.4,1].map(d=>V(x,y,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.userData.d*d).add(cam.position)));
const spots=()=>{sc.updateMatrixWorld(true);cam.updateMatrixWorld();const o=new Map();sc.traverseVisible(m=>{if(!m.isMesh||m.userData.skip||m.isInstancedMesh)return;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,R=g.boundingSphere.radius*.7;
  o.set(m,[[0,0,0],[R,0,0],[0,R,0]].map(([x,y,z])=>V(c.x+x,c.y+y,c.z+z).applyMatrix4(m.matrixWorld).project(cam)))});return o};
const seen=p=>p.z<1&&abs(p.x)<1.05&&abs(p.y)<1.05,gap=(a,b)=>Math.hypot((a.x-b.x)*540,(a.y-b.y)*960);
function moved(t,t1,q){const h=pose(t,q),a=pts().map(p=>[p,p.clone().project(cam)]),A=spots();pose(t1,q);let px=0,own=0;for(const[p,b]of a)px=max(px,gap(p.clone().project(cam),b));
  const B=spots();for(const[m,p]of A){const e=B.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<22)continue;for(let i=0;i<3;i++)if(seen(p[i])&&seen(e[i]))own=max(own,gap(p[i],e[i]))}return[max(px,own),h,px]}
const when=f=>f/30+1e-6,shut=t=>SHUT*(t<.02?.01:1);      // the first picture is perfectly sharp
window.motion=f=>{const t=when(f),q=at(t);tf=t;return moved(t,min(t+1/30,q.end-1e-4),q)[0]};      // pixels the picture moves in one frame
const samples=px=>px<4?1:min(20,1+Math.ceil(px/8));     // copies at most 8 px apart, so fast things smear instead of doubling
// biggest single jump inside one frame, in pixels, against the whole movement of that frame: a lonely jump means a double image
window.jumps=f=>{const t=when(f),q=at(t),t1=min(t+SHUT,q.end-1e-4),K=12;tf=t;let P=null,big=0,all=0;for(let i=0;i<=K;i++){pose(lerp(t,t1,i/K),q);const A=spots();if(P){const L=[];for(const[m,p]of P){const e=A.get(m);if(!e||max(gap(p[0],p[1]),gap(p[0],p[2]))<30||!seen(p[0])||!seen(e[0]))continue;L.push(gap(p[0],e[0]))}L.sort((a,b)=>b-a);const s=L[Math.floor(L.length*.3)]||0;big=max(big,s);all+=s}P=A}return[Math.round(big),Math.round(all)]};
window.plan=f=>{const t=when(f),q=at(t);tf=t;const[px,,c]=moved(t,min(t+shut(t),q.end-1e-4),q);return[Math.round(c),Math.round(px),samples(px)]};
function draw(t){const q=at(t),t1=min(t+shut(t),q.end-1e-4);tf=t;const[px]=window.FAST?[0]:moved(t,t1,q);
  const N=window.FAST?1:samples(px),T4=N<4?A4:A1;r.autoClear=true;r.setRenderTarget(acc);r.setClearColor(0,0);r.clear();
  for(let i=0;i<N;i++){pose(lerp(t,t1,N>1?i/(N-1):0),q);if(N>1)cam.setViewOffset(1080,1920,hal(i+1,2),hal(i+1,3),1080,1920);if(!i&&room.g.visible&&room.win.visible)room.glass.mirror(r,sc,cam,[street.g,horde.g,rings.g,hero.g,...Z.map(z=>z.g)]);r.shadowMap.autoUpdate=!i;r.setRenderTarget(T4);r.clear();r.render(sc,cam);r.shadowMap.autoUpdate=true;      // mirror image and shadows once per frame: the copies are 10 ms apart, nobody sees the difference
    cam.clearViewOffset();addM.uniforms.t.value=T4.texture;addM.uniforms.k.value=1/N;r.autoClear=false;r.setRenderTarget(acc);fs.render(r);r.autoClear=true}
  r.setRenderTarget(null);comp.render();return{q,N,px}}

// ---------- captions and title
const $=i=>document.getElementById(i),cap=$('cap'),cnt=$('cnt'),day=$('day'),blk=$('blk'),qa=$('qa'),qb=$('qb');
window.FRAMES=Math.round(DUR*30);
function words(t,q,h={}){const{s,u}=q,c=T.caps.find(c=>t>=c[0]&&t<c[1]);cap.innerHTML=c?c[2]:'';if(c){const a=(t-c[0])*30;cap.style.transform=`scale(${a<.9?.86:a<1.9?1.09:a<2.9?1.03:1})`}
  const first=s==='look';cnt.className=first?'big':'';cnt.style.transform=`translateX(-50%) scale(${(first?1+.05*exp(-mod(t,.5)*9):1).toFixed(3)})`;day.style.display=first||h.a>0?'none':'';cnt.style.display=h.a>0?'none':'';day.style.transform=`translateX(-50%) scale(${(s==='street'?back(seg(u,.08,.3)):1+.08*exp(-mod(t,.5)*10)).toFixed(3)})`;blk.style.opacity=h.black||0;for(const[e,k]of[[qa,h.a],[qb,h.b]]){e.style.display=k>.02?'':'none';e.style.transform=`scale(${((k||0)*(1+.05*exp(-mod(t,.5)*9))).toFixed(3)})`}}
window.renderFrame=f=>{const t=when(f),{q,N,px}=draw(t),h=pose(t,q);words(t,q,h);return{s:q.s,N,px:Math.round(px)}};
// cover: the whole crowd at the cracked glass, Mummy in front of them with her chappal, the boy behind her sari
const coverPose=t=>{reset();inside(t,[.3,7,-1]);street.to(t);pushing(t);wall(t,{jaw:.95,mad:.9,ear:1.2,turn:.35});room.glass.crack(.62);
  shoot(t,0,[[0,{x:.1,y:7.15,z:-1.4,yaw:-5,pitch:0,h:12.9,fov:34}]],{});
  put(mum,.85,-1.1,-.12);mum.g.rotation.z=-.03;mum.head.rotation.set(.04,.02,-.07);locks(t,.12,.1);mum.X.glassesTo(1);mum.face({open:.0,wide:1.15,smile:1.0,lid:.24,brow:.62,browY:.1,pupil:1,...atCam(mum)});
  reach(mum,mum.R,V(2.55,6.7,-.2),[.8,-1,-.2],[-1.5,0,0],true);mum.R.pose(.95);slipper(hand(mum,mum.R).add(V(.06,.9,.24)),[PI/2,PI,.14],2.35);glint(SLP,-.05,.42,.055);hip(mum,mum.L);
  put(boy,-1.95,-.2,.18);boy.head.rotation.set(-.06,.05,.08);boy.face({open:.8,wide:.95,smile:-.35,lid:0,brow:-.55,browY:.95,pupil:.62,...atCam(boy)});plant();for(const[H,x]of[[boy.L,-1],[boy.R,1]]){reach(boy,H,on(boy,x*.92,-.35,.72),[x,-.6,.1],[-1.3,-x*.5,x*.5]);H.pose(.08)}
  return{}};
window.renderCover=()=>{const t=CUT.krack+.3,q=at(t);tf=t;pose=coverPose;draw(t);words(t,q,coverPose(t));pose=shotPose;cap.innerHTML='';blk.style.opacity=0;cnt.className='big';cnt.style.cssText='top:262px;transform:translateX(-50%) scale(1.3)';day.style.cssText='display:block;top:1500px;transform:translateX(-50%) scale(1.6)';day.innerHTML='EPISODE 1'};
await Promise.all(['900 56px Inter','800 74px Inter','800 46px Inter'].map(f=>document.fonts.load(f)));
window.ready=true}
