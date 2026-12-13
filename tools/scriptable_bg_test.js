// 백그라운드 가능성 시험(2026-12-13) — Scriptable 스크립트 '배경 시험'에 아래 한 줄을 넣어 씀
//   const s = await new Request('https://raw.githubusercontent.com/min123172317-max/blog-images/main/tools/scriptable_bg_test.js?t=' + Date.now()).loadString(); await eval('(async () => {' + s + '\n})()');
// ① 단축어 자동화(실행 시 열기·보기 끔)로 실행 = 백그라운드 → 몇 초까지 살아 있는지 파일에 1초마다 기록(최대 180초)
// ② Scriptable 앱에서 직접 실행 = 결과 보기 + 화면 없는 요청(Request)이 네이버 로그인을 공유하는지 확인 → 결과 복사
const fm = FileManager.local();
const F = fm.joinPath(fm.documentsDirectory(), 'ms_bg_test.txt');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
if (!config.runsInApp) {
  const head = '시작 ' + new Date().toLocaleString() + ' (백그라운드)';
  fm.writeString(F, head + '\n0초');
  for (let i = 1; i <= 180; i++) {
    await new Promise(r => Timer.schedule(1000, false, r));
    fm.writeString(F, head + '\n살아 있음 ' + i + '초');
  }
  fm.writeString(F, head + '\n180초 끝까지 완료');
  const n = new Notification(); n.title = '배경 시험: 180초 끝까지 살아 있음'; await n.schedule();
  Script.complete();
} else {
  const bg = fm.fileExists(F) ? fm.readString(F) : '백그라운드 기록 없음(아직 자동화로 안 돌림)';
  let ck = '';
  try {
    const r = new Request('https://blog.naver.com/PostWriteForm.naver?blogId=minsadong17&Redirect=Write');
    r.headers = { 'User-Agent': UA };
    await r.loadString();
    const u = String((r.response && r.response.url) || '');
    ck = /nid\.naver\.com/.test(u) ? '화면 없는 요청: 로그인 공유 안 됨(' + u.slice(0, 60) + ')' : '화면 없는 요청: 로그인 공유됨(' + u.slice(0, 60) + ')';
  } catch (e) { ck = '화면 없는 요청 오류 ' + e; }
  const t = '[배경 시험 결과]\n' + bg + '\n' + ck;
  Pasteboard.copy(t);
  const a = new Alert(); a.title = '결과(복사됨 → 채팅에 붙여 주세요)'; a.message = t; a.addAction('확인'); await a.present();
  Script.complete();
}
