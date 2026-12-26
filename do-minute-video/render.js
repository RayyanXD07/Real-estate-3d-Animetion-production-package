// node render.js 10,40,80 [folder]            single stills
// node render.js all [folder] [frames]       every missing frame (add  redo  to draw them again)
// node render.js 0-60 [folder]               a range.  FAST=1 skips motion blur, W=2 uses two browsers
// node render.js motion | plan | cover       motion.json: pixels moved per frame | plan.json: blur samples per frame | reel-cover.png
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((q,s)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end()}else{s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});s.end(d)}})});
for(const s of['SIGTERM','SIGINT'])process.on(s,()=>process.exit(130));      // stop means stop: without this it only opens new browsers and goes on
const mode=process.argv[2],OUT=process.argv[3]||'frames',name=f=>`${OUT}/${String(f).padStart(4,'0')}.jpg`,range=x=>{const[a,b]=x.split('-').map(Number);return b===undefined?[a]:[...Array(b-a+1).keys()].map(i=>a+i)};
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const u=`http://127.0.0.1:${srv.address().port}/index.html`;
const open=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.setDefaultTimeout(240000);
  p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));await p.goto(u);await p.waitForFunction('window.ready');if(process.env.FAST)await p.evaluate(()=>window.FAST=1);return[b,p]};
if(['motion','plan','jumps','cover'].includes(mode)){const[b,p]=await open();
  if(mode==='cover'){await p.evaluate(()=>window.renderCover());await p.screenshot({path:'reel-cover.png'})}
  else fs.writeFileSync(mode+'.json',JSON.stringify(await p.evaluate(m=>[...Array(window.FRAMES).keys()].map(f=>window[m](f)),mode)));
  await b.close();return srv.close()}
fs.mkdirSync(OUT,{recursive:true});const tries={},fr=mode==='all'?[...Array(+(process.argv[4]||848)).keys()].filter(f=>process.argv[5]==='redo'||!fs.existsSync(name(f))):mode.split(',').flatMap(range);
await Promise.all([...Array(Math.min(+(process.env.W||3),fr.length)).keys()].map(async()=>{let[b,p]=await open();
  while(fr.length){const f=fr.shift();
    try{const i=await p.evaluate(f=>window.renderFrame(f),f);if(process.env.LOG)console.log(f,JSON.stringify(i));await p.screenshot({path:name(f)+'.tmp',type:'jpeg',quality:96});fs.renameSync(name(f)+'.tmp',name(f))}
    catch(e){console.log('retry',f,e.message.split('\n')[0]);if((tries[f]=(tries[f]||0)+1)>3)throw e;fr.unshift(f);await b.close().catch(()=>{});[b,p]=await open()}}      // a slow or crashed browser is replaced and the frame drawn again
  await b.close()}));srv.close()})()
