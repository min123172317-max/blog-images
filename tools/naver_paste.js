/* 민솜 네이버 붙여넣기 v7 (2026-12-10)
 * 아이폰 단축어 '웹 페이지에서 JavaScript 실행'으로 네이버 글쓰기 화면 안에서 실행됩니다.
 * 하는 일: 저장소 최신 글 목록 표시 → 고른 글의 제목·본문(사진 포함)을 편집기에 넣기 → 임시저장.
 * 발행은 하지 않습니다(민국이 직접 누름).
 * 단축어 설정: 동작 1개 '웹 페이지에서 JavaScript 실행'(공유 시트에 표시, Safari 웹 페이지), 스크립트 칸에 아래 로더만 넣습니다.
 *   window.__msDone=completion;fetch('https://raw.githubusercontent.com/min123172317-max/blog-images/main/tools/naver_paste.js?t='+Date.now()).then(r=>r.text()).then(t=>{(0,eval)(t)}).catch(e=>completion('불러오기 실패: '+e));
 * 이 파일을 고치면 단축어는 그대로 두어도 다음 실행부터 새 코드가 적용됩니다.
 * 글 재료: https://raw.githubusercontent.com/min123172317-max/blog-images/main/<폴더>/index.html
 * v3: 본문 넣기 5가지 방식(붙여넣기 이벤트 강제 데이터·beforeinput insertFromPaste·insertHTML) + 마지막 안전장치로
 *     글을 고를 때 진짜 클립보드에 복사 → 자동이 막히면 '본문 칸 길게 눌러 붙여넣기' 1번만 안내 → 들어오면 자동 저장.
 *     저장 확인(저장 숫자 증가) 뒤 새 글쓰기 화면으로 자동 이동. 서울 아이디로 로그인한 화면이면 서울(seoul) 글을 위로.
 * v4: 사파리가 가짜 붙여넣기를 무시(본문칸 편집가능=X)해서 ① 편집기 내부데이터로 제목 넣기 ② 숨은 입력칸 자동 ③ 칸을 한 번 톡 → 진짜 커서에
 *     스크립트가 넣기(붙여넣기 손동작 없음) ④ 마지막으로 직접 붙여넣기. 저장은 저장시각 글자 변화로도 확인, 끝나면 점3개→새 글쓰기.
 * v5: 진짜 입력칸은 숨은 iframe의 BODY(본문 자동 성공 실측). 제목은 톡 1번만(자동은 본문 끝에 붙음), 한 방식이 글을 바꾸면 다음 방식 중지,
 *     '자동저장' 시각은 저장 성공으로 안 봄, 자동 저장 확인 안 되면 민국이 저장 1번 → 이어서 새 글쓰기.
 * v6: 민국 제안 순서 — 제목 칸으로 커서(클릭 흉내·위 화살표·Cmd+위) → 제목 붙여넣기 → 0.5초 → 아래 화살표/Enter로 본문 → 본문 붙여넣기.
 *     엉뚱한 곳에 들어가면 Cmd+Z로 되돌림. '작성 중인 글이 있습니다' 창은 시작할 때와 새 글쓰기 뒤 '취소'.
 * v7: 저장 뒤 대기 1초. 새 글쓰기는 편집기 iframe만 새로 열어 스크립트가 살아 있게 하고 '작성 중인 글' 창을 최대 25초 기다려 취소.
 *     이 글의 작성중 백업(브라우저 저장소)도 정리.
 * v8: 대표 이미지. 붙여넣은 사진은 바깥(깃허브) 주소라 대표로 못 고를 수 있어, 대표 사진(00.jpg, 없으면 첫 사진)만
 *     '사진 파일 붙여넣기'(안 되면 끌어놓기·파일칸)로 네이버에 직접 올리고 그 자리에서 이어 본문을 넣은 뒤 그 사진의 '대표' 버튼을 누름.
 *     사진이 네이버/바깥 주소인지, 대표 버튼을 찾았는지 회색 진단 글씨로 남김(다음 실행 목록 화면에도 지난 진단 표시).
 * v9: '작성 중인 글이 있습니다' 창은 화면 고정 상자라 v7·v8의 보임 검사(offsetParent)에 걸려 취소를 못 눌렀음 → 크기로 판정.
 *     새 글쓰기 뒤 60초(시작 때 20초) 동안 계속 살피다 뜨면 '취소'만 누름('확인'은 절대 안 누름).
 * v10: v9에서 시작하자마자 취소를 누르자 단축어 '컴플리션 핸들러 시간 초과' + 페이지 멈춤. 단축어에 결과를 맨 먼저 돌려주고,
 *     취소는 그 뒤에 진짜 click 1번(1.5초 간격 최대 3번), 누르는 3초 동안 네이버 확인 창은 자동 '예', 창 글자가 없으면 단추 검사 안 함.
 * v11: 그래도 취소 안 됨(손으로는 됨). 끝에 새 화면이 늦으면 페이지 전체 이동(스크립트 꺼짐)으로 빠지던 길을 막고(편집기 iframe이 있으면 이동 안 함),
 *     취소를 click→포인터→터치→안쪽글자→Esc 순서로 하나씩 눌러 사라졌는지 보고, 결과를 상자와 다음 실행 목록 화면에 남김.
 * v12: 3번 중 성공 1번은 민국이 손으로 저장한 때 → 창은 '취소'보다 '안 뜨게' 막는 게 맞음. 저장 마무리('저장 중' 사라짐) 기다린 뒤,
 *     새 화면이 뜨는 10초 동안 0.1초마다 작성중 백업을 지움(\u 글자 풀어서 제목·본문 비교, 이름이 백업류인 칸). 저장소 칸 이름을 진단에 남김.
 * 크롬(서울 아이디)용 북마크릿: 북마크 주소칸에 아래 한 줄 → 크롬 주소창에 북마크 이름 입력 후 눌러 실행.
 *   javascript:fetch('https://raw.githubusercontent.com/min123172317-max/blog-images/main/tools/naver_paste.js?t='+Date.now()).then(r=>r.text()).then(t=>{(0,eval)(t)}).catch(e=>alert('불러오기 실패: '+e));void 0
 */
(function () {
  'use strict';
  var REPO = 'min123172317-max/blog-images';
  var RAW = 'https://raw.githubusercontent.com/' + REPO + '/main/';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/?ref=main';
  var LIST_MAX = 8;
  var VER = 'v12';
  var REP_UPLOAD = true;  // 대표 사진을 네이버에 직접 올리기(끄면 v7처럼 통째 붙여넣기)
  var REP_RE = /\/00\.(jpe?g|png|webp)(\?|$)/i;

  // 단축어에 결과를 한 번만 돌려줍니다(안 돌려주면 단축어가 멈춘 것처럼 보임).
  var doneFn = window.__msDone || (typeof completion === 'function' ? completion : null);
  var doneSent = false;
  function done(msg) {
    if (doneSent) return;
    doneSent = true;
    try { if (doneFn) doneFn(msg); } catch (e) {}
  }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function txt(el) { return (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function nz(s) { return String(s || '').replace(/\s+/g, ''); }  // 공백 없이 비교(줄바꿈 차이 무시)
  function has(el, s) { return nz(el && (el.innerText || el.textContent)).indexOf(nz(s).slice(0, 10)) >= 0; }

  // ---------- 화면 안 상태 상자(PC 화면을 휴대폰으로 보므로 vw 단위로 크게) ----------
  var box;
  function ui() {
    if (box && box.isConnected) return box;
    var old = document.getElementById('ms-paste-box');
    if (old) old.remove();
    box = document.createElement('div');
    box.id = 'ms-paste-box';
    box.style.cssText = 'position:fixed;left:3vw;right:3vw;top:3vw;z-index:2147483647;background:#fff;' +
      'border:0.6vw solid #111;border-radius:2vw;padding:3vw;font:700 4.2vw/1.4 sans-serif;color:#111;' +
      'box-shadow:0 1vw 4vw rgba(0,0,0,.35);max-height:85vh;overflow:auto;';
    document.body.appendChild(box);
    return box;
  }
  function say(html) { ui().innerHTML = html; }
  function closeBtn() {
    return '<button id="ms-x" style="font:700 4vw sans-serif;padding:2vw 4vw;margin-top:2vw;border:0.4vw solid #111;' +
      'border-radius:1.5vw;background:#eee;">닫기</button>';
  }
  function bindClose() {
    var x = document.getElementById('ms-x');
    if (x) x.onclick = function () { ui().remove(); };
  }
  function fail(step, err) {
    say('<div style="color:#c00">❌ ' + step + '</div><div style="font-weight:400;font-size:3.4vw;margin-top:2vw">' +
      String(err && err.message || err) + (diag ? '<br><br>' + diag : '') + '<br>이 화면을 캡처해서 보내 주세요. (' + VER + ')</div>' + closeBtn());
    bindClose();
  }

  // ---------- 편집기 찾기(최상위 문서 + mainFrame 등 같은 출처 iframe) ----------
  function allDocs() {
    var out = [document];
    for (var i = 0; i < out.length && out.length < 20; i++) {
      var fr = out[i].querySelectorAll('iframe');
      for (var j = 0; j < fr.length; j++) {
        try { if (fr[j].contentDocument && fr[j].contentDocument.body) out.push(fr[j].contentDocument); } catch (e) {}
      }
    }
    return out;
  }
  function editorDoc() {
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].querySelector('.se-content, .se-documentTitle, .se-section-documentTitle, [class*="se-section"]')) return ds[i];
    }
    return null;
  }
  function clickEl(el) {
    var w = el.ownerDocument.defaultView;
    var r = el.getBoundingClientRect();
    var o = { bubbles: true, cancelable: true, view: w, clientX: r.left + 5, clientY: r.top + r.height / 2 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) {
      try {
        var E = t.indexOf('pointer') === 0 && w.PointerEvent ? w.PointerEvent : w.MouseEvent;
        el.dispatchEvent(new E(t, o));
      } catch (e) {}
    });
  }
  function caretInto(el) {
    var d = el.ownerDocument;
    var ed = el.closest('[contenteditable="true"]') || el;
    try { ed.focus({ preventScroll: true }); } catch (e) { try { ed.focus(); } catch (e2) {} }
    var r = d.createRange();
    r.selectNodeContents(el);
    r.collapse(false);
    var s = d.getSelection();
    s.removeAllRanges();
    s.addRange(r);
    return ed;
  }
  // '작성 중인 글이 있습니다 … 이어서 작성하시겠습니까?' → 취소 (글자로 찾음)
  // v10: 누를 때 네이버가 확인 창(confirm)을 띄우면 페이지가 멈춰 단축어가 '시간 초과'가 됨 → 누르는 동안 확인 창은 자동 '예'
  function quietDialogs() {
    allDocs().forEach(function (doc) {
      var w = doc.defaultView;
      try {
        if (w.__msDlg) return;
        w.__msDlg = { c: w.confirm, a: w.alert };
        w.confirm = function () { return true; };
        w.alert = function () {};
        setTimeout(function () { try { w.confirm = w.__msDlg.c; w.alert = w.__msDlg.a; delete w.__msDlg; } catch (e) {} }, 3000);
      } catch (e) {}
    });
  }
  // ---------- '작성 중인 글이 있습니다' 창 → 취소(v11: 누르는 방법 5가지를 하나씩, 결과를 화면에 남김) ----------
  var POP_RE = /작성\s*중인\s*글|이어서\s*작성/;
  function findDraftPopup() {
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      var doc = ds[i];
      if (!doc.body || !POP_RE.test(doc.body.textContent || '')) continue;
      var bs = doc.querySelectorAll('button, a, [role="button"], .se-popup-button-cancel');
      for (var j = 0; j < bs.length; j++) {
        var b = bs[j];
        if (b.closest && b.closest('#ms-paste-box')) continue;
        if (!/^취소$/.test(txt(b)) && !/^취소$/.test((b.textContent || '').replace(/\s+/g, '')) && !/popup-button-cancel/.test(String(b.className))) continue;
        if (!b.getClientRects().length) continue;
        var box = b.parentElement;
        for (var up = 0; up < 8 && box; up++, box = box.parentElement) if (POP_RE.test(box.textContent || '')) return { b: b, box: box, di: i };
      }
      return { b: null, box: null, di: i };  // 글자는 있는데 단추 못 찾음
    }
    return null;
  }
  function popGone(p) { return !p.box || !p.box.isConnected || !p.box.getClientRects().length || !POP_RE.test(p.box.textContent || ''); }
  function touchTap(el) {
    var w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    try {
      var t = new w.Touch({ identifier: Date.now(), target: el, clientX: x, clientY: y, pageX: x, pageY: y });
      ['touchstart', 'touchend'].forEach(function (k) { el.dispatchEvent(new w.TouchEvent(k, { bubbles: true, cancelable: true, touches: k === 'touchstart' ? [t] : [], targetTouches: k === 'touchstart' ? [t] : [], changedTouches: [t] })); });
    } catch (e) {}
    clickEl(el);
  }
  var POP_WAYS = [
    ['click', function (b) { b.click(); }],
    ['포인터', function (b) { clickEl(b); }],
    ['터치', function (b) { touchTap(b); }],
    ['안쪽글자', function (b) { var c = b.querySelector('span') || b; clickEl(c); c.click(); }],
    ['Esc', function (b) { var d = b.ownerDocument, w = d.defaultView; ['keydown', 'keyup'].forEach(function (k) { d.dispatchEvent(new w.KeyboardEvent(k, { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true })); }); }]
  ];
  var popBusy = false, popLog = '';
  function popSave(msg) { popLog = msg; try { localStorage.setItem('msPopLast', new Date().toLocaleTimeString() + ' ' + msg); } catch (e) {} }
  async function cancelDraftAsync(show) {
    if (popBusy) return false;
    var p = findDraftPopup();
    if (!p) return false;
    popBusy = true;
    try {
      if (!p.b) { popSave('창 글자 있음, 취소 단추 못 찾음(문서' + p.di + ')'); if (show) show(popLog); return false; }
      var tries = [];
      for (var i = 0; i < POP_WAYS.length; i++) {
        quietDialogs();
        try { POP_WAYS[i][1](p.b); } catch (e) { tries.push(POP_WAYS[i][0] + '오류'); continue; }
        for (var k = 0; k < 6 && !popGone(p); k++) await sleep(200);
        if (popGone(p)) { tries.push(POP_WAYS[i][0] + '✅'); popSave('취소 눌림: ' + tries.join('→')); if (show) show(popLog); return true; }
        tries.push(POP_WAYS[i][0] + '❌');
        var p2 = findDraftPopup(); if (p2 && p2.b) p = p2;  // 창이 다시 그려졌으면 새 단추로
      }
      popSave('❌ 취소 5가지 모두 안 먹힘(문서' + p.di + ') ' + tries.join('→') + ' 단추: ' + brief(p.b));
      if (show) show(popLog);
      return false;
    } finally { popBusy = false; }
  }
  // 예전 이름 유지(시작 때 동기 호출용): 창이 있으면 비동기로 누르고 true
  function cancelDraftPopup() { var p = findDraftPopup(); if (p) cancelDraftAsync(); return !!p; }
  function popShow(msg) {
    try {
      var b = ui();
      var el = document.getElementById('ms-pop') || b.appendChild(Object.assign(document.createElement('div'), { id: 'ms-pop' }));
      el.style.cssText = 'font-weight:400;font-size:3vw;margin-top:1.5vw;color:' + (/❌/.test(msg) ? '#c00' : '#888');
      el.textContent = '작성 중 창: ' + msg + ' (' + VER + ')';
    } catch (e) {}
  }
  // 새 글쓰기 뒤 늦게 뜨는 창까지: 상자가 닫혀도 계속 살피다 '취소'를 누릅니다
  var popupWatch = null;
  function watchDraftPopup(ms) {
    if (popupWatch) clearInterval(popupWatch);
    var end = Date.now() + (ms || 60000);
    popupWatch = setInterval(function () {
      cancelDraftAsync(popShow);
      if (Date.now() > end) { clearInterval(popupWatch); popupWatch = null; }
    }, 500);
  }
  async function closePopups(d) {
    for (var z = 0; z < 4; z++) { if (cancelDraftPopup()) await sleep(700); else break; }
    for (var k = 0; k < 3; k++) {
      var hit = false;
      // '작성 중인 글이 있습니다' → 취소(새 글로 시작), 도움말 패널 → 닫기
      [d, document].forEach(function (doc) {
        doc.querySelectorAll('.se-popup-button-cancel, .se-help-panel-close-button, [class*="help"] button[class*="close"]').forEach(function (b) {
          if (b.offsetParent !== null) { clickEl(b); hit = true; }
        });
      });
      if (!hit) break;
      await sleep(600);
    }
  }
  function titleEl(d) {
    var el = d.querySelector('.se-documentTitle .se-text-paragraph, .se-section-documentTitle .se-text-paragraph, .se-title-text .se-text-paragraph, [class*="documentTitle"] .se-text-paragraph');
    if (el) return el;
    // 자리표시자 글자('제목')가 든 칸을 찾아 그 문단을 씁니다
    var ph = d.querySelectorAll('.se-placeholder, [class*="placeholder"]');
    for (var i = 0; i < ph.length; i++) {
      if (/제목/.test(ph[i].textContent || '')) return ph[i].closest('p, [contenteditable]') || ph[i].parentElement;
    }
    el = d.querySelector('[class*="itle"] [contenteditable="true"], [class*="itle"][contenteditable="true"], .se-documentTitle [contenteditable], .se-section-documentTitle');
    return el;
  }
  function titleBox(el) { return el.closest('.se-component, .se-section, [class*="itle"]') || el; }
  function bodyEl(d) {
    var ps = d.querySelectorAll('.se-component.se-text .se-text-paragraph, .se-section-text .se-text-paragraph');
    for (var i = 0; i < ps.length; i++) {
      if (!ps[i].closest('.se-documentTitle, .se-section-documentTitle')) return ps[i];
    }
    return null;
  }
  function makePaste(d, html, plain) {
    var w = d.defaultView;
    var dt = new w.DataTransfer();
    if (html) dt.setData('text/html', html);
    dt.setData('text/plain', plain);
    var ev;
    try { ev = new w.ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); } catch (e) {}
    if (!ev) ev = new w.Event('paste', { bubbles: true, cancelable: true });
    // 사파리는 clipboardData 초기값을 무시하고 빈 상자를 넣는 경우가 있어 항상 우리 데이터로 덮어씁니다
    var cd = null;
    try { cd = ev.clipboardData; } catch (e) {}
    var same = false;
    try { same = !!cd && cd.getData('text/plain') === plain; } catch (e) {}
    if (!same) { try { Object.defineProperty(ev, 'clipboardData', { value: dt, configurable: true }); } catch (e) {} }
    return ev;
  }
  function bodyStat(d) {
    var c = d.querySelectorAll('.se-component').length;
    var t = txt(d.querySelector('.se-content') || d.body).length;
    return { c: c, t: t };
  }

  var diag = '';
  var clipState = '안 함';

  // ---------- 확인(화면 글자가 아니라 '자리표시자 글자가 사라졌는지'로 봅니다) ----------
  function visible(el) { return !!el && el.offsetParent !== null && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'; }
  function placeholderShown(d, re) {
    var ph = d.querySelectorAll('.se-placeholder, [class*="placeholder"]');
    for (var i = 0; i < ph.length; i++) if (re.test(ph[i].textContent || '') && visible(ph[i])) return true;
    return false;
  }
  function titleOk(d, title) {
    var m = modelTitle();
    if (m != null) return nz(m).indexOf(nz(title).slice(0, 8)) >= 0;
    var e = titleEl(d);
    return !!e && has(titleBox(e), title) && !placeholderShown(d, /^\s*제목\s*$/);
  }
  function bodyHas(d, plain, before) {
    var now = bodyStat(d);
    return has(d.querySelector('.se-content') || d.body, plain) && (now.t > before.t + 50 || now.c > before.c);
  }

  // ---------- 편집기 내부 객체(SmartEditor._editors) ----------
  function seEditor() {
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      try {
        var SE = ds[i].defaultView.SmartEditor;
        if (!SE || !SE._editors) continue;
        for (var k in SE._editors) {
          var ed = SE._editors[k];
          if (ed && typeof ed.getDocumentData === 'function') return { ed: ed, key: k };
        }
      } catch (e) {}
    }
    return null;
  }
  function comps(data) {
    if (!data) return null;
    if (Array.isArray(data.components)) return data.components;
    if (data.document && Array.isArray(data.document.components)) return data.document.components;
    return null;
  }
  function nodesText(paras) {
    var out = '';
    (paras || []).forEach(function (p) { (p.nodes || []).forEach(function (n) { out += n.value || ''; }); });
    return out;
  }
  function modelTitle() {
    var se = seEditor();
    if (!se) return null;
    try {
      var cs = comps(se.ed.getDocumentData());
      if (!cs) return null;
      for (var i = 0; i < cs.length; i++) if (cs[i]['@ctype'] === 'documentTitle') return nodesText(cs[i].title);
    } catch (e) {}
    return null;
  }
  function apiInfo() {
    var se = seEditor();
    if (!se) {
      var any = allDocs().some(function (d) { try { return !!d.defaultView.SmartEditor; } catch (e) { return false; } });
      return '내부객체=' + (any ? 'SmartEditor 있음(_editors 없음)' : '없음');
    }
    var names = {}, o = se.ed;
    for (var depth = 0; o && depth < 4; depth++, o = Object.getPrototypeOf(o)) {
      Object.getOwnPropertyNames(o).forEach(function (n) {
        try { if (n.indexOf('__') !== 0 && typeof se.ed[n] === 'function' && /paste|insert|html|title|save|document|clip|select|focus|set/i.test(n)) names[n] = 1; } catch (e) {}
      });
    }
    return '내부객체=' + se.key + ' 함수: ' + Object.keys(names).slice(0, 40).join(',');
  }
  // 제목: 편집기 데이터의 제목만 바꿔 다시 넣습니다(사람 입력이 필요 없음)
  async function titleByModel(title) {
    var se = seEditor();
    if (!se || typeof se.ed.setDocumentData !== 'function') return false;
    var data = se.ed.getDocumentData();
    var cs = comps(data);
    if (!cs) return false;
    var t = null;
    for (var i = 0; i < cs.length; i++) if (cs[i]['@ctype'] === 'documentTitle') t = cs[i];
    if (!t) return false;
    var p0 = (t.title && t.title[0]) || { '@ctype': 'paragraph' };
    var n0 = (p0.nodes && p0.nodes[0]) || { '@ctype': 'textNode' };
    var np = JSON.parse(JSON.stringify(p0));
    var nn = JSON.parse(JSON.stringify(n0));
    nn.value = title;
    if (!nn['@ctype']) nn['@ctype'] = 'textNode';
    np.nodes = [nn];
    t.title = [np];
    se.ed.setDocumentData(data);
    await sleep(800);
    var m = modelTitle();
    return m != null && nz(m).indexOf(nz(title).slice(0, 8)) >= 0;
  }

  // ---------- 숨은 입력칸(편집기가 실제 키보드 입력을 받는 곳) ----------
  function inputCands() {
    var out = [];
    allDocs().forEach(function (d) {
      d.querySelectorAll('[contenteditable="true"], textarea').forEach(function (el) {
        if (!el.closest('#ms-paste-box')) out.push(el);
      });
    });
    return out;
  }
  function describe(el) {
    if (!el) return '없음';
    var r = el.getBoundingClientRect();
    return el.tagName + '.' + String(el.className || '').slice(0, 30) + '(' + Math.round(r.width) + 'x' + Math.round(r.height) + ')';
  }
  // 진짜 커서가 있는 곳: 편집기가 숨은 iframe의 BODY(편집 모드)로 입력을 받으므로 BODY도 인정합니다
  var lastGood = null;
  function focusedEl() {
    var ds = allDocs();
    for (var i = ds.length - 1; i >= 0; i--) {
      var d = ds[i], ae = d.activeElement, hf = false;
      try { hf = d.hasFocus(); } catch (e) {}
      if (!ae || ae.tagName === 'IFRAME') continue;
      if (ae !== d.body) return ae;
      if (hf && (d.body.isContentEditable || d.designMode === 'on')) return d.body;
    }
    return null;
  }
  // 지금 포커스가 있는 곳에 넣기(붙여넣기 → 입력 → insertHTML/insertText 순)
  function pushInto(el, html, plain, isTitle) {
    var d = el.ownerDocument, w = d.defaultView;
    var r = [];
    var ev = makePaste(d, isTitle ? '' : html, plain);
    el.dispatchEvent(ev); r.push('p' + (ev.defaultPrevented ? 1 : 0));
    return function second() {
      try {
        var dt = new w.DataTransfer(); if (!isTitle) dt.setData('text/html', html); dt.setData('text/plain', plain);
        var bi = new w.InputEvent('beforeinput', { inputType: 'insertFromPaste', dataTransfer: dt, data: isTitle ? plain : null, bubbles: true, cancelable: true });
        el.dispatchEvent(bi); r.push('b' + (bi.defaultPrevented ? 1 : 0));
      } catch (e) { r.push('b오류'); }
      return function third() {
        try { r.push('x' + (d.execCommand(isTitle ? 'insertText' : 'insertHTML', false, isTitle ? plain : html) ? 1 : 0)); } catch (e) { r.push('x오류'); }
        return r.join('');
      };
    };
  }
  // 한 방식이 무엇이든 글을 바꿨으면 다음 방식은 쓰지 않습니다(같은 글이 2~3번 들어가는 것 방지)
  function snap() { var d = editorDoc(); return d ? nz(txt(d.querySelector('.se-content') || d.body)).length : 0; }
  async function tryAt(el, html, plain, isTitle, okFn) {
    var s0 = snap();
    var waitOk = async function (n) {
      for (var i = 0; i < n; i++) { await sleep(300); if (okFn()) return 1; }
      if (snap() !== s0) { for (var j = 0; j < 20; j++) { await sleep(300); if (okFn()) return 1; } return -1; }
      return 0;
    };
    var step = pushInto(el, html, plain, isTitle);
    var r = await waitOk(6); if (r) return r > 0 ? true : 'changed';
    var step3 = step();
    r = await waitOk(6); if (r) return r > 0 ? true : 'changed';
    step3();
    r = await waitOk(8); if (r) return r > 0 ? true : 'changed';
    return false;
  }
  // 자동: 숨은 입력칸마다 포커스를 주고 넣어 봅니다
  async function autoInject(target, html, plain, isTitle, okFn, log) {
    try { clickEl(target); } catch (e) {}
    await sleep(300);
    var cs = inputCands();
    log.push('후보 ' + cs.length + '개: ' + cs.slice(0, 4).map(describe).join(','));
    for (var i = 0; i < cs.length && i < 6; i++) {
      try { cs[i].focus({ preventScroll: true }); } catch (e) {}
      var r = await tryAt(cs[i], html, plain, isTitle, okFn);
      if (r === true) { lastGood = cs[i]; return '자동(' + describe(cs[i]) + ')'; }
      if (r === 'changed') { log.push('자동: 엉뚱한 곳에 들어가 멈춤(' + describe(cs[i]) + ')'); return ''; }
    }
    return '';
  }
  // 반자동: 민국이 칸을 한 번 톡 → 진짜 커서가 생긴 곳에 스크립트가 넣습니다(붙여넣기 손동작 없음)
  function waitTap() {
    return new Promise(function (res) {
      var ws = [];
      function h(e) {
        if (!e.isTrusted) return;
        if (e.target && e.target.closest && e.target.closest('#ms-paste-box')) return;
        ws.forEach(function (w) { w.removeEventListener('touchend', h, true); w.removeEventListener('click', h, true); });
        res(e);
      }
      allDocs().forEach(function (d) { var w = d.defaultView; ws.push(w); w.addEventListener('touchend', h, true); w.addEventListener('click', h, true); });
    });
  }
  function copyNow(html, plain) {
    // 톡 누른 순간(사용자 동작 안)이라 클립보드 쓰기가 허용됩니다: 마지막 안전장치용
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        var o = { 'text/plain': new Blob([plain], { type: 'text/plain' }) };
        if (html) o['text/html'] = new Blob([html], { type: 'text/html' });
        navigator.clipboard.write([new ClipboardItem(o)]).then(function () { clipState = '복사됨'; }, function (e) { clipState = '복사 실패(' + (e && e.name) + ')'; });
      }
    } catch (e) { clipState = '복사 오류'; }
  }
  function lowBox(on) { var b = ui(); b.style.top = on ? 'auto' : '3vw'; b.style.bottom = on ? '3vw' : 'auto'; b.style.maxHeight = on ? '38vh' : '85vh'; }
  async function tapInject(label, html, plain, isTitle, okFn, log) {
    for (var t = 0; t < 3; t++) {
      say('<div style="color:#0a58ca">👆 <b>' + label + ' 칸을 한 번 톡</b> 눌러 주세요' + (t ? ' (다시 ' + (t + 1) + '/3)' : '') + '</div>' +
        '<div style="font-weight:400;font-size:3.4vw;margin-top:1.5vw">커서가 깜빡이면 스크립트가 바로 넣습니다. 붙여넣기는 누르지 않아도 됩니다.</div>' + closeBtn());
      bindClose(); lowBox(true);
      var b = ui();
      var tapP = waitTap();
      var e = await Promise.race([tapP, new Promise(function (r) { var iv = setInterval(function () { if (!b.isConnected) { clearInterval(iv); r(null); } }, 400); })]);
      if (!e) throw new Error('닫기를 눌러 멈췄습니다');
      copyNow(html, plain);
      say('⏳ ' + label + ' 넣는 중…');
      var el = null;
      for (var f = 0; f < 6 && !el; f++) { await sleep(300); el = focusedEl(); }  // 탭 뒤 편집기가 커서를 옮길 시간(최대 1.8초)
      log.push('톡' + (t + 1) + ' 포커스=' + describe(el) + (el ? '' : ' → 본문 성공칸 ' + describe(lastGood)));
      el = el || lastGood;
      if (!el) continue;
      var r = await tryAt(el, html, plain, isTitle, okFn);
      if (r === true) { lowBox(false); return '톡 ' + (t + 1) + '번'; }
      if (r === 'changed') { log.push('톡: 다른 곳에 들어감'); break; }
    }
    lowBox(false);
    return '';
  }
  // 마지막 안전장치: 직접 붙여넣기(클립보드에는 톡 순간 이미 복사됨)
  async function manualPaste(label, okFn, log) {
    say('<div style="color:#b35c00">👆 ' + label + ' 칸을 길게 눌러 <b>붙여넣기</b>를 한 번만 눌러 주세요</div>' +
      '<div style="font-weight:400;font-size:3.2vw;margin-top:1.5vw">자동·톡 방식이 이 화면에서 막혔습니다(' + clipState + '). 들어오면 이어서 자동으로 합니다.<br><span style="color:#888">' + log.join(' / ') + '</span></div>' + closeBtn());
    bindClose(); lowBox(true);
    var b = ui();
    for (var i = 0; i < 600; i++) {
      await sleep(500);
      if (!b.isConnected) throw new Error('닫기를 눌러 멈췄습니다');
      if (okFn()) { lowBox(false); return '직접 붙여넣기'; }
    }
    throw new Error('5분 동안 붙여넣기가 없어 멈췄습니다');
  }

  // ---------- 키보드 흉내(편집기는 숨은 칸의 키 입력으로 커서를 옮김) ----------
  var KC = { ArrowUp: 38, ArrowDown: 40, Enter: 13, Home: 36, z: 90 };
  function key(el, k, mod) {
    var d = el.ownerDocument, w = d.defaultView, handled = false;
    mod = mod || {};
    ['keydown', 'keyup'].forEach(function (type) {
      var o = { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, keyCode: KC[k] || 0, which: KC[k] || 0,
        metaKey: !!mod.meta, ctrlKey: !!mod.ctrl, shiftKey: false, bubbles: true, cancelable: true };
      var ev = new w.KeyboardEvent(type, o);
      try { if (!ev.keyCode) { Object.defineProperty(ev, 'keyCode', { value: o.keyCode }); Object.defineProperty(ev, 'which', { value: o.which }); } } catch (e) {}
      el.dispatchEvent(ev);
      if (type === 'keydown' && ev.defaultPrevented) handled = true;
    });
    return handled;  // 편집기가 이 키를 직접 처리했으면 true
  }
  // 엉뚱한 곳에 들어갔으면 되돌리기(Cmd+Z → Ctrl+Z → undo)
  async function undoTo(el, s0) {
    var tries = [function () { key(el, 'z', { meta: true }); }, function () { key(el, 'z', { ctrl: true }); },
      function () { try { el.ownerDocument.execCommand('undo'); } catch (e) {} }];
    for (var i = 0; i < tries.length; i++) {
      tries[i]();
      await sleep(500);
      if (snap() === s0) return '되돌림' + (i + 1);
    }
    return '되돌리기 실패';
  }
  function pasteOnly(el, html, plain) { var ev = makePaste(el.ownerDocument, html, plain); el.dispatchEvent(ev); }
  function sig(el) {
    if (!el) return '';
    var out = String(el.className || '');
    el.querySelectorAll('*').forEach(function (n) { out += '|' + (n.className && n.className.baseVal == null ? n.className : ''); });
    return out;
  }
  function titleText(d) { var e = titleEl(d); return e ? nz(txt(titleBox(e)).replace(/^제목$/, '')) : ''; }
  // 제목 먼저: 커서를 제목으로 옮기고(①제목 클릭 흉내 ②위 화살표 ③Cmd+위) → 붙여넣기 → 0.5초 → 확인
  async function titleFirst(d, title, log) {
    var ok = function () { return titleOk(d, title); };
    if (ok()) return '이미 있음';
    var tEl = titleEl(d);
    var preps = [
      // 각 준비 동작은 '편집기가 반응했는지'를 돌려줍니다. 반응이 없으면 붙여넣지 않습니다(본문에 제목이 섞이는 것 방지)
      ['위화살표', function (c) { try { c.focus({ preventScroll: true }); } catch (e) {} var a = key(c, 'ArrowUp'); var b = key(c, 'ArrowUp'); return a || b; }],
      ['Cmd+위', function (c) { try { c.focus({ preventScroll: true }); } catch (e) {} var a = key(c, 'ArrowUp', { meta: true }); var b = key(c, 'Home', { ctrl: true }); return a || b; }],
      ['제목클릭', function (c) {
        if (!tEl) return false;
        var box = titleBox(tEl), g0 = sig(box);
        try { var r = d.createRange(); r.selectNodeContents(tEl); r.collapse(false); var sl = d.getSelection(); sl.removeAllRanges(); sl.addRange(r); } catch (e) {}
        clickEl(tEl);
        try { c.focus({ preventScroll: true }); } catch (e) {}
        return sig(box) !== g0;
      }]
    ];
    var cs = inputCands().slice(0, 4);
    for (var i = 0; i < cs.length; i++) {
      for (var m = 0; m < preps.length; m++) {
        var s0 = snap();
        var reacted = preps[m][1](cs[i]);
        await sleep(500);
        if (!reacted) { if (i === 0) log.push('제목 ' + preps[m][0] + ' 반응 없음'); continue; }
        pasteOnly(cs[i], '', title);
        for (var k = 0; k < 4 && !ok(); k++) await sleep(300);
        if (ok()) { lastGood = cs[i]; return preps[m][0] + '(' + describe(cs[i]) + ')'; }
        if (snap() !== s0) { log.push('제목 ' + preps[m][0] + ': 본문에 들어가 ' + await undoTo(cs[i], s0)); if (snap() !== s0) return ''; }
      }
    }
    log.push('제목 자동 안 됨(후보 ' + cs.length + '개)');
    return '';
  }
  // 제목 뒤 본문: 아래 화살표(또는 Enter)로 본문으로 내려가 붙여넣기
  async function bodyAfterTitle(d, post, log) {
    var c = lastGood;
    if (!c) return '';
    var before = bodyStat(d), t0 = titleText(d);
    var ok = function () { return bodyHas(d, post.plain, before); };
    var moves = [['아래화살표', function () { key(c, 'ArrowDown'); key(c, 'ArrowDown'); }], ['Enter', function () { key(c, 'Enter'); }]];
    for (var m = 0; m < moves.length; m++) {
      var s0 = snap();
      try { c.focus({ preventScroll: true }); } catch (e) {}
      moves[m][1]();
      await sleep(500);
      pasteOnly(c, post.html, post.plain);
      for (var k = 0; k < 20 && !ok(); k++) { await sleep(300); if (titleText(d) !== t0) break; }
      if (ok() && titleText(d) === t0) return moves[m][0];
      if (titleText(d) !== t0) { log.push('본문이 제목에 들어가 ' + await undoTo(c, s0)); if (titleText(d) !== t0) throw new Error('본문이 제목 칸에 들어갔습니다. 제목 칸을 지우고 다시 실행해 주세요'); }
      else if (snap() !== s0) { for (var j = 0; j < 20 && !ok(); j++) await sleep(300); if (ok()) return moves[m][0]; }
    }
    return '';
  }

  async function putTitle(d, title, log) {
    var ok = function () { return titleOk(d, title); };
    if (ok()) return '이미 있음';
    try { if (await titleByModel(title)) return '내부데이터'; else log.push('제목 내부데이터 안 됨'); } catch (e) { log.push('제목 내부데이터 오류:' + e.message); }
    // 자동으로 넣으면 커서가 본문 끝에 있어 제목이 본문 끝에 붙습니다(v4 실측) → 제목은 톡 1번으로만
    var t = await tapInject('제목', '', title, true, ok, log); if (t) return t;
    return await manualPaste('제목', ok, log);
  }
  async function putBody(d, post, log) {
    var before = bodyStat(d);
    var ok = function () { return bodyHas(d, post.plain, before); };
    var el = bodyEl(d);
    if (el) { var a = await autoInject(el, post.html, post.plain, false, ok, log); if (a) return a; }
    var t = await tapInject('본문', post.html, post.plain, false, ok, log); if (t) return t;
    return await manualPaste('본문', ok, log);
  }

  // 저장 숫자(오른쪽 위 '저장 5')를 읽어 저장이 실제로 됐는지 확인합니다
  function saveCount() {
    // 오른쪽 위 '저장 | 5'에서 숫자(저장 버튼과 숫자 버튼이 따로 있어도 읽힘)
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      var mm = txt(ds[i].body).slice(0, 4000).match(/(?:^|[^자동])저장\s*\|?\s*(\d{1,4})(?!\s*[:분])/);
      if (mm) return +mm[1];
    }
    var sv = findSave();
    var m = sv && txt(sv).match(/(\d+)/);
    if (m) return +m[1];
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      var c = ds[i].querySelector('[class*="save_count"], [class*="count"][class*="save"]');
      if (c && /\d/.test(txt(c))) return +txt(c).replace(/\D/g, '');
    }
    return null;
  }
  function savedToast() {
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      var b = txt(ds[i].body).slice(0, 100000).replace(/자동\s*저장[^.]{0,20}/g, '');
      if (/(임시\s*)?저장(되었|됐|완료)/.test(b)) return true;
    }
    return false;
  }
  // 오른쪽 위 '저장 오후 10:33' 같은 저장 시각 글자
  function saveStamp() {
    var ds = allDocs(), out = '';
    for (var i = 0; i < ds.length; i++) {
      var m = txt(ds[i].body).slice(0, 100000).match(/(자동\s*)?저장(됨)?\s*(오전|오후)\s*\d{1,2}:\d{2}(:\d{2})?/g);
      // '자동저장' 시각은 임시저장이 아니므로 뺍니다(v4에서 이것 때문에 저장된 줄 알고 넘어감)
      if (m) out += m.filter(function (x) { return !/자동/.test(x); }).join('|');
    }
    return out;
  }
  function saveCands() {
    var out = [];
    allDocs().forEach(function (d) {
      d.querySelectorAll('button, a, [role="button"]').forEach(function (b) {
        var t = txt(b), cls = String(b.className || '');
        if (!visible(b) || /발행/.test(t) || b.closest('#ms-paste-box')) return;
        if (/^\d+$/.test(t)) return;  // 숫자만 있는 건 저장 목록 열기 버튼
        if (/^(임시)?저장$/.test(t)) out.unshift(b);
        else if (/^(임시)?저장(\s*\d+)?$/.test(t) || (/save/i.test(cls) && !/count|auto|list/i.test(cls) && t.length < 12)) out.push(b);
      });
    });
    return out;
  }
  // 오른쪽 위 점 3개(더보기) → '새 글쓰기'
  async function clickNewWrite() {
    function findNew() {
      var ds = allDocs();
      for (var i = 0; i < ds.length; i++) {
        var es = ds[i].querySelectorAll('button, a, li, [role="menuitem"], [role="button"]');
        for (var j = 0; j < es.length; j++) if (/^새\s*글\s*쓰기$/.test(txt(es[j])) && visible(es[j]) && !es[j].querySelector('button, a')) return es[j];
      }
      return null;
    }
    var n = findNew();
    if (!n) {
      var ds = allDocs();
      for (var i = 0; i < ds.length && !n; i++) {
        var ms = ds[i].querySelectorAll('[class*="more"], [aria-label*="더보기"], [class*="option"] button, [class*="menu"] > button');
        for (var j = 0; j < ms.length && !n; j++) {
          if (!visible(ms[j]) || ms[j].closest('#ms-paste-box') || ms[j].closest('.se-content')) continue;
          clickEl(ms[j]); try { ms[j].click(); } catch (e) {}
          await sleep(500);
          n = findNew();
        }
      }
    }
    if (!n) return false;
    clickEl(n); try { n.click(); } catch (e) {}
    await sleep(1500);
    // '저장하지 않고 나가시겠습니까' 같은 확인 창이 뜨면 확인
    allDocs().forEach(function (d) { d.querySelectorAll('.se-popup-button-confirm, [class*="confirm"]').forEach(function (b) { if (visible(b) && /확인|나가기|이동/.test(txt(b))) clickEl(b); }); });
    return true;
  }

  function editorFrame(d) {
    if (!d || d === document) return null;
    var fs = document.querySelectorAll('iframe');
    for (var i = 0; i < fs.length; i++) { try { if (fs[i].contentDocument === d) return fs[i]; } catch (e) {} }
    return null;
  }
  function newFrameUrl(fr) {
    var u = '';
    try { u = fr.contentWindow.location.href; } catch (e) { u = fr.src; }
    u = u.replace(/([?&])(logNo|draftNo|savedNo|editType|autoSaveNo|tempNo)=[^&]*/gi, '$1').replace(/[?&]+$/, '').replace(/&&+/g, '&');
    return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'msn=' + Date.now();
  }
  // v12: 편집기 백업은 \uXXXX·%XX로 적혀 한글 제목 비교가 안 맞았음 → 풀어서 비교. 이름이 백업류인 칸도 지움
  function unesc(v) {
    v = String(v || '').replace(/\\u([0-9a-fA-F]{4})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); });
    if (/%[0-9A-F]{2}/i.test(v)) { try { v = decodeURIComponent(v); } catch (e) {} }
    return v;
  }
  var BK_RE = /back.?up|auto.?save|temp.?save|draft|writing|unsaved|restore|recover/i;
  function storageWins() {
    var wins = [window];
    allDocs().forEach(function (d) { if (d.defaultView && wins.indexOf(d.defaultView) < 0) wins.push(d.defaultView); });
    return wins;
  }
  function storageDiag() {
    var seen = {}, out = [];
    storageWins().forEach(function (w) {
      try {
        var S = w.localStorage;
        for (var i = 0; i < S.length; i++) { var k = S.key(i); if (!seen[k]) { seen[k] = 1; out.push(k.slice(0, 28) + ':' + (S.getItem(k) || '').length); } }
      } catch (e) {}
    });
    return out.length + '칸 ' + out.slice(0, 10).join(',');
  }
  function clearLocalBackup(post) {
    var key1 = nz(post.title).slice(0, 12), key2 = nz(post.plain).slice(0, 12), n = 0;
    storageWins().forEach(function (w) {
      ['localStorage', 'sessionStorage'].forEach(function (st) {
        try {
          var S = w[st], ks = [];
          for (var i = 0; i < S.length; i++) ks.push(S.key(i));
          ks.forEach(function (k) {
            var v = S.getItem(k) || '';
            if (v.length < 50) return;
            var u = nz(unesc(v));
            if (u.indexOf(key1) >= 0 || u.indexOf(key2) >= 0 || BK_RE.test(k)) { S.removeItem(k); n++; }
          });
        } catch (e) {}
      });
    });
    return n;
  }
  function clearLocalBackupOld(post) {
    var key1 = nz(post.title).slice(0, 12), n = 0;
    var wins = [window];
    allDocs().forEach(function (d) { if (d.defaultView && wins.indexOf(d.defaultView) < 0) wins.push(d.defaultView); });
    wins.forEach(function (w) {
      ['localStorage', 'sessionStorage'].forEach(function (st) {
        try {
          var S = w[st], ks = [];
          for (var i = 0; i < S.length; i++) ks.push(S.key(i));
          ks.forEach(function (k) {
            var v = S.getItem(k) || '';
            if (v.length > 50 && nz(v).indexOf(key1) >= 0) { S.removeItem(k); n++; }
          });
        } catch (e) {}
      });
    });
    return n;
  }

  // 새 글쓰기 화면 주소: 지금 연 주소에서 글 번호 같은 꼬리를 떼고 다시 엽니다
  var START_URL = '';
  try { START_URL = top.location.href; } catch (e) { START_URL = location.href; }
  function newWriteUrl() {
    var u = START_URL;
    if (/Redirect=Write|PostWriteForm|postwrite/i.test(u)) {
      return u.replace(/([?&])(logNo|draftNo|savedNo|editType)=[^&]*/gi, '$1').replace(/[?&]+$/, '').replace(/&&+/g, '&');
    }
    var id = blogId();
    return id ? 'https://blog.naver.com/' + id + '?Redirect=Write&' : 'https://blog.naver.com/GoBlogWrite.naver';
  }
  function blogId() {
    var m = START_URL.match(/blogId=([A-Za-z0-9_-]+)/) || START_URL.match(/blog\.naver\.com\/([A-Za-z0-9_-]+)(?:[?\/#]|$)/);
    if (m && !/\.naver$/i.test(m[1]) && !/^(PostWriteForm|GoBlogWrite|PostView|PostList)/.test(m[1])) return m[1];
    try { if (window.blogId) return String(window.blogId); } catch (e) {}
    return '';
  }

  async function waitImages(d) {
    for (var i = 0; i < 40; i++) {
      var busy = d.querySelector('.se-content [class*="loading"], .se-content [class*="progress"], .se-content [class*="uploading"]');
      if (!busy || busy.offsetParent === null) return;
      await sleep(500);
    }
  }

  function findSave() {
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      var bs = ds[i].querySelectorAll('button, a[role="button"], [class*="save_btn"]');
      for (var j = 0; j < bs.length; j++) {
        var b = bs[j], t = txt(b), cls = String(b.className || '');
        if (b.offsetParent === null) continue;
        if (/발행/.test(t)) continue;
        if (/save_btn/.test(cls) && !/count/.test(cls)) return b;
        if (/^(임시)?저장(\s*\d+)?$/.test(t)) return b;
      }
    }
    return null;
  }

  // ---------- 글 재료 불러오기 ----------
  async function loadPost(folder) {
    var r = await fetch(RAW + folder + '/index.html?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return null;
    var src = await r.text();
    var doc = new DOMParser().parseFromString(src, 'text/html');
    var art = doc.getElementById('article');
    if (!art) return null;
    art.querySelectorAll('script, button').forEach(function (n) { n.remove(); });
    var post = {
      folder: folder,
      title: txt(doc.querySelector('title')) || folder,
      html: art.innerHTML,
      plain: (art.innerText || art.textContent || '').trim(),
      imgs: art.querySelectorAll('img').length
    };
    // 대표 사진: 00.jpg(썸네일 규칙) → 없으면 첫 사진. 그 사진이 든 문단 앞(A)·뒤(B)로 나눕니다
    var imgs = Array.prototype.slice.call(art.querySelectorAll('img'));
    var ri = imgs.filter(function (im) { return REP_RE.test(im.getAttribute('src') || ''); })[0] || imgs[0];
    if (ri) {
      var top = ri;
      while (top.parentNode && top.parentNode !== art) top = top.parentNode;
      var kids = Array.prototype.slice.call(art.childNodes), k = kids.indexOf(top);
      var ser = function (ns) { return ns.map(function (n) { return n.nodeType === 1 ? n.outerHTML : (n.textContent || ''); }).join(''); };
      var part = function (ns) { var t = doc.createElement('div'); t.innerHTML = ser(ns); return { html: t.innerHTML, plain: (t.textContent || '').trim() }; };
      post.rep = { src: ri.getAttribute('src'), html: top.nodeType === 1 ? top.outerHTML : '', A: part(kids.slice(0, k)), B: part(kids.slice(k + 1)) };
    }
    return post;
  }
  async function listPosts() {
    var r = await fetch(API, { cache: 'no-store' });
    if (!r.ok) throw new Error('GitHub 목록 응답 ' + r.status);
    var items = await r.json();
    var dirs = items.filter(function (x) { return x.type === 'dir' && /^\d{6}-/.test(x.name) && !/-test$/.test(x.name); })
      .map(function (x) { return x.name; }).sort().reverse().slice(0, LIST_MAX + 4);
    var posts = await Promise.all(dirs.map(function (f) { return loadPost(f).catch(function () { return null; }); }));
    return posts.filter(Boolean).slice(0, LIST_MAX);
  }

  // ---------- 대표 사진(v8) ----------
  function hostOf(src) {
    src = String(src || '');
    if (/^blob:|^data:/.test(src)) return '올리는중';
    if (/pstatic\.net|naver\.(net|com)/i.test(src)) return '네이버';
    if (/githubusercontent|github/i.test(src)) return '바깥(깃허브)';
    return src ? '바깥(' + (src.match(/\/\/([^\/]+)/) || [0, '?'])[1].slice(0, 20) + ')' : '주소없음';
  }
  function imgSrc(im) { return im.getAttribute('src') || im.getAttribute('data-src') || im.getAttribute('data-lazy-src') || ''; }
  function contentImgs(d) { return Array.prototype.slice.call(d.querySelectorAll('.se-content img')).filter(function (im) { return !im.closest('#ms-paste-box'); }); }
  function compOf(el) { return el && el.closest('.se-component') || el; }
  async function repFile(post) {
    var r = await fetch(post.rep.src + (post.rep.src.indexOf('?') < 0 ? '?t=' : '&t=') + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('사진 응답 ' + r.status);
    var b = await r.blob();
    var name = (post.rep.src.split('/').pop() || 'rep.jpg').split('?')[0];
    return new File([b], post.folder + '-' + name, { type: b.type || 'image/jpeg' });
  }
  function fileDT(w, file) { var dt = new w.DataTransfer(); dt.items.add(file); return dt; }
  // 올리기 방식 3가지: ① 사진 파일 붙여넣기 ② 끌어놓기 ③ 이미 있는 파일칸(누르지 않음: 사진첩 창이 뜨므로)
  var UPLOADS = [
    ['파일붙여넣기', function (d, el, file) {
      var w = el.ownerDocument.defaultView, dt = fileDT(w, file), ev;
      try { ev = new w.ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); } catch (e) {}
      if (!ev) ev = new w.Event('paste', { bubbles: true, cancelable: true });
      var cd = null; try { cd = ev.clipboardData; } catch (e) {}
      if (!cd || !cd.files || !cd.files.length) { try { Object.defineProperty(ev, 'clipboardData', { value: dt, configurable: true }); } catch (e) {} }
      el.dispatchEvent(ev);
      return true;
    }],
    ['끌어놓기', function (d, el, file) {
      var w = d.defaultView, dt = fileDT(w, file);
      var ps = d.querySelectorAll('.se-content .se-text-paragraph'), t = ps[ps.length - 1] || d.querySelector('.se-content');
      if (!t) return false;
      var r = t.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.bottom - 2, dataTransfer: dt };
      ['dragenter', 'dragover', 'drop'].forEach(function (type) {
        var ev; try { ev = new w.DragEvent(type, o); } catch (e) { ev = new w.Event(type, o); }
        try { if (!ev.dataTransfer) Object.defineProperty(ev, 'dataTransfer', { value: dt }); } catch (e) {}
        t.dispatchEvent(ev);
      });
      return true;
    }],
    ['파일칸', function (d, el, file) {
      var inp = null;
      allDocs().forEach(function (x) { x.querySelectorAll('input[type="file"]').forEach(function (i) { if (!inp && /image|^$/.test(i.accept || '')) inp = i; }); });
      if (!inp) return false;
      try { inp.files = fileDT(inp.ownerDocument.defaultView, file).files; } catch (e) { return false; }
      inp.dispatchEvent(new inp.ownerDocument.defaultView.Event('change', { bubbles: true }));
      return true;
    }]
  ];
  async function uploadRep(d, el, fileP, log) {
    var file = null;
    try { file = await fileP; } catch (e) { log.push('대표사진 받기 실패:' + e.message); return null; }
    for (var m = 0; m < UPLOADS.length; m++) {
      var before = contentImgs(d), s0 = snap();
      try { el.focus({ preventScroll: true }); } catch (e) {}
      var tried = false;
      try { tried = UPLOADS[m][1](d, el, file); } catch (e) { log.push(UPLOADS[m][0] + ' 오류:' + e.message); }
      if (!tried) { log.push(UPLOADS[m][0] + ' 없음'); continue; }
      var im = null;
      for (var i = 0; i < 16 && !im; i++) {  // 사진 칸이 생길 때까지 최대 8초
        await sleep(500);
        im = contentImgs(d).filter(function (x) { return before.indexOf(x) < 0; })[0] || null;
      }
      if (!im) { log.push(UPLOADS[m][0] + ' 반응 없음' + (snap() !== s0 ? '(글 바뀜)' : '')); if (snap() !== s0) return null; continue; }
      for (var j = 0; j < 40 && hostOf(imgSrc(im)) === '올리는중'; j++) await sleep(500);  // 업로드 끝날 때까지 최대 20초
      return { how: UPLOADS[m][0], img: im };
    }
    return null;
  }
  // 대표 버튼: 사진을 고른 뒤 '대표' 글자·aria·rep 이름의 단추를 찾습니다(이미 대표면 누르지 않음: 눌러서 꺼지는 것 방지)
  function isRep(comp) {
    if (!comp) return false;
    if (/is-rep|is-represent|rep-on/i.test(String(comp.className))) return true;
    return !!comp.querySelector('[class*="is-rep"], [class*="represent"][class*="on"], [class*="rep"][class*="selected"], [class*="rep"][aria-pressed="true"], [class*="rep"][class*="active"]');
  }
  function repButtons(root) {
    var out = [];
    root.querySelectorAll('button, a, [role="button"], label, span, i').forEach(function (b) {
      if (b.closest('#ms-paste-box')) return;
      var t = txt(b), al = (b.getAttribute('aria-label') || '') + (b.getAttribute('title') || ''), cls = String(b.className && b.className.baseVal == null ? b.className : '');
      if ((/^대표(\s*(사진|이미지))?(\s*(설정|지정))?$/.test(t)) || /대표/.test(al) || /set-rep|rep-image|repimage|represent/i.test(cls)) {
        var btn = b.closest('button, a, [role="button"]') || b;
        if (out.indexOf(btn) < 0) out.push(btn);
      }
    });
    return out;
  }
  function brief(el) { return el ? (el.outerHTML || '').replace(/\s+/g, ' ').slice(0, 110).replace(/</g, '&lt;') : ''; }
  async function setRep(d, comp, log) {
    if (!comp) return '❌ 대표 칸 없음';
    if (isRep(comp)) return '✅ 이미 대표';
    var im = comp.querySelector('img') || comp;
    var g0 = sig(comp);
    try { comp.scrollIntoView({ block: 'center' }); } catch (e) {}
    clickEl(im); try { im.click(); } catch (e) {}
    await sleep(600);
    var bs = repButtons(comp);
    if (!bs.length) bs = repButtons(d).filter(function (b) { return visible(b); });
    if (!bs.length) {
      var all = Array.prototype.slice.call(comp.querySelectorAll('button')).map(function (b) { return (txt(b) || '') + '.' + String(b.className).slice(0, 25); });
      log.push('사진칸 단추: ' + (all.join(',') || '없음') + ' / 칸: ' + brief(comp));
      return '❌ 대표 단추 못 찾음';
    }
    log.push('대표단추 ' + bs.length + '개: ' + brief(bs[0]));
    // 한 번에 한 가지 누르기만(두 번 누르면 켰다 꺼짐)
    for (var i = 0; i < bs.length && i < 3; i++) {
      var pushes = [function (x) { clickEl(x); }, function (x) { x.click(); }];
      for (var q = 0; q < pushes.length; q++) {
        try { pushes[q](bs[i]); } catch (e) {}
        await sleep(700);
        if (isRep(comp)) return '✅ 대표 지정됨';
        if (sig(comp) !== g0) return '✅ 대표 단추 눌림(표시 변화)';
      }
    }
    return '❌ 대표 단추 눌러도 변화 없음';
  }
  function imgDiag(d, repImg) {
    var ims = contentImgs(d), cnt = {};
    ims.forEach(function (im) { var h = hostOf(imgSrc(im)); cnt[h] = (cnt[h] || 0) + 1; });
    var s = '사진 ' + ims.length + '장: ' + Object.keys(cnt).map(function (k) { return k + ' ' + cnt[k]; }).join(', ');
    if (repImg) s += ' · 대표사진=' + hostOf(imgSrc(repImg)) + '(' + imgSrc(repImg).slice(0, 45) + ')';
    return s;
  }
  function compIndex(d, el) { var cs = Array.prototype.slice.call(d.querySelectorAll('.se-content .se-component')); return cs.indexOf(compOf(el)); }
  function textIndex(d, plain) {
    var key1 = nz(plain).slice(0, 10), cs = d.querySelectorAll('.se-content .se-component');
    for (var i = 0; i < cs.length; i++) if (nz(txt(cs[i])).indexOf(key1) >= 0) return i;
    return -1;
  }
  // 본문을 '대표 앞 → 대표 사진 올리기 → 대표 뒤' 순서로 넣습니다. 올리기가 안 되면 원래 사진 줄을 붙여넣습니다
  async function bodyWithRep(d, post, how1, log, fileP, res) {
    var R = post.rep;
    var pA = { html: R.A.html, plain: R.A.plain }, pB = { html: R.B.html, plain: R.B.plain };
    var how = '';
    if (how1) how = await bodyAfterTitle(d, pA, log);
    if (!how) how = await putBody(d, pA, log);
    await sleep(500);
    var el = focusedEl() || lastGood;
    if (!el) throw new Error('본문 앞부분 뒤 커서를 못 찾았습니다');
    say('⏳ 대표 사진 네이버에 올리는 중…');
    var up = await uploadRep(d, el, fileP, log);
    if (up) { res.up = '✅ 대표 사진 네이버 올림(' + up.how + ')'; res.img = up.img; }
    else {
      res.up = '❌ 대표 사진 올리기 안 됨 → 원래 사진 붙여넣음';
      var c0 = contentImgs(d);
      pasteOnly(el, R.html, '');
      for (var i = 0; i < 20 && !res.img; i++) { await sleep(300); res.img = contentImgs(d).filter(function (x) { return c0.indexOf(x) < 0; })[0] || null; }
    }
    await sleep(800);
    say('⏳ 본문 나머지 넣는 중…');
    var before = bodyStat(d), okB = function () { return bodyHas(d, pB.plain, before); };
    var el2 = focusedEl() || lastGood;
    var hb = '';
    if (el2) {
      pasteOnly(el2, pB.html, pB.plain);
      for (var k = 0; k < 20 && !okB(); k++) await sleep(300);
      if (okB()) hb = '이어붙임';
    }
    if (!hb) hb = await putBody(d, pB, log);
    // 순서 확인: 앞부분 < 대표 사진 < 뒷부분
    var ia = textIndex(d, R.A.plain.slice(-30)), ir = res.img ? compIndex(d, res.img) : -1, ib = textIndex(d, pB.plain);
    res.order = (ir >= 0 && ia < ir && ir < ib) ? '✅ 사진 자리 맞음' : '❌ 사진 자리 확인 필요(앞' + ia + '·사진' + ir + '·뒤' + ib + ')';
    return how + '+' + hb;
  }

  // ---------- 실행 ----------
  async function run(post) {
    var step = '편집기 찾기';
    var log = [];
    try {
      say('⏳ 편집기 찾는 중…');
      var d = null;
      for (var i = 0; i < 40 && !d; i++) { d = editorDoc(); if (!d) await sleep(500); }
      if (!d) throw new Error('네이버 글쓰기 화면이 아닙니다. 글쓰기 화면에서 실행해 주세요');
      step = '팝업 닫기'; await closePopups(d);
      log.push(apiInfo());
      // 민국 제안 순서: 제목 칸에 커서 → 제목 넣기 → 0.5초 → 본문 칸으로 → 본문 넣기
      step = '제목 넣기'; say('⏳ 제목 넣는 중…');
      var how1 = await titleFirst(d, post.title, log);
      var how2 = '';
      var res = {};
      var split = REP_UPLOAD && post.rep && post.rep.A.plain.length >= 10 && post.rep.B.plain.length >= 10;
      var fileP = split ? repFile(post) : null;
      if (fileP) fileP.catch(function () {});
      if (split) {
        await sleep(500);
        step = '본문 넣기(대표 사진)'; say('⏳ 본문 앞부분 넣는 중…');
        how2 = await bodyWithRep(d, post, how1, log, fileP, res);
      }
      if (!how2 && how1) {
        await sleep(500);
        step = '본문 넣기'; say('⏳ 본문·사진 ' + post.imgs + '장 넣는 중…');
        how2 = await bodyAfterTitle(d, post, log);
      }
      if (!how2) {
        step = '본문 넣기'; say('⏳ 본문·사진 ' + post.imgs + '장 넣는 중…');
        how2 = await putBody(d, post, log);
      }
      step = '사진 올라가기 기다림'; say('⏳ 사진 올라가기 기다리는 중…'); await waitImages(d); await sleep(1500);
      if (!how1) { step = '제목 넣기'; say('⏳ 제목 넣는 중…'); how1 = await putTitle(d, post.title, log); }
      if (!bodyHas(d, post.plain, { t: 0, c: 0 })) throw new Error('제목을 넣는 사이 본문이 사라졌습니다');
      // 대표 지정: 올린 사진(없으면 00.jpg·첫 사진)
      step = '대표 사진 지정'; say('⏳ 대표 사진 지정 중…');
      var repImg = res.img;
      if (!repImg) { var ci = contentImgs(d); repImg = ci.filter(function (x) { return REP_RE.test(imgSrc(x)); })[0] || ci[0] || null; }
      if (repImg && !repImg.isConnected) repImg = contentImgs(d)[0] || null;
      res.rep = await setRep(d, repImg ? compOf(repImg) : null, log);
      var imgLine = [res.up, res.order, res.rep, imgDiag(d, repImg)].filter(Boolean).join(' · ');
      var imgAllOk = !/❌/.test(imgLine);
      try { localStorage.setItem('msPasteLast', new Date().toLocaleString() + ' ' + post.folder + ': ' + imgLine); } catch (e) {}
      step = '임시저장'; say('⏳ 임시저장 중…');
      var c0 = saveCount(), s0 = saveStamp();
      var cands = saveCands();
      log.push('저장버튼 ' + cands.length + '개: ' + cands.slice(0, 3).map(describe).join(','));
      var saved = false;
      for (var c = 0; c < cands.length && !saved; c++) {
        clickEl(cands[c]); try { cands[c].click(); } catch (e) {}
        for (var k = 0; k < 10 && !saved; k++) {
          await sleep(500);
          var c1 = saveCount(), s1 = saveStamp();
          saved = (c0 != null && c1 != null && c1 > c0) || (s1 && s1 !== s0) || savedToast();
        }
      }
      var nImg = d.querySelectorAll('.se-content img').length;
      var info = post.title + '<br>사진 ' + nImg + '/' + post.imgs + '장 · 제목 ' + how1 + ' · 본문 ' + how2 + ' · 저장수 ' + c0 + '→' + saveCount() +
        '<br><span style="color:' + (imgAllOk ? '#888' : '#c00') + ';font-size:3vw">' + imgLine + '</span>';
      if (!saved) {
        // 스크립트 클릭이 안 먹으면: 민국이 저장을 한 번 누르면 그 뒤를 이어 갑니다
        log.push('자동 저장 확인 안 됨(시각 "' + s0 + '"→"' + saveStamp() + '")');
        say('<div style="color:#b35c00">👆 오른쪽 위 <b>저장</b>을 한 번 눌러 주세요</div>' +
          '<div style="font-weight:400;font-size:3.2vw;margin-top:1.5vw">' + info + '<br>저장되면 새 글쓰기로 넘어갑니다. 저장 표시를 못 읽으면 아래 버튼을 눌러 주세요.<br><span style="color:#888">' + log.join(' / ') + '</span></div>' +
          '<button id="ms-ok" style="font:700 4vw sans-serif;padding:2vw 4vw;margin-top:2vw;margin-right:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#e5f8cd;">저장했어요 → 새 글쓰기</button>' + closeBtn());
        bindClose(); lowBox(true);
        var okd = false;
        document.getElementById('ms-ok').onclick = function () { okd = true; };
        var c2 = saveCount(), s2 = saveStamp();
        for (var q = 0; q < 360 && !okd; q++) {
          await sleep(500);
          if (!ui().isConnected) throw new Error('닫기를 눌러 멈췄습니다');
          var c3 = saveCount(), s3 = saveStamp();
          if ((c2 != null && c3 != null && c3 > c2) || (s3 && s3 !== s2) || savedToast()) okd = true;
        }
        lowBox(false);
        if (!okd) throw new Error('3분 동안 저장이 확인되지 않았습니다');
        info += ' · 저장 직접';
      }
      var sec = 1;  // 민국 요청(12/10): 3초 → 1초
      say('✅ 임시저장 완료<div style="font-weight:400;font-size:3.6vw;margin-top:2vw">' + info +
        '<br>곧 새 글쓰기 화면을 엽니다.<br><span style="color:#888;font-size:3vw">' + log.join(' / ') + '</span></div>' +
        '<button id="ms-stay" style="font:700 4vw sans-serif;padding:2vw 4vw;margin-top:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#eee;">이 화면에 머물기</button>');
      var stay = false;
      document.getElementById('ms-stay').onclick = function () { stay = true; ui().remove(); };
      await sleep(sec * 1000);
      // v12: 저장이 끝까지 마무리될 때까지(화면에 '저장 중' 글자가 사라질 때까지, 최대 3초) 기다림
      for (var sw = 0; sw < 15; sw++) { if (!allDocs().some(function (x) { return /저장\s*중/.test(txt(x.body).slice(0, 3000)); })) break; await sleep(200); }
      if (stay) return;
      step = '새 글쓰기';
      try { window.onbeforeunload = null; d.defaultView.onbeforeunload = null; } catch (e) {}
      // 이 글의 '작성 중' 백업(브라우저 저장소)만 지워 새 화면에 '작성 중인 글' 창이 덜 뜨게 합니다(임시저장 글은 그대로)
      var cleared = clearLocalBackup(post);
      if (cleared) log.push('작성중 백업 ' + cleared + '개 정리');
      say('⏳ 새 글쓰기 여는 중… (작성 중인 글 창이 뜨면 자동 취소)');
      var opened = false;
      // ① 편집기가 iframe 안이면 그 iframe만 새로 엽니다 → 스크립트가 살아 있어 창을 취소할 수 있음
      var fr = editorFrame(d);
      if (fr) {
        var sd = storageDiag();
        try { fr.contentWindow.location.href = newFrameUrl(fr); opened = true; } catch (e) { log.push('iframe 새로열기 실패'); }
        // v12: 옛 편집기가 닫히면서 '작성 중' 백업을 다시 쓰므로, 새 화면이 뜨는 10초 동안 0.1초마다 지움 → 창이 안 뜨게
        var bkN = 0, bkEnd = Date.now() + 10000;
        var bkIv = setInterval(function () { try { bkN += clearLocalBackup(post); } catch (e) {} if (Date.now() > bkEnd) { clearInterval(bkIv); popSave((popLog || '창 안 뜸(또는 확인 전)') + ' · 백업 지움 ' + (cleared + bkN) + '개 · 저장소 ' + sd); } }, 100);
      }
      // ② 아니면 점 3개 → 새 글쓰기
      if (!opened) opened = await clickNewWrite();
      if (opened) {
        watchDraftPopup(60000);
        var gone = false;
        for (var pz = 0; pz < 80; pz++) {  // 최대 40초: 새 화면이 늦게 떠도 창을 잡음
          await sleep(500);
          if (await cancelDraftAsync(popShow)) { gone = true; await sleep(1000); continue; }
          var nd = editorDoc();
          if (pz > 24 && nd && nd !== d && !titleOk(nd, post.title) && !findDraftPopup()) break;  // 새 화면이 떴고 창이 없으면 끝
        }
        var nd2 = editorDoc();
        log.push('끝 경로=' + (fr ? 'iframe새로열기' : '점3개') + ' 새화면=' + (nd2 ? (nd2 === d ? '옛화면' : '새화면') : '없음'));
        // v11: 편집기 iframe이 있으면 페이지 전체 이동은 하지 않음(스크립트가 꺼져 창을 못 누르게 됨)
        if (fr && fr.isConnected) nd2 = nd2 || d;
        if (nd2 && (fr || !titleOk(nd2, post.title))) {
          say('✅ 새 글쓰기 준비 완료' + (gone ? ' (작성 중인 글 창 취소함)' : '') + (popLog ? '<div style="font-weight:400;font-size:3vw;color:' + (/❌/.test(popLog) ? '#c00' : '#888') + '">작성 중 창: ' + popLog + '</div>' : '') +
            '<div style="font-weight:400;font-size:3.2vw;margin-top:1.5vw;color:' + (imgAllOk ? '#888' : '#c00') + '">' + imgLine +
            (imgAllOk ? '' : '<br>이 화면을 캡처해서 보내 주세요. (' + VER + ')<br><span style="color:#888">' + log.join(' / ') + '</span>') + '</div>' + closeBtn()); bindClose();
          if (imgAllOk && !/❌/.test(popLog)) setTimeout(function () { try { if (!findDraftPopup()) ui().remove(); } catch (e) {} }, 4000);
          return;
        }
      }
      // ③ 마지막: 주소로 이동(이때는 페이지가 새로 떠서 창 취소는 다음 실행 시작 때 함)
      var next = newWriteUrl();
      try { top.location.href = next; } catch (e) { location.href = next; }
    } catch (e) {
      if (!diag) diag = log.join(' / ');
      fail(step + ' 실패', e);
    }
  }

  async function start() {
    done('실행됨');  // v10: 단축어는 바로 끝냄(그 뒤 일은 페이지에서 계속)
    await sleep(300);
    try {
      say('⏳ 최근 글 불러오는 중…');
      // 새 글쓰기 화면에 '작성 중인 글이 있습니다'가 떠 있으면 먼저 취소
      for (var pz = 0; pz < 4; pz++) { if (cancelDraftPopup()) { await sleep(700); } else if (pz) break; else await sleep(400); }
      watchDraftPopup(20000);  // 목록을 보는 사이 늦게 뜨는 창도 취소
      var posts = await listPosts();
      if (!posts.length) throw new Error('저장소에서 글(index.html)을 찾지 못했습니다');
      // 민솜(minsoaa)이 아닌 아이디로 로그인한 화면이면 서울 글(폴더 이름에 seoul)을 위로 올립니다
      var id = blogId();
      var seoul = !!id && id.toLowerCase() !== 'minsoaa';
      if (seoul) posts.sort(function (a, b) { return (/seoul/i.test(b.folder) ? 1 : 0) - (/seoul/i.test(a.folder) ? 1 : 0); });
      var h = '<div>올릴 글을 누르세요 (' + VER + (seoul ? ' · 서울 ' + id : id ? ' · 민솜' : '') + ')</div>';
      var last = ''; try { last = localStorage.getItem('msPasteLast') || ''; } catch (e) {}
      var lastPop = ''; try { lastPop = localStorage.getItem('msPopLast') || ''; } catch (e) {}
      if (lastPop) h += '<div style="font-weight:400;font-size:2.8vw;color:#888;margin-top:1vw">지난 작성 중 창: ' + lastPop.replace(/</g, '&lt;') + '</div>';
      if (last) h += '<div style="font-weight:400;font-size:2.8vw;color:#888;margin-top:1vw">지난 사진 진단: ' + last.replace(/</g, '&lt;') + '</div>';
      posts.forEach(function (p, i) {
        h += '<button data-i="' + i + '" style="display:block;width:100%;text-align:left;font:700 3.8vw/1.35 sans-serif;' +
          'margin-top:2vw;padding:2.5vw;border:0.4vw solid #111;border-radius:1.5vw;background:' + (i ? '#fff' : '#e5f8cd') + ';">' +
          (i ? '' : '🆕 ') + p.title.replace(/</g, '&lt;') + '<br><span style="font-weight:400;font-size:3vw;color:#555">' +
          p.folder + ' · 사진 ' + p.imgs + '장</span></button>';
      });
      say(h + closeBtn());
      bindClose();
      ui().querySelectorAll('button[data-i]').forEach(function (b) {
        b.onclick = function () { var p = posts[+b.getAttribute('data-i')]; copyNow(p.html, p.plain); run(p); };
      });
      done('목록 표시됨: 화면에서 글을 고르세요');
    } catch (e) {
      fail('글 목록 불러오기 실패', e);
      done('실패: ' + (e && e.message || e));
    }
  }

  start();
  setTimeout(function () { done('실행됨'); }, 8000);
})();
