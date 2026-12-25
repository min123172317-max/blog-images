#!/usr/bin/env node
/* 밤 지도 썸네일: 실제 지도 위에 철도·도로 노선이나 재개발 구역 테두리를 그린다 (2026-12-25 민국 확정)

  바탕 지도: OpenFreeMap(상업 이용 허용) = OpenStreetMap 자료(ODbL, 출처를 적으면 상업 이용 가능).
  출처 글자는 이용 조건이라 항상 들어간다. 네이버·카카오·구글 지도 캡처는 쓰지 않는다.

실행(저장소 맨 위에서):
    NODE_PATH=$(npm root -g) node tools/map_thumb.js 글폴더/지도.json 글폴더/00.jpg
    node tools/map_thumb.js --find "판교역"                       # 좌표 찾기
    NODE_PATH=$(npm root -g) node tools/map_thumb.js --ref 37.535,127.060 15.6 ref.jpg   # 구역 도면 맞춤용 바탕(tools/map_zone.py)

지도.json (좌표는 [위도, 경도]):
    {
      "title": ["호매실 신분당선", "*2029년 말* 준공 예정"],     // 1~2줄, 줄마다 14자 안쪽, *별표* 안이 노랑
      "lines": [{"path": [[37.28,127.05],[37.26,126.95]], "status": "공사 중"}],   // 확정 전·공사 중 = 점선, 운행 중 = 실선
      "zones": [ map_zone.py가 만든 구역.json 내용 ],            // path·name·area_m2·src가 다 있어야 함
      "points": [{"at":[37.26,126.95], "name":"호매실", "side":"bottom", "hot":true}],   // 6개까지
      "padding": {"left":200}                                  // 칸이 겹칠 때만
    }
  title의 숫자와 구역 이름은 원고.txt에 있어야 gate.py를 통과한다.
*/
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const UA = 'map-thumbnail-tool/1.0';
const SIZE = 1080;
const die = m => { console.error('멈춤: ' + m); process.exit(1); };

function find(q) {
  const out = execFileSync('curl', ['-sSfG', '-m', '20', '-A', UA, '--data-urlencode', 'q=' + q,
    '-d', 'format=json', '-d', 'countrycodes=kr', '-d', 'limit=5',
    'https://nominatim.openstreetmap.org/search'], { encoding: 'utf8' });
  const r = JSON.parse(out);
  if (!r.length) die('찾지 못함: ' + q);
  for (const x of r) console.log(`[${(+x.lat).toFixed(5)}, ${(+x.lon).toFixed(5)}]  ${x.type}  ${x.display_name}`);
}

const STATUS = ['확정 전', '공사 중', '운행 중'];
function check(c) {
  const t = c.title, L = c.lines || [], Z = c.zones || [], P = c.points || [];
  if (!Array.isArray(t) || !t.length || t.length > 2) die('title은 1~2줄 목록');
  for (const x of t) if ([...x.replace(/\*/g, '')].length > 16) die('title 한 줄이 16자를 넘음(작은 칸에서 안 읽힘): ' + x);
  if (!L.length && !Z.length) die('lines나 zones가 있어야 함');
  if (P.length > 6) die('points는 6개까지');
  for (const l of L) if (!STATUS.includes(l.status)) die('lines의 status는 ' + STATUS.join('·') + ' 중 하나');
  for (const [a, b] of [...P.map(p => p.at), ...L.flatMap(l => l.path), ...Z.flatMap(z => z.path)])
    if (!(a > 33 && a < 39 && b > 124 && b < 132)) die(`좌표는 [위도, 경도] 순서: ${a}, ${b}`);
  for (const z of Z) {
    if (!z.name || !z.src || !(z.area_m2 > 0)) die('구역에는 name, src(고시 도면 이름), area_m2(고시 면적)가 있어야 함. 짐작으로 그린 테두리는 쓰지 않음');
    const kx = 111320 * Math.cos(z.path[0][0] * Math.PI / 180), q = z.path.map(([a, b]) => [(b - z.path[0][1]) * kx, (a - z.path[0][0]) * 110990]);
    const area = Math.abs(q.reduce((s, p, i) => { const r = q[(i + 1) % q.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0)) / 2, d = area / z.area_m2 - 1;
    if (Math.abs(d) > .05) die(`${z.name} 테두리 면적 ${Math.round(area)}㎡가 고시 ${z.area_m2}㎡와 ${(d * 100).toFixed(1)}% 다름(5%까지)`);
  }
}

function libs() {
  const dir = path.join(os.homedir(), '.cache', 'map_thumb');
  if (!fs.existsSync(path.join(dir, 'node_modules/@fontsource/black-han-sans'))) {
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('npm', ['i', '--silent', '--prefix', dir, 'maplibre-gl@6.23.1', 'pretendard@1.3.9', '@fontsource/black-han-sans@5.3.1'], { stdio: 'inherit' });
  }
  return path.join(dir, 'node_modules');
}

const PAGE = `<!doctype html><meta charset=utf-8><link rel=stylesheet href="/@fontsource/black-han-sans/index.css"><style>
@font-face{font-family:P;font-weight:700;src:url(/pretendard/dist/web/static/woff2/Pretendard-Bold.woff2)}
@font-face{font-family:P;font-weight:900;src:url(/pretendard/dist/web/static/woff2/Pretendard-Black.woff2)}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1080px;position:relative;overflow:hidden;font-family:P;font-weight:700;white-space:nowrap}
#m{position:absolute!important;inset:0}svg{position:absolute;inset:0}#t,.l,#c{position:absolute}
.n canvas{filter:brightness(2.3) sepia(.5) hue-rotate(180deg) saturate(1.6)}
#t{left:56px;top:50px;color:#fff;font:400 112px/1.14 'Black Han Sans';text-shadow:0 0 24px #000,0 0 8px #000}#t div{width:max-content}#t i{font-style:normal;color:#ffd21f}
.l{color:#fff;font-size:46px;line-height:1.15;text-shadow:0 0 10px #000,0 0 6px #000,0 0 3px #000}.z{font-weight:900}
#c{font-size:21px;right:20px;bottom:14px;color:#c9ced6;text-shadow:0 0 6px #000}
</style><div id=m></div><div id=o></div>
<script type=module>
import * as M from '/maplibre-gl/dist/maplibre-gl.mjs';
const c = await (await fetch('/config')).json(), $ = i => document.getElementById(i), Y = '#ffd21f';
const s = await (await fetch('https://tiles.openfreemap.org/styles/' + (c.ref ? 'bright' : 'dark'))).json();
// 활주로·비행장은 군공항이 드러나므로 그리지 않는다. 글자는 한글 지명만 남긴다
s.layers = s.layers.filter(l => l['source-layer'] !== 'aeroway' && (c.ref || !/building/.test(l.id)) && (l.type !== 'symbol' || c.ref && /highway-name/.test(l.id) || l['source-layer'] === 'place' && !/country|state/.test(l.id)));
for (const l of s.layers) if (l.type === 'symbol') {
  l.layout = {...l.layout, 'text-field': ['coalesce', ['get','name:ko'], ['get','name']], 'text-size': c.ref ? 16 : 24, 'text-padding': c.ref ? 4 : 34};
  delete l.layout['icon-image'];
  l.paint = c.ref ? {'text-color':'#333','text-halo-color':'#fff','text-halo-width':2} : {'text-color':'#5c6470','text-halo-color':'#111','text-halo-width':2};
}
await Promise.all(['700 30px P', '900 30px P'].map(f => document.fonts.load(f, '가')).concat(document.fonts.load("30px 'Black Han Sans'", (c.title || []).join('') || '가')));
const lines = c.lines || [], zones = c.zones || [], points = c.points || [];
const opt = {container:'m',style:s,interactive:false,attributionControl:false,fadeDuration:0,localIdeographFontFamily:'P',canvasContextAttributes:{preserveDrawingBuffer:true}};
if (c.ref) Object.assign(opt, {center:[c.ref[1], c.ref[0]], zoom:c.ref[2]});
else { const bb = new M.LngLatBounds(); [...points.map(p => p.at), ...lines.flatMap(l => l.path), ...zones.flatMap(z => z.path)].forEach(([a,b]) => bb.extend([b,a]));
  const e = zones.length ? 300 : 150; document.body.className = 'n';
  Object.assign(opt, {bounds:bb, fitBoundsOptions:{maxZoom:16, padding:Object.assign({top:430,bottom:zones.length ? 250 : 200,left:e,right:e}, c.padding)}}); }
const map = new M.Map(opt); let failed = 0; map.on('error', e => { failed++; console.error(String(e.error)); });
await new Promise(r => map.once('idle', r));
if (failed) throw Error('지도 조각을 못 받음 ' + failed + '건');
if (c.ref) { $('m').insertAdjacentHTML('afterend', '<div id=c style="color:#333;text-shadow:none">© OpenStreetMap · OpenMapTiles</div>'); window.done = {bad:[], bounds:map.getBounds().toArray()}; }
else {
const P = ([a,b]) => map.project([b,a]), pl = a => a.map(P).map(p => p.x + ',' + p.y).join(' '), o = $('o'), boxes = [], bad = [];
let g = '<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#0b1220" stop-opacity=".93"/><stop offset="1" stop-color="#0b1220" stop-opacity="0"/></linearGradient></defs><rect width="1080" height="420" fill="url(#f)"/>';
for (const z of zones) { const d = pl(z.path); g += '<polygon points="'+d+'" fill="none" stroke="'+Y+'" stroke-width="34" stroke-linejoin="round" opacity=".18"/><polygon points="'+d+'" fill="'+Y+'" fill-opacity=".3" stroke="'+Y+'" stroke-width="8" stroke-linejoin="round"/>'; }
for (const l of lines) { const d = pl(l.path); for (const [w,a] of [[46,.16],[28,.25]]) g += '<polyline points="'+d+'" fill="none" stroke="'+Y+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+a+'"/>';
  g += '<polyline points="'+d+'" fill="none" stroke="'+Y+'" stroke-width="14" stroke-linejoin="round" '+(l.status === '운행 중' ? '' : 'stroke-dasharray="30 12"')+'/>'; }
const label = (text, cls, place) => { const e = document.createElement('div'); e.className = 'l ' + cls; e.textContent = text; o.append(e); const w = e.offsetWidth, h = e.offsetHeight, [x,y] = place(w,h); e.style.left = x+'px'; e.style.top = y+'px'; const b = {n:text,x,y,w,h}; boxes.push(b); return b; };
for (const z of zones) { const q = z.path.map(P), xs = q.map(p => p.x), ys = q.map(p => p.y);
  // 이름은 구역 안에서 테두리와 가장 먼 자리에 둔다(ㄷ자 구역 대비)
  const inside = (x,y) => q.reduce((v,p,i) => { const r = q[(i+1)%q.length]; return (p.y>y)!==(r.y>y) && x < (r.x-p.x)*(y-p.y)/(r.y-p.y)+p.x ? !v : v; }, false);
  let best = [-1]; for (let x=Math.min(...xs); x<Math.max(...xs); x+=8) for (let y=Math.min(...ys); y<Math.max(...ys); y+=8) if (inside(x,y)) {
    const d = Math.min(...q.map((p,i) => { const r = q[(i+1)%q.length], vx=r.x-p.x, vy=r.y-p.y, t=Math.max(0,Math.min(1,((x-p.x)*vx+(y-p.y)*vy)/(vx*vx+vy*vy||1))); return Math.hypot(p.x+t*vx-x, p.y+t*vy-y); })); if (d > best[0]) best = [d,x,y]; }
  // 그 높이에서 구역의 왼쪽·오른쪽 끝을 재서 가운데에 놓고, 넘치면 글자를 줄인다
  let x0 = best[1], x1 = best[1]; for (const dy of [-18,0,18]) { let a = best[1], b = best[1]; while (inside(a-4,best[2]+dy)) a -= 4; while (inside(b+4,best[2]+dy)) b += 4; x0 = dy === -18 ? a : Math.max(x0,a); x1 = dy === -18 ? b : Math.min(x1,b); }
  label(z.name, 'z', (w,h) => [(x0+x1)/2-w/2, best[2]-h/2]); const e = o.lastElementChild; let f = 46;
  while (e.offsetWidth > x1-x0-30 && f > 34) e.style.fontSize = --f + 'px';
  if (e.offsetWidth > x1-x0+60) bad.push(z.name + ' 구역이 너무 작음(padding을 줄여 크게)');
  e.style.left = (x0+x1-e.offsetWidth)/2 + 'px'; e.style.top = best[2]-e.offsetHeight/2 + 'px'; }
for (const p of points) { const q = P(p.at), G = 34, side = p.side || 'bottom';
  g += '<circle cx="'+q.x+'" cy="'+q.y+'" r="'+(p.hot?24:15)+'" fill="'+Y+'" stroke="#111" stroke-width="5"/>';
  const b = label(p.name, '', (w,h) => [side==='right'?q.x+G:side==='left'?q.x-G-w:q.x-w/2+(p.dx||0), side==='top'?q.y-G-h:side==='bottom'?q.y+G:q.y-h/2+(p.dy||0)]);
  if (b.y < 330) bad.push(p.name + ' 이름이 제목에 닿음'); }
o.insertAdjacentHTML('afterbegin', '<svg width="1080" height="1080">'+g+'</svg>');
const t = document.createElement('div'); t.id = 't';
for (const x of c.title) { const d = document.createElement('div'); x.split('*').forEach((v,i) => { const e = document.createElement(i%2 ? 'i' : 'span'); e.textContent = v; d.append(e); }); t.append(d); }
o.append(t); let f = 112; while (t.offsetWidth > 968 && f > 80) t.style.fontSize = --f + 'px';
if (t.offsetWidth > 968) bad.push('제목이 너무 길어 글자가 작아짐');
const why = []; if (zones.length) why.push('구역 테두리는 고시 도면을 옮긴 대략적인 모양'); if (lines.length) why.push(lines.some(l => l.status === '확정 전') ? '선은 대략적인 방향, 역 자리 미정' : '선은 대략적인 방향');
const cr = document.createElement('div'); cr.id = 'c'; cr.textContent = why.concat('지도 © OpenStreetMap · OpenMapTiles').join(' · '); o.append(cr);
if (cr.offsetWidth > 1050) cr.style.fontSize = 21 * 1040 / cr.offsetWidth + 'px';
const seg = lines.flatMap(l => { const q = l.path.map(P); return q.slice(1).flatMap((r,k) => Array.from({length:60}, (_,i) => ({x:q[k].x+(r.x-q[k].x)*i/59, y:q[k].y+(r.y-q[k].y)*i/59}))); }).concat(points.map(p => P(p.at)));
boxes.forEach((a,i) => { if (a.x<8 || a.x+a.w>1072 || a.y+a.h>1030) bad.push(a.n+' 이름이 밖으로 나감');
  boxes.slice(i+1).forEach(b => { if (a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h) bad.push(a.n+'·'+b.n+' 이름이 겹침'); });
  if (seg.some(q => q.x>a.x && q.x<a.x+a.w && q.y>a.y+6 && q.y<a.y+a.h-6)) bad.push(a.n+' 이름이 선을 가림'); });
window.done = {bad};
}
</script>`;

async function main() {
  const [a, out, z, refOut] = process.argv.slice(2);
  if (a === '--find' && out) return find(out);
  if (!a || !out) die('실행: node tools/map_thumb.js 설정.json 나올그림.jpg');
  let conf, b = out;
  if (a === '--ref') { const [la, lo] = b.split(',').map(Number); conf = { ref: [la, lo, +z] }; b = refOut; if (!(la && lo && +z && b)) die('실행: --ref 위도,경도 15.6 ref.jpg'); }
  else { conf = JSON.parse(fs.readFileSync(a, 'utf8')); check(conf); }
  const root = libs(), { chromium } = require('playwright');
  const TYPES = { '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css' };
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
      if (errs.length || Date.now() - st > 50000) die('지도를 못 그림(한 번 더 해 보고 안 되면 공식 그림을 썸네일로): ' + (errs.join(' / ') || '50초 넘음'));
      await pg.waitForTimeout(150);
    }
    let q = 90; do await pg.screenshot({ path: b, type: 'jpeg', quality: q }); while (fs.statSync(b).size > 300e3 && (q -= 5) >= 60);
    if (d.bad.length) die(d.bad.join(', ') + ' → side·dx·dy·padding을 고칠 것(그림은 남겨 둠)');
    if (!d.bounds) { // gate.py가 '지금 설정으로 만든 그림인지' 보는 표시
      const pts = [...(conf.points || []).map(x => x.at), ...[...(conf.lines || []), ...(conf.zones || [])].flatMap(x => x.path)];
      const key = [...conf.title, ...[...(conf.points || []), ...(conf.zones || [])].map(x => x.name || ''), ...pts.map(q => q.map(v => v.toFixed(5)).join(','))].join('|');
      fs.appendFileSync(b, 'MAPKEY:' + require('crypto').createHash('sha1').update(key).digest('hex'));
    }
    if (d.bounds) fs.writeFileSync(b.replace(/\.\w+$/, '.json'), JSON.stringify({ bounds: d.bounds, size: SIZE }));
    console.log(`만듦: ${b} (${Math.round(fs.statSync(b).size / 1024)}KB)`);
  } finally { await br.close(); srv.close(); }
}
main().catch(e => die(e.message));
