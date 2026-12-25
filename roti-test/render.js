// node render.js cover   makes reel-cover.png
// node render.js 10,40,80 [folder]   or   node render.js all [folder] [frames]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((q,s)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end()}else{s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});s.end(d)}})});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const u=`http://127.0.0.1:${srv.address().port}/index.html`,all=process.argv[2]==='all';
const OUT=process.argv[3]||'frames',N=+(process.argv[4]||208);const fr=all?[...Array(N).keys()].filter(f=>!fs.existsSync(`${OUT}/${String(f).padStart(4,'0')}.jpg`)||process.argv[5]==='redo'):process.argv[2].split(',').map(Number);fs.mkdirSync(OUT,{recursive:true});
await Promise.all([...Array(Math.min(3,fr.length)).keys()].map(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));await p.goto(u);await p.waitForFunction('window.ready',null,{timeout:60000});
if(process.argv[2]==='cover'){await p.evaluate(()=>window.renderCover());await p.screenshot({path:'reel-cover.png'});fr.length=0}
while(fr.length){const f=fr.shift();await p.evaluate(f=>window.renderFrame(f),f);await p.screenshot({path:`${OUT}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:96})}await b.close()}));srv.close()})()
