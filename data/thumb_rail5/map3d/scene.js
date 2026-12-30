// 브라우저 안에서 도는 3D 장면. window.G(지형), window.C(설정)를 받아 #c 캔버스에 그린다.
import * as T from 'three';
const { G, C } = window, S = 1080, col = c => new T.Color(c);
const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(S, S, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.NoToneMapping;
const scene = new T.Scene(), glowScene = [];
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: col(c), roughness: .62, metalness: 0, ...o });
const add = (m, sh = 1) => { m.castShadow = !!sh; m.receiveShadow = true; scene.add(m); return m; };
const shapes = ps => ps.map(rs => { const s = new T.Shape(rs[0].map(([x, y]) => new T.Vector2(x, y))); for (const h of rs.slice(1)) s.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y)))); return s; });
const slab = (ps, y0, h, m, bev = .035) => { if (!ps.length) return; const g = new T.ExtrudeGeometry(shapes(ps), { depth: Math.max(h - bev, .001), bevelEnabled: bev > 0, bevelSize: bev * .6, bevelThickness: bev, bevelSegments: 3, bevelOffset: -bev * .6, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return add(new T.Mesh(g, m)); };
const lerp = (a, b, t) => col(a).lerp(col(b), t), key = C.key, nat = key === 'all';

// 노선: 점선 = 확정 전이라 대략의 위치
function routes(yOf, r, m, o = {}) {
  const dash = o.dash || .26, gap = o.gap || .19, cap = new T.CapsuleGeometry(r, dash - r, 5, 10), ends = [];
  for (const q of G.routes) {
    const cv = new T.CatmullRomCurve3(q.map(([x, y]) => new T.Vector3(x, 0, -y)), false, 'centripetal'), L = cv.getLength(), n = Math.max(1, Math.round((L + gap) / (dash + gap)));
    for (let i = 0; i < n; i++) {
      const t = Math.min(1, ((i + .5) * (L + gap) / n - gap / 2) / L), p = cv.getPointAt(t), d = cv.getTangentAt(t);
      if (o.lim ? Math.max(Math.abs(p.x), Math.abs(p.z)) > o.lim : (C.pos === 'top' && G.pin && p.z < -3) || Math.abs(p.x) > 7 || p.z < -9 || p.z > 5.5) continue;
      p.y = yOf(p.x, -p.z);
      const c = add(new T.Mesh(cap, m)); c.position.copy(p); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); if (o.glow) glowScene.push(c);
    }
    ends.push(q[0], q[q.length - 1]);
  }
  if (!o.noEnds) for (const [x, y] of ends) { if (o.lim ? Math.max(Math.abs(x), Math.abs(y)) > o.lim : (C.pos === 'top' && G.pin && y > 2.6)) continue; // 끝점: 납작한 흰 단추
    const R = r * (o.er || 2.1), Y = yOf(x, y), a = add(new T.Mesh(new T.CylinderGeometry(R, R, r * 1.5, 40), o.endOut || m)), b = add(new T.Mesh(new T.CylinderGeometry(R * .6, R * .6, r * 1.9, 40), o.endIn || mat('#fff', { emissive: col('#fff'), emissiveIntensity: .5 })));
    a.position.set(x, Y, -y); b.position.set(x, Y, -y); if (o.glow) glowScene.push(a);
  }
}
function pin(c, y0) { if (!G.pin) return; const g = new T.Group(), m = mat(c, { roughness: .3, emissive: col(c), emissiveIntensity: c === '#fff' ? .55 : .25 }), R = .34;
  const b = new T.Mesh(new T.SphereGeometry(R, 48, 32), m), k = new T.Mesh(new T.ConeGeometry(R * .93, R * 2, 48), m), w = new T.Mesh(new T.SphereGeometry(R * .5, 32, 24), mat(c === '#fff' ? C.b : '#fff', { emissive: col(c === '#fff' ? C.b : '#fff'), emissiveIntensity: .5 }));
  b.position.y = R * 2.5; k.position.y = R * 1.12; k.rotation.x = Math.PI; w.position.set(0, R * 2.72, R * .72); g.add(b, k, w); g.traverse(o => { o.castShadow = true; }); g.position.set(G.pin[0], y0, -G.pin[1]); scene.add(g); }
const inHi = (x, y) => { let r = 0; for (const f of G.land) for (const p of f.p) { let c = false; const o = p[0]; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > y) !== (o[j][1] > y) && x < (o[j][0] - o[i][0]) * (y - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) c = !c; if (c) r = Math.max(r, f.hi); } return r; };
const plane = (c, y, o = {}) => { const m = add(new T.Mesh(new T.PlaneGeometry(60, 60), mat(c, o)), 0); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
const { a, b, c: dk, d: ink } = C;
let sunC = '#ffffff', sunI = 2.2, domeI = 1.5, sunDir = [-4, 7, 3], fog = null, elev = 50, dist = 17, bloom = 0, sunJ = 1.1, look = [0, 0], fov = 32;
const st = C.style;

if (st === 'night') { // 야경: 어두운 판 위에 빛나는 지역과 노선
  plane(C.bg, -.02, { roughness: .5 });
  for (const f of G.land) { const e = f.hi === 1 && !nat; const m = slab(f.p, 0, e ? .42 : f.hi ? .26 : .16 + (nat ? .2 : 0), e ? mat(b, { emissive: col(b), emissiveIntensity: key === 'ggsouth' ? .12 : .32, roughness: .35 }) : mat(f.hi ? lerp(C.slab, b, .4) : nat ? '#4a5a86' : C.slab, { roughness: .42, metalness: .25 })); if (e && m) glowScene.push(m); if (m && key === 'ggsouth') glowScene.pop(); }
  const y = nat ? .47 : .56; routes(() => y, nat ? .042 : .062, mat(nat ? a : '#fff', { emissive: col(nat ? a : '#fff'), emissiveIntensity: 1 }), { glow: 1, dash: nat ? .17 : .26, gap: nat ? .11 : .19, endOut: mat(b, { emissive: col(b), emissiveIntensity: .6 }) });
  pin('#fff', .42); sunI = 1.5; domeI = .85; sunC = '#cfe0ff'; fog = [15, 25]; bloom = .55; elev = 47;
}
if (st === 'clay') { // 흰 건축 모형
  plane(C.bg, -.02, { roughness: .9 });
  if (G.river.length) slab(G.river, -.1, .1, mat(C.river || '#9ed8ff', { roughness: .15 }), 0);
  for (const f of G.land) { const e = f.hi === 1 && !nat; slab(f.p, 0, e ? .62 : f.hi ? .36 : .24 + (nat ? .25 : 0), mat(e ? b : f.hi && !nat ? lerp(a, '#ffffff', .35) : '#eef1f7', { roughness: e ? .45 : .85 }), .05); }
  const y = nat ? .53 : .62; routes(() => y + .1, nat ? .05 : .07, mat(nat ? b : ink, { roughness: .4 }), { dash: nat ? .19 : .27, gap: nat ? .12 : .19, endOut: mat(nat ? dk : ink) });
  pin(C.pinc || '#ff3b4e', .62); sunI = 1.8; domeI = 1.65; sunDir = [-6, 6, 2]; fog = [15.5, 24]; elev = 52;
}
if (st === 'tile') { // 땅을 네모나게 떠낸 조각 모형. C.city면 작은 건물도 세운다
  plane(C.bg, -2.1, { roughness: 1 });
  const W = 4.72, q = .62, s = new T.Shape(); s.moveTo(-W + q, -W); s.lineTo(W - q, -W); s.quadraticCurveTo(W, -W, W, -W + q); s.lineTo(W, W - q); s.quadraticCurveTo(W, W, W - q, W); s.lineTo(-W + q, W); s.quadraticCurveTo(-W, W, -W, W - q); s.lineTo(-W, -W + q); s.quadraticCurveTo(-W, -W, -W + q, -W);
  const blk = (y0, h, c) => { const g = new T.ExtrudeGeometry(s, { depth: h - .06, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 4, bevelOffset: -.05, curveSegments: 16 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); add(new T.Mesh(g, mat(c, { roughness: .6 }))); };
  blk(-1.25, .5, dk); blk(-.75, .4, lerp(b, dk, .35)); blk(-.35, .34, nat ? '#8fd0ff' : C.base || '#dfe5ee');
  if (G.rivt.length) slab(G.rivt, -.06, .1, mat('#38a9f5', { roughness: .15 }), 0);
  for (const f of G.land) { const e = f.hi === 1 && !nat; slab(f.t, 0, e ? .5 : f.hi ? .3 : nat ? .45 : .2, mat(e ? b : f.hi && !nat ? lerp(a, '#fff', .35) : '#f4f6fa', { roughness: .6 }), .045); }
  if (C.city) { let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, g = new T.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); const im = new T.InstancedMesh(g, mat('#fff', { roughness: .5 }), G.pts.length), M = new T.Matrix4(); let n = 0;
    for (const [x, y, d, r] of G.pts) { const u = rnd(), v = rnd(); if (Math.max(Math.abs(x), Math.abs(y)) > 4.4 || r < .17 || (d > .02 && u < .45)) continue; const e = d < .02, h = e ? .1 + 1.05 * v * v * Math.exp(-r * .8) + .12 * u : .05 + .14 * v; M.compose(new T.Vector3(x, e ? .5 : .2, -y), new T.Quaternion(), new T.Vector3(.1 + .05 * u, h, .1 + .05 * v)); im.setMatrixAt(n, M); im.setColorAt(n++, e ? lerp(a, '#ffffff', .25 + .6 * u) : col('#ffffff')); } im.count = n; add(im); }
  routes(() => nat ? .52 : .66, nat ? .055 : .078, mat(nat ? b : C.line || ink, { roughness: .35 }), { lim: 4.5, dash: nat ? .2 : .28, gap: nat ? .12 : .19, endOut: mat(nat ? dk : C.line || ink) });
  pin(C.pinc || '#ff3b4e', .5); sunI = 2; domeI = 1.45; sunDir = [-6, 7, 3]; fog = [20, 35]; elev = 34; fov = 24;
}
if (st === 'pillars' || st === 'city') { // 기둥 지도 / 건물 숲
  const cityS = st === 'city'; plane(C.bg, -.02, { roughness: .7 });
  if (cityS && G.river.length) { const r = slab(G.river, -.08, .09, mat(C.river, { roughness: .12, metalness: .3, emissive: col(C.river), emissiveIntensity: .35 }), 0); }
  const g = cityS ? new T.BoxGeometry(1, 1, 1) : new T.CylinderGeometry(.103, .103, 1, 6); g.translate(0, .5, 0);
  const im = new T.InstancedMesh(g, mat('#fff', { roughness: cityS ? .5 : .38 }), G.pts.length), M = new T.Matrix4(), H = [];
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; let n = 0;
  G.pts.forEach(([x, y, d, r]) => {
    if (Math.abs(x) > 7) return; const u = rnd(); let h, cc;
    if (cityS) { if (r < .13) return; const k = Math.exp(-d * 1.6), kr = Math.exp(-r * 1.3); h = .06 + (.1 + .75 * u * u * kr + .22 * u) * (.25 + .75 * k); cc = lerp(C.lo2, C.hi2, d < .02 ? .35 + .65 * Math.min(1, h * 1.3) : .12 * k); const w = .1 + rnd() * .07; M.compose(new T.Vector3(x + (rnd() - .5) * .04, 0, -y), new T.Quaternion(), new T.Vector3(w, h, .1 + rnd() * .07)); }
    else { const k = nat ? Math.exp(-r * 1.5) : d < .02 ? 1 : .62 * Math.exp(-d * 1.05); h = .1 + (nat ? .8 : 1.05) * k + u * .07; cc = k > .99 && !nat ? lerp(a, '#ffffff', .1 + .45 * u) : lerp(C.lo2, C.hi2, Math.min(1, k * (nat ? 1.1 : .75))); M.makeTranslation(x, 0, -y); M.scale(new T.Vector3(1, h, 1)); }
    im.setMatrixAt(n, M); im.setColorAt(n, cc); H.push([x, y, h]); n++; });
  im.count = n; add(im);
  const top = (x, y) => { let m = .1; for (const q of H) if (Math.abs(q[0] - x) < .26 && Math.abs(q[1] - y) < .26 && q[2] > m) m = q[2]; return m + .07; };
  if (cityS) routes(() => .16, .07, mat(C.line, { emissive: col(C.line), emissiveIntensity: .9 }), { glow: 1, dash: .3, gap: .13, endOut: mat(C.line, { emissive: col(C.line), emissiveIntensity: .6 }) });
  else routes(top, nat ? .05 : .068, mat('#fff', { emissive: col('#fff'), emissiveIntensity: .7 }), { glow: 1, dash: nat ? .19 : .27, gap: nat ? .12 : .19, endOut: mat(dk) });
  if (!cityS) pin('#fff', 1.15); sunI = 2.2; domeI = cityS ? 1 : 1.1; fog = [15.5, 25]; elev = cityS ? 42 : 48; bloom = cityS ? .6 : .3;
}
if (st === 'steps') { // 종이를 층층이 쌓은 지도
  plane(C.bg, -.02, { roughness: .95 });
  const n = G.terr.length; G.terr.forEach((p, i) => slab(p, i * .17, .17, mat(lerp(C.lo2, C.hi2, i / (n - 1)), { roughness: .9 }), .02));
  const y = (x, yy) => nat ? .92 : .92; routes(y, nat ? .05 : .068, mat(C.line, { roughness: .4 }), { dash: nat ? .19 : .27, gap: nat ? .12 : .19, endOut: mat(C.line) });
  pin(C.pinc || '#ff3b4e', .85); sunI = 2.6; domeI = 1.35; sunDir = [-5, 6, 2]; fog = [16, 26]; elev = 54;
}
if (st === 'lux') { // 검정과 금
  plane(C.bg, -.02, { roughness: .35, metalness: .3 });
  if (G.river.length) slab(G.river, -.08, .09, mat(C.river, { roughness: .15, metalness: .5, emissive: col(C.river), emissiveIntensity: .25 }), 0);
  for (const f of G.land) { const e = f.hi === 1; slab(f.p, 0, e ? .4 : .14, mat(e ? C.hi2 : C.slab, { roughness: .4, metalness: e ? .15 : .35 }), .045); }
  routes(() => .55, .085, mat(C.line, { emissive: col(C.line), emissiveIntensity: .55, roughness: .25 }), { glow: 1, dash: .3, gap: .17, er: 1.9, endOut: mat(C.line, { emissive: col(C.line), emissiveIntensity: .3 }) });
  sunI = 2.6; domeI = .9; sunC = '#fff0d0'; fog = [15, 25]; bloom = .5; elev = 46;
}
if (st === 'rise') { // 구마다 높이가 다른 판
  plane(C.bg, -.02, { roughness: .9 });
  if (G.river.length) slab(G.river, -.08, .1, mat(C.river, { roughness: .15, emissive: col(C.river), emissiveIntensity: .15 }), 0);
  let i = 0; const hs = {}; for (const f of G.land) { const e = f.hi === 1, k = (i++ * .618) % 1; const h = e ? .55 + k * .55 : .12; hs[f.n] = h; slab(f.p, 0, h, mat(e ? lerp(b, a, k) : C.slab, { roughness: .5 }), .05); }
  const hAt = (x, y) => { let r = .14; for (const f of G.land) for (const p of f.p) { let c = false; const o = p[0]; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > y) !== (o[j][1] > y) && x < (o[j][0] - o[i][0]) * (y - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) c = !c; if (c) r = Math.max(r, hs[f.n]); } return r; };
  const top = (x, y) => Math.max(...[[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]].map(([p, q]) => hAt(x + p, y + q))) + .1;
  routes(top, .075, mat(C.line, { roughness: .35, emissive: col(C.line), emissiveIntensity: .35 }), { dash: .27, gap: .17, endOut: mat(ink) });
  sunI = 2.4; domeI = 1.6; sunDir = [-5, 6, 3]; fog = [15.5, 25]; elev = 47;
}

const cam = new T.PerspectiveCamera(fov, 1, 1, 60), E = (C.elev || elev) * Math.PI / 180, az = (C.az || 0) * Math.PI / 180, DD = C.dist || dist;
const tgt = new T.Vector3(C.lx || 0, 0, C.lz || 0); cam.position.set(tgt.x + DD * Math.cos(E) * Math.sin(az), DD * Math.sin(E), tgt.z + DD * Math.cos(E) * Math.cos(az)); cam.lookAt(tgt);
scene.fog = new T.Fog(col(C.bg), DD - 17 + fog[0] + (C.fogA || 0) + 4, DD - 17 + fog[1] + 1);
const light = (sz) => { const l = new T.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(sz, sz); Object.assign(l.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); l.shadow.bias = -.0006; l.shadow.normalBias = .02; scene.add(l, l.target); return l; };
const sun = light(2048), dome = light(1024); sun.color = col(sunC); dome.color = col(C.dome || '#ffffff');
scene.add(new T.AmbientLight('#ffffff', .25));
// 빛을 조금씩 옮겨 여러 번 그려 평균을 낸다: 부드러운 그림자와 매끈한 가장자리
const N = C.N || 24, rt = new T.WebGLRenderTarget(S, S, { type: T.FloatType }), buf = new Float32Array(S * S * 4), acc = new Float32Array(S * S * 3);
const hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const shift = (C.shift || 0) * S; scene.background = col(C.bg);
for (let i = 1; i <= N; i++) {
  const u = hal(i, 2), v = hal(i, 3), w = hal(i, 5), q = hal(i, 7);
  sun.position.set(sunDir[0] + (u - .5) * sunJ * 2, sunDir[1], sunDir[2] + (v - .5) * sunJ * 2).multiplyScalar(2); sun.intensity = sunI;
  const ph = 2 * Math.PI * w, cs = Math.sqrt(1 - q * .92), sn = Math.sqrt(1 - cs * cs); dome.position.set(Math.cos(ph) * sn, cs + .05, Math.sin(ph) * sn).multiplyScalar(18); dome.intensity = domeI;
  cam.setViewOffset(S, S, u - .5, v - .5 - shift, S, S);
  renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, buf);
  for (let p = 0, o = 0; p < buf.length; p += 4, o += 3) { acc[o] += buf[p]; acc[o + 1] += buf[p + 1]; acc[o + 2] += buf[p + 2]; }
}
const cv = document.getElementById('c'), x2 = cv.getContext('2d'), im = x2.createImageData(S, S);
const enc = v => { v = v / N; v = v > .75 ? .75 + .25 * (1 - Math.exp(-(v - .75) * 4)) : v; return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); };
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = ((S - 1 - y) * S + x) * 3, o = (y * S + x) * 4, n = Math.random() - .5; for (let k = 0; k < 3; k++) im.data[o + k] = enc(acc[p + k]) + n; im.data[o + 3] = 255; }
x2.putImageData(im, 0, 0);
if (bloom && glowScene.length) { // 빛나는 것만 따로 그려 번지게 겹친다
  const keep = new Set(glowScene), blk = new T.MeshBasicMaterial({ color: 0, fog: false }), old = new Map();
  scene.traverse(o => { if (o.isMesh) { old.set(o, o.material); o.material = keep.has(o) ? new T.MeshBasicMaterial({ color: o.material.emissive, fog: false }) : blk; } });
  scene.background = col('#000'); cam.setViewOffset(S, S, 0, -shift, S, S); renderer.setRenderTarget(null); renderer.render(scene, cam);
  x2.globalCompositeOperation = 'screen'; for (const [r, k] of [[8, 1], [26, .9], [60, .8]]) { x2.filter = `blur(${r}px)`; x2.globalAlpha = bloom * k; x2.drawImage(renderer.domElement, 0, 0); }
}
window.done = true;
