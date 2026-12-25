// Places: the living room, the tunnel, inside the phone, the giant window, the reels and the good morning chat.
import * as THREE from 'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{mat,mesh,cap,S,lo,canvasTex,chappal}from'./characters.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,V=THREE.Vector3,cl=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=x=>{x=cl(x);return x*x*(3-2*x)};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k),basic=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:col(c,k),...o});
export const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};
const slab=(w,h,d,r,m,p,b=Math.min(.12,d*.3))=>{const g=new THREE.ExtrudeGeometry(rr(w,h,r),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2+b);return mesh(g,m,p)};
const decal=(w,h,r,m,p)=>{const g=new THREE.ShapeGeometry(rr(w,h,r),12),a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/w+.5,a.getY(i)/h+.5);const x=mesh(g,m,p);x.castShadow=false;return x};
const boxG=(w,h,d,c,p,r=.18,o)=>slab(w,h,d,Math.min(w,h)*r,typeof c==='string'?mat(c,o):c,p,Math.min(w,h,d)*.12);
const plane=(w,h,m,p,rot)=>{const x=mesh(new THREE.PlaneGeometry(w,h),m,p);if(rot)x.rotation.set(...rot);x.castShadow=false;return x};
const tex=(w,h,f)=>{const[c,t]=canvasTex(w,h);f(c,w,h);t.needsUpdate=true;return t};
const grad=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};

// ---------- the phone in the room
export function makePhone(){
  const g=new THREE.Group();g.add(slab(1.2,2.3,.16,.24,mat('#119fb4',{roughness:.45}),[0,0,0]));
  g.add(slab(.5,.5,.08,.13,mat('#0c7f91'),[-.28,.78,-.1]));for(const[x,y]of[[-.4,.9],[-.16,.9],[-.4,.66]]){const l=mesh(new THREE.CylinderGeometry(.085,.085,.05,20),mat('#10151c',{roughness:.2}),[x,y,-.15]);l.rotation.x=PI/2;g.add(l)}
  const u={uT:{value:0},uV:{value:0},uB:{value:1},uZ:{value:0}};
  const sm_=new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float uT,uV,uB,uZ;
 vec3 pal(float i){i=mod(i,5.);return i<1.?vec3(.95,.18,.35):i<2.?vec3(.1,.55,.95):i<3.?vec3(1.,.62,.08):i<4.?vec3(.2,.75,.35):vec3(.55,.25,.95);}
 void main(){float s=uT*.9;float a=floor(s),b=smoothstep(.55,.95,fract(s));vec2 p=vec2(q.x,q.y-b);float id=a+(p.y<0.?1.:0.);p.y=fract(p.y);
  vec3 c=mix(pal(id),vec3(1.),.12+.25*p.y);float d=length((p-vec2(.5,.56))*vec2(1.,1.9));c=mix(c,vec3(1.,.93,.8),smoothstep(.24,.23,d));c=mix(c,pal(id+2.),smoothstep(.15,.14,length((p-vec2(.5,.62))*vec2(1.,1.9))));
  c=mix(c,vec3(1.),smoothstep(.05,.045,length((p-vec2(.88,.34))*vec2(1.,1.9))));c=mix(c,vec3(1.),smoothstep(.05,.045,length((p-vec2(.88,.24))*vec2(1.,1.9))));c=mix(c,vec3(1.),step(.08,p.x)*step(p.x,.6)*step(.1,p.y)*step(p.y,.13));
  vec2 v=(q-.5)*vec2(1.,1.9);float r=length(v)+.02,an=atan(v.y,v.x);float w=sin(an*3.+4.5/ (r+.12)+uT*26.);vec3 z=mix(vec3(.02,.12,.55),vec3(.35,.95,1.),smoothstep(-.2,.9,w));z=mix(z,vec3(1.),smoothstep(.22,.0,r))*(1.+.8*smoothstep(.5,0.,r));
  gl_FragColor=vec4(mix(c,z*1.5,uV)*uB,1.);}`});
  const sc=decal(1.08,2.16,.2,sm_,[0,0,.085]);sc.receiveShadow=false;g.add(sc);
  const light=new THREE.PointLight('#a9dcff',0,8,1.5);light.position.set(0,0,.7);g.add(light);
  const halo=plane(5,5,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,map:tex(128,128,(c)=>{const q=c.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(150,225,255,1)');q.addColorStop(.35,'rgba(70,160,255,.45)');q.addColorStop(1,'rgba(20,60,200,0)');c.fillStyle=q;c.fillRect(0,0,128,128)})}),[0,0,.2]);halo.receiveShadow=false;halo.renderOrder=5;g.add(halo);
  const cable=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(0,-1.15,0),new V(.05,-1.7,.05),new V(.7,-2.6,.2),new V(2.4,-3.0,.1),new V(4.2,-2.4,-.8)]),40,.045,8),mat('#f4f4f4'));cable.visible=false;const plug=slab(.2,.34,.12,.04,mat('#e8e8e8'),[0,-1.28,0]);plug.visible=false;g.add(cable,plug);
  return{g,u,light,halo,sc,cable:v=>{cable.visible=plug.visible=v}}}

// ---------- white streaks that rush into the phone
export function makeWind(n=90){const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.12,1,6),new THREE.MeshBasicMaterial({color:col('#c8f1ff',1.5),transparent:true,opacity:.75,depthWrite:false}),n);m.frustumCulled=false;m.visible=false;const o=new THREE.Object3D(),D=Array.from({length:n},()=>({a:rnd()*PI*2,h:rnd(),p:rnd(),s:.7+rnd()*.8,q:rnd()}));
  return{m,set(P,axis,t,k,R=7){m.visible=k>0;if(!m.visible)return;const up=Math.abs(axis.y)>.9?new V(1,0,0):new V(0,1,0),x=new V().crossVectors(up,axis).normalize(),y=new V().crossVectors(axis,x);
    D.forEach((d,i)=>{const f=1-((t*d.s*2.6+d.p)%1),r=R*f*f+.05,a=d.a+(1-f)*3.2,sp=.25+.95*f,dir=new V().addScaledVector(axis,.25+.75*d.h).addScaledVector(x,cos(a)*sp).addScaledVector(y,sin(a)*sp).normalize();o.position.copy(P).addScaledVector(dir,r);o.quaternion.setFromUnitVectors(up.set(0,1,0),dir);const L=(.25+1.3*f)*k;o.scale.set(.035*k*(d.q*.7+.6),L,.035*k*(d.q*.7+.6));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true}}}

// ---------- living room, in the same colours as the channel's earlier videos
export function makeRoom(){
  const g=new THREE.Group(),X={g};
  g.add(plane(44,40,mat('#cbbb9f',{roughness:.9}),[0,0,8],[-PI/2,0,0]));
  g.add(plane(12.5,9,new THREE.MeshStandardMaterial({roughness:.95,map:tex(768,512,(c,w,h)=>{c.fillStyle='#b92f3b';c.fillRect(0,0,w,h);c.strokeStyle='#f0c25a';c.lineWidth=10;c.strokeRect(26,26,w-52,h-52);c.lineWidth=4;c.strokeRect(46,46,w-92,h-92);c.fillStyle='#f0c25a';for(let i=0;i<9;i++)for(let j=0;j<5;j++){c.save();c.translate(110+i*69,96+j*80);c.rotate(PI/4);c.fillRect(-9,-9,18,18);c.restore()}})}),[0,.03,2.2],[-PI/2,0,0]));
  // back wall with a real window hole
  const ws=new THREE.Shape();ws.moveTo(-22,0);ws.lineTo(22,0);ws.lineTo(22,15);ws.lineTo(-22,15);ws.closePath();const hw=new THREE.Path();hw.moveTo(.6,6);hw.lineTo(.6,11);hw.lineTo(5.4,11);hw.lineTo(5.4,6);hw.closePath();ws.holes.push(hw);
  const wall=mat('#d9cbb0',{roughness:.95});const bw=mesh(new THREE.ShapeGeometry(ws),wall,[0,0,-5.5]);bw.castShadow=false;g.add(bw);
  g.add(plane(44,2.6,mat('#c4ad88',{roughness:.95}),[0,1.3,-5.45]));
  g.add(plane(40,15,wall,[-11,7.5,8],[0,PI/2,0]),plane(40,15,mat('#cfc0a4',{roughness:.95}),[11,7.5,8],[0,-PI/2,0]),plane(44,40,mat('#a9a49a',{roughness:.95}),[0,15,8],[PI/2,0,0]));
  const fr=mat('#f6efe0');for(const[w,h,x,y]of[[5.2,.28,3,11.05],[5.4,.32,3,5.95],[.28,5.1,.6,8.5],[.28,5.1,5.4,8.5],[.16,4.9,3,8.5],[4.8,.16,3,8.7]])g.add(boxG(w,h,.35,fr,[x,y,-5.4]));
  const sky=basic('#f7a35c'),sun=mesh(new THREE.CircleGeometry(.8,40),basic('#fff3c0',1.6),[3,8,-8.6]),moon=mesh(new THREE.CircleGeometry(.65,40),basic('#f4f7ff',1.4),[3,8,-8.6]);g.add(plane(16,12,sky,[3,8.5,-9]),sun,moon);const stars=new THREE.Group();for(let i=0;i<34;i++)stars.add(mesh(new THREE.CircleGeometry(.03+rnd()*.05,8),basic('#ffffff',1.5),[-1+rnd()*8,5.6+rnd()*5.8,-8.8]));g.add(stars);
  const D=[['#7ec4f2',.0],['#f9b25f',.22],['#e8674a',.32],['#23306b',.45],['#0f1740',.6],['#23306b',.78],['#f0a070',.9],['#7ec4f2',1]].map(([c,t])=>[new THREE.Color(c),t]);
  X.time=k=>{k=((k%1)+1)%1;let i=0;while(i<D.length-2&&k>D[i+1][1])i++;sky.color.copy(D[i][0]).lerp(D[i+1][0],cl((k-D[i][1])/(D[i+1][1]-D[i][1])));const a=(k+.25)*PI*2;sun.position.set(3-sin((k)*PI*2+PI)*-3.4,8.2+3.2*cos(k*PI*2),-8.6);moon.position.set(3+sin((k)*PI*2+PI)*3.4,8.2-3.2*cos(k*PI*2),-8.6);stars.visible=k>.42&&k<.84;const n=sm((k-.3)/.12)*(1-sm((k-.8)/.12));X.night=n;return n};
  // curtains, sofa, cushions
  const cg=new THREE.PlaneGeometry(1.7,6.6,36,1),cp=cg.attributes.position;for(let i=0;i<cp.count;i++)cp.setZ(i,.14*sin(cp.getX(i)*13));cg.computeVertexNormals();for(const x of[-.35,6.35])g.add(mesh(cg,mat('#e2602b',{side:THREE.DoubleSide,roughness:.85}),[x,8.1,-5.1]));{const rod=cap(.07,8.6,mat('#7a4a24'),[3,11.5,-5.05],[0,0,PI/2]);g.add(rod)}
  const red='#a51a31',dk='#8a1128';const sofa=X.sofa=new THREE.Group();sofa.add(boxG(9.4,1.3,3.6,dk,[0,.85,-2.6]),boxG(4.3,.7,3.3,red,[-2.2,1.72,-2.4],.3),boxG(4.3,.7,3.3,red,[2.2,1.72,-2.4],.3),boxG(9.4,4.2,1.0,dk,[0,3.0,-4.2],.14),boxG(1.25,2.7,3.7,red,[-5.0,1.85,-2.6],.3),boxG(1.25,2.7,3.7,red,[5.0,1.85,-2.6],.3));for(const x of[-4.6,4.6])for(const z of[-3.8,-1.2])sofa.add(mesh(new THREE.CylinderGeometry(.14,.1,.4,12),mat('#3a2415'),[x,.18,z]));g.add(sofa);
  X.cush=[['#f0b429',-3.6,3.0],['#1f8f8a',3.7,3.0],['#f0b429',2.6,2.9]].map(([c,x,y],i)=>{const q=boxG(1.6,1.6,.55,c,[x,y,-3.1],.3);q.rotation.set(-.2,i?-.25:.25,i*.2-.1);sofa.add(q);return q});sofa.position.z=2.4;
  // table with lamp, clock, picture, fan, door
  g.add(boxG(2,.22,2,'#7a4a24',[7.6,2.9,-3.4]),mesh(new THREE.CylinderGeometry(.12,.12,2.9,12),mat('#5d3618'),[7.6,1.45,-3.4]),mesh(new THREE.CylinderGeometry(.22,.42,1.0,24),mat('#1f8f8a'),[7.6,3.5,-3.4]));
  const shade=mesh(new THREE.CylinderGeometry(.55,.95,1.2,32,1,true),new THREE.MeshStandardMaterial({color:'#ffe2a8',emissive:'#ffc766',emissiveIntensity:.9,side:THREE.DoubleSide}),[7.6,4.6,-3.4]);shade.castShadow=false;g.add(shade);const lamp=X.lamp=new THREE.PointLight('#ffc27a',18,14,1.5);lamp.position.set(7.4,4.7,-2.6);g.add(lamp);
  const ck=new THREE.Group();ck.position.set(-3.4,10.4,-5.35);const face=mesh(new THREE.CylinderGeometry(1.05,1.05,.2,48),mat('#8a5530'));face.rotation.x=PI/2;ck.add(face,mesh(new THREE.CircleGeometry(.88,48),mat('#fbf6ea'),[0,0,.11]));for(let i=0;i<12;i++){const q=mesh(new THREE.BoxGeometry(.06,.16,.02),mat('#2a1c14'),[sin(i*PI/6)*.74,cos(i*PI/6)*.74,.13]);q.rotation.z=-i*PI/6;ck.add(q)}const hh=new THREE.Group(),mh=new THREE.Group();hh.add(mesh(new THREE.BoxGeometry(.09,.5,.03),mat('#17120f'),[0,.22,.15]));mh.add(mesh(new THREE.BoxGeometry(.06,.72,.03),mat('#c8202f'),[0,.32,.17]));ck.add(hh,mh);g.add(ck);X.clock=h=>{hh.rotation.z=-h/12*PI*2;mh.rotation.z=-(h%1)*PI*2};X.clock(8.15);
  g.add(boxG(2.5,1.9,.18,'#f6efe0',[-7.4,8.6,-5.4]),plane(2.15,1.55,new THREE.MeshStandardMaterial({roughness:.8,map:tex(320,230,(c)=>{c.fillStyle='#7fc4bd';c.fillRect(0,0,320,230);c.font='92px "Noto Color Emoji"';c.textAlign='center';c.fillText('👩',88,170);c.fillText('👦',168,182);c.fillText('👨',248,170)})}),[-7.4,8.6,-5.29]));
  const fan=X.fan=new THREE.Group();fan.position.set(-.5,13.7,-.2);fan.add(mesh(new THREE.CylinderGeometry(.42,.5,.4,28),mat('#f2f0ea')));for(let i=0;i<3;i++){const b=mesh(new THREE.BoxGeometry(3.9,.05,.62),mat('#efece4'),[2.3,-.08,0]);const q=new THREE.Group();q.rotation.y=i*PI*2/3;q.add(b);fan.add(q)}g.add(fan,mesh(new THREE.CylinderGeometry(.07,.07,1.3,10),mat('#d8d4ca'),[-.5,14.4,-.2]));
  g.add(boxG(3.6,8.6,.3,'#7a4a24',[-8.9,4.3,-5.35],.03));g.add(mesh(S,mat('#e8c25a',{metalness:.4,roughness:.35}),[-7.5,4.2,-5.1],[.16,.16,.16]));
  // small things that get pulled into the phone
  X.junk=[chappal(),chappal(),boxG(.42,1.25,.2,'#20242b',[0,0,0]),boxG(1.1,1.5,.28,'#2f7fd0',[0,0,0],.05),mesh(S,mat('#e23b2e'),null,[.42,.42,.42]),boxG(.9,.9,.5,'#f0b429',[0,0,0],.3)];X.junk.forEach((j,i)=>{j.scale.multiplyScalar(i<2?1.5:1);j.visible=false;j.userData.s=j.scale.clone();g.add(j)});
  X.junkAt=(P,k)=>X.junk.forEach((j,i)=>{const s=[[-5,1,3],[5,1.2,3],[4,5,-1],[-6,5,-1],[-4,.6,4],[6,3,0]][i],q=cl((k*1.5-i*.08)/.85),e=q*q*q;j.visible=k>0&&q<1;const a=(1-e)*1;j.position.set(lerp(s[0],P.x,e)+sin(q*7+i)*1.3*(1-e),lerp(s[1],P.y,e)+sin(q*PI)*1.6,lerp(s[2],P.z,e)+cos(q*6+i)*1.1*(1-e));j.rotation.set(q*9+i,q*7,q*8);j.scale.copy(j.userData.s).multiplyScalar(lerp(1,.12,e))});
  return X}

// ---------- tunnel behind the screen
const emo=(e,s=160)=>tex(s,s,c=>{c.font=`${s*.78}px "Noto Color Emoji"`;c.textAlign='center';c.textBaseline='middle';c.fillText(e,s/2,s*.55)});
export function makeTunnel(){
  const g=new THREE.Group(),u={uT:{value:0}};const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float uT;float h(float n){return fract(sin(n*91.7)*43758.5);}
 void main(){float a=q.x*28.,z=q.y*34.+uT*30.;a+=q.y*9.;float l=floor(a),s=h(l),w=smoothstep(.5,.0,abs(fract(a)-.5)),d=smoothstep(.0,.25,fract(z*.13*(.6+s)+s*7.))*smoothstep(1.,.45,fract(z*.13*(.6+s)+s*7.));
 vec3 c=s<.33?vec3(.05,.75,1.):s<.66?vec3(1.,.12,.62):vec3(.55,.25,1.);float ring=smoothstep(.92,1.,sin(z*.9));vec3 k=vec3(.03,.02,.14)+c*w*d*1.7+vec3(.2,.5,1.)*ring*.7;float e=smoothstep(.0,.16,q.y);gl_FragColor=vec4(mix(vec3(1.5,1.7,2.),k,e),1.);}`});
  const c=new THREE.Mesh(new THREE.CylinderGeometry(6.2,6.2,90,48,1,true),m);c.rotation.x=PI/2;c.position.z=-20;g.add(c);const ed=new THREE.Mesh(new THREE.CircleGeometry(6.3,48),basic('#e9f7ff',2));ed.position.z=-64;g.add(ed);
  const f=['❤️','👍','😂','🔔','💬','🎮','🎵','🔥','⭐','📷'].map(e=>new THREE.MeshBasicMaterial({map:emo(e),transparent:true,alphaTest:.3,side:THREE.DoubleSide,color:col('#ffffff',1.25)}));
  const fly=Array.from({length:42},(_,i)=>{const a=rnd()*PI*2,r=2.6+rnd()*2.4,p=mesh(new THREE.PlaneGeometry(1.3,1.3),f[i%f.length]);p.castShadow=false;p.userData={a,r,z:rnd()*70,s:rnd()*2-1};g.add(p);return p});
  return{g,set(t,speed=46){u.uT.value=t;fly.forEach(p=>{const d=p.userData,z=((d.z+t*speed)%70)-52;p.position.set(cos(d.a+t*.8)*d.r,sin(d.a+t*.8)*d.r,z);p.rotation.set(t*2*d.s,t*3*d.s,d.a+t*4*d.s)})}}}

// ---------- the phone's home screen, big enough to stand in
const APPS=[['🎵','Gaana','#ff8a3d','#ff3d77'],['📷','Camera','#e9edf2','#b9c2cf'],['🖼️','Photos','#ffffff','#dfe9ff'],['🧮','Hisaab','#39414e','#1c222c'],
 ['🎮','Game','#9b5cff','#5b2bd8'],['▶️','Videos','#ff5a5a','#d61f2c'],['⛅','Mausam','#5cc0ff','#1f7fe0'],['⏰','Alarm','#2b303a','#0f1217'],
 ['📚','Padhai','#53c26a','#1f8f45'],['🛍️','Shopping','#ffd14d','#ff9d1c'],['📍','Naksha','#eafff0','#b8ecc6'],['🔦','Torch','#4b5565','#232a35'],
 ['📝','Notes','#fff3b8','#ffd84f'],['✉️','Mail','#6fb1ff','#2b6fe8'],['🎙️','Record','#ff7a90','#d92a55'],['⚙️','Setting','#cdd5df','#8f9bab']];
const appTex=([e,n,a,b],badge)=>tex(320,390,(c)=>{const s=new Path2D();s.roundRect(18,14,284,284,70);c.fillStyle=grad(c,0,14,0,298,a,b);c.fill(s);c.font='178px "Noto Color Emoji"';c.textAlign='center';c.textBaseline='middle';c.fillText(e,160,166);c.font='600 50px Inter';c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=10;c.fillText(n,160,346);c.shadowBlur=0;if(badge){c.fillStyle='#ff2d3f';c.beginPath();c.arc(266,48,44,0,7);c.fill();c.fillStyle='#fff';c.font='800 44px Inter';c.fillText(badge,266,51)}});
export function makeHome(){
  const g=new THREE.Group(),X={g};
  const wp=new THREE.MeshBasicMaterial({map:tex(256,512,(c,w,h)=>{c.fillStyle=grad(c,0,0,w,h,'#3a1f9e','#7a2ed6','#e0469a','#ff8f5a');c.fillRect(0,0,w,h);for(const[x,y,r,a]of[[40,120,90,.13],[220,60,70,.12],[200,330,120,.12],[60,430,80,.14]]){c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}),color:col('#fff',1.05)});X.wp=wp;
  g.add(plane(46,60,wp,[0,9,-7]));const back=plane(60,60,basic('#ffffff',.0),[0,0,0]);
  X.icons=APPS.map((a,i)=>{const q=new THREE.Group(),x=(i%4-1.5)*2.75,y=17.6-Math.floor(i/4)*3.45;q.position.set(x,y,-3);const m=new THREE.MeshBasicMaterial({map:appTex(a,{0:'9',5:'99+',8:'0',13:'7'}[i]),transparent:true,alphaTest:.02,color:col('#fff',1.18)});const body=slab(1.86,1.86,.42,.46,mat(a[3],{roughness:.5}),[0,.26,-.24]);const f=mesh(new THREE.PlaneGeometry(2.1,2.56),m,[0,0,.0]);f.castShadow=false;q.add(body,f);q.userData={x,y,m,body,c:body.material.color.clone(),r:rnd(),s:rnd()*2-1};g.add(q);return q});
  const dm=new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.42,roughness:.3});X.dockM=dm;const dock=slab(11.6,3.0,5.4,.9,dm,[0,-1.52,-.9],.3);dock.castShadow=false;g.add(dock);
  X.dock=[['📞','','#5fe07a','#1fae45'],['💬','','#5fe07a','#1fae45'],['🌐','','#7fc4ff','#2b7ff0'],['❤️','','#ffd0dc','#ff7a9c']].map((a,i)=>{const m=new THREE.MeshBasicMaterial({map:appTex(a),transparent:true,alphaTest:.02,color:col('#fff',1.15)});const f=mesh(new THREE.PlaneGeometry(2.1,2.56),m,[(i-1.5)*2.75,-1.78,1.86]);f.castShadow=false;f.userData.m=m;g.add(f);return f});
  X.bok=Array.from({length:16},()=>{const m=mesh(new THREE.CircleGeometry(.3+rnd()*.6,28),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.1,depthWrite:false}),[rnd()*14-7,rnd()*20,-1.5+rnd()*5]);m.castShadow=false;m.userData={x:m.position.x,y:m.position.y,s:rnd()};g.add(m);return m});
  // low battery card
  const card=X.card=new THREE.Group();card.add(slab(6.6,3.5,.35,.5,mat('#cfd2da'),[0,0,0]),decal(6.4,3.3,.45,new THREE.MeshBasicMaterial({color:col('#fff',.92),map:tex(960,495,(c,w,h)=>{c.fillStyle='#fbfbfd';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#15171c';c.font='800 78px Inter';c.fillText('Battery Khatam!',w/2,128);c.fillStyle='#6b7280';c.font='500 50px Inter';c.fillText('Sirf 1% bachi hai',w/2,212);c.strokeStyle='#15171c';c.lineWidth=12;const s=new Path2D();s.roundRect(w/2-190,262,360,150,34);c.stroke(s);c.fillStyle='#15171c';c.fillRect(w/2+182,306,22,62);c.fillStyle='#ff2436';const q=new Path2D();q.roundRect(w/2-172,280,42,114,14);c.fill(q)})}),[0,0,.19]));card.position.set(0,10.5,-1);card.visible=false;g.add(card);
  X.set=(t,{hop=-9,red=0,fall=0}={})=>{X.icons.forEach((q,i)=>{const d=q.userData,h=Math.max(0,t-hop-.05*Math.abs(d.x)*.3-(17.6-d.y)*.012),j=h>0&&h<1?sin(h*16)*.5*Math.exp(-h*5):0,f=Math.max(0,fall-.06-d.r*.75);q.visible=f<1.3;q.position.set(d.x+d.s*f*2.4,d.y+j+.06*sin(t*2.4+i)-14*f*f+1.5*f,-3+.12*sin(t*2+i*1.7)+f*2.5);q.rotation.set(f*4*d.s,.12*sin(t*1.7+i)+f*3*d.s,f*5*d.s);const k=1.18*lerp(1,.34,red);d.m.color.setRGB(k*lerp(1,1.6,red),k*lerp(1,.55,red),k*lerp(1,.6,red));d.body.material.color.copy(d.c).multiplyScalar(lerp(1,.3,red))});
    X.dock.forEach((f,i)=>{const k=1.15*lerp(1,.4,red);f.userData.m.color.setRGB(k*lerp(1,1.5,red),k*lerp(1,.5,red),k*lerp(1,.55,red))});wp.color.setRGB(1.05*lerp(1,.62,red),1.05*lerp(1,.05,red),1.05*lerp(1,.1,red));X.bok.forEach(b=>{const d=b.userData;b.position.set(d.x+sin(t*.8+d.s*9)*.5,((d.y+t*(.5+d.s))%20),b.position.z)})};
  return X}

// ---------- looking out of the screen at a giant Mummy
export function makeWindow(){
  const g=new THREE.Group(),X={g};const s=new THREE.Shape();s.moveTo(-30,-30);s.lineTo(30,-30);s.lineTo(30,40);s.lineTo(-30,40);s.closePath();s.holes.push(new THREE.Path(rr(11.4,20,1.5).getPoints(14).map(p=>new THREE.Vector2(p.x,p.y+9.4))));
  const wm=mat('#1a1440',{roughness:.7});const w=mesh(new THREE.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false}),wm,[0,0,-1.2]);w.castShadow=false;g.add(w);
  const rim=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rr(11.5,20.1,1.5).getPoints(14).slice(0,-1).map(p=>new V(p.x,p.y+9.4,.08)),true),240,.14,8),basic('#6fe3ff',1.5));rim.castShadow=false;g.add(rim);
  g.add(plane(60,40,mat('#2a2066',{roughness:.35}),[0,-.02,18],[-PI/2,0,0]));const gr=new THREE.GridHelper(60,30,'#6f5cff','#4a3bb8');gr.position.set(0,.02,30.5);g.add(gr);
  // the room outside, far away
  g.add(plane(90,80,mat('#cbb896'),[0,14,-34]),plane(9,40,mat('#e2602b'),[17,14,-33]),plane(14,12,basic('#f9b25f',1.1),[-15,25,-33.5]));const fan=X.fan=new THREE.Group();fan.position.set(9,36,-26);fan.rotation.x=.9;for(let i=0;i<3;i++){const q=new THREE.Group();q.rotation.y=i*PI*2/3;q.add(mesh(new THREE.BoxGeometry(11,.2,1.8),mat('#efece4'),[6.4,0,0]));fan.add(q)}g.add(fan);
  const gm=new THREE.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:.1,depthWrite:false});for(const[x,wd]of[[-3.4,1.5],[-1.4,.5],[3.6,.9]]){const q=plane(wd,26,gm,[x,9.4,-.4]);q.rotation.z=-.42;q.receiveShadow=false;q.renderOrder=6;g.add(q)}
  return X}

// ---------- three reels stacked like a feed. H = distance between them
export const H=24;
export function makeReels(){
  const g=new THREE.Group(),X={g};const st=[0,1,2,3].map(i=>{const q=new THREE.Group();q.position.y=-i*H;g.add(q);return q});X.st=st;
  // 1. game
  {const q=st[0];q.add(plane(60,H,basic('#5fb9f5',1.05),[0,7,-9]));const wh=basic('#ffffff',1.15);X.cloud=[[-7,13],[3,15],[9,11.5],[-1,10.6]].map(([x,y])=>{const c=new THREE.Group();for(const[a,b,w]of[[0,0,3],[-.4,.6,1.7],[.6,-.4,2.4]]){const m=mesh(new THREE.BoxGeometry(w,.62,.5),wh,[a,b,0]);m.castShadow=false;c.add(m)}c.position.set(x,y,-8);c.userData.x=x;q.add(c);return c});
   X.hill=[[-8,'#4fae4a',4.4],[0,'#63c057',3.4],[8,'#4fae4a',5]].map(([x,c,s])=>{const m=mesh(S,mat(c),[x,-1,-7],[s*1.3,s,1.6]);m.userData.x=x;q.add(m);return m});
   const gt=mat('#5cbf3f'),gd=mat('#a8652c'),gd2=mat('#8d5122');X.blk=Array.from({length:18},(_,i)=>{const b=new THREE.Group();b.add(boxG(1.94,.6,3.9,gt,[0,-.3,0],.08),boxG(1.94,1.9,3.8,i%2?gd:gd2,[0,-1.55,0],.05),boxG(1.94,1.9,3.8,i%2?gd2:gd,[0,-3.5,0],.05));b.userData.i=i;q.add(b);return b});
   const cm=mat('#ffc928',{metalness:.35,roughness:.3});X.coin=Array.from({length:9},(_,i)=>{const c=mesh(new THREE.CylinderGeometry(.48,.48,.14,28),cm);c.userData.i=i;const w=new THREE.Group();c.rotation.x=PI/2;w.add(c);w.userData.i=i;q.add(w);return w});
   const bt=tex(128,128,c=>{c.fillStyle='#ffb21f';c.fillRect(0,0,128,128);c.strokeStyle='#a85b00';c.lineWidth=10;c.strokeRect(5,5,118,118);c.fillStyle='#fff';c.font='900 84px Inter';c.textAlign='center';c.textBaseline='middle';c.fillText('?',64,70)});X.brick=Array.from({length:4},(_,i)=>{const b=mesh(new THREE.BoxGeometry(1.7,1.7,1.7),new THREE.MeshStandardMaterial({map:bt,roughness:.6}));b.userData.i=i;q.add(b);return b});
   // the enemy is a flying chappal
   const e=X.enemy=new THREE.Group(),ch=chappal();ch.children.forEach((o,i)=>o.material=mat(i?'#1c4fc0':'#ded6bd'));ch.scale.set(5.6,5.6,5.6);ch.rotation.set(PI/2,PI,0);e.add(ch);const dk=basic('#160d0a');for(const x of[-1,1]){e.add(mesh(lo,mat('#fff',{roughness:.4}),[x*.45,-.45,.3],[.36,.42,.16]),mesh(lo,dk,[x*.4+.06,-.5,.43],[.17,.21,.07]));e.add(cap(.09,.55,dk,[x*.47,.06,.42],[0,0,PI/2+x*.5]))}e.add(mesh(S,mat('#4a0b12'),[0,-1.25,.24],[.5,.3,.1]));for(let i=0;i<5;i++){const z=mesh(new THREE.ConeGeometry(.095,.22,4),mat('#fff'),[-.36+i*.18,-1.1,.35]);z.rotation.x=PI;e.add(z)}q.add(e);
   X.game=(t,b)=>{const v=t*13;X.blk.forEach(b=>{b.position.x=((b.userData.i*2-v)%36+36)%36-18;b.position.y=b.userData.i%7===5?-.0:0});X.coin.forEach(c=>{const i=c.userData.i;c.position.set(((i*4-v)%36+36)%36-18,2.6+(i%3===1?2.6:0)+.2*sin(t*6+i),.2);c.rotation.y=t*7+i;c.visible=c.position.x>.9||c.position.y>4});X.brick.forEach(c=>{const i=c.userData.i;c.position.set(((i*9+3-v)%36+36)%36-18,9.0+(i%2)*1.2,-1.6)});X.cloud.forEach(c=>c.position.x=((c.userData.x-t*3+14)%28+28)%28-14);X.hill.forEach(c=>c.position.x=((c.userData.x-t*5+16)%32+32)%32-16)}}
  // 2. dog filter
  {const q=st[1];q.add(plane(60,H,new THREE.MeshBasicMaterial({color:col('#fff',1.05),map:tex(64,256,(c)=>{c.fillStyle=grad(c,0,0,0,256,'#ff9ecb','#ffc3e0','#b9a2ff');c.fillRect(0,0,64,256)})}),[0,7,-7]));
   const E=['💖','✨','🦴','🐾','💖','⭐'].map(e=>new THREE.MeshBasicMaterial({map:emo(e),transparent:true,alphaTest:.25,color:col('#fff',1.2)}));X.heart=Array.from({length:26},(_,i)=>{const p=mesh(new THREE.PlaneGeometry(1.2,1.2),E[i%6]);p.castShadow=false;p.userData={x:rnd()*12-6,y:rnd()*18,s:.6+rnd()*.9,p:rnd()*9};q.add(p);return p});
   const row=X.row=new THREE.Group();row.position.set(0,-.5,4.6);[['🐶',1],['🐱',0],['👻',0],['🤡',0],['🐸',0]].forEach(([e,on],i)=>{const c=mesh(new THREE.CircleGeometry(on?.62:.46,40),basic(on?'#ffffff':'#ffffff',on?1.3:.85),[(i?(i%2?1:-1)*(Math.ceil(i/2)*1.25+.15):0),0,0]);const p=mesh(new THREE.PlaneGeometry(on?.86:.62,on?.86:.62),new THREE.MeshBasicMaterial({map:emo(e),transparent:true,color:col('#fff',1.15)}),[c.position.x,0,.02]);c.castShadow=p.castShadow=false;row.add(c,p)});q.add(row);
   X.filter=t=>X.heart.forEach((p,i)=>{const d=p.userData;p.position.set(d.x+sin(t*2+d.p)*.5,((d.y+t*3*d.s)%18)-2,-3.5+(i%3));p.rotation.z=sin(t*4+d.p)*.5;p.scale.setScalar(d.s)})}
  // 3. dance floor
  {const q=st[2];q.add(plane(60,H,basic('#190a3a'),[0,7,-9]));X.tile=[];for(let i=0;i<7;i++)for(let j=0;j<5;j++){const m=boxG(1.86,.3,1.86,new THREE.MeshStandardMaterial({color:'#222',roughness:.4}),[(i-3)*1.95,-.16,(j-3)*1.95],.04);m.rotation.x=0;m.userData={i,j};const b=new THREE.Mesh(new THREE.BoxGeometry(1.84,.3,1.84),new THREE.MeshBasicMaterial({color:'#333'}));b.position.set((i-3)*1.95,-.16,(j-3)*1.95);b.userData={i,j};q.add(b);X.tile.push(b)}
   const ball=X.ball=mesh(new THREE.IcosahedronGeometry(1.35,2),new THREE.MeshStandardMaterial({color:'#e8eefc',metalness:.95,roughness:.12,flatShading:true}),[0,13.4,-2.5]);q.add(ball,mesh(new THREE.CylinderGeometry(.05,.05,4,8),mat('#999'),[0,16,-2.5]));
   X.beam=Array.from({length:7},(_,i)=>{const m=mesh(new THREE.ConeGeometry(1.7,20,24,1,true),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.geometry=m.geometry.clone();m.geometry.translate(0,-10,0);m.castShadow=m.receiveShadow=false;m.position.set((i-3)*2.1,17,-5.5);q.add(m);return m});
   const PC=['#ff2f6d','#ffd02f','#2fd4ff','#7dff4a','#b04bff','#ff7a1f'];X.dance=t=>{const b=Math.floor(t*8);X.tile.forEach(m=>{const d=m.userData;m.material.color.set(PC[(d.i*2+d.j*3+b*(1+d.i%2))%6]).multiplyScalar((d.i+d.j+b)%2?1.15:.4)});ball.rotation.y=t*3;X.beam.forEach((m,i)=>{m.rotation.z=.5*sin(t*3.2+i*1.3);m.rotation.x=.25*cos(t*2.6+i);m.material.color.set(PC[(i+b)%6])})}}
  // 4. blur cards for the fast scroll
  {const q=st[3];['#ff5a5a','#2fb7ff','#ffd02f','#7d4bff'].forEach((c,i)=>{q.add(plane(40,H*.98,basic(c,.9),[0,7-i*H,-6]));for(let k=0;k<7;k++){const p=mesh(new THREE.PlaneGeometry(2.8,2.8),new THREE.MeshBasicMaterial({map:emo(['😂','🐱','🍕','🚗','💃','🏏','🎂'][(k+i*2)%7]),transparent:true,alphaTest:.25,color:col('#fff',1.15)}),[rnd()*9-4.5,-2+k*3+7-7-i*H,-3+rnd()*2]);p.castShadow=false;q.add(p)}})}
  return X}

// ---------- the good morning chat
export function makeChat(){
  const g=new THREE.Group(),X={g};
  g.add(plane(60,60,new THREE.MeshBasicMaterial({color:col('#fff',1.0),map:tex(512,512,(c,w,h)=>{c.fillStyle='#d9e8d2';c.fillRect(0,0,w,h);c.globalAlpha=.16;c.font='34px "Noto Color Emoji"';for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.save();c.translate(32+i*64+(j%2)*24,40+j*64);c.rotate((i+j)%3-.9);c.fillText(['☕','🌹','🙏','☀️','🦋','📱'][(i*3+j)%6],-16,10);c.restore()}})}),[0,10,-7]));
  g.add(boxG(13,1.5,6,'#ffffff',[0,-.78,-.6],.4),plane(13,6,mat('#f3f6f1'),[0,-.02,-.6],[-PI/2,0,0]));
  const hd=X.head=new THREE.Group();hd.position.set(0,18.4,-1);hd.add(slab(11.6,2.5,.4,.35,mat('#128c6a'),[0,0,0]),decal(11.4,2.3,.3,new THREE.MeshBasicMaterial({color:col('#fff',1.15),map:tex(1140,230,c=>{c.fillStyle='#128c6a';c.fillRect(0,0,1140,230);c.fillStyle='#fff';c.beginPath();c.arc(140,115,78,0,7);c.fill();c.font='92px "Noto Color Emoji"';c.textBaseline='middle';c.textAlign='center';c.fillText('👨‍👩‍👧‍👦',140,122);c.textAlign='left';c.fillStyle='#fff';c.font='800 76px Inter';c.fillText('Parivaar Group',250,86);c.font='500 48px Inter';c.fillStyle='#c9f2e0';c.fillText('Naani, Bua, Chacha +49',250,164)})}),[0,0,.22]));g.add(hd);
  // rose: wavy cups inside each other
  const rose=(()=>{const P=[],C=[],I=[],cup=(r,h,y,ph,dk,lt,n=20,m=5)=>{const o=P.length/3,a=new THREE.Color(dk),b=new THREE.Color(lt),k=new THREE.Color();for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const v=j/m,t=i/n*PI*2,wv=sin(5*t+ph),R=r*sin(.12+v*1.62)*(1+.13*v*v*wv);P.push(cos(t)*R,y+h*(1-cos(.1+v*1.5))+.07*v*v*wv,sin(t)*R);k.copy(a).lerp(b,v**1.6);C.push(k.r,k.g,k.b)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=o+j*(n+1)+i;I.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}};
    cup(.64,.46,-.2,0,'#7d0616','#f0475f');cup(.5,.5,-.13,1.9,'#6d0413','#e2304a');cup(.36,.5,-.04,3.7,'#5d0310','#d0203a');cup(.22,.46,.06,5.2,'#4d020c','#bd1530',14,4);cup(.1,.4,.14,.8,'#40020a','#a30f27',10,3);
    for(let i=0;i<4;i++){const t=i*PI/2+.5,o=P.length/3,k=new THREE.Color('#2f9a3e');[[.2,-.24,0],[.72,-.1,.2],[.98,.02,0],[.72,-.1,-.2]].forEach(([r,y,s])=>{P.push(cos(t)*r-sin(t)*s,y,sin(t)*r+cos(t)*s);C.push(k.r,k.g,k.b)});I.push(o,o+1,o+2,o,o+2,o+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g})();
  const n=X.n=230,im=X.im=new THREE.InstancedMesh(rose,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),n);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);
  const R=Array.from({length:n},(_,i)=>{const q=i/n,a=rnd()*PI*2,h=q*3.7,r=Math.sqrt(rnd())*lerp(4.9,1.5,q)+.95*(q>.2?1:.4);let x=cos(a)*r,z=sin(a)*r*.62+.2;if(z>.2&&abs(x)<1.5&&h>1.9){x=(x<0?-1:1)*(1.6+rnd());z=rnd()*1.2-.6}return{x,y:.25+h,z,a:rnd()*1.2-.6,b:rnd()*.9-.45,s:.8+rnd()*.5,t:q*1.05+rnd()*.12}});R[n-1]={x:.08,y:6.62,z:.95,a:0,b:-.25,s:.95,t:1.12};const o=new THREE.Object3D();
  X.rain=(t)=>{R.forEach((d,i)=>{const k=cl((t-d.t)/.36),y=lerp(16,d.y,k*k);o.position.set(d.x,y,d.z);o.rotation.set((i===n-1?.15:.85+d.b*.6)+(1-k)*8,d.a+(1-k)*6,d.b);const sq=k>=1?1-.25*Math.exp(-(t-d.t-.36)*14)*cos((t-d.t-.36)*30):1;o.scale.set(d.s*1.35*(2-sq),d.s*1.35*sq,d.s*1.35*(2-sq));if(t<d.t)o.scale.setScalar(0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true};
  const cards=[['#ffd1e3','#ff8fb8','🌹','Good Morning','Aapka din shubh ho'],['#ffe9a8','#ffb14a','☀️','Good Morning','Chai pe milte hain'],['#cdeaff','#7fb8ff','🌺','Good Morning','Sabko forward karein']];
  X.cards=cards.map(([a,b,e,t1,t2],i)=>{const q=new THREE.Group();q.add(slab(5.6,6.2,.42,.4,mat('#ffffff'),[0,0,0]),decal(5.3,5.9,.34,new THREE.MeshBasicMaterial({color:col('#fff',1.12),map:tex(660,735,(c,w,h)=>{c.fillStyle=grad(c,0,0,w,h,a,b);c.fillRect(0,0,w,h);c.font='74px "Noto Color Emoji"';c.textAlign='center';c.textBaseline='middle';for(let k=0;k<12;k++)c.fillText(e,60+(k%6)*108,k<6?58:h-58);c.font='210px "Noto Color Emoji"';c.fillText(e,w/2,250);c.font='italic 700 112px "Lobster Two"';c.lineJoin='round';c.lineWidth=18;c.strokeStyle='#fff';c.strokeText(t1,w/2,440);c.fillStyle='#c2123f';c.fillText(t1,w/2,440);c.font='700 46px Inter';c.fillStyle='#5a2238';c.fillText(t2,w/2,560)})}),[0,0,.23]));q.userData={p:[[-1.5,10.6,-3.6],[1.6,7.5,-3.0],[.2,13.9,-4.2]][i],r:[.13,-.15,.06][i]};g.add(q);return q});
  X.slam=(t,T)=>X.cards.forEach((q,i)=>{const d=q.userData,k=cl((t-T[i])/.13);q.visible=t>=T[i];const z=lerp(9,0,k*k),w=t-T[i]-.13,b=w>0?.12*Math.exp(-w*9)*sin(w*40):0;q.position.set(d.p[0],d.p[1],d.p[2]+z);q.rotation.z=d.r+(1-k)*.8+b;q.scale.setScalar((lerp(1.7,1,k)+b)*.88)});
  return X}

// ---------- small props: rolling pin, curse beam, giant finger, smoke, sparks
export function makeProps(){
  const g=new THREE.Group(),X={g};const wood=mat('#c98a4b',{roughness:.55});
  const b=X.belan=new THREE.Group();b.add(cap(.17,1.25,wood),cap(.07,.42,mat('#a5672f'),[0,.98,0]),cap(.07,.42,mat('#a5672f'),[0,-.98,0]));
  // zig-zag magic from the rolling pin to the phone
  X.beam=Array.from({length:7},()=>{const m=mesh(new THREE.CylinderGeometry(1,1,1,8),basic('#fff2a0',2.4));m.castShadow=m.receiveShadow=false;m.visible=false;g.add(m);return m});
  X.zig=(a,c,t,k)=>{const n=X.beam.length,pt=[];for(let i=0;i<=n;i++){const q=i/n,w=(i%n?1:0)*.42;pt.push(a.clone().lerp(c,q).add(new V(sin(i*7.3+t*90)*w,cos(i*5.1+t*70)*w,sin(i*3.7+t*50)*w*.5)))}X.beam.forEach((m,i)=>{m.visible=k>0;if(!m.visible)return;const p=pt[i],q=pt[i+1],d=q.clone().sub(p),L=d.length();m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());m.scale.set(.075*k,L*1.06,.075*k)})};
  // a shock ring that always faces the camera
  const rg=X.ring=mesh(new THREE.RingGeometry(.86,1,56),new THREE.MeshBasicMaterial({color:col('#fff6c4',1.8),transparent:true,depthWrite:false,side:THREE.DoubleSide}));rg.castShadow=rg.receiveShadow=false;rg.visible=false;rg.renderOrder=8;g.add(rg);
  X.pulse=(p,q,R,cam)=>{rg.visible=q>0&&q<1;if(!rg.visible)return;rg.position.copy(p);rg.quaternion.copy(cam.quaternion);rg.scale.setScalar(.2+R*(1-(1-q)**3));rg.material.opacity=(1-q)*.9};
  // Mummy's giant pointing hand, finger tip at the origin, nail side to -z
  const f=X.finger=new THREE.Group(),sk=mat('#eaae7a',{roughness:.62}),ln=mat('#d6935f'),rb=(w_,h_,d_,r_,m,p)=>mesh(new RoundedBoxGeometry(w_,h_,d_,6,r_),m,p);
  f.add(cap(.6,3.9,sk,[0,-2.55,0]),mesh(S,mat('#d81b52',{roughness:.35}),[0,-.5,-.45],[.4,.52,.22]),rb(3.5,2.9,1.75,.75,sk,[-1.15,-6.2,.05]));for(const y of[-1.9,-2.05])f.add(cap(.022,.5,ln,[0,y,-.6],[0,0,PI/2]));
  [[-1.02,-4.95],[-1.98,-5.1],[-2.78,-5.4]].forEach(([x,y],i)=>f.add(cap(.52-.03*i,.7,sk,[x,y,-.12],[-.25,0,0])));f.add(cap(.47,1.5,sk,[.85,-5.75,-.25],[0,0,-.55]),cap(1.02,3,sk,[-1.2,-8.8,0]));
  [['#ffc93a',-8.3],['#d81b52',-8.75],['#ffc93a',-9.2],['#1f9f6a',-9.65]].forEach(([c_,y])=>{const t=mesh(new THREE.TorusGeometry(1.16,.15,12,40),mat(c_,{roughness:.3,metalness:.25}),[-1.2,y,0]);t.rotation.x=PI/2;f.add(t)});f.add(mesh(new THREE.CylinderGeometry(1.5,1.7,4,32),mat('#c4115c'),[-1.2,-12.3,0]));f.visible=false;g.add(f);
  // smoke
  const st=tex(128,128,c=>{for(const[x,y,r]of[[64,70,46],[42,56,30],[86,54,32],[62,40,30],[84,82,28],[42,84,28]]){const q=c.createRadialGradient(x,y,r*.25,x,y,r);q.addColorStop(0,'rgba(255,255,255,.85)');q.addColorStop(.7,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill()}});
  X.puff=Array.from({length:26},(_,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:st,color:['#5d5856','#7b7572','#938d89'][i%3],transparent:true,opacity:.8,depthWrite:false}));m.visible=false;m.userData={a:rnd()*PI*2,h:rnd(),s:.9+rnd()*.9,p:rnd()};g.add(m);return m});
  X.burst=(p,q,R=3,n=26)=>X.puff.forEach((m,i)=>{const d=m.userData;m.visible=i<n&&q>0&&q<1;if(!m.visible)return;const e=1-(1-q)**3;m.position.set(p.x+cos(d.a)*R*e*(.4+.6*d.p),p.y+(d.h-.3)*R*e+q*.8,p.z+sin(d.a)*R*e*(.4+.6*d.p));m.scale.setScalar(d.s*(.6+1.1*e));m.material.opacity=.7*(1-q**2);m.material.rotation=d.a});
  X.smoke=(p,t,n=7)=>X.puff.forEach((m,i)=>{if(i>=n)return;const d=m.userData,q=(t*.9+i/n)%1;m.visible=true;m.position.set(p.x+sin(q*5+i*2)*.3+(d.p-.5)*.9,p.y+q*2.3,p.z+cos(q*4+i)*.25);m.scale.setScalar(.35+1.15*q);m.material.opacity=.75*(1-q)*Math.min(1,q*7);m.material.rotation=q*2+i});
  // electric sparks
  X.spk=Array.from({length:22},()=>{const m=mesh(new THREE.BoxGeometry(1,1,1),basic('#8fe9ff',2.6));m.castShadow=m.receiveShadow=false;m.visible=false;g.add(m);return m});
  X.sparks=(p,t,k,R=2.4)=>X.spk.forEach((m,i)=>{m.visible=k>0;if(!m.visible)return;const s=Math.floor(t*30)*31+i*17,h=x=>{const y=sin(s*x)*43758.5;return y-Math.floor(y)},a=h(1.3)*PI*2,b=h(2.1)*PI-PI/2,r=R*(.35+.65*h(3.7))*k;m.position.set(p.x+cos(a)*cos(b)*r,p.y+sin(b)*r,p.z+sin(a)*cos(b)*r);m.rotation.set(h(4.1)*6,h(5.3)*6,h(6.7)*6);m.scale.set(.055,(.35+.8*h(7.9))*k,.055)});
  X.reset=()=>{X.beam.forEach(m=>m.visible=false);rg.visible=f.visible=false;X.puff.forEach(m=>m.visible=false);X.spk.forEach(m=>m.visible=false)};
  return X}
