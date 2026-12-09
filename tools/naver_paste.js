/* 민솜 네이버 붙여넣기 v3 (2026-12-09)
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
 * 크롬(서울 아이디)용 북마크릿: 북마크 주소칸에 아래 한 줄 → 크롬 주소창에 북마크 이름 입력 후 눌러 실행.
 *   javascript:fetch('https://raw.githubusercontent.com/min123172317-max/blog-images/main/tools/naver_paste.js?t='+Date.now()).then(r=>r.text()).then(t=>{(0,eval)(t)}).catch(e=>alert('불러오기 실패: '+e));void 0
 */
(function () {
  'use strict';
  var REPO = 'min123172317-max/blog-images';
  var RAW = 'https://raw.githubusercontent.com/' + REPO + '/main/';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/?ref=main';
  var LIST_MAX = 8;
  var VER = 'v3';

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
  async function closePopups(d) {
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
  async function putTitle(d, title) {
    var el = titleEl(d);
    if (!el) {
      diag = '제목 칸 후보 없음. 화면 클래스: ' + Array.prototype.slice.call(d.querySelectorAll('[class*="itle"],[class*="se-"]')).slice(0, 12)
        .map(function (n) { return String(n.className).split(' ')[0]; }).join(',');
      throw new Error('제목 칸을 못 찾았습니다');
    }
    var w = d.defaultView;
    var okT = function () { var e = titleEl(d); return !!e && has(titleBox(e), title); };
    if (okT()) return '이미 있음';
    var log = [];
    var methods = [
      ['입력', function (ed) { d.execCommand('insertText', false, title); }],
      ['beforeinput', function (ed) {
        var ev = new w.InputEvent('beforeinput', { inputType: 'insertText', data: title, bubbles: true, cancelable: true });
        ed.dispatchEvent(ev);
        ed.dispatchEvent(new w.InputEvent('input', { inputType: 'insertText', data: title, bubbles: true }));
      }],
      ['붙여넣기', function (ed) { ed.dispatchEvent(makePaste(d, '', title)); }],
      ['직접넣기', function (ed) {
        var sp = el.querySelector('span, .se-text') || el;
        sp.textContent = title;
        ed.dispatchEvent(new w.InputEvent('input', { inputType: 'insertText', data: title, bubbles: true }));
        ed.dispatchEvent(new w.Event('change', { bubbles: true }));
      }]
    ];
    for (var m = 0; m < methods.length; m++) {
      try {
        el = titleEl(d) || el;
        clickEl(el); await sleep(250);
        var ed = caretInto(el);
        methods[m][1](ed);
      } catch (e) { log.push(methods[m][0] + ' 오류:' + e.message); }
      await sleep(600);
      if (okT()) return methods[m][0];
      log.push(methods[m][0] + ' 안 됨');
    }
    var box = titleBox(titleEl(d) || el);
    diag = log.join(' / ') + '<br>칸 글자: "' + txt(box).slice(0, 40) + '"<br>칸 구조: ' + String(box.className).slice(0, 60) +
      ' > ' + String((titleEl(d) || el).className).slice(0, 60) + ' · 편집가능=' + ((titleEl(d) || el).closest('[contenteditable]') ? 'O' : 'X') +
      ' · 포커스=' + (d.activeElement ? d.activeElement.tagName + '.' + String(d.activeElement.className).slice(0, 30) : '없음');
    throw new Error('제목이 들어가지 않았습니다');
  }

  function bodyHas(d, plain, before) {
    var now = bodyStat(d);
    return has(d.querySelector('.se-content') || d.body, plain) && (now.t > before.t + 50 || now.c > before.c);
  }
  function focusBody(d, el) {
    el = bodyEl(d) || el;
    clickEl(el);
    return caretInto(el);
  }
  async function putBody(d, html, plain) {
    var el = bodyEl(d);
    if (!el) throw new Error('본문 칸을 못 찾았습니다');
    var w = d.defaultView;
    var before = bodyStat(d);
    var ok = function () { return bodyHas(d, plain, before); };
    var log = [];
    function dt() {
      var x = new w.DataTransfer();
      x.setData('text/html', html);
      x.setData('text/plain', plain);
      return x;
    }
    var methods = [
      // 1) 포커스가 실제로 가 있는 곳(편집기가 숨은 입력칸을 쓰면 그쪽)에 붙여넣기
      ['붙여넣기(포커스)', function (ed) { var t = d.activeElement && d.activeElement !== d.body ? d.activeElement : ed; var ev = makePaste(d, html, plain); t.dispatchEvent(ev); return ev.defaultPrevented; }],
      // 2) 편집 칸 자체에 붙여넣기
      ['붙여넣기(칸)', function (ed) { var ev = makePaste(d, html, plain); ed.dispatchEvent(ev); return ev.defaultPrevented; }],
      // 3) 사파리 입력 이벤트 경로(beforeinput insertFromPaste + dataTransfer)
      ['beforeinput', function (ed) {
        var t = d.activeElement && d.activeElement !== d.body ? d.activeElement : ed;
        var ev = new w.InputEvent('beforeinput', { inputType: 'insertFromPaste', dataTransfer: dt(), bubbles: true, cancelable: true });
        if (!ev.dataTransfer) { try { Object.defineProperty(ev, 'dataTransfer', { value: dt() }); } catch (e) {} }
        t.dispatchEvent(ev);
        return ev.defaultPrevented;
      }],
      // 4) 문서에 직접 붙여넣기(편집기가 document에서 받는 경우)
      ['붙여넣기(문서)', function () { var ev = makePaste(d, html, plain); d.dispatchEvent(ev); return ev.defaultPrevented; }],
      // 5) insertHTML
      ['insertHTML', function () { return d.execCommand('insertHTML', false, html); }]
    ];
    for (var m = 0; m < methods.length; m++) {
      var r = '';
      try {
        var ed = focusBody(d, el); await sleep(250);
        ed = focusBody(d, el);
        r = methods[m][1](ed) ? '받음' : '무시';
      } catch (e) { r = '오류:' + e.message; }
      for (var i = 0; i < 8; i++) { await sleep(500); if (ok()) return methods[m][0]; }
      log.push(methods[m][0] + ' ' + r);
    }
    var ae = d.activeElement;
    diag = log.join(' / ') + '<br>포커스=' + (ae ? ae.tagName + '.' + String(ae.className).slice(0, 40) : '없음') +
      ' · 본문칸=' + String(el.className).slice(0, 40) + ' · 편집가능=' + (el.closest('[contenteditable="true"]') ? 'O' : 'X') +
      ' · ClipboardEvent=' + (typeof w.ClipboardEvent) + ' · 클립보드복사=' + clipState;
    throw new Error('본문 자동 넣기 실패');
  }

  // 자동이 막히면: 진짜 클립보드(글 고를 때 복사해 둠)를 사람이 한 번 붙여넣게 안내하고, 들어오면 이어서 저장
  async function manualPaste(d, post) {
    var before = bodyStat(d);
    say('<div style="color:#b35c00">👆 본문 칸을 길게 눌러 <b>붙여넣기</b>를 한 번만 눌러 주세요</div>' +
      '<div style="font-weight:400;font-size:3.4vw;margin-top:2vw">글은 이미 복사해 두었습니다(' + clipState + '). 붙여넣으면 사진 올라가기를 기다린 뒤 임시저장까지 자동으로 합니다. 이 상자는 아래로 내려 둡니다.<br>' +
      '<span style="color:#888">' + diag + '</span></div>' + closeBtn());
    bindClose();
    var b = ui(); b.style.top = 'auto'; b.style.bottom = '3vw'; b.style.maxHeight = '40vh';
    try { focusBody(d, bodyEl(d)); } catch (e) {}
    for (var i = 0; i < 600; i++) {  // 최대 5분 기다림
      await sleep(500);
      if (!b.isConnected) throw new Error('닫기를 눌러 멈췄습니다');
      if (bodyHas(d, post.plain, before)) { b.style.top = '3vw'; b.style.bottom = 'auto'; return '직접 붙여넣기'; }
    }
    throw new Error('5분 동안 붙여넣기가 없어 멈췄습니다');
  }

  // 글을 누른 그 순간(사용자 터치 안)에 진짜 클립보드에 HTML을 넣어 둡니다
  var clipState = '안 함';
  function copyToClipboard(post) {
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        var item = new ClipboardItem({
          'text/html': new Blob([post.html], { type: 'text/html' }),
          'text/plain': new Blob([post.plain], { type: 'text/plain' })
        });
        navigator.clipboard.write([item]).then(function () { clipState = '복사됨'; }, function (e) { clipState = '복사 실패(' + (e && e.name) + ')'; });
        clipState = '복사 중';
        return;
      }
    } catch (e) { clipState = '복사 오류'; return; }
    // 예비: 숨은 칸을 골라 copy 명령
    try {
      var h = document.createElement('div');
      h.contentEditable = 'true';
      h.style.cssText = 'position:fixed;left:-9999px;top:0;';
      h.innerHTML = post.html;
      document.body.appendChild(h);
      var r = document.createRange(); r.selectNodeContents(h);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      clipState = document.execCommand('copy') ? '복사됨(예비)' : '복사 실패';
      s.removeAllRanges(); h.remove();
    } catch (e) { clipState = '복사 오류'; }
  }

  // 저장 숫자(오른쪽 위 '저장 5')를 읽어 저장이 실제로 됐는지 확인합니다
  function saveCount() {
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
    for (var i = 0; i < ds.length; i++) if (/저장(되었|됐|완료)/.test(txt(ds[i].body).slice(0, 100000))) return true;
    return false;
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
    return {
      folder: folder,
      title: txt(doc.querySelector('title')) || folder,
      html: art.innerHTML,
      plain: (art.innerText || art.textContent || '').trim(),
      imgs: art.querySelectorAll('img').length
    };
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

  // ---------- 실행 ----------
  async function run(post) {
    var step = '편집기 찾기';
    try {
      say('⏳ 편집기 찾는 중…');
      var d = null;
      for (var i = 0; i < 40 && !d; i++) { d = editorDoc(); if (!d) await sleep(500); }
      if (!d) throw new Error('네이버 글쓰기 화면이 아닙니다. 글쓰기 화면에서 실행해 주세요');
      step = '팝업 닫기'; await closePopups(d);
      step = '제목 넣기'; say('⏳ 제목 넣는 중…');
      var how1 = await putTitle(d, post.title);
      step = '본문 넣기'; say('⏳ 본문·사진 ' + post.imgs + '장 넣는 중…');
      var how2;
      try { how2 = await putBody(d, post.html, post.plain); }
      catch (e1) { step = '본문 붙여넣기 기다림'; how2 = await manualPaste(d, post); }
      say('⏳ 사진 올라가기 기다리는 중…');
      step = '사진 올라가기 기다림'; await waitImages(d); await sleep(1500);
      step = '임시저장';
      var sv = findSave();
      if (!sv) throw new Error('저장 버튼을 못 찾았습니다(글은 들어가 있으니 저장만 직접 눌러 주세요)');
      var c0 = saveCount();
      clickEl(sv);
      var saved = false;
      for (var k = 0; k < 16 && !saved; k++) {
        await sleep(500);
        var c1 = saveCount();
        saved = (c0 != null && c1 != null && c1 > c0) || savedToast();
      }
      var nImg = d.querySelectorAll('.se-content img').length;
      var info = post.title + '<br>사진 ' + nImg + '/' + post.imgs + '장 · 제목 ' + how1 + ' · 본문 ' + how2 +
        ' · 저장수 ' + c0 + '→' + saveCount();
      if (!saved) {
        diag = info;
        throw new Error('저장 버튼은 눌렀지만 저장 숫자가 안 늘었습니다. 오른쪽 위 저장을 직접 한 번 눌러 주세요');
      }
      var next = newWriteUrl();
      var sec = 4;
      say('✅ 임시저장 완료<div style="font-weight:400;font-size:3.6vw;margin-top:2vw">' + info +
        '<br><span id="ms-cd">' + sec + '</span>초 뒤 새 글쓰기 화면을 엽니다. 발행은 저장 목록에서 직접 해 주세요.</div>' +
        '<button id="ms-stay" style="font:700 4vw sans-serif;padding:2vw 4vw;margin-top:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#eee;">이 화면에 머물기</button>');
      var stay = false;
      document.getElementById('ms-stay').onclick = function () { stay = true; ui().remove(); };
      for (; sec > 0; sec--) { await sleep(1000); if (stay) return; var cd = document.getElementById('ms-cd'); if (cd) cd.textContent = sec - 1; }
      if (stay) return;
      try { window.onbeforeunload = null; d.defaultView.onbeforeunload = null; } catch (e) {}
      try { top.location.href = next; } catch (e) { location.href = next; }
    } catch (e) { fail(step + ' 실패', e); }
  }

  async function start() {
    try {
      say('⏳ 최근 글 불러오는 중…');
      var posts = await listPosts();
      if (!posts.length) throw new Error('저장소에서 글(index.html)을 찾지 못했습니다');
      // 민솜(minsoaa)이 아닌 아이디로 로그인한 화면이면 서울 글(폴더 이름에 seoul)을 위로 올립니다
      var id = blogId();
      var seoul = !!id && id.toLowerCase() !== 'minsoaa';
      if (seoul) posts.sort(function (a, b) { return (/seoul/i.test(b.folder) ? 1 : 0) - (/seoul/i.test(a.folder) ? 1 : 0); });
      var h = '<div>올릴 글을 누르세요 (' + VER + (seoul ? ' · 서울 ' + id : id ? ' · 민솜' : '') + ')</div>';
      posts.forEach(function (p, i) {
        h += '<button data-i="' + i + '" style="display:block;width:100%;text-align:left;font:700 3.8vw/1.35 sans-serif;' +
          'margin-top:2vw;padding:2.5vw;border:0.4vw solid #111;border-radius:1.5vw;background:' + (i ? '#fff' : '#e5f8cd') + ';">' +
          (i ? '' : '🆕 ') + p.title.replace(/</g, '&lt;') + '<br><span style="font-weight:400;font-size:3vw;color:#555">' +
          p.folder + ' · 사진 ' + p.imgs + '장</span></button>';
      });
      say(h + closeBtn());
      bindClose();
      ui().querySelectorAll('button[data-i]').forEach(function (b) {
        b.onclick = function () { var p = posts[+b.getAttribute('data-i')]; copyToClipboard(p); run(p); };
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
