#!/usr/bin/env node
/* 5차 국가철도망 확정 특집(서울 5편) 썸네일 시안 도구 (2026-12-30). 이 특집에만 쓴다.
   실행(저장소 맨 위에서):
     NODE_PATH=$(npm root -g) node data/thumb_rail5/seoul/make.js 시안번호 글 나올그림.jpg     예) 3 gtxd 00.jpg
     NODE_PATH=$(npm root -g) node data/thumb_rail5/seoul/make.js --all [1,2]                 시안(번호를 적으면 그것만) × 5편을 다시 만듦, --sheet는 모음 그림만
     NODE_PATH=$(npm root -g) node data/thumb_rail5/seoul/make.js --bg                        1·2번 바탕 지도를 다시 받음
   글: seoul(전체) gtxd(강남·송파·강동) southwest(양천·구로·강서) northeast(중랑·동대문·성동) gtxe(은평·마포·성북)
   글자 칸이 그림 밖으로 나가거나 서로 겹치면 멈춘다. 노선은 대략적인 방향이고 역은 찍지 않는다. */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const DIR = __dirname, S = 1080, CACHE = path.join(os.homedir(), '.cache', 'map_thumb');
const die = m => { console.error('멈춤: ' + m); process.exit(1); };
const BADGE = '5차 국가철도망 확정 특집';

// 노선의 대략적인 방향 [위도, 경도]
const R = {
  D: [[37.50, 126.70], [37.53, 126.79], [37.478, 126.882], [37.484, 126.929], [37.477, 126.981], [37.498, 127.028], [37.509, 127.063], [37.513, 127.1], [37.535, 127.14], [37.515, 127.205]],
  Dw: [[37.509, 127.063], [37.487, 127.101], [37.432, 127.129], [37.36, 127.2]],
  E: [[37.54, 126.70], [37.55, 126.8], [37.577, 126.9], [37.614, 126.93], [37.611, 126.976], [37.603, 127.013], [37.623, 127.061], [37.613, 127.103], [37.632, 127.16], [37.587, 127.209]],
  L2: [[37.5125, 126.866], [37.5318, 126.8466], [37.556, 126.8], [37.6, 126.75], [37.63, 126.71]],
  SG: [[37.449, 126.793], [37.468, 126.812], [37.487, 126.838], [37.503, 126.862], [37.526, 126.875]],
  KS: [[37.42, 126.885], [37.44, 126.85], [37.478, 126.858], [37.505, 126.888]],
  L6: [[37.6128, 127.103], [37.612, 127.14], [37.6, 127.175], [37.586, 127.21]],
  BD: [[37.5613, 127.038], [37.58, 127.047]],
};
// c·z: 지도 가운데와 확대. hue 큰색, hi 밝은 짝, lo 어두운 짝
const A = {
  seoul:     { big: '서울 전체', area: '확정 노선 한눈에', hue: '#FFC61A', hi: '#FFE98A', lo: '#8A5200', ink: '#1B1300', bg2: '#FF7A3D', c: [37.545, 126.975], z: 10.72, lines: ['D', 'Dw', 'E', 'L2', 'SG', 'L6', 'BD'], land: 'n' },
  gtxd:      { big: 'GTX-D', area: '강남·송파·강동', hue: '#FF4B5C', hi: '#FFB3A8', lo: '#7A0E2A', ink: '#fff', bg2: '#8B3DFF', c: [37.507, 127.075], z: 11.55, lines: ['D', 'Dw'], land: 'l' },
  southwest: { big: '2호선 연장', area: '양천·구로·강서', hue: '#17B978', hi: '#9CF5C4', lo: '#064A35', ink: '#fff', bg2: '#0FA3D6', c: [37.523, 126.846], z: 11.55, lines: ['L2', 'SG', 'KS'], land: 'g' },
  northeast: { big: '6호선 연장', area: '중랑·동대문·성동', hue: '#F2811D', hi: '#FFD19A', lo: '#6B2C05', ink: '#fff', bg2: '#D93A7C', c: [37.588, 127.108], z: 11.6, lines: ['L6', 'BD'], land: 't' },
  gtxe:      { big: 'GTX-E', area: '은평·마포·성북', hue: '#2F80FF', hi: '#A9D2FF', lo: '#0B2A70', ink: '#fff', bg2: '#13C4C4', c: [37.606, 126.965], z: 11.4, lines: ['E'], land: 'n' },
};
const KEYS = Object.keys(A);
const NAMES = ['네온 지도', '입체 지도', '지하철 노선도', '역 출구 표지', '한강 야경', '종이 지도', '동그란 노선표', '전광판', '유리와 빛', '땅속 단면'];

// ---------- 지도 계산(웹 메르카토르) ----------
const merc = ([la, lo]) => [(lo + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) / Math.PI) / 2];
const proj = (a, size, cx, cy, k = 1) => { const w = 512 * 2 ** a.z * k, [x0, y0] = merc(a.c); return p => { const [x, y] = merc(p); return [+((x - x0) * w + cx).toFixed(1), +((y - y0) * w + cy).toFixed(1)]; }; };
const curve = q => { let d = 'M' + q[0]; for (let i = 0; i < q.length - 1; i++) { const a = q[i - 1] || q[i], b = q[i], e = q[i + 1], f = q[i + 2] || e; d += `C${b[0] + (e[0] - a[0]) / 6},${b[1] + (e[1] - a[1]) / 6} ${e[0] - (f[0] - b[0]) / 6},${e[1] - (f[1] - b[1]) / 6} ${e}`; } return d; };
const GEO = JSON.parse(fs.readFileSync(path.join(DIR, 'geo.json')));
const poly = (rings, P) => rings.map(r => 'M' + r.map(P).join('L') + 'Z').join('');
const water = P => GEO.water.map(g => poly(g, P)).join('');
const routes = (a, P) => a.lines.map(k => curve(R[k].map(P)));
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const svg = (body, css = '', w = S, h = S) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;${css}">${body}</svg>`;
const T = (cls, text, css, fit) => `<div class="t ${cls}" style="${css}" ${fit ? `data-fit="${fit}"` : ''}>${text}</div>`;
const credit = (color, bg) => `<div class=cr style="color:${color};background:${bg}">선은 대략적인 방향 · 지도 © OpenStreetMap · OpenMapTiles</div>`;

// ---------- 시안 10개 ----------
const V = {
  1(a, k) {
    const P = proj(a, S, 540, 600), d = routes(a, P), p = (w, c, o, f) => d.map(x => `<path d="${x}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${f ? `filter="url(#${f})"` : ''}/>`).join('');
    return `<body style="background:#050608;color:#fff"><img src="bg/${k}.jpg" style="position:absolute;left:-310px;top:-250px;width:1700px;filter:contrast(1.15) brightness(1.1)">
    ${svg(`<defs><filter id=b1 x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter><filter id=b2 x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11"/></filter></defs>` + p(80, '#ff9d00', .5, 'b1') + p(34, '#ffc400', .85, 'b2') + p(21, '#ffd21f', 1) + p(7, '#fffbe0', 1))}
    <div style="position:absolute;inset:0;background:linear-gradient(#050608 0,#050608f2 27%,#05060800 47%,#05060800 72%,#050608ee 88%,#050608 100%)"></div>
    ${T('b', BADGE, 'top:44px;font-size:54px;background:linear-gradient(#ffe25a,#ffc400);color:#111;padding:14px 38px 18px;border-radius:50px')}
    ${T('h', a.big, 'top:150px;font-size:300px;line-height:1.02;color:#fff;text-shadow:0 0 50px #ffb80088', 1000)}
    ${T('a', a.area, 'bottom:58px;font-size:112px;line-height:1.1;color:#ffd21f', 960)}${credit('#c9c9c9', 'none')}`;
  },
  2(a, k) {
    const P = proj(a, S, 850, 850), d = routes(a, P);
    const layer = (z, c, w) => `<div style="position:absolute;inset:0;transform:translateZ(${z}px)">${svg(d.map(x => `<path d="${x}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''), '', 1700, 1700)}</div>`;
    return `<body style="background:linear-gradient(#0a1038 0,#1b1f5e 30%,#0a0d1c 60%);color:#fff">
    <div style="position:absolute;left:0;top:300px;width:1080px;height:640px;background:radial-gradient(closest-side,${a.hue}66,transparent)"></div>
    <div style="position:absolute;left:0;top:0;width:1080px;height:1080px;perspective:1150px;perspective-origin:50% 12%;-webkit-mask:linear-gradient(transparent 36%,#000 52%)"><div style="position:absolute;left:-310px;top:-115px;width:1700px;height:1700px;transform:rotateX(56deg) rotateZ(-9deg);transform-style:preserve-3d">
    <img src="bg/${k}.jpg" style="position:absolute;inset:0;width:1700px;filter:brightness(1.5) saturate(2.4) hue-rotate(12deg)">
    <div style="position:absolute;inset:0;filter:blur(26px);opacity:.9">${svg(d.map(x => `<path d="${x}" fill="none" stroke="${a.hue}" stroke-width="76"/>`).join(''), '', 1700, 1700)}</div>
    ${Array.from({ length: 16 }, (_, i) => layer(4 + i * 3, a.lo, 34)).join('')}${layer(54, a.hue, 34)}${layer(56, a.hi, 13)}</div></div>
    ${T('b', BADGE, 'top:46px;font-size:62px;color:#ffe25a')}
    ${T('h', a.big, `top:128px;font-size:320px;line-height:1.02;background:linear-gradient(#fff 35%,${a.hi});-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 12px 18px #0009)`, 1000)}
    ${T('a', a.area, `bottom:56px;font-size:104px;line-height:1;padding:20px 44px 26px;border-radius:26px;background:${a.hue};color:${a.ink};box-shadow:0 14px 40px #000b`, 900)}${credit('#cfd3ea', 'none')}`;
  },
  3(a, k) {
    const m = { seoul: 'M-40,820H170L400,590V330L640,90H1120', gtxd: 'M-40,300H230L520,590H760L1000,830H1120', southwest: 'M850,1120V820L620,590H420L130,300V-40', northeast: 'M-40,880H250L540,590L800,330H1120', gtxe: 'M-40,700L70,590H1010L1120,480' }[k];
    const o = { seoul: [['M-40,300H230L520,590H760L1000,830H1120', 'gtxd'], ['M850,1120V820L620,590H420L130,300V-40', 'southwest'], ['M-40,700L70,590H1010L1120,480', 'gtxe'], ['M240,1120V900L540,590L860,270V-40', 'northeast']],
      gtxd: [['M190,-40V500L520,830V1120'], ['M880,-40V420L700,600V1120'], ['M-40,870H1120']], southwest: [['M-40,840H400L720,520V-40'], ['M960,-40V640L700,900H-40'], ['M-40,240H1120']],
      northeast: [['M230,-40V480L420,670V1120'], ['M-40,250H620L960,590V1120'], ['M880,-40V1120']], gtxe: [['M300,-40V420L620,740V1120'], ['M820,-40V480L560,740V1120'], ['M-40,250H1120'], ['M-40,880H1120']] }[k];
    const river = { seoul: 'M-60,620L240,820H560L760,1000H1140', gtxd: 'M-60,150H380L560,330H900L1140,110', southwest: 'M-60,90L340,330H700L1140,560', northeast: 'M-60,960H520L760,760V640L1140,300', gtxe: 'M-60,420L330,800H700L1140,1010' }[k];
    const pale = ['#CBD3DF', '#D6DCE6', '#C3CCDA', '#DADFE8'];
    return `<body style="background:linear-gradient(135deg,#fff,#eef2f8);color:#111">${svg(`<path d="${river}" fill="none" stroke="#CDE9FB" stroke-width="150" stroke-linejoin="round"/>` +
      o.map(([d, c], i) => `<path d="${d}" fill="none" stroke="${c ? A[c].hue : pale[i]}" stroke-width="${c ? 40 : 26}" stroke-linejoin="round"/>`).join('') +
      `<path d="${m}" fill="none" stroke="#0003" stroke-width="74" stroke-linejoin="round" transform="translate(0 14)" style="filter:blur(12px)"/><path d="${m}" fill="none" stroke="${a.hue}" stroke-width="72" stroke-linejoin="round"/><path d="${m}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" opacity=".55"/>`)}
    ${T('b', BADGE, 'top:56px;font-size:66px;background:#111;color:#fff;padding:18px 40px 24px;border-radius:60px')}
    <div style="position:absolute;left:34px;right:34px;top:390px;height:400px;border-radius:200px;background:#fff;border:26px solid #111;box-shadow:0 26px 50px #1a254533"></div>
    ${T('h', a.big, 'top:436px;height:308px;line-height:300px;font-size:290px', 850)}
    ${T('a', a.area, `bottom:62px;font-size:112px;line-height:1;background:${a.hue};color:${a.ink};padding:24px 50px 32px;border-radius:90px;box-shadow:0 14px 30px #1a254544`, 880)}`;
  },
  4(a, k) {
    const ang = { seoul: 0, gtxd: 45, southwest: -135, northeast: 90, gtxe: -45 }[k], low = k === 'southwest' || k === 'gtxe', y = low ? 530 : 262, ay = low ? 282 : 762;
    return `<body style="background:radial-gradient(circle at 50% 45%,${a.hue},${a.lo} 85%);color:#fff">
    ${svg(Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 135}H1080M${i * 135} 0V1080" stroke="#000" stroke-opacity=".13" stroke-width="5"/>`).join(''))}
    <div style="position:absolute;left:210px;top:0;width:26px;height:80px;background:linear-gradient(90deg,#777,#eee,#666)"></div><div style="position:absolute;right:210px;top:0;width:26px;height:80px;background:linear-gradient(90deg,#777,#eee,#666)"></div>
    <div style="position:absolute;left:40px;right:40px;top:70px;bottom:50px;border-radius:44px;background:#17191d;box-shadow:0 40px 80px #000a,inset 0 0 0 8px #3b3f46,inset 0 0 0 11px #0008"></div>
    <div style="position:absolute;left:72px;right:72px;top:${y}px;height:430px;border-radius:24px;background:linear-gradient(#ffe44d,#ffc800);box-shadow:0 0 90px #ffcc0066,inset 0 5px 0 #fff8"></div>
    ${T('b', BADGE, 'top:128px;font-size:76px;line-height:1.2', 880)}
    ${T('h', a.big, `top:${y}px;height:430px;line-height:418px;font-size:330px;color:#14150f`, 890)}
    <div style="position:absolute;${low ? "right" : "left"}:76px;top:${ay}px;width:200px;height:200px;border-radius:32px;background:#fff">${svg(`<g transform="rotate(${ang} 100 100)" stroke="#14150f" stroke-width="27" fill="none" stroke-linecap="square" stroke-linejoin="miter"><path d="M100 160V48M50 92L100 42L150 92"/></g>`, '', 200, 200)}</div>
    ${T('a', a.area, `left:${low ? 80 : 306}px;right:${low ? 306 : 70}px;transform:none;text-align:${low ? 'right' : 'left'};top:${ay}px;height:200px;line-height:192px;font-size:150px`, 690)}`;
  },
  5(a, k) {
    const r = rnd(KEYS.indexOf(k) * 977 + 31), base = 760; let far = '', near = '', win = '', refl = '';
    for (let x = -20; x < 1100;) { const w = 34 + r() * 60, h = 60 + r() * 170; far += `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 2}"/>`; x += w + r() * 8; }
    const lm = { n: 760, l: 800, g: 230, t: 300 }[a.land];
    for (let x = -10; x < 1100;) { const w = 58 + r() * 60, h = 50 + r() * 130; if (Math.abs(x + w / 2 - lm) > 95) { near += `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 2}"/>`;
      for (let yy = base - h + 12; yy < base - 12; yy += 19) for (let xx = x + 9; xx < x + w - 12; xx += 17) if (r() < .52) win += `<rect x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" width="9" height="10" fill="${r() < .75 ? '#ffd98a' : '#fff4d8'}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; } x += w + 5; }
    for (let i = 0; i < 46; i++) { const x = r() * 1080, h = 40 + r() * 200; refl += `<rect x="${x.toFixed(0)}" y="${base + 14}" width="${(5 + r() * 9).toFixed(0)}" height="${h.toFixed(0)}" fill="${r() < .3 ? a.hue : '#ffcf7a'}" opacity="${(.12 + r() * .35).toFixed(2)}"/>`; }
    const L = { n: `<path d="M${lm - 190},${base}Q${lm - 60},${base - 130} ${lm},${base - 135}T${lm + 190},${base}Z"/><path d="M${lm - 9},${base - 130}V${base - 225}H${lm + 9}V${base - 130}ZM${lm - 26},${base - 222}h52l-8,-34h-36ZM${lm - 4},${base - 254}h8v-80h-8Z"/>`, l: `<path d="M${lm - 48},${base}Q${lm - 40},${base - 230} ${lm - 13},${base - 345}L${lm - 3},${base - 325}H${lm + 3}L${lm + 13},${base - 345}Q${lm + 40},${base - 230} ${lm + 48},${base}Z"/>`, g: `<path d="M${lm - 62},${base}V${base - 200}L${lm - 5},${base - 235}V${base}ZM${lm + 5},${base}V${base - 270}L${lm + 62},${base - 235}V${base}Z"/>`, t: `<path d="M${lm - 85},${base}V${base - 205}H${lm - 35}V${base}ZM${lm - 25},${base}V${base - 270}H${lm + 25}V${base}ZM${lm + 35},${base}V${base - 235}H${lm + 85}V${base}Z"/>` }[a.land];
    const arc = { seoul: 'M-60,700C250,300 700,820 1140,430', gtxd: 'M-60,560C300,860 640,380 1140,560', southwest: 'M1140,690C760,380 430,760 -60,430', northeast: 'M-60,470C240,480 560,860 1140,500', gtxe: 'M-60,650C300,440 760,440 1140,690' }[k];
    let br = ''; for (let i = -1; i < 7; i++) br += `<path d="M${i * 180},${base + 74}q90,-74 180,0" fill="none" stroke="${a.hi}" stroke-width="9"/><rect x="${i * 180 - 9}" y="${base + 66}" width="18" height="52" fill="#0a0f26"/>`;
    return `<body style="background:#070a1e;color:#fff"><div style="position:absolute;inset:0;background:linear-gradient(#060a2b 0,#141a55 34%,color-mix(in srgb,#141a55 55%,${a.hue}) 52%,${a.hue} 70%,#070a1e 70.4%)"></div>
    ${svg(`<defs><filter id=g x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="16"/></filter><linearGradient id=w x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="${a.lo}"/><stop offset=.6 stop-color="#0a0f38"/><stop offset=1 stop-color="#050716"/></linearGradient></defs>
      <g fill="#1a1c4a" opacity=".55">${far}</g><g fill="#0d1030"><g stroke="${a.hi}" stroke-width="3" stroke-opacity=".75">${L}</g>${near}</g>${win}<rect y="${base}" width="1080" height="330" fill="url(#w)"/><g style="filter:blur(2px)">${refl}</g>
      ${br}<rect y="${base + 64}" width="1080" height="13" fill="#0a0f26"/>${Array.from({ length: 28 }, (_, i) => `<circle cx="${i * 40 + 12}" cy="${base + 62}" r="5" fill="#fff3c4"/>`).join('')}
      <path d="${arc}" fill="none" stroke="${a.hi}" stroke-width="40" filter="url(#g)" opacity=".9"/><path d="${arc}" fill="none" stroke="#fff" stroke-width="13"/>`)}
    ${T('b', BADGE, 'top:46px;font-size:70px;color:#ffe679')}
    ${T('h', a.big, `top:140px;font-size:310px;line-height:1.02;text-shadow:0 10px 40px #0009`, 990)}
    ${T('a', a.area, 'bottom:36px;font-size:124px;line-height:1.1;text-shadow:0 4px 22px #000', 990)}`;
  },
  6(a, k) {
    const P = proj(a, S, 540, 640), d = routes(a, P), W = water(P), sil = poly([GEO.seoul], P);
    return `<body style="background:#EFE6D4;color:#1d1a16">
    ${svg(`<defs><filter id=s1 x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#5a3c14" flood-opacity=".42"/></filter><filter id=s2 x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="13" stdDeviation="7" flood-color="#3c2508" flood-opacity=".5"/></filter>
      <filter id=in x="-5%" y="-5%" width="110%" height="110%"><feOffset dy="12"/><feGaussianBlur stdDeviation="9" result="o"/><feComposite operator="out" in="SourceGraphic" in2="o" result="i"/><feFlood flood-color="#0b3c5c" flood-opacity=".75"/><feComposite operator="in" in2="i"/><feComposite in2="SourceGraphic" operator="over" result="sh"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh"/></feMerge></filter></defs>
      <path d="${sil}" fill="#FFFAEE" filter="url(#s1)"/>
      <path d="${W}" fill="#6EC3E8" fill-rule="evenodd" filter="url(#in)"/>
      <g filter="url(#s2)">${d.map(x => `<path d="${x}" fill="none" stroke="#fff" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>${d.map((x, i) => `<path d="${x}" fill="none" stroke="${k === 'seoul' ? ['#FF4B5C', '#FF4B5C', '#2F80FF', '#17B978', '#8E5BE8', '#F2811D', '#F2811D'][i] : i && a.lines[i] !== 'Dw' ? a.bg2 : a.hue}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`)}
    <div style="position:absolute;left:0;right:0;top:0;height:418px;background:#FFFDF7;box-shadow:0 12px 26px #5a3c1455;clip-path:polygon(0 0,100% 0,100% 120%,0 120%)"></div>
    ${T('b', BADGE, `top:28px;font-size:60px;color:#fff;background:${k === 'seoul' ? '#1d1a16' : a.hue};padding:12px 36px 18px;border-radius:12px`)}
    ${T('h', a.big, 'top:148px;height:262px;line-height:258px;font-size:290px', 1000)}
    ${T('a', a.area, 'bottom:62px;font-size:112px;line-height:1;background:#1d1a16;color:#fff;padding:22px 44px 30px;border-radius:16px;box-shadow:0 14px 22px #3c250877', 920)}${credit('#4a4030', '#EFE6D4cc')}`;
  },
  7(a, k) {
    const m = { seoul: 'M-60,1000C300,1000 700,80 1140,80', gtxd: 'M-60,180C260,180 760,900 1140,900', southwest: 'M160,-60C160,420 900,560 900,1140', northeast: 'M-60,900C200,900 860,620 880,-60', gtxe: 'M200,1140C200,700 700,200 1140,200' }[k], dk = k === 'northeast' || k === 'gtxe';
    return `<body style="background:linear-gradient(150deg,${a.hi},${a.hue} 55%,${a.bg2});color:#14151c">
    ${svg(`<path d="${m}" fill="none" stroke="#0004" stroke-width="190" style="filter:blur(22px)" transform="translate(0 24)"/><path d="${m}" fill="none" stroke="#fff" stroke-width="180"/><path d="${m}" fill="none" stroke="${a.lo}" stroke-width="132"/><path d="${m}" fill="none" stroke="${a.hi}" stroke-width="116" stroke-dasharray="15 27" opacity=".55"/><path d="${m}" fill="none" stroke="#fff" stroke-width="78"/><path d="${m}" fill="none" stroke="${a.lo}" stroke-width="58"/><path d="${m}" fill="none" stroke="${a.hi}" stroke-width="58" stroke-dasharray="15 27" opacity=".55"/>`)}
    <div style="position:absolute;left:30px;top:30px;width:1020px;height:1020px;border-radius:50%;background:conic-gradient(from 210deg,${a.lo},${a.hue},${a.hi},${a.hue},${a.lo});box-shadow:0 36px 70px #0008,inset 0 8px 14px #fff8,inset 0 -14px 24px #0005"></div>
    <div style="position:absolute;left:98px;top:98px;width:884px;height:884px;border-radius:50%;background:${dk ? `radial-gradient(circle at 38% 24%,color-mix(in srgb,${a.lo} 70%,#111830),#0d1020 85%)` : 'radial-gradient(circle at 38% 24%,#fff 40%,#e9edf5 100%)'};box-shadow:inset 0 20px 36px #0003,0 0 0 6px #fff"></div>
    ${T('b', '5차 국가철도망<br>확정 특집', `top:176px;font-size:82px;line-height:1.14;color:${dk ? a.hi : k === 'seoul' ? '#9a5a00' : a.hue}`)}
    ${T('h', a.big, `top:386px;height:300px;line-height:294px;font-size:310px;${dk ? 'color:#fff' : ''}`, 800)}
    ${T('a', a.area, `top:712px;font-size:100px;line-height:1;padding:18px 36px 26px;border-radius:70px;background:${dk ? a.hue : a.lo};color:#fff`, 650)}`;
  },
  8(a, k) {
    const col = { seoul: '#ffd21f', gtxd: '#ff5a66', southwest: '#2ee08c', northeast: '#ff9a35', gtxe: '#4fb0ff' }[k];
    return `<body style="background:linear-gradient(160deg,#5a616e,#22262e 40%,#3a404b);color:#fff"><div style="position:absolute;inset:34px;border-radius:34px;background:#050505;box-shadow:0 0 0 5px #0009,inset 0 0 50px #000,0 3px 0 6px #fff3"></div>
    <canvas id=led width=1000 height=1000 style="position:absolute;left:40px;top:40px"></canvas><div style="position:absolute;left:0;top:0;width:1080px;height:1080px;background:linear-gradient(118deg,#fff2 0,#fff0 32%)"></div>
    <script>window.led=()=>{const G=200,s=5,c=document.createElement('canvas');c.width=c.height=G;const x=c.getContext('2d',{willReadFrequently:true});x.textAlign='center';x.textBaseline='middle';
    const put=(t,y,max,size,color)=>{x.fillStyle=color;do{x.font='900 '+size+'px P';size-=.5}while(x.measureText(t).width>max);x.fillText(t,G/2,y)};
    put('5차 국가철도망',24,180,28,'#fff');put('확정 특집',52,180,26,'#ffe14a');put(${JSON.stringify(a.big)},97,184,72,'${col}');
    x.lineWidth=5;x.strokeStyle='${col}';const n=${KEYS.indexOf(k)};for(let i=0;i<${k === 'seoul' ? 9 : 7};i++){const w=${k === 'seoul' ? 20 : 26},X=${k === 'seoul' ? 20 : 22}+i*w,r=${['southwest'].includes(k) ? -1 : 1};x.globalAlpha=r>0?.4+.6*i/${k === 'seoul' ? 8 : 6}:1-.6*i/6;x.beginPath();x.moveTo(X-4*r,133);x.lineTo(X+4*r,141);x.lineTo(X-4*r,149);x.stroke()}x.globalAlpha=1;
    put(${JSON.stringify(a.area)},177,180,32,'#fff');
    const d=x.getImageData(0,0,G,G).data,o=document.getElementById('led').getContext('2d');
    const all=(rad,al)=>{for(let j=0;j<G;j++)for(let i=0;i<G;i++){const q=(j*G+i)*4,A=d[q+3]/255;if(A<.3)continue;o.globalAlpha=al*Math.min(1,A*1.15);o.fillStyle='rgb('+d[q]+','+d[q+1]+','+d[q+2]+')';o.beginPath();o.arc(i*s+s/2,j*s+s/2,rad,0,7);o.fill()}};
    o.fillStyle='#1b1b1b';for(let j=0;j<G;j++)for(let i=0;i<G;i++){o.beginPath();o.arc(i*s+2.5,j*s+2.5,1.5,0,7);o.fill()}
    all(2.35,1);const g=document.createElement('canvas');g.width=g.height=1000;g.getContext('2d').drawImage(o.canvas,0,0);o.globalAlpha=.8;o.globalCompositeOperation='lighter';o.filter='blur(9px)';o.drawImage(g,0,0)}</script>`;
  },
  9(a, k) {
    const i = KEYS.indexOf(k), m = ['M-80,860C180,1120 330,560 560,560S900,60 1160,240', 'M-80,200C240,20 330,620 600,600S900,1060 1160,860', 'M1160,300C860,40 760,640 500,560S200,1100 -80,820', 'M150,-80C60,330 560,360 560,560S1010,760 900,1160', 'M-80,620C130,200 380,240 560,540S960,960 1160,420'][i];
    const blob = (x, y, r, c) => `<div style="position:absolute;left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${c};filter:blur(90px)"></div>`;
    const tube = (extra = '') => svg(`<g ${extra}><path d="${m}" fill="none" stroke="${a.lo}" stroke-width="120" stroke-linecap="round"/><path d="${m}" fill="none" stroke="${a.hue}" stroke-width="104" transform="translate(-3 -5)"/><path d="${m}" fill="none" stroke="${a.hi}" stroke-width="52" transform="translate(-10 -16)" style="filter:blur(13px)"/><path d="${m}" fill="none" stroke="#fff" stroke-width="13" transform="translate(-18 -30)" style="filter:blur(3px)" opacity=".95"/></g>`, 'filter:drop-shadow(0 30px 26px #0006)');
    return `<body style="background:${a.lo};color:#fff">${blob([200, 850, 300, 800, 540][i], 180, 420, a.bg2)}${blob([900, 180, 860, 160, 960][i], 420, 380, a.hue)}${blob([300, 800, 180, 860, 120][i], 960, 430, a.bg2)}${blob(560, 620, 260, a.hi)}
    ${tube()}
    <div style="position:absolute;left:44px;right:44px;top:210px;height:660px;border-radius:64px;background:linear-gradient(140deg,#0b0e2aa8,#0b0e2a7a);backdrop-filter:blur(20px) saturate(1.3);box-shadow:0 40px 80px #0007,inset 0 0 0 3px #fff7,inset 0 3px 0 3px #fffb"></div>
    ${T('b', BADGE, 'top:262px;font-size:72px;color:#ffe679', 900)}
    ${T('h', a.big, 'top:372px;height:310px;line-height:300px;font-size:320px;text-shadow:0 10px 30px #0006', 900)}
    ${T('a', a.area, 'top:706px;font-size:112px;line-height:1.1', 880)}`;
  },
  10(a, k) {
    const r = rnd(KEYS.indexOf(k) * 613 + 7), g = 330; let bl = '', wn = '';
    for (let x = 14; x < 1060;) { const w = 60 + r() * 62, h = 70 + r() * 110; if (x + w > 1070) break; const c = (k === 'northeast' || k === 'gtxe' ? ['#232a56', '#1b2148', '#2d3566', '#232a56'] : ['#fff', '#f1f4fb', '#e4eaf6', a.hi])[Math.floor(r() * 4)]; bl += `<rect x="${x}" y="${g - h}" width="${w}" height="${h}" rx="5" fill="${c}"/><rect x="${x + w - 14}" y="${g - h}" width="14" height="${h}" fill="#0002"/>`;
      for (let yy = g - h + 14; yy < g - 18; yy += 22) for (let xx = x + 10; xx < x + w - 24; xx += 19) wn += `<rect x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" width="10" height="12" fill="${k === 'northeast' || k === 'gtxe' ? '#ffd98a' : '#3a5b8c'}" opacity=".85"/>`; x += w + 8 + r() * 24; }
    const tilt = { seoul: 0, gtxd: 3, southwest: -3, northeast: -5, gtxe: 5 }[k], nt = k === 'northeast' || k === 'gtxe';
    let st = ''; for (let i = 0; i < 60; i++) st += `<ellipse cx="${(r() * 1080).toFixed(0)}" cy="${(380 + r() * 700).toFixed(0)}" rx="${(5 + r() * 15).toFixed(0)}" ry="${(4 + r() * 8).toFixed(0)}" fill="#fff" opacity="${(.04 + r() * .08).toFixed(2)}"/>`;
    return `<body style="background:#1c1430;color:#fff"><div style="position:absolute;left:0;right:0;top:0;height:${g + 4}px;background:linear-gradient(${nt ? `#0b1036,${a.hue}` : `${a.hue},${a.hi}`})"></div>
    ${svg(`<defs><linearGradient id=tb x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="${a.lo}"/><stop offset=.5 stop-color="${a.hue}"/><stop offset=1 stop-color="${a.lo}"/></linearGradient><filter id=gg x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="34"/></filter></defs>
      ${bl}${wn}<rect y="${g - 4}" width="1080" height="24" fill="#3f8f4f"/><path d="M0 ${g + 18}H1080V560Q800 610 540 570T0 600Z" fill="#6b4a3a"/><path d="M0 590Q280 560 540 566T1080 556V800Q760 850 480 800T0 830Z" fill="#46304a"/><path d="M0 820Q280 790 480 796T1080 790V1080H0Z" fill="#251a3c"/>${st}
      <g transform="rotate(${tilt} 540 868)"><rect x="-80" y="752" width="1240" height="236" fill="${a.hue}" filter="url(#gg)" opacity=".85"/><rect x="-80" y="752" width="1240" height="236" fill="#d9dee9"/><rect x="-80" y="772" width="1240" height="196" fill="url(#tb)"/><rect x="-80" y="784" width="1240" height="8" fill="#fff" opacity=".8"/><rect x="-80" y="950" width="1240" height="6" fill="#fff" opacity=".5"/></g>`)}
    ${T('b', BADGE, `top:28px;font-size:66px;background:${nt ? '#ffe25a' : '#141020'};color:${nt ? '#111' : '#fff'};padding:12px 36px 18px;border-radius:50px`)}
    ${T('h', a.big, 'top:392px;height:320px;line-height:312px;font-size:330px;text-shadow:0 12px 0 #0005', 1000)}
    ${T('a', a.area, `top:800px;height:136px;line-height:130px;font-size:122px;transform:translateX(-50%) rotate(${tilt}deg);text-shadow:0 4px 14px #000a`, 960)}`;
  },
};

const F = path.join(CACHE, 'node_modules');
const HEAD = `<!doctype html><meta charset=utf-8><base href="file://${DIR}/"><style>
@font-face{font-family:P;font-weight:700;src:url(file://${F}/pretendard/dist/web/static/woff2/Pretendard-Bold.woff2)}
@font-face{font-family:P;font-weight:900;src:url(file://${F}/pretendard/dist/web/static/woff2/Pretendard-Black.woff2)}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1080px;position:relative;overflow:hidden;font-family:P;font-weight:900}
.t{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;letter-spacing:-.035em;font-weight:900}.t.b{letter-spacing:-.03em}
.cr{position:absolute;left:0;right:0;bottom:0;text-align:center;font:700 21px/1 P;padding:9px 0 13px}</style>`;

function fonts() { if (!fs.existsSync(path.join(F, 'pretendard'))) { fs.mkdirSync(CACHE, { recursive: true }); execFileSync('npm', ['i', '--silent', '--prefix', CACHE, 'maplibre-gl@6.23.1', 'pretendard@1.3.9'], { stdio: 'inherit' }); } }

async function draw(pg, n, k, out) {
  const tmp = path.join(os.tmpdir(), `thumb_${process.pid}.html`);
  fs.writeFileSync(tmp, HEAD + V[n](A[k], k)); await pg.goto('file://' + tmp);
  const bad = await pg.evaluate(async () => {
    await Promise.all([700, 900].map(w => document.fonts.load(w + ' 20px P', '가'))); await document.fonts.ready;
    if (!document.fonts.check('900 20px P')) return ['글꼴을 못 읽음'];
    await Promise.all([...document.images].map(i => i.decode()));
    if (window.led) window.led();
    const bad = [], box = [...document.querySelectorAll('.t')].map(e => { const m = +e.dataset.fit; let f = parseFloat(getComputedStyle(e).fontSize);
      const w = () => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; };
      while (m && w() > m && f > 40) e.style.fontSize = (f -= 2) + 'px';
      if (m && w() > m) bad.push(e.textContent + ' 글자가 칸보다 큼'); const r = e.getBoundingClientRect(); return { n: e.textContent, l: r.left, t: r.top, r: r.right, b: r.bottom }; });
    box.forEach((p, i) => { if (p.l < 14 || p.r > 1066 || p.t < 14 || p.b > 1066) bad.push(p.n + ' 글자가 가장자리에 붙음'); box.slice(i + 1).forEach(q => { if (p.l < q.r && q.l < p.r && p.t < q.b && q.t < p.b) bad.push(p.n + '·' + q.n + ' 겹침'); }); });
    return bad; });
  if (bad.length) console.error(`확인 필요 ${n} ${k}: ` + bad.join(', '));
  let q = 90; do await pg.screenshot({ path: out, type: 'jpeg', quality: q }); while (fs.statSync(out).size > 300e3 && (q -= 5) >= 55);
  fs.unlinkSync(tmp); return bad.length;
}

async function backgrounds(br) { // 1·2번 바탕: 이름과 군공항을 뺀 검은 지도
  const http = require('http'), srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end('<style>*{margin:0}</style><div id=m style="width:1700px;height:1700px"></div>'); const f = path.join(F, path.normalize(u)); if (!f.startsWith(F) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': 'text/javascript' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r)); fs.mkdirSync(path.join(DIR, 'bg'), { recursive: true });
  for (const k of KEYS) { const pg = await br.newPage({ viewport: { width: 1700, height: 1700 } }); await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    const fail = await pg.evaluate(async a => { const M = await import('/maplibre-gl/dist/maplibre-gl.mjs'), s = await (await fetch('https://tiles.openfreemap.org/styles/positron')).json();
      s.layers = s.layers.filter(l => l['source-layer'] !== 'aeroway' && l.type !== 'symbol' && !/boundary|path|hatching|shaded|building|service|minor/.test(l.id)).map(l => { const x = l['source-layer'], p = l.paint = { ...l.paint };
        if (l.type === 'background') p['background-color'] = '#13151a'; else if (l.type === 'fill') { p['fill-color'] = x === 'water' ? '#1f4560' : /park|landcover/.test(x) ? '#171d1a' : '#13151a'; delete p['fill-pattern']; delete p['fill-outline-color']; p['fill-opacity'] = 1; }
        else if (l.type === 'line') { p['line-color'] = x === 'waterway' ? '#1f4560' : /casing/.test(l.id) ? '#13151a' : /motorway|major/.test(l.id) ? '#464b55' : '#2b2f37'; p['line-opacity'] = 1; } return l; });
      let n = 0; const m = new M.Map({ container: 'm', style: s, center: [a.c[1], a.c[0]], zoom: a.z, interactive: false, attributionControl: false, fadeDuration: 0, canvasContextAttributes: { preserveDrawingBuffer: true } }); m.on('error', () => n++); await new Promise(r => m.once('idle', r)); return n; }, A[k]);
    if (fail) die('지도 조각을 못 받음: ' + k); await pg.screenshot({ path: path.join(DIR, 'bg', k + '.jpg'), type: 'jpeg', quality: 82 }); await pg.close(); }
  srv.close();
}

async function sheet(pg, html, w, h, out) { await pg.setViewportSize({ width: w, height: h }); const tmp = path.join(os.tmpdir(), `sheet_${process.pid}.html`); fs.writeFileSync(tmp, HEAD.replace('width:1080px;height:1080px;', `width:${w}px;height:${h}px;`) + html); await pg.goto('file://' + tmp); await pg.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); }); await pg.screenshot({ path: out, type: 'jpeg', quality: 86 }); fs.unlinkSync(tmp); }

async function main() {
  const [n, k, out] = process.argv.slice(2); fonts();
  const br = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }); let bad = 0;
  try {
    if (n === '--bg') return await backgrounds(br);
    const pg = await br.newPage({ viewport: { width: S, height: S } });
    if (n === '--all' || n === '--sheet') {
      const only = (k || '').split(',').filter(Boolean).map(Number);
      if (n === '--all') for (const i of only.length ? only : Object.keys(V).map(Number)) { const w = String(i).padStart(2, '0');
        for (const key of KEYS) bad += await draw(pg, i, key, path.join(DIR, `${w}-${key}.jpg`));
      }
      if (!only.length) await sheet(pg, `<body style="background:#eceff4">${NAMES.map((t, j) => { const x = 24 + (j % 2) * 528, y = 24 + Math.floor(j / 2) * 612; return `<div style="position:absolute;left:${x}px;top:${y}px;width:504px;font:900 48px/84px P"><span style="display:inline-block;background:#111;color:#fff;padding:0 22px;border-radius:16px 16px 0 0">${j + 1}번</span> ${t}<img src="${String(j + 1).padStart(2, '0')}-gtxd.jpg" style="display:block;width:504px;border-radius:0 16px 16px 16px"></div>`; }).join('')}`, 1080, 3084, path.join(DIR, '모음.jpg'));
    } else { if (!V[n] || !A[k] || !out) die('실행: make.js 1~10 ' + KEYS.join('|') + ' 나올그림.jpg'); bad = await draw(pg, n, k, out); if (!bad) console.log('만듦: ' + out); }
    if (bad) die('위의 글자 자리를 고칠 것');
  } finally { await br.close(); }
}
main().catch(e => die(e.stack));
