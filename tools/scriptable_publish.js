// 민솜 무인 예약 발행 — Scriptable v2.4.1 (2026-12-13)
// v2.4: 충전기 모드 'auto seoul'(MODE 줄 또는 이름 '자동 충전 서울'). 단축어 '충전기 연결 시' 자동화용.
//       자주 꽂아도 안전: 새로 올릴 글이 없으면 네이버를 열지 않고 1~2초 만에 조용히 끝남(알림 없음).
//       이미 처리한 대기열 그대로면 건너뜀 · 다른 실행이 돌고 있으면 건너뜀(중복 발행 방지) · 실패하면 30분 쉬었다 다시.
//       잠긴 채로 꽂으면 iOS가 앱을 못 열어 아무 일도 안 일어남 → 다음에 잠금 풀린 상태로 꽂을 때 다시 시도.
// v2: 입력 'seoul 1'처럼 숫자를 붙이면 그 편수만 발행(시험용). 입력 'check seoul'은 로그인만 확인해 풀려 있을 때만 알림(밤 10시 자동화용).
//     알림에 실행 방식(앱/백그라운드)·화면 잠김 여부를 함께 적어 잠금 상태 시험 결과를 알 수 있게 함.
// 하는 일: data/publish_queue.tsv 대기열에서 안 올린 글을 한 편씩
//   글쓰기 화면 열기 → tools/naver_paste.js(무인 모드) 실행 → 결과 확인 → 다음 글 … → 끝나면 휴대폰 알림.
// 설치(휴대폰만): Scriptable 앱 → 오른쪽 위 + → 아래 한 줄만 붙여넣고, 위 제목을 눌러 이름을 '민솜 발행'으로.
//   const s = await new Request('https://raw.githubusercontent.com/min123172317-max/blog-images/main/tools/scriptable_publish.js?t=' + Date.now()).loadString(); await eval('(async () => {' + s + '\n})()');
// 이 파일을 고치면 Scriptable 쪽은 그대로 두어도 다음 실행부터 새 코드가 적용됩니다.
// 로그인: Scriptable 안 브라우저는 사파리와 로그인이 따로입니다 → 처음 한 번 메뉴의 '네이버 로그인'에서 로그인('로그인 상태 유지' 켜기).
//   서울·민솜이 다른 아이디면 발행할 블로그 아이디로 로그인되어 있어야 합니다(바꿀 때 다시 로그인).
// 실행 방법: ① 앱에서 실행 → 메뉴  ② 단축어 '스크립트 실행'(앱에서 실행 켜기)에 입력 'seoul' 또는 'minsom' → 메뉴 없이 바로 발행
//   단축어 개인 자동화(특정 시간)에 ②를 넣으면 그 시각에 자동으로 돕니다. 화면이 잠겨 있으면 iOS가 앱을 못 열 수 있습니다.

const RAW = 'https://raw.githubusercontent.com/min123172317-max/blog-images/main/';
const BLOGS = { seoul: { id: 'minsadong17', name: '서울' }, minsom: { id: 'minsoaa', name: '민솜' } };
// 사파리 '데스크탑 웹사이트 요청'과 같은 PC 화면을 받기 위한 표시
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const PER_POST_MS = 8 * 60 * 1000;  // 한 편 최대 8분
const MAX_POSTS = 8;
const fm = FileManager.local();
const LOG = fm.joinPath(fm.documentsDirectory(), 'ms_publish_last.txt');

function sleep(ms) { return new Promise(r => Timer.schedule(ms, false, r)); }
async function ev(wv, js) { return await wv.evaluateJavaScript(js, false); }
function writeUrl(id) { return 'https://blog.naver.com/PostWriteForm.naver?blogId=' + id + '&Redirect=Write&redirect=Write&widgetTypeCall=true&directAccess=false'; }

async function login(blog) {
  const b = BLOGS[blog] || BLOGS.seoul;
  const wv = new WebView();
  const req = new Request('https://nid.naver.com/nidlogin.login?mode=form&url=' + encodeURIComponent('https://blog.naver.com/' + b.id));
  req.headers = { 'User-Agent': UA };
  await wv.loadRequest(req);
  await wv.present(true);  // 로그인 후 왼쪽 위 '닫기'
  const a = new Alert();
  a.title = '로그인 창을 닫았습니다';
  a.message = '발행을 실행하면 로그인됐는지 먼저 확인합니다. 로그인이 풀려 있으면 알림으로 알려 드립니다.';
  a.addAction('확인');
  await a.present();
}

function line(r, i) {
  const icon = r.status === 'ok' ? '✅' : r.status === 'empty' ? '🏁' : r.status === 'login' ? '🔑' : r.status === 'skip' ? '⛔' : '❌';
  return (i + 1) + '. ' + icon + ' ' + (r.title || '') + (r.title ? ' — ' : '') + (r.msg || '') + (r.step ? ' [' + r.step + ']' : '');
}

let LAST = [];
async function publish(blog, limit, quiet) {
  const b = BLOGS[blog] || BLOGS.seoul;
  const wv = new WebView();
  if (config.runsInApp) wv.present(true);  // 앱에서 돌면 진행 화면을 보여 줌(닫아도 계속 돎)
  const results = LAST = [];
  const max = limit > 0 ? limit : MAX_POSTS;
  for (let n = 0; n < max; n++) {
    const t0 = Date.now();
    const req = new Request(writeUrl(b.id) + '&msn=' + t0);
    req.headers = { 'User-Agent': UA };
    try { await wv.loadRequest(req); } catch (e) { results.push({ status: 'fail', msg: '글쓰기 화면 열기 실패 ' + e }); break; }
    await sleep(1500);  // v39(naver_paste): 2.5초→1.5초(편집기는 naver_paste가 최대 20초 기다림)
    let href = '';
    try { href = await ev(wv, 'location.href'); } catch (e) {}
    if (/nid\.naver\.com/.test(href)) { results.push({ status: 'login', msg: '네이버 로그인이 풀려 있음 → 메뉴에서 로그인' }); break; }
    await ev(wv, "window.__msAutoResult=null;window.__msAuto={one:true,blog:'" + blog + "'};" +
      "fetch('" + RAW + "tools/naver_paste.js?t='+Date.now()).then(function(r){return r.text()}).then(function(t){(0,eval)(t)})" +
      ".catch(function(e){window.__msAutoResult={status:'fail',step:'불러오기',msg:String(e),t:Date.now()}});'started'");
    let res = null, lastHref = href;
    while (Date.now() - t0 < PER_POST_MS) {
      await sleep(1500);  // v39: 결과 확인 4초→1.5초 간격
      let j = null;
      try {
        j = JSON.parse(await ev(wv, "(function(){var o=window.__msAutoResult||null;if(!o){try{o=JSON.parse(localStorage.getItem('msAutoLast')||'null')}catch(e){}}return JSON.stringify({o:o,href:location.href})})()"));
      } catch (e) { continue; }  // 화면이 넘어가는 중
      lastHref = j.href;
      const o = j.o;
      if (!o || !(o.t >= t0)) continue;
      if (o.status !== 'publishing') { res = o; break; }
      // 발행을 누른 뒤 네이버가 글 화면으로 넘기면 스크립트가 꺼짐 → 넘어간 것 = 발행된 것
      if (!/PostWriteForm|postwrite/i.test(j.href)) { res = Object.assign({}, o, { status: 'ok', msg: '발행 누른 뒤 글 화면으로 넘어감(발행됨)' }); break; }
    }
    if (!res) res = { status: 'fail', msg: '8분 안에 결과 없음', step: String(lastHref).replace(/^https:\/\/blog\.naver\.com/, '').slice(0, 60) };
    results.push(res);
    if (res.status === 'skip') continue;  // v39: 발행 전 검사에 걸린 글은 임시저장만 하고 다음 글로
    if (res.status !== 'ok') break;  // 실패하면 멈춤(같은 글을 되풀이하지 않게). 'empty'(남은 글 없음)도 여기서 끝
  }
  const ok = results.filter(r => r.status === 'ok').length;
  const bad = results.filter(r => r.status === 'fail' || r.status === 'login' || r.status === 'skip');
  const head = b.name + ' 예약 발행 ' + ok + '편 완료' + (bad.length ? ' · 검사 걸림·멈춤 ' + bad.length + '건(임시저장됨)' : '') + ' (' + (config.runsInApp ? '앱' : '백그라운드') + ')';
  const text = new Date().toLocaleString() + ' ' + head + '\n' + results.map(line).join('\n') +
    (bad.length ? '\n\n진단:\n' + bad.map(r => (r.diag || '') + (r.skipped ? '\n건너뜀: ' + r.skipped.join(' / ') : '')).join('\n') : '') +
    results.filter(r => r.skipped && r.skipped.length).map(r => '\n건너뜀: ' + r.skipped.join(' / ')).join('');
  fm.writeString(LOG, text);
  if (quiet && !ok && !bad.length) return text;  // 충전기 모드: 올린 것도 실패도 없으면 알림 안 함
  const nt = new Notification();
  nt.title = head;
  nt.body = results.map(line).join('\n').slice(0, 900);
  await nt.schedule();
  return text;
}

async function check(blog) {
  const b = BLOGS[blog] || BLOGS.seoul;
  const wv = new WebView();
  const req = new Request(writeUrl(b.id) + '&msn=' + Date.now());
  req.headers = { 'User-Agent': UA };
  let href = '', why = '';
  try { await wv.loadRequest(req); await sleep(2500); href = await ev(wv, 'location.href'); } catch (e) { why = String(e); }
  const out = /nid\.naver\.com/.test(href) ? 'login' : why ? 'error' : 'ok';
  fm.writeString(fm.joinPath(fm.documentsDirectory(), 'ms_login_check.txt'), new Date().toLocaleString() + ' ' + b.name + ' 로그인 ' + out + ' ' + why);
  if (out !== 'ok') {
    const nt = new Notification();
    nt.title = out === 'login' ? '🔑 ' + b.name + ' 네이버 로그인이 풀렸습니다' : '⚠️ ' + b.name + ' 로그인 확인 실패';
    nt.body = out === 'login' ? '자기 전에 Scriptable → 민솜 발행 → 네이버 로그인 (' + b.name + ')' : why.slice(0, 200);
    await nt.schedule();
  }
  return b.name + ' 로그인 ' + out;
}

// v2.4: 충전기 모드 — 새 글이 있을 때만 발행
const AUTO_ST = fm.joinPath(fm.documentsDirectory(), 'ms_auto_state.json');
// v2.4.1: 파일이 없으면 Scriptable은 null을 돌려줌 → JSON.parse(null)=null 오류(12/13 실측) → 항상 객체로
function readSt() { try { if (!fm.fileExists(AUTO_ST)) return {}; const o = JSON.parse(fm.readString(AUTO_ST) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function saveSt(o) { fm.writeString(AUTO_ST, JSON.stringify(o)); }
async function futureLines(blog) {
  const r = new Request(RAW + 'data/publish_queue.tsv?t=' + Date.now());
  const t = await r.loadString();
  const now = Date.now() + 15 * 60000;  // naver_paste.js와 같게: 15분 안쪽 시각은 건너뜀
  return t.split('\n').map(l => l.replace(/\r$/, '')).filter(l => {
    if (!l.trim() || /^#/.test(l) || /^폴더\t/.test(l)) return false;
    const c = l.split('\t'), k = String(c[1] || '').trim().toLowerCase();
    if (k && k !== blog) return false;
    if (/예약됨|발행됨|완료/.test(c[4] || '')) return false;  // naver_paste v47: 5번째 칸 '예약됨'이면 이미 올린 글
    const m = String(c[2] || '').match(/(\d{4})-(\d\d?)-(\d\d?)\s+(\d\d?):(\d\d)/);
    return m && new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() > now;
  });
}
async function autoRun(blog) {
  const st = readSt(), now = Date.now();
  const note = s => { st.last = new Date().toLocaleString() + ' ' + s; saveSt(st); return s; };
  if (st.lockAt && now - st.lockAt < 45 * 60000) return note('건너뜀: 다른 실행 중');
  let lines;
  try { lines = await futureLines(blog); } catch (e) { return note('건너뜀: 대기열 못 읽음 ' + e); }
  if (!lines.length) return note('건너뜀: 앞으로 올릴 글 없음');
  const sig = lines.join('\n');
  if (st.sig === sig) return note('건너뜀: 이미 처리한 대기열');
  if (st.failAt && now - st.failAt < 30 * 60000) return note('건너뜀: 30분 전 실패, 쉬는 중');
  st.lockAt = now; saveSt(st);
  let text = '';
  try { text = await publish(blog, 0, true); } catch (e) { text = '오류 ' + e; LAST.push({ status: 'fail', msg: String(e) }); }
  const st2 = readSt();
  delete st2.lockAt;
  if (LAST.some(r => r.status === 'empty')) { st2.sig = sig; delete st2.failAt; }
  else if (LAST.some(r => r.status === 'fail' || r.status === 'login')) st2.failAt = Date.now();
  st2.last = new Date().toLocaleString() + ' 실행함';
  saveSt(st2);
  return text;
}

async function showLast() {
  const t = fm.fileExists(LOG) ? fm.readString(LOG) : '지난 결과가 없습니다.';
  Pasteboard.copy(t);
  const a = new Alert();
  a.title = '지난 결과 (복사됨 → 채팅에 붙여 주세요)';
  a.message = t.slice(0, 1500);
  a.addAction('확인');
  await a.present();
}

// 새 단축어 동작 'Run saved script'(Input Type=Text)는 입력이 plainTexts 쪽으로 올 수 있어 둘 다 읽음(v2.1)
const pick = v => Array.isArray(v) ? v[0] : v;
const param = String(pick(args.shortcutParameter) || pick(args.plainTexts) || (args.queryParameters && args.queryParameters.mode) || '').trim().toLowerCase();
// v2.2: 단축어에서 글자 입력이 안 될 때를 위해, 입력이 없으면 Scriptable 스크립트 이름으로 정함
//   이름 '자동 서울 1' = seoul 1, '자동 서울' = seoul, '자동 확인 서울' = check seoul (민솜도 같은 방식)
let pm = param.match(/^(check\s+|auto\s+)?(seoul|minsom)(?:[\s:,]+(\d+))?$/);
if (!param) {
  // v2.3: 아이폰 파일 이름의 한글은 자모가 풀린 형태(NFD)라 NFC로 맞춰야 '자동 서울'이 읽힘(v2.2 실패 원인)
  //       설치 줄 맨 앞에 const MODE='seoul 1'; 처럼 적어도 됨(이름보다 우선)
  const nm = String((typeof MODE !== 'undefined' && MODE) || Script.name() || '').normalize('NFC').trim();
  const em = nm.toLowerCase().match(/^(check\s+|auto\s+)?(seoul|minsom)(?:[\s:,]+(\d+))?$/);
  if (em) pm = em;
  const k = nm.match(/^자동\s*(확인\s*|충전\s*)?(서울|민솜)(?:\s*(\d+))?/);
  if (k) pm = [nm, k[1] ? (/충전/.test(k[1]) ? 'auto ' : 'check ') : undefined, k[2] === '서울' ? 'seoul' : 'minsom', k[3]];
}
let out = '';
if (pm && pm[1] && /^auto/.test(pm[1])) out = await autoRun(pm[2]);
else if (pm && pm[1]) out = await check(pm[2]);
else if (pm) out = await publish(pm[2], +(pm[3] || 0));
else if (param === 'login') await login('seoul');
else {
  const a = new Alert();
  a.title = '민솜 무인 발행';
  a.message = '대기열(data/publish_queue.tsv)의 안 올린 글을 차례로 예약 발행합니다.';
  a.addAction('서울 블로그 발행 시작');
  a.addAction('민솜 블로그 발행 시작');
  a.addAction('네이버 로그인 (서울)');
  a.addAction('네이버 로그인 (민솜)');
  a.addAction('지난 결과 보기·복사');
  a.addCancelAction('취소');
  const i = await a.presentSheet();
  if (i === 0) out = await publish('seoul');
  else if (i === 1) out = await publish('minsom');
  else if (i === 2) await login('seoul');
  else if (i === 3) await login('minsom');
  else if (i === 4) await showLast();
}
if (out) Script.setShortcutOutput(out);
Script.complete();
