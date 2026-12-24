#!/usr/bin/env node
/* 실제 지도 위에 노선·위치를 표시한 썸네일 만들기 (2026-12-25, 민국 요청)

  바탕 지도: OpenFreeMap(벡터 타일, 상업 이용 허용) = OpenStreetMap 자료(ODbL, 출처 표기하면 상업 이용 가능).
  출처 표기는 라이선스 조건이라 그림 아래에 항상 들어가고 끄는 설정이 없다.
  네이버·카카오·구글 지도 캡처는 쓰지 않는다.

실행(저장소 맨 위에서):
    NODE_PATH=$(npm root -g) node tools/map_thumb.js 설정.json 글폴더/00.jpg
    node tools/map_thumb.js --find "판교역"          # 좌표 찾기(여러 개면 주소를 보고 고름)

설정.json (좌표는 [위도, 경도]):
    {
      "title": "봉담에서 잠실까지 한 번에?",          // 18자 안쪽
      "note": ["경기남부광역철도 50.7km", "지자체 건의안 기준"],   // 첫 줄이 빨강. 없어도 됨
      "note_at": "left-top",                      // left-top, left-bottom, right-top, right-bottom
      "line": [[37.51,127.07], [37.39,127.11]],   // 지날 점. 없으면 위치 표시만
      "dashed": true,                             // 확정 전·공사 중이면 true(점선), 다니는 노선이면 false
      "points": [{"at":[37.39,127.11], "name":"판교", "value":"18.5억", "side":"right", "hot":false}],
      "foot": "선은 대략적인 방향, 역 자리 미정"      // 선이 어림이면 꼭 적는다
    }
  value에 넣는 값은 원고.txt·근거.txt에 있는 숫자만 쓴다. points는 6개까지(작은 칸에서 안 읽힘).
*/
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const UA = 'map-thumbnail-tool/1.0';
const SIZE = 1080, HEAD = 128, FOOT = 56;
const die = m => { console.error('멈춤: ' + m); process.exit(1); };

function find(q) {
  const out = execFileSync('curl', ['-sSfG', '-m', '20', '-A', UA, '--data-urlencode', 'q=' + q,
    '-d', 'format=json', '-d', 'countrycodes=kr', '-d', 'limit=5',
    'https://nominatim.openstreetmap.org/search'], { encoding: 'utf8' });
  const r = JSON.parse(out);
  if (!r.length) die('찾지 못함: ' + q);
  for (const x of r) console.log(`[${(+x.lat).toFixed(5)}, ${(+x.lon).toFixed(5)}]  ${x.type}  ${x.display_name}`);
}

function check(c) {
  if (!c.title) die('title 없음');
  if ([...c.title].length > 20) die('title이 20자를 넘음(작은 칸에서 안 읽힘)');
  const pts = c.points || [];
  if (!pts.length) die('points 없음');
  if (pts.length > 6) die('points는 6개까지');
  for (const [a, b] of [...pts.map(p => p.at), ...(c.line || [])])
    if (!(a > 33 && a < 39 && b > 124 && b < 132)) die(`좌표는 [위도, 경도] 순서: ${a}, ${b}`);
}

function libs() {
  const dir = path.join(os.homedir(), '.cache', 'map_thumb');
  if (!fs.existsSync(path.join(dir, 'node_modules/pretendard'))) {
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('npm', ['i', '--silent', '--prefix', dir, 'maplibre-gl@6.23.1', 'pretendard@1.3.9'], { stdio: 'inherit' });
  }
  return path.join(dir, 'node_modules');
}

const PAGE = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:P;font-weight:700;src:url(/pretendard/dist/web/static/woff2/Pretendard-Bold.woff2)}
@font-face{font-family:P;font-weight:800;src:url(/pretendard/dist/web/static/woff2/Pretendard-ExtraBold.woff2)}
@font-face{font-family:P;font-weight:500;src:url(/pretendard/dist/web/static/woff2/Pretendard-Medium.woff2)}
*{box-sizing:border-box;margin:0}body{width:${SIZE}px;height:${SIZE}px;font-family:P;color:#14213d;position:relative;overflow:hidden;word-break:keep-all}
#h{height:${HEAD}px;background:#14285a;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;letter-spacing:-.02em;white-space:nowrap}
#m{position:absolute;left:0;top:${HEAD}px;width:${SIZE}px;height:${SIZE - HEAD - FOOT}px}
#o{position:absolute;left:0;top:${HEAD}px;width:${SIZE}px;height:${SIZE - HEAD - FOOT}px}
#f{position:absolute;bottom:0;left:0;right:0;height:${FOOT}px;background:#f4f5f7;color:#333;font-size:23px;font-weight:500;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.b{position:absolute;background:#fff;border:4px solid #14285a;border-radius:12px;padding:8px 18px;text-align:center;font-weight:700;font-size:36px;line-height:1.2;white-space:nowrap}
.b b{display:block;font-size:46px;font-weight:800}.b.hot{border-color:#c8202a}.b.hot b,.b.hot.solo{color:#c8202a}
#n{position:absolute;background:#fff;border:4px solid #c8202a;border-radius:12px;padding:16px 24px;font-weight:700;font-size:32px;line-height:1.4;white-space:nowrap}
#n div:first-child{color:#c8202a;font-weight:800;font-size:40px}svg{position:absolute;inset:0}
</style><div id=h></div><div id=m></div><div id=o></div><div id=f></div>
<script type=module>
import * as M from '/maplibre-gl/dist/maplibre-gl.mjs';
const c = await (await fetch('/config')).json(), $ = i => document.getElementById(i);
await Promise.all([500,700,800].map(w => document.fonts.load(w + ' 30px P', '가')));
const t = document.createElement('span'); t.textContent = c.title; $('h').append(t); let fs = 84; $('h').style.fontSize = fs + 'px';
while (t.offsetWidth > ${SIZE} - 40 && fs > 40) $('h').style.fontSize = --fs + 'px';
$('f').textContent = [c.foot, '지도 © OpenStreetMap · OpenMapTiles'].filter(Boolean).join(' · ');
if ($('f').scrollWidth > ${SIZE}) throw Error('foot 문장이 너무 김');
const s = await (await fetch('https://tiles.openfreemap.org/styles/bright')).json();
// 길 이름·상점·방향표는 빼고 지명만 한글로 남긴다
// 활주로·비행장(aeroway)은 군공항이 그대로 드러나므로 그리지 않는다
s.layers = s.layers.filter(l => l['source-layer'] !== 'aeroway' && (l.type !== 'symbol' || /^label_(city|town|village|other)/.test(l.id)));
for (const l of s.layers) if (l.type === 'symbol') {
  l.layout['text-field'] = ['coalesce', ['get','name:ko'], ['get','name']];
  delete l.layout['icon-image'];
  l.layout['text-size'] = /city|town/.test(l.id) ? 28 : 22; l.layout['text-padding'] = 34; l.paint = {'text-color':'#66707f','text-halo-color':'#fff','text-halo-width':2};
}
const all = [...c.points.map(p => p.at), ...(c.line || [])].map(([a,b]) => [b,a]);
const bb = new M.LngLatBounds(); all.forEach(p => bb.extend(p));
const map = new M.Map({container:'m',style:s,interactive:false,attributionControl:false,fadeDuration:0,localIdeographFontFamily:'P',
  canvasContextAttributes:{preserveDrawingBuffer:true},bounds:bb,fitBoundsOptions:{padding:Object.assign({top:80,bottom:80,left:250,right:250},c.padding),maxZoom:c.max_zoom||14}});
let failed = 0; map.on('error', e => { failed++; console.error(String(e.error)); });
await new Promise(r => map.once('idle', r));
if (failed) throw Error('지도 조각을 못 받음 ' + failed + '건');
const W = ${SIZE}, H = ${SIZE - HEAD - FOOT}, P = ([a,b]) => map.project([b,a]);
let svg = '<rect width="100%" height="100%" fill="#fff" opacity=".22"/>';
if (c.line) { const d = c.line.map(P).map(p => p.x + ',' + p.y).join(' ');
  svg += '<polyline points="'+d+'" fill="none" stroke="#fff" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/><polyline points="'+d+'" fill="none" stroke="#c8202a" stroke-width="14" stroke-linejoin="round" '+(c.dashed===false?'':'stroke-dasharray="34 12"')+'/>'; }
const boxes = [], o = $('o'), add = (el) => { o.append(el); return el; };
for (const p of c.points) { const q = P(p.at), e = document.createElement('div');
  e.className = 'b' + (p.hot ? ' hot' : '') + (p.value ? '' : ' solo'); e.textContent = p.name;
  if (p.value) { const v = document.createElement('b'); v.textContent = p.value; e.append(v); }
  add(e); const w = e.offsetWidth, h = e.offsetHeight, g = p.gap || 60, side = p.side || 'right';
  const x = side==='right' ? q.x+g : side==='left' ? q.x-g-w : q.x-w/2, y = side==='top' ? q.y-g-h : side==='bottom' ? q.y+g : q.y-h/2+(p.dy||0);
  e.style.left = x+'px'; e.style.top = y+'px'; boxes.push({n:p.name,x,y,w,h});
  const ex = side==='right'?x:side==='left'?x+w:q.x, ey = side==='top'?y+h:side==='bottom'?y:y+h/2, col = p.hot?'#c8202a':'#14285a';
  svg += '<line x1="'+q.x+'" y1="'+q.y+'" x2="'+ex+'" y2="'+ey+'" stroke="'+col+'" stroke-width="4"/><circle cx="'+q.x+'" cy="'+q.y+'" r="15" fill="#fff" stroke="#c8202a" stroke-width="8"/>'; }
if (c.note) { const e = document.createElement('div'); e.id='n'; c.note.forEach(t => { const d=document.createElement('div'); d.textContent=t; e.append(d); }); add(e);
  const at = c.note_at || 'left-top', w=e.offsetWidth, h=e.offsetHeight, x=at.startsWith('left')?28:W-w-28, y=at.endsWith('top')?28:H-h-28;
  e.style.left=x+'px'; e.style.top=y+'px'; boxes.push({n:'설명칸',x,y,w,h}); }
o.insertAdjacentHTML('afterbegin','<svg width="'+W+'" height="'+H+'">'+svg+'</svg>');
const bad = [];
boxes.forEach((a,i) => { if (a.x<8||a.y<8||a.x+a.w>W-8||a.y+a.h>H-8) bad.push(a.n+' 칸이 밖으로 나감');
  boxes.slice(i+1).forEach(b => { if (a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h) bad.push(a.n+'·'+b.n+' 칸이 겹침'); });
  const pts = [...c.points.map(p=>P(p.at))]; if (c.line) { const l=c.line.map(P); l.slice(1).forEach((q,k)=>{ for(let t=0;t<=1;t+=.02) pts.push({x:l[k].x+(q.x-l[k].x)*t,y:l[k].y+(q.y-l[k].y)*t}); }); }
  if (pts.some(q => q.x>a.x-6&&q.x<a.x+a.w+6&&q.y>a.y-6&&q.y<a.y+a.h+6)) bad.push(a.n+' 칸이 노선이나 점을 가림'); });
window.done = { bad };
</script>`;

async function main() {
  const [a, b] = process.argv.slice(2);
  if (a === '--find' && b) return find(b);
  if (!a || !b) die('실행: node tools/map_thumb.js 설정.json 나올그림.jpg');
  const conf = JSON.parse(fs.readFileSync(a, 'utf8')); check(conf);
  const root = libs(), { chromium } = require('playwright');
  const TYPES = { '.mjs': 'text/javascript', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0];
    if (u === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(PAGE);
    if (u === '/config') return r.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(conf));
    const f = path.join(root, path.normalize(u));
    if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const pg = await br.newPage({ viewport: { width: SIZE, height: SIZE } }), errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    const st = Date.now(); let d;
    while (!(d = await pg.evaluate(() => window.done))) {
      if (errs.length || Date.now() - st > 50000) die('지도를 못 그림: ' + (errs.join(' / ') || '50초 넘음'));
      await pg.waitForTimeout(150);
    }
    let q = 90; do await pg.screenshot({ path: b, type: 'jpeg', quality: q }); while (fs.statSync(b).size > 300e3 && (q -= 5) >= 60);
    if (d.bad.length) die(d.bad.join(', ') + ' → side·gap·dy·note_at·padding을 고칠 것(그림은 남겨 둠)');
    console.log(`만듦: ${b} (${Math.round(fs.statSync(b).size / 1024)}KB)`);
  } finally { await br.close(); srv.close(); }
}
main().catch(e => die(e.message));
