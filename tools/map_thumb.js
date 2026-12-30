#!/usr/bin/env node
/* [서울 블로그 전용, 민솜 글이면 멈춤] 지도 썸네일: 검은 실제 지도 위에 철도·도로 노선이나 재개발·재건축 구역을 노랑으로 그린다 (2026-12-25 민국 확정)

  바탕 지도: OpenFreeMap(상업 이용 허용) = OpenStreetMap 자료(ODbL, 출처를 적으면 상업 이용 가능).
  출처 글자는 이용 조건이라 항상 들어간다. 네이버·카카오·구글 지도 캡처는 쓰지 않는다.

실행(저장소 맨 위에서):
    NODE_PATH=$(npm root -g) node tools/map_thumb.js 글폴더/지도.json 글폴더/00.jpg
    node tools/map_thumb.js --find "판교역"                       # 좌표 찾기
    NODE_PATH=$(npm root -g) node tools/map_thumb.js --ref 37.535,127.060 15.6 ref.jpg   # 길 이름이 나오는 바탕(구역 도면 맞춤, 이름표 자리 확인)

지도.json (좌표는 [위도, 경도]):
    {
      "tag": "12월 22일 신규 사업 반영",            // 맨 위 노란 알림표: 지금 단계나 새 소식. 16자 안쪽
      "title": "경기남부광역철도",                  // 큰 제목 한 줄: 검색어가 되는 노선·구역 이름. 13자 안쪽
      "sub": "종합운동장~봉담 *50.7km*",            // 간략한 설명 한 줄, *별표* 안이 노랑. 22자 안쪽
      "lines": [{"path": [[37.51,127.07],[37.22,126.94]], "status": "확정 전"}],   // 확정 전(역 자리 미정)·착공 전·공사 중 = 점선, 운행 중 = 실선
      "points": [{"at":[37.51,127.07], "name":"종합운동장", "side":"left", "end":true}],   // 역·나들목 6개까지. end = 시작·끝(크고 노란 칸). points만 써도 됨(여러 곳의 위치 지도)
      "zones": [ map_zone.py가 만든 구역.json 내용 ],                     // path·name·area_m2·src가 다 있어야 함
                                                                        // 도면이 아니라 법령·기준의 거리로 계산한 범위(공항 반경 등)면 "calc": true → 맨 아래 설명이 그렇게 바뀜
      "marks": [{"at":[37.532,127.053], "name":"한강", "water":true}],  // 위치를 알려 줄 강·다리·큰길 3개까지. --ref 그림으로 자리를 확인
      "note": "노선과 길이는 지자체 건의안",          // 확정이 아닌 숫자를 썼을 때 맨 아래에 덧붙임
      "padding": {"left":330}                      // 이름이 겹칠 때만. side(left·right·top·bottom), dx, dy로도 옮김
    }
  tag·title·sub의 숫자와 구역 이름은 원고.txt에 있어야 gate.py를 통과한다.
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

const STATUS = ['확정 전', '착공 전', '공사 중', '운행 중'];
function check(c) {
  const L = c.lines || [], Z = c.zones || [], P = c.points || [], K = c.marks || [];
  for (const [k, max] of [['tag', 18], ['title', 14], ['sub', 24]]) {
    if (typeof c[k] !== 'string' || !c[k].trim()) die(k + ' 한 줄이 있어야 함');
    if ([...c[k].replace(/\*/g, '')].length > max) die(`${k}이(가) ${max}자를 넘음(작은 칸에서 안 읽힘): ${c[k]}`);
  }
  if (K.length > 3) die('marks는 3개까지');
  if (!L.length && !Z.length && !P.length) die('lines·zones·points 중 하나는 있어야 함');
  if (P.length > 6) die('points는 6개까지');
  for (const l of L) if (!STATUS.includes(l.status)) die('lines의 status는 ' + STATUS.join('·') + ' 중 하나');
  for (const [a, b] of [...P.map(p => p.at), ...K.map(p => p.at), ...L.flatMap(l => l.path), ...Z.flatMap(z => z.path)])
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
  if (!fs.existsSync(path.join(dir, 'node_modules/pretendard'))) {
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('npm', ['i', '--silent', '--prefix', dir, 'maplibre-gl@6.23.1', 'pretendard@1.3.9'], { stdio: 'inherit' });
  }
  return path.join(dir, 'node_modules');
}

const PAGE = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:P;font-weight:600;src:url(/pretendard/dist/web/static/woff2/Pretendard-SemiBold.woff2)}
@font-face{font-family:P;font-weight:800;src:url(/pretendard/dist/web/static/woff2/Pretendard-ExtraBold.woff2)}
@font-face{font-family:P;font-weight:900;src:url(/pretendard/dist/web/static/woff2/Pretendard-Black.woff2)}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1080px;position:relative;overflow:hidden;white-space:nowrap;font-family:P;font-weight:800;text-align:center;background:#131313;color:#fff}
#m{position:absolute!important}#m,#o{position:absolute;left:0;top:352px;width:1080px;height:728px}.ref #m{top:0;height:1080px}svg{position:absolute;inset:0;overflow:visible}
#t{position:absolute;left:0;right:0;top:30px}#g{display:inline-block;background:#ffd21f;color:#131313;font:800 38px/1 P;padding:12px 30px 14px;border-radius:40px}
#h{display:inline-block;font:900 138px/130px P;letter-spacing:-.05em;margin-top:20px}#s{display:flex;align-items:center;gap:26px;margin:18px 56px 0;font:800 50px/1 P;letter-spacing:-.02em}
#s:before,#s:after{content:"";flex:1;min-width:30px;height:5px;background:#ffd21f}#s b{color:#ffd21f;font-weight:900}
.l{position:absolute;font:800 46px/1 P;letter-spacing:-.02em;padding:11px 20px 13px;border-radius:8px;background:#131313;color:#fff;border:4px solid #ffd21f}
.l.e{font:900 62px/1 P;padding:14px 24px 17px;background:#ffd21f;color:#131313}.l.z{font:900 50px/1 P;padding:11px 18px 14px;background:#ffd21f;color:#131313}
.l.k{font-size:36px;padding:9px 15px 11px;border:3px solid #8a8a8a;color:#eee}.l.w{font-size:38px;padding:0;border:0;background:none;color:#8fb0c4;letter-spacing:.25em}
#c{position:absolute;left:0;right:0;bottom:0;padding:11px 0 12px;background:#131313;color:#ddd;font:600 19px/1 P}
</style><div id=m></div><div id=o></div>
<script type=module>
import * as M from '/maplibre-gl/dist/maplibre-gl.mjs';
const c = await (await fetch('/config')).json(), $ = i => document.getElementById(i), Y = '#ffd21f', K = '#131313', H = 728;
const s = await (await fetch('https://tiles.openfreemap.org/styles/' + (c.ref ? 'bright' : 'positron'))).json();
const lines = c.lines || [], zones = c.zones || [], points = c.points || [], marks = c.marks || [];
await Promise.all([600,800,900].map(w => document.fonts.load(w + ' 20px P', '가')));
// 활주로·비행장은 군공항이 드러나므로 그리지 않는다. 배경 지명은 역 이름과 헷갈려서 뺀다(민국 지적)
s.layers = s.layers.filter(l => l['source-layer'] !== 'aeroway' && (l.type !== 'symbol' || c.ref && (l['source-layer'] === 'place' || /highway-name|water/.test(l.id))));
if (c.ref) { document.body.className = 'ref'; for (const l of s.layers) if (l.type === 'symbol') { l.layout = {...l.layout, 'text-field':['coalesce',['get','name:ko'],['get','name']], 'text-size':16, 'text-padding':4}; delete l.layout['icon-image']; l.paint = {'text-color':'#333','text-halo-color':'#fff','text-halo-width':2}; } }
else s.layers = s.layers.filter(l => !/boundary|path|hatching|shaded/.test(l.id) && (zones.length || !/building|service|minor/.test(l.id))).map(l => { const x = l['source-layer'], p = l.paint = {...l.paint};
  if (l.type === 'background') p['background-color'] = '#1b1b1b';
  else if (l.type === 'fill') { p['fill-color'] = x === 'water' ? '#33404a' : x === 'building' ? '#242424' : /park|landcover/.test(x) ? '#20241f' : '#1b1b1b'; delete p['fill-pattern']; delete p['fill-outline-color']; p['fill-opacity'] = 1; }
  else if (l.type === 'line') { p['line-color'] = x === 'waterway' ? '#33404a' : /rail/.test(l.id) ? '#2c2c2c' : /casing/.test(l.id) ? '#1b1b1b' : /motorway|major/.test(l.id) ? (zones.length ? '#585858' : '#454545') : zones.length ? '#3b3b3b' : '#303030'; p['line-opacity'] = 1; }
  return l; });
const opt = {container:'m',style:s,interactive:false,attributionControl:false,fadeDuration:0,localIdeographFontFamily:'P',canvasContextAttributes:{preserveDrawingBuffer:true}};
if (c.ref) Object.assign(opt, {center:[c.ref[1], c.ref[0]], zoom:c.ref[2]});
else { const bb = new M.LngLatBounds(); [...points.map(p => p.at), ...lines.flatMap(l => l.path), ...zones.flatMap(z => z.path)].forEach(([a,b]) => bb.extend([b,a]));
  Object.assign(opt, {bounds:bb, fitBoundsOptions:{maxZoom:16.5, padding:Object.assign(lines.length ? {top:75,bottom:125,left:300,right:270} : {top:60,bottom:110,left:200,right:200}, c.padding)}}); }
const map = new M.Map(opt); let failed = 0; map.on('error', e => { failed++; console.error(String(e.error)); });
await new Promise(r => map.once('idle', r));
if (failed) throw Error('지도 조각을 못 받음 ' + failed + '건');
if (c.ref) { document.body.insertAdjacentHTML('beforeend', '<div id=c>지도 © OpenStreetMap · OpenMapTiles</div>'); window.done = {bad:[], bounds:map.getBounds().toArray()}; }
else {
const P = ([a,b]) => map.project([b,a]), o = $('o'), boxes = [], bad = [], seg = []; let g = '';
for (const z of zones) { const d = z.path.map(P).map(p => p.x + ',' + p.y).join(' '); g += '<polygon points="'+d+'" fill="'+Y+'" fill-opacity=".34" stroke="'+K+'" stroke-width="22" stroke-linejoin="round"/><polygon points="'+d+'" fill="none" stroke="'+Y+'" stroke-width="11" stroke-linejoin="round"/>'; }
for (const l of lines) { const q = l.path.map(P); let d = 'M' + q[0].x + ',' + q[0].y;
  for (let i=0; i<q.length-1; i++) { const a = q[i-1]||q[i], b = q[i], e = q[i+1], f = q[i+2]||e, u = [b.x+(e.x-a.x)/6, b.y+(e.y-a.y)/6], v = [e.x-(f.x-b.x)/6, e.y-(f.y-b.y)/6];
    d += 'C' + [u, v, [e.x,e.y]].map(w => w.join(',')).join(' ');
    for (let t=0; t<=1; t+=.02) { const w = 1-t; seg.push({x:w*w*w*b.x+3*w*w*t*u[0]+3*w*t*t*v[0]+t*t*t*e.x, y:w*w*w*b.y+3*w*w*t*u[1]+3*w*t*t*v[1]+t*t*t*e.y}); } }
  g += '<path d="'+d+'" fill="none" stroke="'+K+'" stroke-width="34"/><path d="'+d+'" fill="none" stroke="'+Y+'" stroke-width="20" '+(l.status === '운행 중' ? '' : 'stroke-dasharray="38 8"')+'/>'; }
const label = (text, cls, place) => { const e = document.createElement('div'); e.className = 'l ' + cls; e.textContent = text; o.append(e); const w = e.offsetWidth, h = e.offsetHeight, [x,y] = place(w,h); e.style.left = x+'px'; e.style.top = y+'px'; boxes.push({n:text,x,y,w,h,z:cls==='z'}); return e; };
for (const z of zones) { const q = z.path.map(P), xs = q.map(p => p.x), ys = q.map(p => p.y);
  // 이름은 구역 안에서 테두리와 가장 먼 높이의 가운데에 둔다(ㄷ자 구역 대비)
  const inside = (x,y) => q.reduce((v,p,i) => { const r = q[(i+1)%q.length]; return (p.y>y)!==(r.y>y) && x < (r.x-p.x)*(y-p.y)/(r.y-p.y)+p.x ? !v : v; }, false);
  let best = [-1]; for (let x=Math.min(...xs); x<Math.max(...xs); x+=8) for (let y=Math.min(...ys); y<Math.max(...ys); y+=8) if (inside(x,y)) {
    const d = Math.min(...q.map((p,i) => { const r = q[(i+1)%q.length], vx=r.x-p.x, vy=r.y-p.y, t=Math.max(0,Math.min(1,((x-p.x)*vx+(y-p.y)*vy)/(vx*vx+vy*vy||1))); return Math.hypot(p.x+t*vx-x, p.y+t*vy-y); })); if (d > best[0]) best = [d,x,y]; }
  let x0 = -1e9, x1 = 1e9; for (const dy of [-26,0,26]) { let a = best[1], b = a; while (inside(a-4,best[2]+dy)) a -= 4; while (inside(b+4,best[2]+dy)) b += 4; x0 = Math.max(x0,a); x1 = Math.min(x1,b); }
  const e = label(z.name, 'z', (w,h) => [0,0]), bx = boxes[boxes.length-1]; let f = 50; while (e.offsetWidth > x1-x0-34 && f > 38) e.style.fontSize = --f + 'px';
  Object.assign(bx, {w:e.offsetWidth, h:e.offsetHeight, x:(x0+x1-e.offsetWidth)/2+(z.dx||0), y:best[2]-e.offsetHeight/2+(z.dy||0)}); e.style.left = bx.x+'px'; e.style.top = bx.y+'px'; }
for (const p of points) { const q = P(p.at), G = p.end ? 44 : 42, side = p.side || 'right'; seg.push(q);
  g += p.end ? '<circle cx="'+q.x+'" cy="'+q.y+'" r="29" fill="'+K+'"/><circle cx="'+q.x+'" cy="'+q.y+'" r="23" fill="'+Y+'"/><circle cx="'+q.x+'" cy="'+q.y+'" r="10" fill="'+K+'"/>' : '<circle cx="'+q.x+'" cy="'+q.y+'" r="19" fill="'+K+'" stroke="'+Y+'" stroke-width="9"/>';
  label(p.name, p.end ? 'e' : '', (w,h) => [(side==='right'?q.x+G:side==='left'?q.x-G-w:q.x-w/2)+(p.dx||0), (side==='top'?q.y-G-h:side==='bottom'?q.y+G:q.y-h/2)+(p.dy||0)]); }
for (const p of marks) { const q = P(p.at); label(p.name, p.water ? 'k w' : 'k', (w,h) => [q.x-w/2, q.y-h/2]); }
o.insertAdjacentHTML('afterbegin', '<svg width="1080" height="'+H+'">'+g+'</svg>');
const t = document.createElement('div'); t.id = 't'; t.innerHTML = '<span id=g></span><br><span id=h></span><div id=s><span id=x></span></div>'; document.body.append(t);
$('g').textContent = c.tag; $('h').textContent = c.title;
c.sub.split('*').forEach((v,i) => { const e = document.createElement(i%2 ? 'b' : 'span'); e.textContent = v; e.style.whiteSpace = 'pre'; $('x').append(e); });
let f = 138; while ($('h').offsetWidth > 968 && f > 84) $('h').style.fontSize = --f + 'px'; if ($('h').offsetWidth > 968) bad.push('제목이 너무 김');
f = 50; while ($('x').offsetWidth > 850 && f > 40) $('s').style.fontSize = --f + 'px'; if ($('x').offsetWidth > 850) bad.push('설명이 너무 김');
const why = [c.note, zones.length ? (zones.every(z => z.calc) ? '테두리는 규정에 적힌 거리로 계산한 대략적인 범위' : zones.every(z => /고시/.test(z.src)) ? '구역 테두리는 고시 도면을 옮긴 대략적인 모양' : '구역 테두리는 공식 도면을 옮긴 대략적인 모양') : '', lines.length ? (lines.some(l => l.status === '확정 전') ? '선은 대략적인 방향, 역 자리 미정' : '선은 대략적인 방향') : '', !lines.length && !zones.length ? '점은 대략적인 위치' : ''].filter(Boolean);
const cr = document.createElement('div'); cr.id = 'c'; cr.innerHTML = '<span></span>'; cr.firstChild.textContent = why.concat('지도 © OpenStreetMap · OpenMapTiles').join(' · '); document.body.append(cr);
if (cr.firstChild.offsetWidth > 1050) { cr.style.fontSize = 19*1040/cr.firstChild.offsetWidth + 'px'; if (19*1040/cr.firstChild.offsetWidth < 15) bad.push('note가 너무 김'); }
boxes.forEach((a,i) => { if (a.x<8 || a.x+a.w>1072 || a.y<8 || a.y+a.h>H-48) bad.push(a.n+' 이름이 지도 밖으로 나감');
  boxes.slice(i+1).forEach(b => { if (a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h) bad.push(a.n+'·'+b.n+' 이름이 겹침'); });
  if (seg.some(q => q.x>a.x-8 && q.x<a.x+a.w+8 && q.y>a.y-4 && q.y<a.y+a.h+4)) bad.push(a.n+' 이름이 선을 가림'); });
window.done = {bad};
}
</script>`;

async function main() {
  const [a, out, z, refOut] = process.argv.slice(2);
  if (a === '--find' && out) return find(out);
  if (!a || !out) die('실행: node tools/map_thumb.js 설정.json 나올그림.jpg');
  let conf, b = out;
  if (a === '--ref') { const [la, lo] = b.split(',').map(Number); conf = { ref: [la, lo, +z] }; b = refOut; if (!(la && lo && +z && b)) die('실행: --ref 위도,경도 15.6 ref.jpg'); }
  else {
    // 서울 블로그 전용(2026-12-31 민국). 같은 폴더의 원고가 민솜이면 그리지 않는다
    for (const d of new Set([path.dirname(a), path.dirname(b)])) {
      const w = path.join(d, '원고.txt');
      if (fs.existsSync(w) && !/^한눈에 보기/m.test(fs.readFileSync(w, 'utf8'))) die('민솜 글에는 검은 지도 썸네일을 쓰지 않음(서울 전용). 공식 그림이나 문서 표지, 아파트 글은 실거래 도표');
    }
    conf = JSON.parse(fs.readFileSync(a, 'utf8')); check(conf);
  }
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
      const named = ['points', 'marks', 'zones'].flatMap(x => conf[x] || []);
      const pts = [...named.filter(x => x.at).map(x => x.at), ...[...(conf.lines || []), ...(conf.zones || [])].flatMap(x => x.path)];
      const key = [conf.tag, conf.title, conf.sub, conf.note || '', ...named.map(x => x.name), ...(conf.lines || []).map(x => x.status), ...pts.map(q => q.map(v => v.toFixed(5)).join(','))].join('|');
      fs.appendFileSync(b, 'MAPKEY:' + require('crypto').createHash('sha1').update(key).digest('hex'));
    }
    if (d.bounds) fs.writeFileSync(b.replace(/\.\w+$/, '.json'), JSON.stringify({ bounds: d.bounds, size: SIZE }));
    console.log(`만듦: ${b} (${Math.round(fs.statSync(b).size / 1024)}KB)`);
  } finally { await br.close(); srv.close(); }
}
main().catch(e => die(e.message));
