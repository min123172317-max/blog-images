// 시안 그리기: NODE_PATH=$(npm root -g) node sian-minsom-thumb/src/render.js [1-line 3-apt …]  (map_thumb.js가 받아 둔 ~/.cache/map_thumb 사용)
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const root=path.join(os.homedir(),'.cache/map_thumb/node_modules'),FS={'black-han-sans':['Black Han Sans',400],'do-hyeon':['Do Hyeon',400],'jua':['Jua',400],'noto-serif-kr':['Noto Serif KR',900]};
const css=Object.entries(FS).map(([d,[,w]])=>fs.readFileSync(`${root}/@fontsource/${d}/${w}.css`,'utf8').replace(/url\(\.\//g,`url(/@fontsource/${d}/`)).join('\n');
const T={'.mjs':'text/javascript','.woff2':'font/woff2','.css':'text/css'};
const srv=http.createServer((q,r)=>{const u=decodeURI(q.url.split('?')[0]);if(u==='/')return r.writeHead(200,{'content-type':'text/html'}).end(`<style>${css}</style>`.replace(/^/,'<!doctype html><meta charset=utf-8>')+fs.readFileSync(__dirname+'/page.html','utf8').replace(/^<!doctype html><meta charset=utf-8>/,''));
 if(u==='/geo.json')return r.end(fs.readFileSync(__dirname+'/geo.json'));const f=path.join(root,path.normalize(u));if(!f.startsWith(root)||!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f))}).listen(0,'127.0.0.1',async()=>{
 const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ids=process.argv[2]?process.argv.slice(2):[1,2,3,4,5].flatMap(d=>[d+'-line',d+'-apt']);
 const one=async id=>{const p=await br.newPage({viewport:{width:1080,height:1080}});p.on('console',m=>m.type()==='error'&&console.log(id,m.text()));p.on('pageerror',e=>console.log(id,e.message));
  try{await p.goto(`http://127.0.0.1:${srv.address().port}/?${id}`);await p.waitForFunction('window.done',null,{timeout:40000});await p.screenshot({path:path.join(__dirname,'..',id+'.jpg'),type:'jpeg',quality:88});console.log('ok',id)}catch(e){console.log('실패',id,e.message.split('\n')[0]);process.exitCode=1}await p.close()};
 const q=[...ids];await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}));await br.close();srv.close()});
