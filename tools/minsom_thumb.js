#!/usr/bin/env node
/* [민솜 블로그 전용, 서울 글이면 멈춤] 흰 바탕 썸네일: 실거래 점도표, 역 옆 단지 지도, 가로 노선 지도 (2026-12-31 민국 확정)

실행(저장소 맨 위에서):
    NODE_PATH=$(npm root -g) node tools/minsom_thumb.js 글폴더/썸네일.json 글폴더/00.jpg
    node tools/minsom_thumb.js --find "동탄역 롯데캐슬"      # 좌표와 단지 테두리(site) 찾기(오픈스트리트맵)

썸네일.json (넷 중 하나, 좌표는 [위도, 경도]):
  내림·오름  {"kind":"price", "name":"그린힐 반도유보라", "deals":"실거래.json", "a":"2026-11", "b":"2026-12"}
             두 달의 중개거래 중간값을 견줘 파란 내림 화살표나 빨간 오름 화살표를 그린다. 한쪽이 3건 미만이면 멈춤
  거래 없음  {"kind":"zero", "name":"동탄역 롯데캐슬", "deals":"실거래.json", "since":"2026-07-05", "line":"하반기 거래 0건"}
             그 날부터 거래(직거래 포함)가 정말 0건일 때만. 면적은 도구가 작은 글씨로 적는다
  역 옆 단지 {"kind":"near", "name":"동탄역 롯데캐슬", "line":"역 바로 옆 단지", "station":{"name":"동탄역","at":[37.2,127.09]},
              "apt":{"name":"롯데캐슬","at":[37.199,127.097],"site":[[37.1,127.1],…]}}      거리 숫자는 적지 않는다(적으면 멈춤)
  노선       {"kind":"line", "name":"인덕원동탄선", "line":"언제 열릴까?", "path":[[…],…], "stations":[{"name":"인덕원","at":[…]},…]}
             공식 그림도 문서 표지도 없을 때만. 역 4개까지, 자리가 확인된 역만. side(top·bottom)로 이름표 옮김
"deals"는 tools/rt_deals.py가 만든 파일(썸네일.json과 같은 폴더). 그림에 쓴 금액은 "shown"으로 썸네일.json에 되적고, gate.py가 원고에 있는지 본다.
*/
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const die = m => { console.error('멈춤: ' + m); process.exit(1); };
const [cfgPath, out] = process.argv.slice(2);
if (cfgPath === '--find' && out) {
  const r = JSON.parse(execFileSync('curl', ['-sSfG', '-m', '20', '-A', 'map-thumbnail-tool/1.0', '--data-urlencode', 'q=' + out, '-d', 'format=json', '-d', 'countrycodes=kr', '-d', 'limit=4', '-d', 'polygon_geojson=1', 'https://nominatim.openstreetmap.org/search'], { encoding: 'utf8' }));
  if (!r.length) die('찾지 못함: ' + out);
  for (const x of r) { console.log(`"at":[${(+x.lat).toFixed(5)},${(+x.lon).toFixed(5)}]  ${x.type}  ${x.display_name}`); if (x.geojson?.type === 'Polygon') console.log('  "site":' + JSON.stringify(x.geojson.coordinates[0].map(([a, b]) => [+b.toFixed(5), +a.toFixed(5)]))); }
  process.exit(0);
}
if (!cfgPath || !out) die('실행: node tools/minsom_thumb.js 글폴더/썸네일.json 글폴더/00.jpg');
const dir = path.dirname(cfgPath), c = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
for (const d of new Set([dir, path.dirname(out)])) { const w = path.join(d, '원고.txt'); if (fs.existsSync(w) && /^한눈에 보기/m.test(fs.readFileSync(w, 'utf8'))) die('서울 글에는 민솜 썸네일을 쓰지 않음. tools/map_thumb.js를 쓸 것'); }
if (!c.name) die('name(맨 위 큰 제목)이 있어야 함');

// ── 숫자 계산 ──
const won = v => { v = Math.round(v); const e = Math.floor(v / 1e4), m = v % 1e4; return (e ? e + '억' : '') + (m ? (e ? ' ' : '') + m.toLocaleString('en-US') + '만' : e ? '' : '0'); };
const med = v => { v = [...v].sort((a, b) => a - b); const k = v.length >> 1; return v.length % 2 ? v[k] : (v[k - 1] + v[k]) / 2; };
if (c.kind === 'price' || c.kind === 'zero') {
  const j = JSON.parse(fs.readFileSync(path.join(dir, c.deals || die('deals가 없음')), 'utf8'));
  c.D = j.거래.map(([d, p, , t]) => ({ d, p, direct: t === '직거래' })); c.until = j.받은날 < j.to ? j.받은날 : j.to; c.from = j.from;
  c.area = Math.floor(+j.면적) + '㎡'; c.src = `국토교통부 실거래가 · ${j.받은날.replace(/-/g, '.')}. 기준`;
  if (c.kind === 'zero') {
    const late = c.D.filter(x => x.d >= c.since); if (late.length) die(`${c.since} 뒤 거래가 ${late.length}건 있음(${late[0].d})`);
    if (!/0건/.test(c.line || '')) die('line에 "0건"이 있어야 함'); if ((new Date(c.until) - new Date(c.since)) / 864e5 < 60) die('두 달이 안 된 빈칸은 신고가 덜 들어온 것일 수 있음(신고 기한 30일)');
    c.shown = [];
  } else {
    c.D = c.D.filter(x => !x.direct); const [A, B] = ['a', 'b'].map(k => c.D.filter(x => x.d.startsWith(c[k])).map(x => x.p));
    if (A.length < 3 || B.length < 3) die(`양쪽 3건 이상이어야 함(중개거래 ${c.a} ${A.length}건, ${c.b} ${B.length}건)`);
    c.A = med(A); c.B = med(B); if (c.A === c.B) die('두 달의 중간값이 같음'); c.up = c.B > c.A;
    const [ya, ma] = c.a.split('-').map(Number), [yb] = c.b.split('-').map(Number); if (yb - ya > 1) die('a와 b는 이어진 두 해 안에서');
    c.line = `${yb > ya ? '작년 ' : ''}${ma}월보다 ${won(Math.abs(c.B - c.A))} ${c.up ? '▲' : '▼'}`; c.wa = won(c.A); c.wb = won(c.B); c.shown = [won(Math.abs(c.B - c.A)), c.wa, c.wb];
    console.log(`${c.a} ${A.length}건 ${c.wa} → ${c.b} ${B.length}건 ${c.wb}: ${c.line}`);
  }
} else if (c.kind === 'near') {
  if (!c.line || !c.station?.at || !c.apt?.at) die('near에는 line, station, apt가 있어야 함');
  if (/\d+(\.\d+)?\s*(m|km|미터|킬로|분)/i.test(c.line + c.name)) die('거리·시간 숫자는 적지 않음(민국)');
} else if (c.kind === 'line') { if (!c.line || !(c.path?.length > 1) || !(c.stations?.length >= 2 && c.stations.length <= 4)) die('line에는 line, path, stations 2~4개가 있어야 함'); }
else die('kind는 price·zero·near·line');
const key = () => { const h = require('crypto').createHash('sha1').update(fs.readFileSync(cfgPath)); if (c.deals) h.update(fs.readFileSync(path.join(dir, c.deals))); return 'MTKEY:' + h.digest('hex'); };

// ── 그리기 ──
const PAGE = String.raw`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:S;font-weight:700;src:url(/@sun-typeface/suit/fonts/static/woff2/SUIT-Bold.woff2)}
@font-face{font-family:S;font-weight:800;src:url(/@sun-typeface/suit/fonts/static/woff2/SUIT-ExtraBold.woff2)}
@font-face{font-family:S;font-weight:900;src:url(/@sun-typeface/suit/fonts/static/woff2/SUIT-Heavy.woff2)}
*{box-sizing:border-box;margin:0}body{width:540px;height:540px;position:relative;overflow:hidden;background:#fff;font-family:S;white-space:nowrap;letter-spacing:-.045em}
#m{position:absolute!important;inset:0}svg{position:absolute;inset:0;font-family:S;letter-spacing:-.045em}
.p{position:absolute;font:900 34px/1 S;letter-spacing:-.045em;background:#fff;color:#111d33;padding:9px 17px 11px;border-radius:34px;box-shadow:0 3px 12px #1b2a4a40}.p i{position:absolute;width:15px;height:15px;background:inherit;transform:rotate(45deg)}
.d{position:absolute;border-radius:50%;background:#fff;box-shadow:0 1px 5px #0004}
</style><div id=m></div><div id=o></div><script type=module>
const c=await(await fetch('/config')).json(),bad=[],INK='#111d33',R='#e8362d',B='#1f5fe0',G='#7b8697',S='#4f5d75',o=document.getElementById('o');let s='';
await Promise.all([700,800,900].map(w=>document.fonts.load(w+' 20px S',c.name+(c.line||'')+'가0')));
const T=(x,y,z,t,k=INK,w=900,a='middle',e='')=>{const q=document.createElementNS('http://www.w3.org/2000/svg','text');q.textContent=t;s+='<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="'+w+'" fill="'+k+'" text-anchor="'+a+'" '+e+'>'+q.innerHTML+'</text>'};
const cv=document.createElement('canvas').getContext('2d'),W=(t,z)=>{cv.font='900 '+z+'px S';return cv.measureText(t).width-t.length*z*.045};
// 두 줄은 늘 같은 글자 크기(민국: "글자 크기가 비슷했으면 좋겠어")
const two=(k1,k2,big)=>{let z=big;while(Math.max(W(c.name,z),W(c.line,z))>494)z--;if(z<44)bad.push('제목이나 둘째 줄이 너무 길어 글자가 작아짐('+z+'px). 이름을 줄일 것');const y=z+8;T(270,y,z,c.name,k1);T(270,y+z*1.14,z,c.line,k2);return y+z*1.14};
const day=d=>Math.round((Date.parse(d)-Date.parse('2020-01-01'))/864e5),ym=(y,m,d=1)=>{const t=new Date(Date.UTC(y,m-1,d));return t.toISOString().slice(0,10)};
const dot=(x,y,r,k)=>s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="'+k+'" stroke="#fff" stroke-width="2"/>';
if(c.kind==='price'||c.kind==='zero'){
 const zero=c.kind==='zero',k=zero?R:c.up?R:B,yb=two(INK,k,62);T(270,yb+32,21,c.area+(zero?' 실거래':' 실거래 중간값'),G,700);
 let d0,d1;if(zero){d0=day(c.from);d1=day(c.until)+2}else{const[y,m]=c.a.split('-').map(Number),[y2,m2]=c.b.split('-').map(Number),gap=(y2-y)*12+m2-m;d0=Math.max(day(c.from),day(ym(y,m-(gap>=3?5:4))));d1=day(ym(y2,m2+1))+3}
 const L=c.D.map(x=>({...x,t:day(x.d),v:x.p/1e4})).filter(x=>x.t>=d0&&x.t<=d1),lo=Math.min(...L.map(x=>x.v)),hi=Math.max(...L.map(x=>x.v)),pad=(hi-lo)*.07||.1,v0=lo-pad,v1=hi+pad;
 const x0=66,x1=zero?520:352,y0=zero?196:204,y1=450,X=t=>x0+8+(t-d0)/(d1-d0)*(x1-x0-8),Y=v=>y1-(v-v0)/(v1-v0)*(y1-y0);
 const st=[.1,.2,.5,1,2,5,10].find(q=>(v1-v0)/q<=5.5)||20;for(let v=Math.ceil(v0/st-1e-9)*st;v<=v1;v+=st){s+='<line x1="'+x0+'" x2="'+x1+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#e9ecf1" stroke-width="1.5"/>';T(x0-8,Y(v)+6,17,+v.toFixed(1)+'억',G,700,'end')}
 const lab=[],put=(x,t,kk,w)=>{cv.font='800 18px S';const h=cv.measureText(t).width/2+5;if(lab.every(q=>Math.abs(q.x-x)>=q.h+h)){lab.push({x,h});T(x,483,18,t,kk,w);return 1}};
 if(zero){const zx=X(day(c.since)),mid=(zx+x1)/2;s+='<defs><pattern id="h" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff4f2"/><rect width="4" height="12" fill="#ffe0da"/></pattern></defs><rect x="'+zx+'" y="'+(y0-6)+'" width="'+(x1-zx)+'" height="'+(y1-y0+6)+'" rx="14" fill="url(#h)"/>';
  if(x1-zx<88)bad.push('빈칸이 좁아 "거래 없음"이 안 들어감. rt_deals.py의 --from을 늦출 것');for(const[t,y]of[['거래',y0+122],['없음',y0+166]])T(mid,y,42,t,R,900,'middle','stroke="#fff" stroke-width="9" paint-order="stroke" stroke-linejoin="round"');
  L.forEach(p=>dot(X(p.t),Y(p.v),8.5,B));const sm=+c.since.slice(5,7);put(mid,/하반기|상반기/.exec(c.line)?.[0]||sm+'월부터',R,800);
  for(let y=+c.from.slice(0,4),i=0;y<=+c.until.slice(0,4);y++)for(const m of[1,7]){const t=day(ym(y,m,15));if(t>d0-20&&t<day(c.since)-20)put(Math.max(X(t),50),m===1||!i++&&0?String(y).slice(2)+'년 1월':'7월',G,700)}}
 else{const inM=(p,q)=>p.d.startsWith(q),ord=p=>inM(p,c.b)?2:inM(p,c.a)?1:0;[...L].sort((p,q)=>ord(p)-ord(q)).forEach(p=>dot(X(p.t),Y(p.v),9.5,[ '#c5ccd7',S,k][ord(p)]));
  const mx=q=>X(day(q+'-15')),mo=q=>+q.slice(5)+'월';let xa=mx(c.a),xb=mx(c.b);if(xb-xa<48){const a=(48-(xb-xa))/2;xa-=a;xb+=a}put(xb,mo(c.b),k,800);put(xa,mo(c.a),S,800);const f=new Date(864e5*(d0+14)+Date.parse('2020-01-01'));put(X(d0+14),f.getUTCMonth()+1+'월',G,700);
  const u=c.up,q=u?[[c.b,c.wb,k],[c.a,c.wa,S]]:[[c.a,c.wa,S],[c.b,c.wb,k]];let z=28;while(Math.max(W(c.wa,z),W(c.wb,z))>150)z--;
  T(445,222,20,mo(q[0][0]),q[0][2],800);T(445,254,z,q[0][1],q[0][2]);T(445,428,z,q[1][1],q[1][2]);T(445,455,20,mo(q[1][0]),q[1][2],800);
  const a=u?392:274,b=u?274:392,g=u?-56:56;s+='<path d="M430 '+a+'H460V'+(b-g)+'H480L445 '+b+'L410 '+(b-g)+'H430z" fill="'+k+'" stroke="'+k+'" stroke-width="7" stroke-linejoin="round"/>'}
 T(270,531,11.5,c.src,'#8a94a3',700,'middle','letter-spacing="0"');o.innerHTML='<svg width=540 height=540>'+s+'</svg>';
}else{
 const M=await import('/maplibre-gl/dist/maplibre-gl.mjs'),near=c.kind==='near',ll=([a,b])=>[b,a],C={l:'#f8f6f1',p:'#d3edc8',w:'#9fd0f5',b:'#ebe6dc',r:'#fff',c:'#ddd8cd',M:'#ffd772',Mc:'#efb94a',m:'#fff0bf'};
 const st=await(await fetch('https://tiles.openfreemap.org/styles/bright')).json();
 // 비행장은 군공항이 드러나므로 그리지 않고, 지명은 역 이름과 헷갈려 뺀다
 st.layers=st.layers.filter(l=>l.type!=='symbol'&&l.type!=='raster'&&!['aeroway','poi','place','boundary'].includes(l['source-layer'])&&!/path|pier|hatching/.test(l.id)&&(near||!/minor|service|building/.test(l.id))).map(l=>{const x=l['source-layer'],p=l.paint={...(l.paint||{})},id=l.id;
  if(l.type==='background')p['background-color']=C.l;
  else if(l.type==='fill'){delete p['fill-pattern'];delete p['fill-outline-color'];p['fill-opacity']=1;p['fill-color']=x==='water'?C.w:x==='building'?C.b:/wood|grass|park|golf|cemetery/.test(id)||x==='park'||x==='landcover'?C.p:C.l}
  else if(l.type==='line'){if(x==='waterway')p['line-color']=C.w;else if(x==='transportation'){const q=/casing/.test(id),h=/motorway|trunk/.test(id),j=/primary|secondary|tertiary/.test(id);p['line-color']=/rail/.test(id)?'#c3c8ce':h?(q?C.Mc:C.M):j?(q?C.c:C.m):(q?C.c:C.r)}}return l});
 const pts=near?[c.station.at,c.apt.at,...(c.apt.site||[])]:[...c.path,...c.stations.map(x=>x.at)];
 let br=0;if(!near){const a=c.stations[0].at,b=c.stations.at(-1).at,az=Math.atan2((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0])*180/Math.PI;br=az-90}
 const map=new M.Map({container:'m',style:st,center:ll(pts[0]),zoom:near?15:10,bearing:br,interactive:false,attributionControl:false,fadeDuration:0,canvasContextAttributes:{preserveDrawingBuffer:true,antialias:true}});let fail=0;map.on('error',e=>{fail++;console.error(String(e.error))});
 await new Promise(r=>map.once('load',r));
 // 제목 아래 네모 안에 노선(또는 역과 단지)이 꽉 차게 맞춤
 const box=near?[165,300,375,400]:[62,262,478,440];for(let i=0;i<4;i++){const q=pts.map(p=>map.project(ll(p))),a=Math.min(...q.map(p=>p.x)),b=Math.max(...q.map(p=>p.x)),e=Math.min(...q.map(p=>p.y)),f=Math.max(...q.map(p=>p.y));
  const z=Math.min(map.getZoom()+Math.log2(Math.min((box[2]-box[0])/(b-a||1),(box[3]-box[1])/(f-e||1))),near?16.2:13);if(i%2===0)map.jumpTo({zoom:z});else map.jumpTo({center:map.unproject([270+(a+b)/2-(box[0]+box[2])/2,270+(e+f)/2-(box[1]+box[3])/2])})}
 const F=g=>({type:'geojson',data:{type:'Feature',properties:{},geometry:g}});
 if(near&&c.apt.site){map.addSource('z',F({type:'Polygon',coordinates:[c.apt.site.map(ll)]}));map.addLayer({id:'z',type:'fill',source:'z',paint:{'fill-color':B,'fill-opacity':.28}});map.addLayer({id:'zl',type:'line',source:'z',layout:{'line-join':'round'},paint:{'line-color':B,'line-width':4}})}
 if(!near){map.addSource('r',F({type:'LineString',coordinates:c.path.map(ll)}));for(const[i,k,w,e]of[['r0','#0b1b3a',21,{'line-opacity':.18,'line-blur':8,'line-translate':[0,3]}],['r1','#fff',18,{}],['r2',B,11,{}]])map.addLayer({id:i,type:'line',source:'r',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':k,'line-width':w,...e}})}
 await new Promise(r=>map.once('idle',r));if(fail)throw Error('지도 조각을 못 받음 '+fail+'건');
 const P=p=>map.project(ll(p)),boxes=[],H=h=>o.insertAdjacentHTML('beforeend',h),mark=(q,k,r)=>H('<div class=d style="left:'+(q.x-r)+'px;top:'+(q.y-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border:'+r*.42+'px solid '+k+'"></div>');
 const pill=(q,t,side,css,gap)=>{const e=document.createElement('div');e.className='p';e.textContent=t;e.style.cssText=css;const i=document.createElement('i');e.append(i);o.append(e);const w=e.offsetWidth,h=e.offsetHeight,x=Math.min(Math.max(q.x-w/2,10),530-w),y=side==='top'?q.y-gap-h:q.y+gap;e.style.left=x+'px';e.style.top=y+'px';i.style.left=Math.min(Math.max(q.x-x-7.5,16),w-31)+'px';i.style[side==='top'?'bottom':'top']='-5px';
  for(const b of boxes)if(x<b.x+b.w&&b.x<x+w&&y<b.y+b.h&&b.y<y+h)bad.push(t+'·'+b.t+' 이름표가 겹침(side로 옮길 것)');if(y<yt+4)bad.push(t+' 이름표가 제목에 닿음');if(y+h>520)bad.push(t+' 이름표가 아래로 나감');boxes.push({t,x,y,w,h})};
 const yb=near?two(INK,B,64):two(B,INK,84),yt=yb+12;H('<div style="position:absolute;left:0;right:0;top:0;height:'+(yb+60)+'px;background:linear-gradient(#fff '+Math.round((yb+6)/(yb+60)*100)+'%,#fff0)"></div>');o.insertAdjacentHTML('beforeend','<svg width=540 height=540>'+s+'</svg>');
 if(near){const a=P(c.station.at),q=c.apt.site?c.apt.site.map(P):[P(c.apt.at)],m={x:(Math.min(...q.map(p=>p.x))+Math.max(...q.map(p=>p.x)))/2},up=a.y<=P(c.apt.at).y,big='font-size:48px;padding:12px 24px 15px;border-radius:40px;color:#fff;';
  mark(a,INK,14);if(!c.apt.site)mark(P(c.apt.at),B,14);pill(a,c.station.name,up?'top':'bottom',big+'background:'+INK,25);m.y=up?Math.max(...q.map(p=>p.y)):Math.min(...q.map(p=>p.y));pill(m,c.apt.name,up?'bottom':'top',big+'background:'+B,c.apt.site?16:25)}
 else c.stations.forEach((x,i)=>{const q=P(x.at),e=i===0||i===c.stations.length-1;mark(q,B,e?11:8);pill(q,x.name,x.side||(i===c.stations.length-1?'bottom':'top'),e?'':'font-size:29px;padding:8px 15px 10px',19)});
 H('<div style="position:absolute;left:0;right:0;bottom:5px;text-align:center;font:700 10px/1 S;letter-spacing:0;color:#5b6675;-webkit-text-stroke:3px #ffffffcc;paint-order:stroke fill">지도 © OpenStreetMap · OpenMapTiles · OpenFreeMap</div>');
}
window.done={bad};
</script>`;
(async () => {
  const lib = path.join(os.homedir(), '.cache', 'map_thumb'), root = path.join(lib, 'node_modules');
  if (!fs.existsSync(path.join(root, '@sun-typeface/suit')) || !fs.existsSync(path.join(root, 'maplibre-gl'))) { fs.mkdirSync(lib, { recursive: true }); execFileSync('npm', ['i', '--silent', '--prefix', lib, 'maplibre-gl@6.23.1', 'pretendard@1.3.9', '@sun-typeface/suit'], { stdio: 'inherit' }); }
  const TY = { '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css' }, { chromium } = require('playwright');
  const srv = http.createServer((q, r) => { const u = decodeURI(q.url.split('?')[0]); if (u === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(PAGE); if (u === '/config') return r.end(JSON.stringify(c)); const f = path.join(root, path.normalize(u)); if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TY[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const pg = await br.newPage({ viewport: { width: 540, height: 540 }, deviceScaleFactor: 2 }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`); let d; const t = Date.now();
    while (!(d = await pg.evaluate(() => window.done))) { if (errs.length || Date.now() - t > 45000) die('못 그림(한 번 더 해 볼 것): ' + (errs.join(' / ') || '45초 넘음')); await pg.waitForTimeout(120); }
    let q = 90; do await pg.screenshot({ path: out, type: 'jpeg', quality: q }); while (fs.statSync(out).size > 300e3 && (q -= 5) >= 60);
    if (d.bad.length) die(d.bad.join(', ') + ' (그림은 남겨 둠)');
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); if (c.shown && JSON.stringify(raw.shown) !== JSON.stringify(c.shown)) { raw.shown = c.shown; raw.line = c.line; fs.writeFileSync(cfgPath, JSON.stringify(raw, null, 1) + '\n'); }
    fs.appendFileSync(out, key()); console.log(`만듦: ${out} (${Math.round(fs.statSync(out).size / 1024)}KB)`);
  } finally { await br.close(); srv.close(); }
})().catch(e => die(e.message));
