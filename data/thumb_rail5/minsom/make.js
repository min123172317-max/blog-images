#!/usr/bin/env node
/* 5차 국가철도망 확정 특집(민솜 4편) 썸네일 (2026-12-30 민국이 시킨 디자인 시안. 이 특집에만 쓴다)

실행(저장소 맨 위에서):
    NODE_PATH=$(npm root -g) node data/thumb_rail5/minsom/make.js 번호 지역 글폴더/00.jpg
      번호 = 1~10, 지역 = all(전국 75개) · dongtan(동탄) · suwon(수원) · ggsouth(경기 남부)
    NODE_PATH=$(npm root -g) node data/thumb_rail5/minsom/make.js --all 임시폴더     # 시안 40장 모두
지도(5번)의 노선은 끝점과 지나는 도시를 이은 대략의 선이라 점선으로 그린다. 행정구역 경계: 통계청 2018(geo.json).
글꼴: Pretendard, Noto Serif KR(둘 다 OFL, 쓰는 글자만 남김).
지시.txt 출처 줄 예: 사진: 00.jpg | 0-1 | 출처: 직접 만든 특집 표지(노선은 대략)
*/
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const S = 1080;
const GEO = JSON.parse(fs.readFileSync(path.join(__dirname, 'geo.json'), 'utf8'));
const font = n => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, 'fonts', n + '.woff2')).toString('base64');

// a 밝은 색, b 기본 색, c 짙은 색, d 아주 어두운 바탕
const R = {
  all:     { l: ['전국', '75개'], a: '#ffd84a', b: '#f59a00', c: '#b45a00', d: '#1c1002', v: 0 },
  dongtan: { l: ['동탄'],         a: '#4fd8ff', b: '#1f6bff', c: '#0b36b8', d: '#030b24', v: 1 },
  suwon:   { l: ['수원'],         a: '#6df5b0', b: '#00a86b', c: '#00663f', d: '#02170f', v: 2 },
  ggsouth: { l: ['경기', '남부'], a: '#ff9d7a', b: '#f0356b', c: '#9c0f4a', d: '#22030f', v: 3 },
};
const K = '5차 국가철도망 확정', SP = '특집';
const one = r => [r.l.join(' ')];
// 칸(x,y,w,h)에 꽉 차게 맞추는 큰 글자
const big = (lines, x, y, w, h, css = '', cls = '') =>
  `<div class="fit ${cls}" data-w="${w}" data-h="${h}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}"><div class="in">${lines.map(t => `<div><span>${t}</span></div>`).join('')}</div></div>`;
const at = (x, y, css, t) => `<div style="position:absolute;left:${x}px;top:${y}px;${css}">${t}</div>`;
const svg = (body, css = '') => `<svg width="1080" height="1080" viewBox="0 0 1080 1080" style="position:absolute;left:0;top:0;${css}">${body}</svg>`;
const glow = (id, s) => `<filter id="${id}" x="-300" y="-300" width="1680" height="1680" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="${s}"/></filter>`;
const D = {};

// 1 빛의 선로: 지평선으로 뻗는 빛 줄기
D[1] = r => {
  const vx = [540, 800, 280, 540][r.v], hy = 700, n = [13, 9, 9, 11][r.v], sp = [330, 250, 250, 300][r.v];
  let p = '';
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2, x = 540 + k * sp + (540 - vx) * 1.1, bend = (540 - vx) * .5;
    const d = `M${vx + k * 5} ${hy} C${vx + k * 22 + bend * .2} ${hy + 90} ${x * .55 + vx * .45 + bend} ${hy + 190} ${x} 1120`;
    const c = i % 3 === 1 ? '#fff' : i % 2 ? r.a : r.b;
    p += `<path d="${d}" stroke="${c}" stroke-width="26" opacity=".55" filter="url(#g2)"/><path d="${d}" stroke="${c}" stroke-width="${i % 3 === 1 ? 9 : 6}"/>`;
  }
  return `<style>body{background:radial-gradient(900px 420px at ${vx}px ${hy}px,${r.b},${r.c} 34%,transparent 75%),${r.d}}</style>` +
    svg(`<defs>${glow('g2', 14)}${glow('g3', 30)}<linearGradient id="f" x1="0" y1="${hy}" x2="0" y2="1080" gradientUnits="userSpaceOnUse"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#fff"/></linearGradient><mask id="m"><rect y="${hy}" width="1080" height="400" fill="url(#f)"/></mask></defs>
      <rect y="${hy}" width="1080" height="380" fill="${r.d}" opacity=".72"/>
      <g fill="none" stroke-linecap="round" mask="url(#m)">${p}</g>
      <ellipse cx="${vx}" cy="${hy}" rx="520" ry="16" fill="${r.a}" filter="url(#g2)"/><ellipse cx="${vx}" cy="${hy}" rx="430" ry="4" fill="#fff"/>
      <ellipse cx="${vx}" cy="${hy}" rx="120" ry="44" fill="#fff" opacity=".8" filter="url(#g3)"/>`) +
    head(r, 56, '#fff', r.a, r.d) +
    big(r.l.length > 1 ? r.l : r.l, 60, 190, 960, 500, `color:#fff;filter:drop-shadow(0 0 34px ${r.b}) drop-shadow(0 6px 10px rgba(0,0,0,.55))`);
};
// 맨 위 한 줄: 5차 국가철도망 확정 + 특집
function head(r, y, col, chip, chipc) {
  return `<div style="position:absolute;left:0;right:0;top:${y}px;display:flex;justify-content:center;align-items:center;gap:24px;font:900 88px/1 P;letter-spacing:-.05em;color:${col}"><span>${K}</span><span style="background:${chip};color:${chipc};padding:12px 22px 14px 18px;border-radius:20px;font-size:80px">${SP}</span></div>`;
}

// 2 지하철 노선도
D[2] = r => {
  const L = [
    [['M-20 250 H300 L540 490 V1100', '#1f6bff'], ['M1100 230 H820 L250 800 H-20', '#f0356b'], ['M-20 560 H1100', r.b], ['M1100 900 H760 L160 300 V-20', '#00a86b'], ['M880 -20 V1100', '#8a4dff']],
    [['M-20 340 H170 L430 600 V780 L720 1070 V1100', '#ffb400'], ['M1100 560 H-20', r.b], ['M860 -20 V340 L560 640 V1100', '#f0356b'], ['M1100 850 H820 L540 570 L200 230 V-20', '#19b5a5']],
    [['M-20 800 H240 L700 340 H1100', '#1f6bff'], ['M540 -20 V1100', r.b], ['M180 -20 V260 L860 940 H1100', '#ffb400'], ['M-20 470 H1100', '#8a4dff']],
    [['M-20 270 H1100', '#ffb400'], ['M200 -20 V1100', '#19b5a5'], ['M1100 480 H960 L340 1100', r.b], ['M880 -20 V1100', '#1f6bff'], ['M-20 860 H1100', '#8a4dff']],
  ][r.v];
  const st = [[[90, 250], [980, 230], [90, 800], [880, 170]], [[90, 340], [860, 230], [200, 170]], [[90, 800], [180, 190], [1015, 340]], [[80, 270], [1000, 270], [200, 120], [880, 120]]][r.v];
  const two = r.l.length > 1, y = two ? 215 : 300, h = two ? 610 : 470, x = two ? 170 : 80, w = 1080 - 2 * x;
  return `<style>body{background:linear-gradient(160deg,#fff,#e9eef7)}</style>` +
    svg(`<g fill="none" stroke-width="44" stroke-linejoin="round">${L.map(([d, c]) => `<path d="${d}" stroke="#23304a" stroke-opacity=".16" transform="translate(0 12)"/><path d="${d}" stroke="${c}"/>`).join('')}</g>
     ${st.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="31" fill="#fff" stroke="#111b2e" stroke-width="13"/>`).join('')}`) +
    `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${two ? 130 : 200}px;background:#fff;border:26px solid #111b2e;box-shadow:0 30px 50px rgba(17,27,46,.35)"></div>` +
    big(r.l, x + 85, y + 50, w - 170, h - 100, `color:#111b2e`) +
    `<div style="position:absolute;left:0;right:0;top:44px;text-align:center"><span style="display:inline-block;background:${r.b};color:#fff;font:900 88px/1 P;padding:16px 48px 20px;border-radius:70px;box-shadow:0 10px 20px rgba(17,27,46,.3)">${SP}</span></div>` +
    at(50, 872, `width:980px;text-align:center;background:#111b2e;color:#fff;border-radius:44px;font:900 104px/1 P;letter-spacing:-.05em;padding:32px 0 38px;box-shadow:0 16px 30px rgba(17,27,46,.35)`, K);
};

// 3 역 이름표
D[3] = r => {
  const dir = [0, 1, -1, 0][r.v];
  const two = r.l.length > 1;
  return `<style>body{background:radial-gradient(760px 500px at 540px 150px,${r.c},transparent),linear-gradient(#0a0d14,#1a2130 60%,#06080d)}</style>` +
    svg(`<defs>${glow('b', 26)}<linearGradient id="p" x1="0" x2="1"><stop stop-color="#59616f"/><stop offset=".5" stop-color="#e8edf5"/><stop offset="1" stop-color="#59616f"/></linearGradient></defs>
     <rect x="120" y="26" width="840" height="24" rx="12" fill="#fff" filter="url(#b)"/><rect x="120" y="28" width="840" height="20" rx="10" fill="#fff"/>
     <rect x="215" y="48" width="26" height="130" fill="url(#p)"/><rect x="839" y="48" width="26" height="130" fill="url(#p)"/>
     <ellipse cx="540" cy="1015" rx="440" ry="26" fill="${r.a}" opacity=".35" filter="url(#b)"/>`) +
    `<div style="position:absolute;left:40px;top:150px;width:1000px;height:810px;border-radius:44px;background:linear-gradient(#fff,#e6ebf3);box-shadow:0 0 0 8px #aeb7c6,0 0 90px ${r.b},0 40px 60px #000;overflow:hidden">
      <div style="position:absolute;left:0;right:0;bottom:0;height:200px;background:linear-gradient(${r.b},${r.c})"></div></div>` +
    big(r.l, two ? 80 : 100, 176, two ? 710 : 880, two ? 510 : 530, `color:#0d1424`) +
    (two ? at(800, 330, `width:200px;height:200px;border-radius:50%;background:${r.b};color:#fff;font:900 92px/190px P;text-align:center;letter-spacing:-.04em`, SP) : '') +
    svg(`<path d="M40 740 H1040" stroke="${r.a}" stroke-width="22"/><circle cx="${540 + dir * 300}" cy="740" r="34" fill="#fff" stroke="#0d1424" stroke-width="14"/>`) +
    (two ? at(40, 790, `width:1000px;text-align:center;color:#fff;font:900 108px/1.25 P;letter-spacing:-.05em`, K)
      : at(40, 790, `width:1000px;display:flex;justify-content:center;align-items:center;gap:22px;color:#fff;font:900 88px/1.5 P;letter-spacing:-.05em`, `${K}<span style="background:#fff;color:${r.c};border-radius:18px;padding:0 20px 0 16px;font-size:78px">${SP}</span>`));
};

// 4 선로로 만든 큰 5
D[4] = r => {
  const five = 'M850 120 H470 L425 470 C520 400 640 385 740 430 C900 500 930 720 820 850 C700 985 500 980 370 860';
  const flip = [0, 0, 1, 1][r.v], tx = [0, 40, -230, -150][r.v];
  const two = r.l.length > 1;
  return `<style>body{background:radial-gradient(1000px 900px at ${flip ? 25 : 80}% 15%,${r.a},${r.b} 45%,${r.c})}</style>` +
    svg(`<defs>${glow('s', 22)}<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient></defs>
    <g transform="translate(${tx} 10)" fill="none" stroke-linejoin="round">
      <path d="${five}" stroke="#000" stroke-opacity=".35" stroke-width="190" transform="translate(26 40)" filter="url(#s)"/>
      ${[...Array(14)].map((_, i) => `<path d="${five}" stroke="${r.c}" stroke-width="190" transform="translate(${14 - i} ${28 - 2 * i})"/>`).join('')}
      <path d="${five}" stroke="#fff" stroke-width="190"/>
      <path d="${five}" stroke="${r.b}" stroke-opacity=".4" stroke-width="150" stroke-dasharray="20 34"/>
      <path d="${five}" stroke="${r.c}" stroke-width="96"/><path d="${five}" stroke="#fff" stroke-width="76"/>
      <path d="${five}" stroke="${r.b}" stroke-opacity=".4" stroke-width="76" stroke-dasharray="20 34"/>
    </g>
    <defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${r.d}" stop-opacity="0"/><stop offset=".55" stop-color="${r.d}" stop-opacity=".82"/><stop offset="1" stop-color="${r.d}"/></linearGradient></defs>
    <rect y="${two ? 260 : 380}" width="1080" height="${two ? 820 : 700}" fill="url(#k)"/>`) +
    at(flip ? 810 : 56, 56, `background:${r.d};color:#fff;font:900 96px/1 P;padding:22px 30px 28px;border-radius:26px;letter-spacing:-.04em`, SP) +
    big(r.l, 60, two ? 330 : 430, 960, two ? 560 : 460, `color:#fff;filter:drop-shadow(0 10px 18px rgba(0,0,0,.6))`) +
    at(0, 916, `width:1080px;text-align:center;color:${r.a};font:900 112px/1 P;letter-spacing:-.05em`, K);
};

// 5 입체 지도 위 노선(점선 = 대략)
const RT = {
  gnr: [[37.511, 127.073], [37.487, 127.102], [37.395, 127.111], [37.313, 127.08], [37.295, 127.045], [37.217, 126.945]],
  bundang: [[37.2755, 127.116], [37.2, 127.1], [37.145, 127.067]],
  cheongju: [[37.2, 127.096], [37.008, 127.27], [36.855, 127.435], [36.72, 127.495]],
  suseo: [[37.487, 127.102], [37.2, 127.096], [37.019, 127.07]],
  sbd: [[37.268, 126.957], [37.217, 126.945]],
  gyeongbu: [[37.32, 126.948], [37.266, 127.0], [37.145, 127.067], [36.99, 127.085], [36.81, 127.146]],
  pyeongbal: [[36.99, 127.085], [37.008, 127.27], [37.1, 127.38], [37.26, 127.49]],
  samdong: [[37.409, 127.203], [37.35, 127.35], [37.26, 127.49]],
};
const NAT = [[[37.45, 126.45], [37.5, 127.1], [37.34, 127.95]], [[37.34, 127.95], [37.88, 127.73]], [[36.78, 126.45], [36.8, 127.15], [36.6, 128.2], [36.99, 129.4]], [[35.98, 126.72], [35.4, 126.6], [34.8, 126.4]],
  [[35.14, 126.79], [35.4, 127.4], [35.6, 128.0], [35.88, 128.54]], [[35.88, 128.63], [35.25, 128.7]], [[35.82, 127.15], [36.12, 128.11]], [[36.35, 127.38], [35.82, 127.15]], [[37.49, 127.1], [36.99, 127.09], [36.72, 127.5], [36.12, 128.11]], [[35.94, 126.95], [35.4, 127.4], [34.76, 127.7]]];
D[5] = r => {
  const nat = r.v === 0, V = [
    { c: [35.95, 127.85], k: 192 }, { c: [37.17, 127.17], k: 1300 }, { c: [37.245, 127.01], k: 2300 }, { c: [37.19, 127.17], k: 960 }][r.v];
  const cs = Math.cos(V.c[0] * Math.PI / 180), cy = nat ? 690 : 700, F = nat ? .74 : .72;
  const P = ([la, lo]) => { const x = (lo - V.c[1]) * cs * V.k, y = -(la - V.c[0]) * V.k; return [540 + x - y * .12, cy + y * F + x * .05]; };
  const path = rs => rs.map(q => 'M' + q.map(([lo, la]) => P([la, lo]).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z').join('');
  const feats = nat ? GEO.prov.filter(p => p.n !== '제주특별자치도') : GEO.city;
  const hi = [[], ['화성시'], ['수원시'], ['성남시', '용인시', '평택시', '오산시', '안성시', '의왕시', '광주시', '화성시', '수원시', '이천시']][r.v];
  const all = feats.map(f => path(f.r)).join('');
  const hd = feats.filter(f => hi.includes(f.n)).map(f => path(f.r)).join('');
  const lift = nat ? 0 : 30;
  const rts = nat ? NAT : [[], ['cheongju', 'bundang', 'suseo'], ['gnr', 'sbd', 'gyeongbu'], ['gnr', 'bundang', 'gyeongbu', 'pyeongbal', 'samdong', 'cheongju']][r.v].map(k => RT[k]);
  const crv = q => { const p = q.map(P).map(([x, y]) => [x, y - lift]); let d = `M${p[0]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[Math.min(i + 2, p.length - 1)]; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`; } return d; };
  const ls = rts.map(crv), ends = rts.flatMap(q => [q[0], q[q.length - 1]]).map(P);
  const pin = { 1: [37.2, 127.098], 2: [37.27, 127.01] }[r.v];
  const pp = pin && P(pin);
  return `<style>body{background:radial-gradient(800px 560px at 540px 700px,${r.c},transparent),${r.d}}</style>` +
    svg(`<defs>${glow('g', 10)}${glow('gg', 26)}<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#46577a"/><stop offset="1" stop-color="#1d2842"/></linearGradient>
      <linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${r.a}"/><stop offset="1" stop-color="${r.b}"/></linearGradient>
      <linearGradient id="bm" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <path d="${all}" fill="#000" opacity=".6" transform="translate(0 60)" filter="url(#gg)"/>
      ${[...Array(13)].map((_, i) => `<path d="${all}" fill="${i === 12 ? r.b : '#0c1428'}" transform="translate(0 ${36 - i * 3})"/>`).join('')}
      <path d="${all}" fill="url(#t)" stroke="#8ea4cf" stroke-opacity=".55" stroke-width="2"/>
      ${hd ? `<path d="${hd}" fill="${r.a}" opacity=".7" filter="url(#gg)"/>` + [...Array(10)].map((_, i) => `<path d="${hd}" fill="${r.c}" transform="translate(0 ${-i * 3})"/>`).join('') + `<path d="${hd}" fill="url(#h)" stroke="#fff" stroke-width="2.5" transform="translate(0 -30)"/>` : ''}
      <g fill="none" stroke-linecap="round">${ls.map(d => `<path d="${d}" stroke="${nat ? r.b : r.d}" stroke-width="${nat ? 20 : 22}" opacity="${nat ? .8 : .55}" filter="url(#g)"/><path d="${d}" stroke="${nat ? r.a : '#fff'}" stroke-width="${nat ? 9 : 12}" stroke-dasharray="${nat ? '16 17' : '24 24'}"/>`).join('')}</g>
      ${ends.map(([x, y]) => `<circle cx="${x}" cy="${y - lift}" r="${nat ? 10 : 15}" fill="#fff" stroke="${r.c}" stroke-width="${nat ? 5 : 7}"/>`).join('')}
      ${pp ? `<rect x="${pp[0] - 13}" y="${pp[1] - 270}" width="26" height="240" fill="url(#bm)"/><circle cx="${pp[0]}" cy="${pp[1] - 30}" r="30" fill="#fff"/><circle cx="${pp[0]}" cy="${pp[1] - 30}" r="16" fill="${r.b}"/>` : ''}
      <defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${r.d}"/><stop offset=".72" stop-color="${r.d}" stop-opacity=".88"/><stop offset="1" stop-color="${r.d}" stop-opacity="0"/></linearGradient></defs><rect width="1080" height="${pin ? 520 : 440}" fill="url(#k)"/>`) +
    head(r, 44, '#fff', r.a, r.d) +
    big(one(r), 60, 160, 960, pin ? 330 : 270, `color:${r.a};filter:drop-shadow(0 8px 14px #000)`);
};

// 6 승차권
D[6] = r => {
  const ang = [-5, -7, 6, 4][r.v], two = r.l.length > 1;
  let bars = '', x = 0; for (const w of [10, 5, 16, 6, 9, 20, 5, 12, 7, 17, 5, 10, 14, 6, 9]) { bars += `<rect x="0" y="${x}" width="92" height="${w}"/>`; x += w + 9; }
  return `<style>body{background:radial-gradient(700px 600px at 18% 12%,${r.a},transparent),radial-gradient(800px 700px at 95% 95%,${r.c},transparent),${r.b}}</style>` +
    svg(`<circle cx="930" cy="120" r="230" fill="#fff" opacity=".12"/><circle cx="110" cy="990" r="300" fill="#fff" opacity=".1"/>`) +
    `<div style="position:absolute;left:0;top:0;width:1080px;height:1080px;transform:rotate(${ang}deg)">` +
    svg(`<defs><filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="34" stdDeviation="26" flood-color="${r.d}" flood-opacity=".6"/></filter>
     <mask id="tk"><rect x="50" y="170" width="980" height="740" rx="46" fill="#fff"/><circle cx="800" cy="170" r="42"/><circle cx="800" cy="910" r="42"/></mask>
     <linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${r.b}"/><stop offset="1" stop-color="${r.c}"/></linearGradient></defs>
     <g filter="url(#ds)"><g mask="url(#tk)"><rect x="50" y="170" width="980" height="740" fill="#fffdf7"/><rect x="800" y="170" width="230" height="740" fill="${r.d}"/><rect x="50" y="170" width="750" height="180" fill="url(#st)"/></g></g>
     <path d="M800 232 V850" stroke="#fffdf7" stroke-width="9" stroke-dasharray="4 24" stroke-linecap="round"/>
     <g fill="#fffdf7" transform="translate(870 570)">${bars}</g>`) +
    at(50, 210, `width:750px;text-align:center;color:#fff;font:900 88px/1 P;letter-spacing:-.06em`, K) +
    big(r.l, 90, 372, 670, 510, `color:${r.d}`) +
    at(810, 236, `width:210px;text-align:center;color:${r.a};font:900 150px/1 P`, '특<br>집') + `</div>`;
};

// 7 신문 1면
D[7] = r => {
  const two = r.l.length > 1, y = two ? 820 : 775;
  const bars = (x, w, n) => [...Array(n)].map((_, i) => `<rect x="${x}" y="${y + 10 + i * 30}" width="${i === n - 1 ? w * .6 : w}" height="12" rx="2" fill="#2a2620" opacity=".34"/>`).join('');
  const px = [420, 60, 660, 60][r.v], pw = [560, 560, 360, 960][r.v];
  const t = [[60, 330], [650, 370], [60, 560], null][r.v], H = 1000 - y;
  const cv = [[.05, .8, .5, .1, .95, .5], [.05, .2, .5, 1.2, .95, .15], [.1, .9, .2, .1, .95, .2], [.03, .5, .5, -.4, .97, .7]][r.v];
  const q = (dx, dy) => `M${px + pw * cv[0]} ${y + H * cv[1] + dy} Q${px + pw * cv[2]} ${y + H * cv[3] + dy} ${px + pw * cv[4]} ${y + H * cv[5] + dy}`;
  return `<style>body{background:linear-gradient(150deg,#cdbfa6,#8f7f66)}</style>` +
    `<div style="position:absolute;left:44px;top:40px;width:1010px;height:1040px;background:#d9ceb8;transform:rotate(2.4deg);box-shadow:0 20px 40px rgba(40,28,10,.5)"></div>` +
    `<div style="position:absolute;left:26px;top:24px;width:1028px;height:1080px;background:linear-gradient(100deg,#fbf6ea,#f3ead6 48%,#fbf6ea 52%,#f4ecda);box-shadow:0 14px 34px rgba(40,28,10,.5)"></div>` +
    svg(`<defs><clipPath id="pc"><rect x="${px}" y="${y}" width="${pw}" height="${H}"/></clipPath><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${r.a}"/><stop offset="1" stop-color="${r.b}"/></linearGradient></defs>
      <rect x="60" y="222" width="960" height="10" fill="#17140f"/><rect x="60" y="238" width="960" height="3" fill="#17140f"/>
      <rect x="60" y="${y - 24}" width="960" height="4" fill="#17140f"/>
      ${t ? bars(t[0], t[1], Math.floor(H / 30)) : ''}
      <g clip-path="url(#pc)"><rect x="${px}" y="${y}" width="${pw}" height="${H}" fill="url(#pg)"/>
      ${[-34, 34].map(k => `<path d="${q(0, k)}" stroke="#fff" stroke-width="12" fill="none"/>`).join('')}<path d="${q(0, 0)}" stroke="#fff" stroke-width="104" stroke-dasharray="12 26" fill="none" opacity=".75"/></g>`) +
    at(60, 62, `width:960px;display:flex;justify-content:space-between;align-items:center;color:#17140f;font:900 94px/1 N;letter-spacing:-.07em`, `<span>${K}</span><span style="background:${r.b};color:#fff;font:900 90px/1 P;padding:18px 20px 24px;letter-spacing:-.04em">${SP}</span>`) +
    big(r.l, 60, 256, 960, two ? 490 : 440, `color:#17140f;font-family:N;margin-top:-14px`, 'serif');
};

// 8 입체 글자
D[8] = r => {
  const two = r.l.length > 1, n = 46, sh = [...Array(n)].map((_, i) => `${-(i + 1)}px ${i + 1}px 0 ${i > n - 4 ? r.d : i < 3 ? r.b : r.c}`).join(',');
  const ring = [['540', '690', 450, 250], ['540', '700', 450, 210], ['540', '670', 450, 260], ['540', '700', 450, 260]][r.v];
  const [cx, ccy, rx, ry] = ring, e = `<ellipse cx="${cx}" cy="${ccy}" rx="${rx}" ry="${ry}"`;
  const rot = [-6, 8, -10, 5][r.v];
  return `<style>body{background:linear-gradient(165deg,#ffffff,${mix(r.a, .55)} 60%,${r.a})}</style>` +
    svg(`<defs>${glow('s', 22)}</defs><g transform="rotate(${rot} 540 690)" fill="none">
      ${e} fill="${r.d}" opacity=".28" filter="url(#s)" transform="translate(0 50)"/>${e} fill="#fff" stroke="${r.c}" stroke-width="86" transform="translate(0 26)"/>
      ${e} fill="${mix(r.a, .75)}" stroke="#fff" stroke-width="86"/>${e} stroke="${r.c}" stroke-opacity=".55" stroke-width="66" stroke-dasharray="13 27"/>
      ${e} stroke="${r.d}" stroke-width="44"/>${e} stroke="#fff" stroke-width="30"/>${e} stroke="${r.c}" stroke-opacity=".55" stroke-width="30" stroke-dasharray="13 27"/></g>`) +
    head(r, 50, r.d, r.d, '#fff') +
    big(r.l, 105, two ? 195 : 270, 900, two ? 650 : 560, `color:#fff;text-shadow:${sh};filter:drop-shadow(-14px 26px 18px rgba(0,0,0,.35));transform:rotate(-4deg)`);
};
function mix(h, t) { const n = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return `rgb(${n.map(v => Math.round(v + (255 - v) * t))})`; }

// 9 하양 바탕, 글자를 감는 색 리본
D[9] = r => {
  const two = r.l.length > 1;
  const y1 = two ? 220 : 270, h = two ? 600 : 500;
  const d = ['M-60 300 C300 120 420 560 640 520 S980 200 1140 420 M-60 760 C260 880 500 560 760 620 S1000 780 1140 680',
    'M-80 680 C160 860 330 680 470 520 S820 60 1160 330', 'M-80 330 C200 120 420 300 540 520 S860 840 1160 600', 'M1160 250 C820 60 700 380 540 520 S240 840 -80 680'][r.v];
  const rb = (w, o = '') => `<path d="${d}" fill="none" stroke-linecap="round" stroke-width="${w}" ${o}/>`;
  const ribbon = `${rb(96, `stroke="${r.c}" transform="translate(0 16)"`)}${rb(96, 'stroke="url(#rg)"')}${rb(30, 'stroke="#fff" stroke-opacity=".38" transform="translate(0 -24)"')}`;
  return `<style>body{background:radial-gradient(800px 700px at 50% 40%,#fff,#eef1f6)}</style>` +
    svg(`<defs>${glow('s', 20)}<linearGradient id="rg"><stop stop-color="${r.a}"/><stop offset="1" stop-color="${r.b}"/></linearGradient></defs>${rb(96, `stroke="${r.d}" stroke-opacity=".25" transform="translate(0 44)" filter="url(#s)"`)}${ribbon}`) +
    big(r.l, 50, y1, 980, h, `color:#10141d`) +
    at(0, 56, `width:1080px;text-align:center`, `<span style="display:inline-block;background:${r.b};color:#fff;font:900 96px/1 P;padding:18px 50px 24px;border-radius:26px">${SP}</span>`) +
    at(0, 890, `width:1080px;text-align:center;color:#10141d;font:900 116px/1 P;letter-spacing:-.05em`, K);
};

// 10 넘김판
D[10] = r => {
  const rows = r.l.map(t => [...t]), two = rows.length > 1, H = two ? 330 : 520, top = two ? 226 : 260, g = 20;
  let out = '';
  rows.forEach((row, i) => {
    const w = (960 - g * (row.length - 1)) / row.length, y = top + i * (H + g);
    row.forEach((c, j) => {
      out += `<div style="position:absolute;left:${60 + j * (w + g)}px;top:${y}px;width:${w}px;height:${H}px;border-radius:30px;background:linear-gradient(#3a4254,#262d3c 49.4%,#0a0d14 49.5%,#0a0d14 50.6%,#30384a 50.7%,#1b212e);box-shadow:inset 0 3px 0 rgba(255,255,255,.25),0 16px 26px rgba(0,0,0,.6)"></div>` +
        big([c], 60 + j * (w + g) + 14, y + 14, w - 28, H - 28, `color:${i === 0 || r.v === 3 ? r.a : '#fff'}`) +
        `<div style="position:absolute;left:${60 + j * (w + g)}px;top:${y + H / 2 - 4}px;width:${w}px;height:8px;background:#0a0d14"></div>`;
    });
  });
  return `<style>body{background:radial-gradient(900px 500px at 50% 0,${r.c},transparent),linear-gradient(#141925,#05070b)}</style>` +
    `<div style="position:absolute;left:24px;top:24px;right:24px;bottom:24px;border-radius:56px;background:linear-gradient(#11151f,#07090e);box-shadow:inset 0 0 0 5px #39425a,0 0 60px ${r.b}"></div>` +
    (two ? head(r, 74, '#fff', r.b, '#fff').replace('88px', '82px').replace('80px">', '74px">') + out + stripe(r, 954)
      : at(0, 72, 'width:1080px;text-align:center', `<span style="display:inline-block;background:${r.b};color:#fff;font:900 100px/1 P;padding:20px 54px 26px;border-radius:30px">${SP}</span>`) + out +
        at(0, 850, `width:1080px;text-align:center;color:#fff;font:900 110px/1 P;letter-spacing:-.05em`, K));
};
const stripe = (r, y) => svg(`<path d="M80 ${y} H1000" stroke="${r.b}" stroke-width="14" stroke-linecap="round"/><circle cx="${r.v ? 800 : 280}" cy="${y}" r="24" fill="#fff" stroke="${r.b}" stroke-width="10"/>`);

const page = (n, k) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:P;font-weight:900;src:url(${font('pre900')})}@font-face{font-family:N;font-weight:900;src:url(${font('serif900')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1080px;position:relative;overflow:hidden;white-space:nowrap;font-family:P;font-weight:900}
.fit{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;letter-spacing:-.055em;font-weight:900}.fit .in{line-height:.98}.fit span{display:inline-block}
</style>${D[n](R[k])}`;

async function shot(b, n, k, out) {
  const p = await b.newPage({ viewport: { width: S, height: S } });
  await p.setContent(page(n, k));
  const over = await p.evaluate(async () => {
    await Promise.all([document.fonts.load('900 50px P', '동탄75'), document.fonts.load('900 50px N', '동탄75')]); await document.fonts.ready;
    for (const f of document.querySelectorAll('.fit')) {   // 글자를 칸에 맞춘다(한글 글자 높이는 글꼴 크기의 약 .9)
      const i = f.querySelector('.in'); i.style.fontSize = '100px';
      const w = Math.max(...[...f.querySelectorAll('span')].map(s => s.offsetWidth)), n = f.querySelectorAll('span').length;
      i.style.fontSize = Math.min(f.dataset.w / w, f.dataset.h / (n * 98 - 6)) * 100 + 'px';
    }
    // 화면 밖으로 나간 글자 찾기
    const bad = [], t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (t.nextNode()) { if (t.currentNode.parentElement.tagName === 'STYLE' || !t.currentNode.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(t.currentNode); const q = g.getBoundingClientRect(); if (q.left < 20 || q.right > 1060) bad.push(`${t.currentNode.data} ${Math.round(q.left)}~${Math.round(q.right)}`); }
    return bad;
  });
  await p.waitForTimeout(80);
  await p.screenshot({ path: out, type: 'jpeg', quality: 90 });
  await p.close();
  if (over.length) console.log(`확인: ${n}번 ${k} 가장자리에 닿은 글자 ${over.join(', ')}`);
}

(async () => {
  const [a, k, out] = process.argv.slice(2);
  const jobs = [];
  if (a === '--all') { fs.mkdirSync(k, { recursive: true }); for (let n = 1; n <= 10; n++) for (const q in R) jobs.push([n, q, path.join(k, `${String(n).padStart(2, '0')}-${q}.jpg`)]); }
  else if (D[a] && R[k] && out) jobs.push([+a, k, out]);
  else { console.error('쓰는 법: make.js 번호(1~10) 지역(all·dongtan·suwon·ggsouth) 나갈파일.jpg'); process.exit(1); }
  const b = await chromium.launch();
  await Promise.all([...Array(Math.min(4, jobs.length))].map(async () => { while (jobs.length) await shot(b, ...jobs.shift()); }));
  await b.close();
})();
