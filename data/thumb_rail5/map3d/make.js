#!/usr/bin/env node
/* 5차 국가철도망 확정 특집 입체 지도 썸네일 (2026-12-30 민국: "5번 입체지도처럼 세련된 것". 이 특집에만 쓴다)

실행(저장소 맨 위에서):
    NODE_PATH=$(npm root -g) node data/thumb_rail5/map3d/make.js 시안 글 글폴더/00.jpg     예) m3 dongtan 00.jpg
      시안 = m1~m5(민솜) s1~s5(서울)
      글   = 민솜: all dongtan suwon ggsouth / 서울: seoul gtxd southwest northeast gtxe
    NODE_PATH=$(npm root -g) node data/thumb_rail5/map3d/make.js --all 임시폴더 [시안,시안]
노선은 끝점과 지나는 곳을 이은 대략의 방향이라 점선으로 그린다. 전국 지도에는 75개 중 일부만 그렸다. 동탄 경계는 대략이다.
지도 자료: 행정구역 경계 통계청 2018, 한강 OpenStreetMap(ODbL). 글꼴 Pretendard(OFL).
지시.txt 출처 줄: 사진: 00.jpg | 0-1 | 출처: 직접 만든 특집 지도(통계청·OpenStreetMap 자료, 노선은 대략적인 방향)
*/
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const GEO = JSON.parse(fs.readFileSync(path.join(__dirname, 'geo.json'), 'utf8'));
const FONT = fs.readFileSync(path.join(__dirname, 'fonts/pre900.woff2')).toString('base64');
function three() { const d = path.join(os.homedir(), '.cache', 'map3d'), f = path.join(d, 'node_modules/three/build/three.module.min.js'); if (!fs.existsSync(f)) { fs.mkdirSync(d, { recursive: true }); execFileSync('npm', ['i', '--silent', '--prefix', d, 'three@0.170.0'], { stdio: 'inherit' }); } return fs.readFileSync(f); }

const K = {
  all: { big: '전국 75개', a: '#ffd84a', b: '#f59a00', c: '#b45a00', d: '#2a1600' },
  dongtan: { big: '동탄', a: '#5cc8ff', b: '#1f6bff', c: '#0b36b8', d: '#061238' },
  suwon: { big: '수원', a: '#5fe6a6', b: '#00a86b', c: '#00663f', d: '#03281b' },
  ggsouth: { big: '경기 남부', a: '#ff9d7a', b: '#f0356b', c: '#9c0f4a', d: '#360518' },
  seoul: { big: '서울 전체', area: '확정 노선 한눈에', a: '#ffe06a', b: '#f7a900', c: '#9a5b00', d: '#241600', t: '#a86400' },
  gtxd: { big: 'GTX-D', area: '강남·송파·강동', a: '#ff9a8a', b: '#f23a55', c: '#8f0f35', d: '#33050f' },
  southwest: { big: '2호선 연장', area: '양천·구로·강서', a: '#6fe8b0', b: '#0fa86c', c: '#046041', d: '#03281b' },
  northeast: { big: '6호선·청량리', area: '확정 노선 한눈에', a: '#ffc07a', b: '#ee7414', c: '#8a3d00', d: '#301400', t: '#c95200' },
  gtxe: { big: 'GTX-E', area: '은평·마포·성북', a: '#7fc0ff', b: '#2272ff', c: '#0b37a8', d: '#061238' },
};
const MK = ['all', 'dongtan', 'suwon', 'ggsouth'], SK = ['seoul', 'gtxd', 'southwest', 'northeast', 'gtxe'];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (p, q, t) => '#' + hex(p).map((v, i) => Math.round(v + (hex(q)[i] - v) * t).toString(16).padStart(2, '0')).join('');
// 시안마다 장면(style)·색·글자 자리. pos: top(글자 위) 또는 bottom(글자 아래)
const V = {
  m1: k => ({ style: 'night', bg: mix('#050914', k.b, .07), slab: mix('#26345a', k.b, .1), pos: 'top', tc: '#ffffff', ac: k.a, shade: 1 }),
  m2: k => ({ style: 'clay', bg: '#e9eef6', pos: 'top', tc: '#0f1728', ac: k.b, river: '#a9dcff' }),
  m3: k => ({ style: 'tile', bg: k.big[0] === '전' ? '#e08700' : mix(k.a, k.b, .7), az: 32, pos: 'top', tc: '#ffffff', ac: '#ffffff', flat: 1 }),
  m4: k => ({ style: 'pillars', bg: mix(k.d, '#05070f', .35), lo2: mix(k.d, k.c, .55), hi2: k.a, pos: 'top', tc: '#ffffff', ac: k.a, shade: 1 }),
  m5: k => ({ style: 'steps', bg: mix(k.a, '#ffffff', .72), lo2: mix(k.a, '#ffffff', .55), hi2: k.b, line: '#ffffff', pinc: k.d, pos: 'top', tc: k.d, ac: k.c }),
  s1: k => ({ style: 'lux', bg: '#0b0b0d', slab: '#26272d', river: '#16283c', hi2: '#6a5518', line: '#ffc400', pos: 'top', tc: '#ffffff', ac: '#ffd21f', shade: 1, a: '#ffd21f', b: '#ffc400', d: '#15110a' }),
  s2: k => ({ style: 'clay', bg: '#eef2f7', river: '#38a9f5', pos: 'bottom', tc: '#0f1728', ac: k.t || k.b }),
  s3: k => ({ style: 'city', bg: '#070b1a', lo2: '#2a3560', hi2: mix(k.a, '#ffffff', .25), river: '#0e3f7e', line: k.a, pos: 'top', tc: '#ffffff', ac: k.a, shade: 1 }),
  s4: k => ({ style: 'rise', bg: k.t || k.b, slab: mix(k.t || k.b, '#ffffff', .22), river: mix(k.c, k.b, .25), line: '#ffffff', a: mix(k.a, '#ffffff', .55), b: mix(k.a, '#ffffff', .1), pos: 'bottom', tc: '#ffffff', ac: '#ffffff' }),
  s5: k => ({ style: 'tile', city: 1, bg: mix(k.a, '#ffffff', .72), az: -30, pos: 'bottom', tc: k.d, ac: k.t || k.b, flat: 1 }),
};
function conf(n, key) {
  const k = K[key], v = { key, a: k.a, b: k.b, c: k.c, d: k.d, ...V[n](k) }, bot = v.pos === 'bottom', se = SK.includes(key);
  v.N = +process.env.N || 24; v.shift = bot ? -.17 : se ? .2 : .16; v.dist = { all: 23, dongtan: 16, suwon: 15, ggsouth: 23 }[key] || 16.5;
  if (key === 'all') { v.shift = .15; v.lz = -.3; }
  if (v.style === 'tile') { v.dist = 36; v.shift = bot ? -.215 : .185; v.lz = 0; }
  if (v.pos === 'top' && ['dongtan', 'suwon'].includes(key) && v.style !== 'tile') v.shift = .2;
  return v;
}
function html(n, key, v) {
  const k = K[key], bot = v.pos === 'bottom', se = !!k.area, dark = v.tc === '#ffffff';
  const chip = (t, s = 66) => `<span style="display:inline-block;font-size:${s}px;line-height:1;letter-spacing:-.045em;padding:${s * .22}px ${s * .42}px ${s * .27}px;border-radius:99px;background:${dark ? (v.ac === '#ffffff' ? '#fff' : v.ac) : v.ac};color:${dark ? k.d : '#fff'}">${t}</span>`;
  const badge = se ? chip('5차 국가철도망 확정 특집') : `<span style="font-size:80px;line-height:1;letter-spacing:-.05em;color:${v.tc};vertical-align:middle">5차 국가철도망 확정</span><span style="vertical-align:middle;margin-left:20px">${chip('특집', 66)}</span>`;
  const sh = dark ? `filter:drop-shadow(0 6px 16px ${mix(v.bg, '#000000', .5)}aa)` : '';
  const area = se ? `<div class="fit" data-w="760" data-h="96" style="height:112px;color:${v.ac};${sh}">${k.area}</div>` : '';
  const big = `<div class="fit" data-w="${se ? 940 : 900}" data-h="${key.length && k.big.length <= 2 ? 330 : 250}" style="color:${v.tc};${sh}">${k.big}</div>`;
  const grad = v.flat ? 'none' : v.shade ? `linear-gradient(${bot ? 0 : 180}deg,${v.bg} ${bot ? 14 : 16}%,${v.bg}${se ? 'e6 41%' : 'cc 32%'},${v.bg}00 ${se ? 56 : 50}%)` : `linear-gradient(${bot ? 0 : 180}deg,${v.bg}f2 12%,${v.bg}99 34%,${v.bg}00 50%)`;
  return `<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"http://x.test/three.js"}}</script><style>@font-face{font-family:P;font-weight:900;src:url(data:font/woff2;base64,${FONT})}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1080px;position:relative;overflow:hidden;font:900 60px P;white-space:nowrap;text-align:center;background:${v.bg}}canvas,.g{position:absolute;inset:0}.t{position:absolute;left:0;right:0;${bot ? 'bottom:44px' : 'top:48px'}}
.fit{display:flex;justify-content:center;align-items:center;letter-spacing:-.05em;line-height:1}</style>
<canvas id="c" width="1080" height="1080"></canvas><div class="g" style="background:${grad}"></div><div class="t"><div>${badge}</div><div style="height:${se ? 22 : 18}px"></div>${big}${se ? '<div style="height:10px"></div>' : ''}${area}</div>
<script>window.G=${JSON.stringify(GEO[key])};window.C=${JSON.stringify(v)}</script><script type="module" src="http://x.test/scene.js"></script>`;
}
async function shot(b, n, key, out) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } }), v = conf(n, key), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  await p.route('http://x.test/**', r => { const u = r.request().url(), js = b2 => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: b2 }); return u.endsWith('three.js') ? js(THREE) : u.endsWith('scene.js') ? js(fs.readFileSync(path.join(__dirname, 'scene.js'))) : r.fulfill({ contentType: 'text/html', body: html(n, key, v) }); });
  await p.goto('http://x.test/', { timeout: 150000 });
  await p.waitForFunction('window.done', null, { timeout: 150000 }).catch(e => { throw new Error(`${n} ${key}: ${err.join(' / ') || e.message}`); });
  await p.evaluate(async () => { await document.fonts.load('900 50px P', '동탄'); for (const f of document.querySelectorAll('.fit')) { f.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(f); f.style.fontSize = Math.min(f.dataset.w / r.getBoundingClientRect().width * 100, f.dataset.h / .9) + 'px'; if (!f.style.height) f.style.height = f.dataset.h + 'px'; } });
  await p.waitForTimeout(100); await p.screenshot({ path: out, type: 'jpeg', quality: 90 }); await p.close();
}
let THREE;
(async () => {
  const [n, k, o] = process.argv.slice(2), jobs = [];
  if (n === '--all') { fs.mkdirSync(k, { recursive: true }); for (const q of o ? o.split(',') : Object.keys(V)) for (const g of (q[0] === 'm' ? MK : SK).filter(g => !process.env.ONLY || process.env.ONLY.includes(g))) jobs.push([q, g, path.join(k, `${q}-${g}.jpg`)]); }
  else if (V[n] && (n[0] === 'm' ? MK : SK).includes(k) && o) jobs.push([n, k, o]);
  else { console.error('쓰는 법: make.js m1~m5|s1~s5 글 나갈파일.jpg'); process.exit(1); }
  THREE = three();
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0; await Promise.all([1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); await shot(b, ...j).catch(e => { bad++; console.error('멈춤:', e.message); }); } }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
