/* 민솜 네이버 붙여넣기 v34 (2026-12-12)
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
 * v13: 발행 메뉴 준비. 글을 누르면 '카테고리(비슷한 예전 글 기준 자동) / 예약 시간(지난번 시각의 다음 회차) / 함께 읽으면 좋은 글(제목·태그 겹침 상위)'
 *      칸이 뜨고, 시작하면 본문(끝 #태그는 빼고, '함께 읽으면 좋은 글입니다.' 아래에 관련 글 주소) → 임시저장 → 발행 메뉴를 열어
 *      카테고리 고르기·태그 칸 입력·예약 시간 설정까지. 메뉴 안 초록 '발행'은 누르지 않음. 칸마다 ✅/❌와 '진단 복사' 단추.
 * v14: v13 실사용에서 카테고리 목록이 안 열리고 예약·태그가 실제로 안 들어감(민국 12/9) → 민국이 '발행'을 직접 눌러 메뉴를 열면
 *      스크립트가 카테고리(여는 방식 8가지)·예약(10분 단위)·태그를 맞추고 메뉴를 닫음. 다시 '발행'을 누르면 실제 값을 읽어 ✅/❌, 틀린 칸만 다시 맞춤.
 * v15: ① 대표 사진 앞부분 끝에 보이지 않는 글자를 붙여 형광펜 번짐 차단(+번짐 검사) ② 카테고리 이름 비교를 한글 완성글자만으로
 *      ③ 관련 글은 툴바 '링크' 단추로 제목 카드(안 되면 주소 글자).
 * v16: 형광펜 번짐이 v15에도 그대로 → 대표 사진에서 나눠 붙이기를 끔(본문 통째, 네이버가 사진을 다시 올리면 그 사진을 대표로).
 *      관련 글은 '함께 읽으면' 줄까지 → 카드 → 유의사항, 나누는 곳 끝에 빈칸(\u00A0). 카테고리는 리액트 처리기 직접 호출 추가. 목록에 '지난 진단 복사'.
 * v17: 카테고리 아래 칸을 칸 전체 글자로 찾기, 링크 창 '확인' 단추를 창 전체에서 찾아 누르기(12/10 진단).
 * v55: 12/31 민국 — ① 여러 편 예약의 시간표에서 ☰를 끌어 글 순서를 바꿈(시각은 그대로, '한 칸 위로·아래로' 단추도 있음). ② 함께 읽을 글을 제목 글자 겹침 대신
 *      노선·구역 이름(태그)으로 고름(relPicks). 시간표에 보이고 바꿀 수 있음. 한꺼번에 올리는 글은 되도록 서로 다른 글로 연결. 카테고리 자동은 전과 같음(related).
 * v54: 12/29 민국 — 목록을 띄울 때마다 '글 불러오는 중… 345'로 몇 초 걸림(v53이 모든 글의 본문을 매번 읽음) → 제목·태그 같은 목록 정보만 폰에 적어 두고(msPubIdx),
 *      깃허브 폴더 목록의 내용 번호(sha)가 달라진 글과 새 글만 읽음. 폴더 목록은 매번 전부 받으므로 빠지는 글은 없음. 본문은 고른 글만 그때 새로 받음.
 * v53: 12/27 민국 — 연말결산 ⑮~⑳(12/20 폴더)이 목록·한꺼번에 예약에 안 보임: 그 블로그 최근 40편까지만 훑고 20편만 보여 줘서, 하루 10편씩 쌓이자 밀려남.
 *      날짜·개수 제한 없이 안 올린 글을 모두 보여 줌. 올린 글을 가려내려고 블로그 글 목록도 150편 → 11월 10일까지 전부 읽음. 다 못 읽으면 맨 위에 ⚠️. 받은 글은 저장해 두 번째부터 빠름.
 * v52: 12/26 민국 — v51의 백그라운드 시험 단추를 뺌(번거로워 그만하기로 함, 결과는 rules/archive/handoff_tests.md 7-27).
 * v50: 12/26 민국 — 여러 편 한꺼번에 예약: 하루 첫·마지막 시각(07~22시) 제한을 없애 자정을 넘어 새벽까지 그대로 이어짐. 글마다 '내일 5시 뒤' 단추(그 글만
 *      다음 날 새벽 5시 이후로). 1시간 간격이면 앞뒤 10분만 섞여 분이 50·00·10뿐이던 것 → 앞뒤 30분까지. 날짜별 편수 ＋－는 이 단추로 대신함.
 * v49: 12/22 민국 — 한꺼번에 예약이 1편 뒤 '0편 예약 끝'으로 멈춤: 발행 뒤 '작성 중 백업' 청소(제목이 든 저장 칸 삭제)가 예약 계획(msPlan)과
 *      발행 기록(msPubDone)까지 지웠음 → 이 도구의 저장 칸(ms…)은 청소에서 뺌. 화면을 '글 고르기 → 시간 정하기' 두 단계로 새로 만듦.
 * v48: 12/21 민국 — '여러 편 한꺼번에 예약'(민솜·서울 둘 다, 대기열 파일이 비어도 늘 보임): 글을 올릴 순서대로 누르고 시작(마지막 예약 뒤/지금부터/직접)·간격·
 *      분 랜덤·날짜별 편수(오늘 7·내일 3)를 정하면 예약 시각을 미리 보여 주고, 시작하면 끝까지 이어서 예약. 중간에 끊기면 '하던 예약 이어서'.
 *      (전에는 publish_queue.tsv에 안 올린 줄이 있을 때만 🤖 단추가 떠서, 대기열이 비자 사라졌음)
 * v46b→v47: 12/13 민국 — 손으로 예약한 글이 목록·대기열에 '안 올린 글'로 다시 뜸: publish_queue.tsv 5번째 칸 '예약됨'이면 이미 올린 글로 보고 대기열·목록에서 뺌.
 * v46: 12/13 민국 — 무인 모드 링크 카드: 확인을 눌러도 창이 그대로면 미리보기를 더 기다렸다 확인 다시(최대 2번), 막힌 상태를 진단에 남김.
 * v45: 12/13 민국 — 신길15 발행 뒤 다음 글로 안 넘어감: 맨 위 글쓰기 화면에서 발행하면 페이지가 블로그로 넘어가 스크립트가 꺼짐. 무인 모드는 빈 화면이어도 항상 스크립트가 띄운 글쓰기 칸(페이지 이동 막힘) 안에서 씀.
 * v44: 12/13 민국 — 무인 대기열이 한 단계에서 45초 넘게 멈추면 화면에 단계 이름·초 + '진단 복사' 단추(지난 진단에도 저장).
 * v43: 12/13 민국 — v42 새 글쓰기 칸을 띄웠는데 링크·저장 단추를 바깥 옛 편집기에서 찾아 눌러 카드가 옛 글에 생기고 임시저장 확인 실패. 칸이 열려 있으면 그 칸만 봄.
 * v42: 12/13 민국 — v41이 '새 글쓰기를 못 엶'으로 멈춤(편집기가 맨 위 화면이라 다시 열 iframe이 없었음): 화면 위에 새 글쓰기 칸을 직접 띄워 빈 편집기 확보, 이후 글도 그 칸에서. 대기열 파일 '# reset: 시각' 이전 '검사 걸림' 기록 무시(처음부터 다시). 가짜 화면 시험 8개 통과.
 * v41: 12/13 민국 — 대기열 5편이 '제목 넣기 실패'로 0편 예약(편집기에 이전 글 본문이 남아 위화살표가 제목까지 못 감). 무인 모드는 빈 편집기에서만 시작: 비어 있지 않으면 새 글쓰기를 다시 열고, 그래도 안 비면 붙여넣지 않고 멈춤.
 * v40: 12/13 민국 — 대기열 시각이 오늘 이미 지났으면 버리지 않고 '지금 + 20~40분'으로 미뤄 예약(늦게 일어난 날 출근 글, handoff.md 7-24).
 * v39: 12/13 민국 — "링크·대표 사진 실수 꼭 막아 줘 + 시간 줄여 줘"
 *      ① 발행 전 관문(guard): 카드가 '함께 읽으면' 바로 아래 있는지·파란 주소 글자 0개·대표 사진이 정한 그 사진인지(네이버 주소+대표 표시)·사진 장수.
 *         어긋나면 고치기 2번(카드 다시 넣기·주소 지우기·대표 다시 누르기) → 그래도 ❌면 자동 발행 안 함(임시저장만, 무인 모드는 그 글 건너뛰고 다음 글).
 *      ② 대표 '이미 지정' 착각 원인: isRep이 'represent…button'처럼 class 안의 'on' 글자에도 걸려 늘 '이미 대표' → 클릭 안 함.
 *         네이버는 첫 사진을 기본 대표로 두므로 00.jpg가 첫 사진일 때만 우연히 맞았음. class를 낱말 단위로 봄.
 *      ③ 시간: 제목 준비 반응 없을 때 0.5초 대기 없앰(최대 6초), 대표 사진 네이버 대기 8초→1초(네이버는 깃허브 사진을 스스로 안 올림),
 *         발행 전 두 번째 임시저장 뺌(3초, 메뉴 닫고 다시 열어 값 확인은 그대로), 발행 카운트다운 3초→1초(무인 0초),
 *         발행 뒤 새 글쓰기 최소 12.5초→3초, 다음 목록 2.5초→1초, 사진 뒤 1.5초→0.8초. 단계별 걸린 초를 진단에 남김(⏱).
 * v38: 12/13 민국 진단(261213-suwon-gtxc-exit) — ① 대표 사진(00.jpg)이 4번 소제목(가운데)에 있던 첫 글: 교체 중 그 칸에 사진이 잠깐 없자
 *      '몇 번째 사진'이 다음 사진(05)으로 밀려 '교체 끝'으로 착각 → 4번 사진 빠짐·대표 안 됨. 이제 순번 대신 그 사진 칸 자체를 따라가고, 사진 수가 줄면 ❌로 알림.
 *      ② 링크 카드가 안 생기면 주소 글자를 넣지 않음(편집기가 지우기를 매번 되돌려 남던 원인 차단). 카드는 손으로, 주소는 결과 화면에 표시.
 * v37: 12/13 민국 — 무인 예약 발행: data/publish_queue.tsv(폴더·블로그·예약 시각·카테고리) 대기열을 차례로 자동 발행.
 *      Scriptable(tools/scriptable_publish.js)이 window.__msAuto를 넣고 실행하면 고르기·시작 없이 한 편 발행 후 결과(window.__msAutoResult) 남김.
 *      사파리 목록에도 '🤖 대기열 N편 자동 예약' 단추(누르면 끝까지 이어서). 무인 모드에선 톡·붙여넣기·저장 손 작업을 기다리지 않고 실패로 기록.
 * v36: 12/13 진단 — 카드가 늦게 생겨 '안 생김'으로 보고 주소 글자를 넣던 게 원인 → 확인 눌림·창 닫힘·미리보기 있음이면 주소 글자 안 넣음, 지우기에 끌어선택 추가
 * v35: 12/13 민국 — '함께 읽으면' 줄 끝에 붙은 파란 주소도 지움(h부터 주소 끝만 골라 붙여넣기로 빈칸 바꾸기 → 삭제키), 임시저장 직전 한 번 더
 * v34: 12/12 민국 — 태그 특수문자 정리: 지번 '444-12' → '444', 그 밖 특수문자 삭제(네이버가 '-' 태그 거부)
 * v33: 12/11 민국 — 관련 글이 없어도 '함께 읽으면'에 늘 링크: 조회수 높은 글(data/popular_posts.tsv, tools/popular_posts.py) → 없으면 이 블로그 최근 글
 * v32: 12/11 민국 ① 발행 때 제목을 고쳐 올린 글(반도체선 허브·공청회안 총정리)도 발행한 글로 인식 — 제목이 거의 같으면(72%) 그대로,
 *      아니면 폴더 날짜 -1~+7일 안에 발행된 글 중 원고 제목 글자쌍이 55% 이상 들어 있는 글을 1:1로 짝지음(블로그 글 하나는 원고 하나에만)
 *      ② 목록 앞에 날짜(12월 11일) + 날짜별 색: 오늘 초록 · 어제 노랑 · 그제 파랑 · 그 전 보라, 날짜마다 구분선
 *      ③ 링크 카드를 못 알아보고 주소 글자를 또 넣던 것 → 카드 판정에 '새로 생긴 글자 아닌 칸'도 셈, 끝에 '함께 읽으면' 근처 주소만 있는 줄을 지움
 * v31: 12/11 민국 ① 서식 페이지의 ms-blog 표식(seoul/minsom)으로 목록 나눔 ② 썸네일 00.jpg가 본문에 없으면(재개발·재건축 조감도) 서문 썸네일 자리에
 *      넣어 대표 사진이 되게 ③ 링크 카드는 카드 칸(oglink)으로 판정(빈 줄 자리에 바뀌어 들어가 칸 수가 그대로라 '안 생김'으로 보고 주소 글자를 또 넣던 것)
 *      ④ '지금 바로' 발행 뒤 화면이 그대로면 블로그 글 목록에서 제목을 찾아 확인(실제로는 발행됐는데 ❌로 보이던 것), 모든 칸의 요청을 기록.
 * v30: 사파리 서울 아이디(12/11) — 서울 화면이면 서울 글만(본문에 '확인 기준·유의사항'·'한눈에 보기'), 민솜 화면이면 민솜 글만 목록에.
 *      서울 글은 드문드문 있어 최근 100개 폴더까지 훑음. 예약 시각은 블로그마다 따로 기억(서울 첫 실행은 민솜 시각에서 시작).
 *      서울도 같은 단축어: 사파리(또는 사파리 '서울' 프로필)에서 https://blog.naver.com/minsadong17/postwrite 를 열고 공유 → 단축어.
 * v29: 민국 요청(12/11) ① 이미 발행한 글은 목록 아래 회색으로 접어 둠('발행한 글 N개 보기') — 이 도구로 발행 단추를 누른 글(예약 시각 함께)과
 *      블로그 최근 150편에 같은·거의 같은 제목이 있는 글. 최근 폴더 20개를 훑어 안 올린 글 8개를 채움. 발행한 글을 고르면 '두 번 올라감' 경고.
 *      ② 발행 시간 '⏰ 예약 / ⚡ 지금 바로 발행' 단추. 지금 바로면 발행 메뉴에서 '현재'를 눌러 확인(✅/❌)한 뒤 발행. 열 때마다 예약이 기본.
 * v28: 글쓰기 칸 아래 블로그 왼쪽 카테고리를 잘못 누르던 것 → 편집기 문서 안에서만 찾음. 목록 열림은 aria-expanded로 판단, mouseup 먼저.
 *      진단 목록은 실패할 때만. 임시저장 확인 3초, 발행 셈 3초.
 * v27: 블로그에서 실행해도 안 열림(12/10) → 글 보기 화면(댓글칸)을 편집기로 착각 못 하게, 글쓰기 칸 실패 시 '뒤로 가기'(민국 꼼수, 발행 1시간 안)
 *      → '글쓰기' 단추 순. 진단은 줄마다 바로 저장(발행 뒤 끊김 방지). 임시저장 변화 없음은 ⚠️.
 * v26: 블로그 메인(PC 화면)에서 단축어 → 화면 위 '글쓰기 칸'(바깥 이동 금지)에서 글쓰기·발행 → 같은 칸에 새 글쓰기 → 글 목록 자동.
 *      발행된 글 보기 화면을 편집기로 잘못 알던 것 고침. 발행 확인은 화면 이동 또는 발행 요청 성공으로.
 * v25: 발행 뒤 블로그로 넘어가 새 글쓰기가 안 됨(12/10) → 블로그 화면에서 단축어를 실행하면 안쪽 칸에 글쓰기를 띄우고 바로 글 목록까지.
 *      안 되면 '글쓰기' 단추를 누름. 태그: 쉼표 방식(특수문자 경고)을 맨 뒤로, 한 번 안 먹은 태그는 같은 방식 한 번 더.
 * v24: 발행까지 자동(민국 12/10): 스크립트가 '발행'을 눌러 메뉴 열기 → 카테고리·예약·태그 → 메뉴 닫고 임시저장 → 다시 열어 전부 ✅면
 *      5초 뒤(멈추기 단추) 초록 '발행' → 새 글쓰기. ❌가 하나라도 있거나 예약이 안 들어갔으면 발행하지 않음. 글 고르는 칸에서 끌 수 있음.
 * v23: 카테고리 아래 칸(ㄴ 지역 단지 분석 등)은 이름 옆 숨은 글자('하위 카테고리'·글 수)와 섞여 '글자=이름'이 안 맞던 것으로 봄 →
 *      끝/앞이 이름이면 인정, aria-label·title·카테고리 번호(12)로도 찾기. label→input→줄 순으로 7가지 누르기, 목록이 닫히면 다시 열기.
 *      진단에 '목록 열림 새 칸'(속성·::before·보임)과 '지역 단지 든 칸' HTML. 카테고리 칸이 '…> 지역 단지 분석'이어도 ✅.
 * 크롬(서울 아이디)용 북마크릿: 북마크 주소칸에 아래 한 줄 → 크롬 주소창에 북마크 이름 입력 후 눌러 실행.
 *   javascript:fetch('https://raw.githubusercontent.com/min123172317-max/blog-images/main/tools/naver_paste.js?t='+Date.now()).then(r=>r.text()).then(t=>{(0,eval)(t)}).catch(e=>alert('불러오기 실패: '+e));void 0
 */
(function () {
  'use strict';
  var REPO = 'min123172317-max/blog-images';
  var RAW = 'https://raw.githubusercontent.com/' + REPO + '/main/';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/?ref=main';
  var SCAN_MAX = 40;  // Scriptable 무인 모드만: 최근 이만큼(대기열 글은 따로 불러옴). 사람이 보는 목록은 v53부터 전부 훑음
  var VER = 'v55';
  var REP_UPLOAD = false;  // B안 스위치(나눠 붙이기 + 앞부분 끝 줄바꿈 없는 빈칸). 기본은 끔
  var REP_REPLACE = true;  // v18 A안: 통째 붙인 뒤 첫 사진 칸 선택 → 위 도구줄 '교체' → 파일칸에 00.jpg → 그 자리에서 네이버 사진 → '대표'. 형광펜에 손대지 않음
  var REP_UPLOAD_NOTE = '';  // v16: 끔. 대표 사진에서 본문을 나눠 붙이면 커서가 형광펜을 이어받아 번짐(12/9·12/10 위례) → 통째 붙여넣고, 네이버가 사진을 스스로 다시 올린 뒤 대표 지정
  var REP_RE = /\/00\.(jpe?g|png|webp)(\?|$)/i;
  // v37: 무인 예약 발행(대기열 data/publish_queue.tsv)
  var AUTO = window.__msAuto || null;  // Scriptable(tools/scriptable_publish.js)이 넣음: 한 편 발행 후 결과만 남기고 멈춤
  var QUEUE_LOOP = false;  // 사파리 목록의 '대기열 자동 예약' 단추로 켬: 끝까지 이어서
  function autoMode() { return !!AUTO || QUEUE_LOOP; }
  function autoResult(o) {
    o.ver = 'v37'; o.t = Date.now(); o.at = new Date().toLocaleString();
    try { window.__msAutoResult = o; } catch (e) {}
    try { localStorage.setItem('msAutoLast', JSON.stringify(o)); } catch (e) {}
  }

  // v44(12/13 민국 '새 글로 안 넘어가'): 무인 대기열이 한 단계에서 오래 멈추면 화면에 어느 단계인지 + 진단 복사 단추를 띄움(지난 진단에도 저장)
  var WD = { get: null, last: '', since: 0, iv: null, ms: 45000, shown: '' };
  function stallWatch(get, ms) {
    WD.get = get; if (ms) WD.ms = ms;
    if (WD.iv) return;
    WD.iv = setInterval(function () {
      if (!autoMode() || !WD.get) return;
      var st = {}; try { st = WD.get() || {}; } catch (e) { return; }
      var key = (st.folder || '') + '|' + (st.step || '');
      if (key !== WD.last) { WD.last = key; WD.since = Date.now(); WD.shown = ''; return; }
      var sec = Math.round((Date.now() - WD.since) / 1000);
      if (Date.now() - WD.since < WD.ms || WD.shown === key + Math.floor(sec / 15)) return;
      WD.shown = key + Math.floor(sec / 15);
      var dg = VER + ' ' + (st.folder || '') + '\n⏸ 멈춤: ' + (st.step || '?') + ' ' + sec + '초째' + (st.times ? '\n⏱ ' + st.times : '') + '\n' + (st.log || []).join(' / ');
      try { localStorage.setItem('msPubDiag', dg); } catch (e) {}
      try {
        var b = ui(), el = document.getElementById('ms-stall') || b.appendChild(Object.assign(document.createElement('div'), { id: 'ms-stall' }));
        el.style.cssText = 'font-weight:700;font-size:3.4vw;margin-top:2vw;padding:2vw;border:0.4vw solid #c00;border-radius:1.5vw;color:#c00;background:#fff5f5';
        el.innerHTML = '⏸ \'' + String(st.step || '?').replace(/</g, '&lt;') + '\' 단계에서 ' + sec + '초째 멈춰 있습니다 (' + VER + ')<br>' +
          '<button id="ms-stall-copy" style="font:700 3.6vw sans-serif;padding:2vw 3vw;margin-top:1.5vw;border:0.4vw solid #111;border-radius:1.5vw;background:#fff;color:#111">진단 복사 → 채팅에 붙여 주세요</button>';
        var cb = document.getElementById('ms-stall-copy');
        cb.onclick = function () { try { navigator.clipboard.writeText(dg).then(function () { cb.textContent = '복사됨 ✅'; }, function () { cb.textContent = '복사 실패'; }); } catch (e) { cb.textContent = '복사 실패'; } };
      } catch (e) {}
    }, 3000);
  }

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
    // v43: 새 글쓰기 칸(ms-ed-frame)이 열려 있으면 그 칸만 봄. 바깥 화면이 옛 편집기면 그쪽 '링크'·'저장'·'발행' 단추를 눌러
    //      카드가 옛 글에 생기고 저장 확인이 안 됐음(12/13 23:05 진단: 저장버튼 2개, 카드 다른 자리에 1개)
    try { var of = document.getElementById('ms-ed-frame'), od = of && of.contentDocument; if (od && od.body && od.querySelector('.se-content, [class*="se-section"]')) out = [od]; } catch (e) {}
    for (var i = 0; i < out.length && out.length < 20; i++) {
      var fr = out[i].querySelectorAll('iframe');
      for (var j = 0; j < fr.length; j++) {
        try { if (fr[j].contentDocument && fr[j].contentDocument.body) out.push(fr[j].contentDocument); } catch (e) {}
      }
    }
    return out;
  }
  function editorDoc() {
    // v42: 스크립트가 띄운 새 글쓰기 칸(ms-ed-frame)이 있으면 그 칸이 편집기(바깥의 옛 편집기보다 먼저)
    try { var of = document.getElementById('ms-ed-frame'), od = of && of.contentDocument; if (od && od.body && od.querySelector('.se-content, .se-documentTitle, .se-section-documentTitle, [class*="se-section"]') && isEditor(od)) return od; } catch (e) {}
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].querySelector('.se-content, .se-documentTitle, .se-section-documentTitle, [class*="se-section"]') && isEditor(ds[i])) return ds[i];
    }
    return null;
  }
  // v26: 발행된 글 보기 화면(블로그)에도 se-section이 있어 편집기로 잘못 알았음(12/10, 블로그에서 실행해도 글쓰기가 안 열림)
  function isEditor(d) {
    var u = ''; try { u = d.location.href; } catch (e) {}
    if (/PostWriteForm|postwrite|Redirect=Write|GoBlogWrite/i.test(u)) return true;
    if (/PostView|PostList|logNo=|\/\d{9,}/i.test(u)) return false;
    // v27: 글 보기 화면의 댓글 입력칸도 contenteditable이라 편집기로 착각할 수 있음 → 보기 화면 표시가 있으면 편집기 아님
    if (d.querySelector('.se-main-container, .se-viewer, #postListBody, #printPost1, .u_cbox, [class*="post_view"], [id^="post-view"]')) return false;
    return !!d.querySelector('.se-content [contenteditable="true"], .se-documentTitle [contenteditable="true"], [contenteditable="true"].se-content');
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
    if (autoMode()) { log.push(label + ' 톡 필요(무인이라 건너뜀)'); return ''; }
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
    if (autoMode()) throw new Error(label + ' 자동 넣기 실패(무인 모드라 손 붙여넣기 못 함)');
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
  var KC = { ArrowUp: 38, ArrowDown: 40, Enter: 13, Home: 36, z: 90, Backspace: 8 };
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
        if (!reacted) { if (i === 0) log.push('제목 ' + preps[m][0] + ' 반응 없음'); continue; }  // v39: 반응 없으면 기다리지 않음
        await sleep(500);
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

  // v41(12/13 민국: 대기열 5편이 '제목 넣기 실패'로 하나도 안 됨): 편집기에 다른 글이 남아 있으면 위화살표가 제목까지 못 올라가 제목이 안 들어감
  //   → 무인 모드는 빈 편집기에서만 시작. 비어 있지 않으면 새 글쓰기 화면을 다시 열고, 그래도 안 비면 붙여넣지 않고 멈춤
  function bodyLeft(d) {
    var n = 0;
    d.querySelectorAll('.se-content .se-text-paragraph').forEach(function (p) {
      if (p.closest('.se-documentTitle, .se-section-documentTitle')) return;
      var c = p.cloneNode(true);
      c.querySelectorAll('.se-placeholder, [class*="placeholder"]').forEach(function (x) { x.remove(); });
      n += nz(c.textContent || '').length;
    });
    return n;
  }
  function blankInfo(d) {
    var t = titleText(d), b = bodyLeft(d), im = d.querySelectorAll('.se-content img').length;
    return { ok: !t && b < 5 && !im, t: t, b: b, im: im };
  }
  async function ensureBlank(d, post, log) {
    var bi = blankInfo(d), own = ownFrame(), inOwn = !!(own && own.contentDocument === d);
    // v45(12/13 진단: 신길15 발행 누른 뒤 기록이 끊기고 다음 글로 안 넘어감): 맨 위 글쓰기 화면에서 발행하면 네이버가 페이지 전체를
    //   블로그로 옮겨 스크립트가 꺼짐 → 무인 모드는 빈 화면이어도 항상 스크립트가 띄운 글쓰기 칸(페이지 이동 막힘) 안에서 씀
    if (bi.ok && inOwn) return d;
    if (bi.ok) log.push('맨 위 글쓰기 화면 → 발행 뒤에도 안 꺼지게 새 글쓰기 칸에서');
    else log.push('편집기 비어 있지 않음(제목 ' + (bi.t ? bi.t.slice(0, 12) : '없음') + ' · 본문 ' + bi.b + '자 · 사진 ' + bi.im + ') → 새 글쓰기');
    say(bi.ok ? '⏳ 새 글쓰기 칸을 여는 중…' : '⏳ 편집기에 이전 글이 남아 있어 새 글쓰기 화면을 다시 여는 중…');
    try { window.onbeforeunload = null; d.defaultView.onbeforeunload = null; } catch (e) {}
    try { clearLocalBackup(post); } catch (e) {}
    var fr = ownFrame(), opened = false;  // v45: 네이버 자체 칸(mainFrame)은 페이지 이동이 안 막혀 쓰지 않음
    if (!fr) {  // v42: 편집기가 맨 위 화면(iframe 아님)이면 화면 위에 새 글쓰기 칸을 띄움(페이지 이동 없이 → 스크립트가 계속 살아 있음)
      var id = blogId() || ctx.id || 'minsoaa';
      fr = document.createElement('iframe');
      fr.id = 'ms-ed-frame';
      fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads');
      fr.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;z-index:2147483000;background:#fff;';
      document.body.appendChild(fr);
      fr._msUrl = writeUrls(id)[0];
      log.push('새 글쓰기 칸 띄움');
    }
    if (fr) {
      try { var nu = fr === ownFrame() && fr._msUrl ? fr._msUrl + (fr._msUrl.indexOf('?') >= 0 ? '&' : '?') + 'msn=' + Date.now() : newFrameUrl(fr); if (fr === ownFrame()) fr.src = nu; else fr.contentWindow.location.href = nu; opened = true; } catch (e) { log.push('iframe 새로열기 실패'); }
    }
    if (!opened) { try { opened = await clickNewWrite(); } catch (e) {} }
    if (!opened) throw new Error('편집기에 이전 글이 남아 있는데 새 글쓰기를 못 열었습니다. 새 글쓰기 화면에서 다시 실행해 주세요');
    watchDraftPopup(60000);
    for (var i = 0; i < 80; i++) {  // 최대 40초
      await sleep(500);
      if (await cancelDraftAsync(popShow)) { await sleep(1000); continue; }
      var nd = editorDoc();
      if (i > 4 && nd && nd !== d && !findDraftPopup() && blankInfo(nd).ok) { await sleep(800); await closePopups(nd); log.push('새 글쓰기 빈 화면 확인'); return nd; }
    }
    var nd2 = editorDoc(), b2 = nd2 ? blankInfo(nd2) : null;
    throw new Error('새 글쓰기를 열었지만 빈 편집기가 아닙니다(' + (b2 ? '제목 ' + (b2.t ? '있음' : '없음') + ' · 본문 ' + b2.b + '자 · 사진 ' + b2.im : '편집기 없음') + '). 저장 글 창이 이어쓰기로 열렸는지 확인해 주세요');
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
  var OWN_RE = /^ms(Plan|Pub|Queue|Auto|Paste|Pop|Write|After|Back)/;  // v49: 이 도구가 쓰는 칸(제목이 들어 있어도 지우면 안 됨)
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
            if (v.length < 50 || OWN_RE.test(k)) return;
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
            if (v.length > 50 && !OWN_RE.test(k) && nz(v).indexOf(key1) >= 0) { S.removeItem(k); n++; }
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
  // v13: 글 재료를 받아 두고(src), 고른 옵션(본문 끝 태그 빼기·관련 글 링크)에 맞춰 다시 만듭니다
  async function loadPost(folder) {
    var r = await fetch(RAW + folder + '/index.html?t=' + Date.now(), { cache: 'no-store' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('글 응답 ' + r.status);
    var src = await r.text();
    // v31: 썸네일 00.jpg가 폴더에는 있는데 본문에 없으면(재개발·재건축 조감도 썸네일 등) 서문 썸네일 자리에 넣어 대표 사진이 되게 함
    if (!/\/00\.(jpe?g|png|webp)["'?]/i.test(src)) {
      try {
        var th = RAW + folder + '/00.jpg';
        var hr = await fetch(th + '?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
        if (hr.ok) src = injectThumb(src, th);
      } catch (e) {}
    }
    return makePost(folder, src, {});
  }
  // 썸네일 자리(rules/image.md 4-2): 서문이 2문단 이상이면 첫 문단 바로 뒤, 1문단이면 첫 문단 바로 위
  function injectThumb(src, url) {
    var doc = new DOMParser().parseFromString(src, 'text/html');
    var art = doc.getElementById('article');
    if (!art) return src;
    var kids = Array.prototype.slice.call(art.children);
    var isText = function (el) { return el.tagName === 'P' && !el.querySelector('img') && nz(el.textContent || '').length > 0; };
    // 첫 소제목('1. …', 바로 앞이 가로줄) 찾기
    var h = -1;
    for (var i = 1; i < kids.length; i++) if (kids[i].tagName === 'P' && /^1\.\s/.test((kids[i].textContent || '').trim()) && kids[i - 1].tagName === 'HR') { h = i; break; }
    if (h < 0) return src;
    // 소제목 앞에서 거꾸로: 가로줄·상자는 건너뛰고, 글 문단을 모으다가 다음 가로줄을 만나면 멈춤 = 서문
    var intro = [];
    for (var k = h - 1; k >= 0; k--) {
      var el = kids[k];
      if (el.tagName === 'HR' || el.tagName === 'DIV') { if (intro.length) break; continue; }
      if (isText(el)) intro.unshift(el);
    }
    if (!intro.length) return src;
    var mk = function (html) { var p = doc.createElement('p'); p.innerHTML = html; return p; };
    var imgP = mk('<img src="' + url + '" alt="" style="max-width:100%;height:auto;">');
    if (intro.length >= 2) { intro[0].after(mk('<br>'), imgP); }
    else { intro[0].before(imgP, mk('<br>')); }
    return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
  }
  var TAGP_RE = /^(#[^#\s]+\s*){2,}$/;
  // v34: 12/12 민국 — 네이버 태그는 한글·영문·숫자·_만 받음('합정동444-12'·'망원동416-53'이 특수문자로 거부).
  // 지번 '444-12'는 본번만 남겨 '합정동444', 그 밖 특수문자는 지움, 같은 태그는 하나만
  function cleanTags(list) {
    var out = [];
    list.forEach(function (t) {
      var c = String(t).replace(/(\d+)\s*[-‐‑–—~]\s*\d+/g, '$1').replace(/[^가-힣ㄱ-ㅎA-Za-z0-9_]/g, '');
      if (c.length >= 2 && out.indexOf(c) < 0) out.push(c);
    });
    return out;
  }
  var REL_RE = /^함께\s*읽으면\s*좋은\s*글입니다\.?$/;
  function makePost(folder, src, opt) {
    opt = opt || {};
    var doc = new DOMParser().parseFromString(src, 'text/html');
    var art = doc.getElementById('article');
    if (!art) return null;
    art.querySelectorAll('script, button').forEach(function (n) { n.remove(); });
    // 본문 끝 태그 문단(#… #…): 태그 목록으로 꺼내고, 옵션이면 본문에서 뺍니다(빈 줄도 함께)
    var ps = Array.prototype.slice.call(art.querySelectorAll('p')), tagP = null;
    for (var i = ps.length - 1; i >= 0 && i >= ps.length - 4; i--) { if (TAGP_RE.test(txt(ps[i]))) { tagP = ps[i]; break; } }
    var tags = cleanTags(tagP ? (txt(tagP).match(/#[^#\s]+/g) || []).map(function (t) { return t.slice(1); }) : []);
    if (tagP && opt.stripTags) {
      var pv = tagP.previousElementSibling;
      while (pv && pv.tagName === 'P' && !nz(txt(pv)) && !pv.querySelector('img')) { var x = pv; pv = pv.previousElementSibling; x.remove(); }
      tagP.remove();
    }
    // '함께 읽으면 좋은 글입니다.' 줄 바로 아래에 관련 글 주소 한 줄
    var relP = ps.filter(function (q) { return REL_RE.test(txt(q)); })[0] || null;
    var relDone = false, np = null;
    if (relP && opt.relUrl) {
      np = doc.createElement('p');
      np.setAttribute('style', 'margin:0;');
      var a = doc.createElement('a'); a.href = opt.relUrl; a.textContent = opt.relUrl;
      np.appendChild(a);
      relP.parentNode.insertBefore(np, relP.nextSibling);
      relDone = true;
    }
    var post = {
      folder: folder, src: src,
      seoul: (function () { var mb = doc.querySelector('meta[name="ms-blog"]'); if (mb) return mb.getAttribute('content') === 'seoul'; return /확인\s*기준\s*·\s*유의사항|한눈에\s*보기/.test(art.textContent || ''); })(),  // v31: 서식 도구가 넣는 ms-blog 표식 우선, 없으면 서울 서식 글자  // v30: 서울 서식 표시(민솜은 '본문 3줄 요약'·'투자 유의사항')
      title: txt(doc.querySelector('title')) || folder,
      html: art.innerHTML,
      plain: (art.innerText || art.textContent || '').trim(),
      imgs: art.querySelectorAll('img').length,
      tags: tags, tagsStripped: !!(tagP && opt.stripTags), hasRelLine: !!relP, relDone: relDone,
      markChars: Array.prototype.slice.call(art.querySelectorAll('mark')).reduce(function (n, m) { return n + nz(m.textContent).length; }, 0)
    };
    var kids = Array.prototype.slice.call(art.childNodes);
    var ser = function (ns) { return ns.map(function (n) { return n.nodeType === 1 ? n.outerHTML : (n.textContent || ''); }).join(''); };
    var part = function (ns) { var t = doc.createElement('div'); t.innerHTML = ser(ns); return { html: t.innerHTML, plain: (t.textContent || '').trim() }; };
    // 나눠 붙이는 곳 앞부분 끝에 형광펜·굵게 없는 글자를 붙여 커서 모양을 끊음(v15의 ​는 편집기가 지워 효과 없음 → 줄바꿈 없는 빈칸  )
    var plainTail = function (pt) {
      var t = doc.createElement('div'); t.innerHTML = pt.html;
      var last = t.lastElementChild;
      if (last && last.tagName === 'P' && !last.querySelector('img')) {
        if (!nz(last.textContent)) last.innerHTML = '&nbsp;'; else last.appendChild(doc.createTextNode(' '));
      } else t.appendChild(Object.assign(doc.createElement('p'), { innerHTML: '&nbsp;' }));
      return { html: t.innerHTML, plain: pt.plain };
    };
    // 대표 사진: 00.jpg(썸네일 규칙) → 없으면 첫 사진. 몇 번째 사진인지 기억(붙인 뒤 네이버 주소로 바뀌어도 찾게)
    var imgs = Array.prototype.slice.call(art.querySelectorAll('img'));
    var ri = imgs.filter(function (im) { return REP_RE.test(im.getAttribute('src') || ''); })[0] || imgs[0];
    post.repIdx = ri ? imgs.indexOf(ri) : -1;
    if (ri) {
      var top = ri;
      while (top.parentNode && top.parentNode !== art) top = top.parentNode;
      var k = kids.indexOf(top);
      post.rep = { src: ri.getAttribute('src'), html: top.nodeType === 1 ? top.outerHTML : '', A: plainTail(part(kids.slice(0, k))), B: part(kids.slice(k + 1)) };
    }
    // 관련 글: '함께 읽으면' 줄까지(P1) → 링크 단추로 제목 카드 → 그 뒤(P2)
    var ni = np ? kids.indexOf(np) : -1;
    if (ni > 0) post.card = { url: opt.relUrl, link: np.outerHTML, P1: plainTail(part(kids.slice(0, ni))), P2: part(kids.slice(ni + 1)) };
    return post;
  }
  // ---------- v29: 이미 발행한 글 표시 ----------
  // ① 이 도구로 발행 단추를 누른 글(브라우저 기록 msPubDone) ② 블로그 글 목록(최근 150편)에 같은(거의 같은) 제목이 있는 글
  function pubDoneMap() { try { return JSON.parse(localStorage.getItem('msPubDone') || '{}') || {}; } catch (e) { return {}; } }
  function markPubDone(post, opt) {
    try {
      var m = pubDoneMap(), w = opt && opt.when;
      m[post.folder] = { t: Date.now(), title: post.title, when: w ? w.mo + '/' + w.d + ' ' + pad2(w.h) + ':' + pad2(w.m) : '', at: w ? whenMs(w) : 0, blog: post.seoul ? 'seoul' : 'minsom' };  // v48: at·blog = 다음 예약을 이어 붙일 기준
      var ks = Object.keys(m).sort(function (a, b) { return m[b].t - m[a].t; });
      ks.slice(400).forEach(function (k) { delete m[k]; });  // v53: 옛 글도 목록에 뜨므로 80 → 400개
      localStorage.setItem('msPubDone', JSON.stringify(m));
    } catch (e) {}
  }
  function unmarkPubDone(folder) { try { var m = pubDoneMap(); delete m[folder]; localStorage.setItem('msPubDone', JSON.stringify(m)); } catch (e) {} }
  function tkey(s) { return nz(s).replace(/[^가-힣A-Za-z0-9]/g, ''); }
  function titleSim(a, b) {
    a = tkey(a); b = tkey(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length >= 10 && b.length >= 10 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return 0.95;
    var ga = grams(a), gb = grams(b), n = 0, ka = Object.keys(ga), kb = Object.keys(gb);
    ka.forEach(function (k) { if (gb[k]) n++; });
    return n / Math.max(1, ka.length + kb.length - n);
  }
  // v32: 블로그 글 날짜('2026. 12. 4.' / '3시간 전')와 폴더 날짜(261204)를 날 수로
  function dayNum(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 864e5); }
  function todayNum() { var n = new Date(); return dayNum(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function folderDay(f) { var m = String(f).match(/^(\d\d)(\d\d)(\d\d)/); return m ? dayNum(2000 + +m[1], +m[2], +m[3]) : null; }
  function blogDay(s) { var m = String(s || '').match(/(\d{4})\.\s*(\d+)\.\s*(\d+)/); return m ? dayNum(+m[1], +m[2], +m[3]) : todayNum(); }
  // 원고 제목 글자쌍 중 블로그 제목에 들어 있는 비율(발행 때 제목을 늘리거나 고쳐도 남는 부분)
  function titleCover(a, b) {
    var ka = Object.keys(grams(a)), gb = grams(b), n = 0;
    if (ka.length < 3) return 0;
    ka.forEach(function (k) { if (gb[k]) n++; });
    return n / ka.length;
  }
  var pubHits = null;
  function pubMatch(posts) {
    var pairs = [], mine = ctx.mine || [];
    posts.forEach(function (p) {
      var fd = folderDay(p.folder);
      mine.forEach(function (x) {
        var s = titleSim(p.title, x.title);
        if (s >= 0.72) { pairs.push({ p: p, x: x, s: 1 + s }); return; }
        var dd = fd == null ? 99 : blogDay(x.date) - fd;
        if (dd < -1 || dd > 7) return;
        var c = titleCover(p.title, x.title);
        if (c >= 0.55) pairs.push({ p: p, x: x, s: c, fuzzy: true });
      });
    });
    pairs.sort(function (a, b) { return b.s - a.s; });
    var usedP = {}, usedX = {};
    pubHits = {};
    pairs.forEach(function (q) {
      if (usedP[q.p.folder] || usedX[q.x.no]) return;
      usedP[q.p.folder] = usedX[q.x.no] = 1;
      pubHits[q.p.folder] = q;
    });
  }
  function pubState(p) {
    var m = pubDoneMap()[p.folder];
    var q;
    if (pubHits) q = pubHits[p.folder];
    else { pubMatch([p]); q = pubHits[p.folder]; pubHits = null; }  // 목록 밖에서 한 편만 볼 때
    if (q) return { on: true, label: '✅ 블로그에 있음' + (q.x.date ? ' · ' + String(q.x.date).replace(/\s+/g, ' ').trim() : '') + (q.fuzzy ? ' · 제목 바꿔 올림' : '') };
    if (m) return { on: true, label: m.when ? '⏰ 예약 발행 ' + m.when : '✅ 발행함' };
    var qd = queueDone[p.folder];
    if (qd) return { on: true, label: '⏰ ' + qd.how + (qd.when ? ' ' + qd.when : '') };  // v47
    return { on: false, label: '' };
  }

  // v53: 받아 둔 글(폴더 내용 번호 sha가 같을 때만 다시 씀). 전부 훑어도 두 번째부터 빠르게. 최근 3일 글은 늘 새로 받음
  async function loadCached(x, box) {
    var fd = folderDay(x.name), old = box && fd != null && todayNum() - fd > 3;
    var key = 'https://blog.naver.com/__ms/' + x.name + '/' + x.sha;
    if (old) { try { var c = await box.match(key); if (c) return makePost(x.name, await c.text(), {}); } catch (e) {} }
    var p = await loadPost(x.name).catch(function () { return undefined; });
    if (p === undefined) { await sleep(700); p = await loadPost(x.name); }  // 끊기면 한 번 더. 그래도 안 되면 오류로 셈
    if (old && p) { try { await box.put(key, new Response(p.src)); } catch (e) {} }
    return p;
  }
  // kind = 'seoul'(서울 아이디 화면) / 'minsom' / ''(아이디 모름: 전부)
  // v53: 날짜·개수 제한 없이 모든 글 폴더를 훑음(전에는 그 블로그 최근 40편까지만 봐서 그보다 오래된 안 올린 글이 안 보였음)
  // v54: 목록에 필요한 것만 적어 둔 표. 폴더 → { s 내용 번호, a 그 번호를 처음 본 때, ok 믿어도 됨, t 제목, b 서울, i 사진 수, g 태그, r '함께 읽으면' 줄, x 글 아님 }
  //   깃허브 본문 주소는 고친 뒤 5분쯤 옛 내용을 줄 수 있어, 최근 글은 번호를 처음 본 지 10분 뒤에 다시 읽은 것부터 믿음. 이름은 msPub…이라야 청소(OWN_RE)에서 안 지워짐
  function idxLoad() { try { return JSON.parse(localStorage.getItem('msPubIdx') || '{}') || {}; } catch (e) { return {}; } }
  function idxPost(name, e) { return e.x ? null : { folder: name, title: e.t, seoul: !!e.b, imgs: e.i, tags: e.g || [], hasRelLine: !!e.r }; }  // src 없음 → 쓰기 전에 fillPost
  function idxEntry(x, p, was) {
    var a = was && was.s === x.sha ? was.a : Date.now(), fd = folderDay(x.name);
    var e = { s: x.sha, a: a, ok: (fd != null && todayNum() - fd > 3) || Date.now() - a > 600000 ? 1 : 0 };
    if (!p) e.x = 1; else { e.t = p.title; e.b = p.seoul ? 1 : 0; e.i = p.imgs; e.g = p.tags.slice(0, 15); e.r = p.hasRelLine ? 1 : 0; }
    return e;
  }
  // 고른 글의 본문을 새로 받아 채움(목록에서 온 글은 본문이 없음)
  async function fillPost(p) {
    if (p.src) return p;
    for (var k = 0; ; k++) {
      try {
        var q = await loadPost(p.folder);
        if (!q) throw new Error('글을 찾지 못함: ' + p.folder);
        return Object.assign(p, q);
      } catch (e) { if (k >= 2) throw e; await sleep(700); }
    }
  }
  var loadMiss = 0, WARN_AT = '<!--warn-->';
  async function listPosts(kind) {
    var r = await fetch(API, { cache: 'no-store' });
    if (!r.ok) throw new Error('GitHub 목록 응답 ' + r.status);
    var items = await r.json();
    var dirs = items.filter(function (x) { return x.type === 'dir' && /^\d{6}-/.test(x.name) && !/-test$/.test(x.name); })
      .sort(function (a, b) { return a.name < b.name ? 1 : -1; });
    var fit = function (p) { return p && (!kind || (kind === 'seoul') === !!p.seoul); };
    var got = [], next = 0, n = 0, box = null, idx = idxLoad(), keep = {}, need = 0;
    loadMiss = 0;
    var hit = function (x) { var e = idx[x.name]; return e && e.ok && e.s === x.sha ? e : null; };
    dirs.forEach(function (x) { if (hit(x)) keep[x.name] = idx[x.name]; else { need++; if (idx[x.name] && idx[x.name].s === x.sha) keep[x.name] = idx[x.name]; } });
    try { box = await caches.open('ms-posts'); } catch (e) {}
    var work = async function () {
      while (next < dirs.length && !(AUTO && got.filter(fit).length >= SCAN_MAX)) {
        var i = next++, x = dirs[i], e0 = hit(x);
        if (e0) { got[i] = idxPost(x.name, e0); continue; }
        try { got[i] = await loadCached(x, box); keep[x.name] = idxEntry(x, got[i], idx[x.name]); } catch (e) { loadMiss++; }
        if (++n % 20 === 0 && !AUTO) say('⏳ 새 글 읽는 중… ' + n + '/' + need);
      }
    };
    var ws = []; for (var k = 0; k < 16; k++) ws.push(work());
    await Promise.all(ws);
    if (need) try { localStorage.setItem('msPubIdx', JSON.stringify(keep)); } catch (e) {}  // 못 적으면 다음에 다시 읽을 뿐
    if (box && need) try {  // 고쳐져서 안 쓰는 옛 내용 지우기
      var live = {}; dirs.forEach(function (x) { live['/__ms/' + x.name + '/' + x.sha] = 1; });
      (await box.keys()).forEach(function (q) { if (!live[new URL(q.url).pathname]) box.delete(q); });
    } catch (e) {}
    return got.filter(fit);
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
  // v18 A안: 사진 칸 '교체' 단추로 그 자리에서 네이버 사진으로 바꾸기
  // 교체 단추가 파일칸을 누르면 사진첩이 뜨므로, 그 순간 파일칸만 붙잡고(사진첩은 막음) 00.jpg 파일을 직접 넣습니다
  // v19: v18은 '교체' 글자만 딱 맞는 단추를 찾아 놓침(12/10 위례: 도구줄에 보이는데 '단추 못 찾음') → 글자에 '교체'가 들어가기만 해도,
  // 그래도 없으면 '크기' 단추 바로 앞 단추(캡처상 '교체 | 크기' 순서)를 씁니다
  function replaceBtns() {
    var out = [], push = function (b) { var inner = /^(LI|SPAN|DIV)$/.test(b.tagName) ? b.querySelector('button, a, [role="button"], label') : null; b = inner || b.closest('button, a, [role="button"], label') || b; if (out.indexOf(b) < 0 && !b.closest('#ms-paste-box') && vis(b)) out.push(b); };
    allDocs().forEach(function (doc) {
      doc.querySelectorAll('button, a, [role="button"], label, li, span').forEach(function (b) {
        if (b.closest('#ms-paste-box') || b.closest('.se-content') || !vis(b)) return;
        var t = nz(txt(b)), al = (b.getAttribute('aria-label') || '') + (b.getAttribute('title') || '') + (b.getAttribute('data-name') || '') + (b.getAttribute('data-log') || ''), cls = String(b.className && b.className.baseVal == null ? b.className : '');
        if ((/교체/.test(t) && t.length <= 12) || /교체|replace|change/i.test(al) || /replace|image-change|change-image|exchange|image-edit-change/i.test(cls)) push(b);
      });
    });
    if (!out.length) allDocs().forEach(function (doc) {
      doc.querySelectorAll('button, [role="button"]').forEach(function (b) {
        if (out.length || b.closest('#ms-paste-box') || b.closest('.se-content') || !vis(b) || nz(txt(b)) !== '크기') return;
        var all = Array.prototype.slice.call(doc.querySelectorAll('button, [role="button"]')).filter(vis), k = all.indexOf(b);
        if (k > 0) push(all[k - 1]);
      });
    });
    return out;
  }
  function toolbarDiag() {
    var o = [];
    allDocs().forEach(function (doc) {
      doc.querySelectorAll('button, [role="button"], label').forEach(function (b) {
        if (o.length > 14 || b.closest('#ms-paste-box') || b.closest('.se-content') || !vis(b)) return;
        var r = b.getBoundingClientRect();
        if (r.top < 400 && /교체|크기|image|property|change|replace/i.test(txt(b) + String(b.className) + (b.getAttribute('aria-label') || ''))) o.push(brief2(b));
      });
    });
    return o.join(', ') || '없음';
  }
  // 교체 단추가 바로 파일칸을 열지 않고 작은 메뉴(내 PC·사진 등)를 띄우는 경우 그 항목을 누릅니다
  function replaceMenuItem() {
    var r = null;
    allDocs().forEach(function (doc) {
      doc.querySelectorAll('button, a, [role="button"], [role="menuitem"], li, label').forEach(function (b) {
        if (r || b.closest('#ms-paste-box') || b.closest('.se-content') || !vis(b)) return;
        var t = nz(txt(b));
        if (/se-image-toolbar-button|se-toolbar-item/.test(String(b.className)) || b.closest('.se-toolbar')) return;
        if (t.length <= 10 && /^(내PC|PC|내컴퓨터|파일선택|업로드|기기에서)/.test(t)) r = b;
      });
    });
    return r && (r.querySelector('button, a, [role="button"], [role="menuitem"], label') || r);
  }
  function trapFile() {
    var got = { inp: null, how: '' }, undo = [];
    allDocs().forEach(function (doc) {
      var w = doc.defaultView;
      if (!w || !w.HTMLInputElement) return;
      var P = w.HTMLInputElement.prototype, oc = P.click, osp = P.showPicker;
      P.click = function () { if (this.type === 'file') { if (!got.inp) { got.inp = this; got.how = 'click'; } return; } return oc.apply(this, arguments); };
      if (osp) P.showPicker = function () { if (this.type === 'file') { if (!got.inp) { got.inp = this; got.how = 'showPicker'; } return; } return osp.apply(this, arguments); };
      var lis = function (e) {
        var t = e.target, inp = null;
        if (t && t.tagName === 'INPUT' && t.type === 'file') inp = t;
        else { var lb = t && t.closest && t.closest('label'); if (lb && lb.control && lb.control.type === 'file') inp = lb.control; }
        if (inp) { e.preventDefault(); if (!got.inp) { got.inp = inp; got.how = 'label'; } }
      };
      doc.addEventListener('click', lis, true);
      undo.push(function () { P.click = oc; if (osp) P.showPicker = osp; doc.removeEventListener('click', lis, true); });
    });
    got.release = function () { undo.forEach(function (f) { try { f(); } catch (e) {} }); };
    return got;
  }
  function fileInputs() { var a = []; allDocs().forEach(function (x) { x.querySelectorAll('input[type="file"]').forEach(function (i) { a.push(i); }); }); return a; }
  function nthImg(d, idx) { return contentImgs(d).filter(function (x) { return !x.closest('[class*="oglink"]'); })[idx] || null; }
  // v20: 사진 고르기. v19는 사진을 눌러도 선택이 안 돼 위 도구줄이 글자용(굵게·밑줄)이었음 → 여러 방식으로 눌러 '교체'가 뜰 때까지
  function mouseAt(el, types) {
    var w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 80);
    types.forEach(function (t) { try { var E = /^pointer/.test(t) && w.PointerEvent ? w.PointerEvent : w.MouseEvent; el.dispatchEvent(new E(t, { bubbles: true, cancelable: true, view: w, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons: /down/.test(t) ? 1 : 0, detail: 1, pointerType: 'mouse', isPrimary: true })); } catch (e) {} });
  }
  async function selectImg(d, im, log) {
    if (!im) return [];
    var comp = compOf(im);
    try { comp.scrollIntoView({ block: 'center' }); } catch (e) {}
    await sleep(300);
    var hit = function () { var w = d.defaultView, r = im.getBoundingClientRect(); var e = d.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 80)); return e && comp.contains(e) ? e : im; };
    var ways = [
      ['가운데', function () { mouseAt(hit(), ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']); }],
      ['터치', function () { touchTap(hit()); mouseAt(hit(), ['mousedown', 'mouseup', 'click']); }],
      ['사진틀', function () { var m = comp.querySelector('.se-module-image, .se-section-image, .se-component-content') || comp; mouseAt(m, ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']); }],
      ['click', function () { hit().click(); }],
      ['칸', function () { mouseAt(comp, ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']); comp.click(); }]
    ];
    for (var i = 0; i < ways.length; i++) {
      try { ways[i][1](); } catch (e) {}
      for (var k = 0; k < 4; k++) { await sleep(250); var b = replaceBtns(); if (b.length) { log.push('사진선택=' + ways[i][0]); return b; } }
    }
    log.push('사진선택 안 됨(눌린 곳 ' + brief2(hit()) + ', 칸 ' + String(comp.className).slice(0, 50) + ')');
    return [];
  }
  // v20 마지막 수단: 교체 단추 없이 '사진 바로 위 문장 끝'에 커서 → 00.jpg 파일 붙여넣기(v12에서 올리기·대표 ✅) → 깃허브 사진 칸 '사진 삭제'
  // 글자를 붙여넣지 않으므로 형광펜 번짐 없음
  function textParas(comp) { return comp ? Array.prototype.slice.call(comp.querySelectorAll('.se-text-paragraph')) : []; }
  async function uploadInPlace(d, oldImg, idx, fileP, log) {
    var file = null;
    try { file = await fileP; } catch (e) { log.push('제자리: 00.jpg 받기 실패 ' + e.message); return null; }
    var oc = compOf(oldImg), cs = Array.prototype.slice.call(d.querySelectorAll('.se-content .se-component')), oi = cs.indexOf(oc);
    var prev = null, atEnd = true;
    for (var i = oi - 1; i >= 0 && !prev; i--) { var ps = textParas(cs[i]); if (ps.length) prev = ps[ps.length - 1]; else if (/se-image|se-oglink|se-horizontalLine|se-table/.test(String(cs[i].className))) break; }
    if (!prev) { var nx = cs[oi + 1], ps2 = textParas(nx); if (ps2.length) { prev = ps2[0]; atEnd = false; } }
    if (!prev) { log.push('제자리: 사진 앞뒤 문장 없음'); return null; }
    var ed = caretInto(prev);
    if (!atEnd) { try { var r = d.createRange(); r.selectNodeContents(prev); r.collapse(true); var sl = d.getSelection(); sl.removeAllRanges(); sl.addRange(r); } catch (e) {} }
    var before = contentImgs(d), s0 = snap();
    try { UPLOADS[0][1](d, ed, file); } catch (e) { log.push('제자리 붙여넣기 오류:' + e.message); return null; }
    var im = null;
    for (var k = 0; k < 16 && !im; k++) { await sleep(500); im = contentImgs(d).filter(function (x) { return before.indexOf(x) < 0; })[0] || null; }
    if (!im) { log.push('제자리: 사진 안 생김' + (snap() !== s0 ? '(글 바뀜)' : '')); return null; }
    for (var j = 0; j < 40 && hostOf(imgSrc(im)) !== '네이버'; j++) await sleep(500);
    if (hostOf(imgSrc(im)) !== '네이버') { log.push('제자리: 20초 안에 네이버 주소 안 됨'); return null; }
    var ni = compIndex(d, im), oi2 = compIndex(d, oldImg);
    var gap = oi2 - ni;  // 1 = 바로 앞, 2 = 사이에 빈 줄 하나
    log.push('제자리: 새 사진 ' + ni + '번째, 깃허브 사진 ' + oi2 + '번째');
    if (!(gap >= 1 && gap <= 2) && !(gap <= -1 && gap >= -2)) return { how: '제자리 붙여넣기', img: im, added: true };
    // 깃허브 사진 지우기(칸 안 '사진 삭제' 단추). 사이에 생긴 빈 줄도 지움
    var del = oc.querySelector('.se-image-delete-button, button[class*="delete"]');
    quietDialogs();
    if (del) { clickEl(del); await sleep(600); if (oc.isConnected) { try { del.click(); } catch (e) {} await sleep(600); } }
    if (oc.isConnected) { log.push('제자리: 깃허브 사진 삭제 안 됨'); return { how: '제자리 붙여넣기', img: im, added: true }; }
    if (Math.abs(gap) === 2) log.push('제자리: 사진 앞뒤 빈 줄 1개 생겼을 수 있음');
    return { how: '제자리 붙여넣기', img: im, added: false };
  }
  async function deleteImg(d, im, log) {
    var oc = compOf(im);
    quietDialogs();
    await selectImg(d, im, []);
    var del = oc.querySelector('.se-image-delete-button, button[class*="delete"]');
    if (!del) { log.push('사진지움: 삭제 단추 없음'); return false; }
    var tries = [function () { clickEl(del); }, function () { del.click(); }, function () { touchTap(del); }];  // 글자가 지워질 수 있는 키 입력은 쓰지 않음
    for (var i = 0; i < tries.length && oc.isConnected; i++) {
      try { tries[i](); } catch (e) {}
      for (var k = 0; k < 6 && oc.isConnected; k++) await sleep(250);
      if (!oc.isConnected) { log.push('사진지움=' + i); break; }
    }
    return !oc.isConnected;
  }
  async function replaceRep(d, repImg, idx, fileP, log) {
    var file = null;
    try { file = await fileP; } catch (e) { log.push('교체: 00.jpg 받기 실패 ' + e.message); return null; }
    var imgsStart = contentImgs(d), n0 = imgsStart.length, inputs0 = fileInputs();
    var btns = await selectImg(d, nthImg(d, idx) || repImg, log);
    if (!btns.length) { log.push('교체: 단추 못 찾음(위 도구줄: ' + toolbarDiag() + ')'); return null; }
    log.push('교체단추: ' + brief2(btns[0]));
    var trap = trapFile(), inp = null, how = '';
    try {
      var pushes = [['포인터', function (b) { clickEl(b); }], ['click', function (b) { b.click(); }]];
      for (var q = 0; q < pushes.length && !trap.inp; q++) {
        try { pushes[q][1](btns[0]); } catch (e) {}
        for (var k = 0; k < 10 && !trap.inp; k++) await sleep(200);
        how = pushes[q][0];
      }
      for (var bi = 1; bi < btns.length && bi < 3 && !trap.inp; bi++) { clickEl(btns[bi]); for (var k4 = 0; k4 < 8 && !trap.inp; k4++) await sleep(200); }
      if (!trap.inp) {
        var mi = replaceMenuItem();
        if (mi) { log.push('교체메뉴: ' + brief2(mi)); clickEl(mi); for (var k2 = 0; k2 < 10 && !trap.inp; k2++) await sleep(200); if (!trap.inp) { try { mi.click(); } catch (e) {} for (var k3 = 0; k3 < 10 && !trap.inp; k3++) await sleep(200); } how += '→메뉴'; }
      }
      if (!trap.inp) {  // v21: 12/10 실측 — 사진이 선택된 채 위 '사진 추가'를 누르면 그 사진 바로 뒤에 네이버 사진이 들어감 → 뒤에 옛 사진 지움
        await selectImg(d, nthImg(d, idx) || repImg, []);
        var addB = null;
        allDocs().forEach(function (doc) { doc.querySelectorAll('button.se-image-toolbar-button').forEach(function (b) { if (!addB && vis(b) && !b.closest('#ms-paste-box')) addB = b; }); });
        if (addB) { clickEl(addB); for (var k5 = 0; k5 < 10 && !trap.inp; k5++) await sleep(200); if (!trap.inp) { try { addB.click(); } catch (e) {} for (var k6 = 0; k6 < 10 && !trap.inp; k6++) await sleep(200); } how += '→사진추가'; }
      }
      inp = trap.inp;
      if (inp) how += '→' + trap.how;
      else {  // 붙잡지 못했으면 새로 생긴 파일칸이나 교체 단추 안·옆 파일칸
        inp = fileInputs().filter(function (i) { return inputs0.indexOf(i) < 0; })[0] || btns[0].querySelector('input[type="file"]') || (btns[0].parentElement && btns[0].parentElement.querySelector('input[type="file"]')) || null;
        if (inp) how += '→새파일칸';
      }
    } finally { trap.release(); }
    if (!inp) { log.push('교체: 파일칸 못 찾음(누른 단추 ' + brief2(btns[0]) + ' / 위 도구줄: ' + toolbarDiag() + ')'); try { keyAll(btns[0], 'Escape', 27); } catch (e) {} return null; }
    try { inp.files = fileDT(inp.ownerDocument.defaultView, file).files; } catch (e) { log.push('교체: 파일 넣기 실패 ' + e.message); return null; }
    var iw = inp.ownerDocument.defaultView;
    inp.dispatchEvent(new iw.Event('input', { bubbles: true }));
    inp.dispatchEvent(new iw.Event('change', { bubbles: true }));
    // 그 자리(같은 순번) 사진이 네이버 주소가 되거나, 새로 붙은 사진이 네이버 주소가 될 때까지 최대 30초
    var got = null, oldImg = nthImg(d, idx) || repImg, imgs0 = imgsStart, oc0 = compOf(oldImg);
    for (var r = 0; r < 60; r++) {
      await sleep(500);
      var cur = nthImg(d, idx);
      // v38: 순번만 보면 교체 중 칸이 비었을 때 다음 사진(이미 네이버)이 그 순번이 되어 '끝'으로 착각(12/13 수원역, 대표가 4번째)
      //      → 같은 사진·같은 칸이거나 새로 생긴 사진일 때만 인정
      if (cur && hostOf(imgSrc(cur)) === '네이버' && (cur === oldImg || (oc0 && oc0.isConnected && oc0.contains(cur)) || (imgs0.indexOf(cur) < 0 && contentImgs(d).length >= n0))) { got = cur; break; }
      if (oc0 && oc0.isConnected) { var inC = oc0.querySelector('img'); if (inC && hostOf(imgSrc(inC)) === '네이버') { got = inC; break; } }
      var nw = contentImgs(d).filter(function (x) { return imgs0.indexOf(x) < 0 && hostOf(imgSrc(x)) === '네이버'; })[0];
      if (nw && oldImg && oldImg.isConnected && hostOf(imgSrc(oldImg)) !== '네이버') { got = nw; break; }
      if (r % 4 === 0) say('⏳ 대표 사진 교체 중… (' + Math.round(r / 2) + '초, 지금 ' + (cur ? hostOf(imgSrc(cur)) : '없음') + ')');
    }
    if (!got && contentImgs(d).length < n0) log.push('교체: ❌ 사진 ' + n0 + '→' + contentImgs(d).length + '장(교체 칸 사라짐)');
    if (!got) { log.push('교체: 30초 안에 네이버 주소 안 됨(지금 ' + (nthImg(d, idx) ? hostOf(imgSrc(nthImg(d, idx))) : '없음') + ', 사진 ' + n0 + '→' + contentImgs(d).length + '장)'); return null; }
    if (contentImgs(d).length > n0 && oldImg && oldImg.isConnected && oldImg !== got) {
      var gone = await deleteImg(d, oldImg, log);
      log.push('교체: 새 사진 추가됨 → 옛 깃허브 사진 ' + (gone ? '지움' : '못 지움'));
      return { how: how + (gone ? '+옛사진지움' : ''), img: got, added: !gone };
    }
    return { how: how, img: got, added: contentImgs(d).length > n0 };
  }
  // 대표 버튼: 사진을 고른 뒤 '대표' 글자·aria·rep 이름의 단추를 찾습니다(이미 대표면 누르지 않음: 눌러서 꺼지는 것 방지)
  // v39: class를 낱말 단위로 봄. 예전 '[class*="represent"][class*="on"]'은 'button'의 on에도 걸려 늘 '이미 대표' → 클릭 안 함(12/13 수원역)
  function clsToks(el) { var c = el && el.className; c = c && c.baseVal != null ? c.baseVal : String(c || ''); return c.split(/\s+/).filter(Boolean); }
  function onTok(el) {
    if (!el) return false;
    if (clsToks(el).some(function (x) { return /^(se-is-selected|is-selected|selected|se-is-on|is-on|on|active|is-active|se-is-active|checked|is-checked)$/i.test(x); })) return true;
    return ['aria-pressed', 'aria-checked', 'aria-selected'].some(function (a) { return el.getAttribute && el.getAttribute(a) === 'true'; });
  }
  function isRep(comp) {
    if (!comp || !comp.querySelectorAll) return false;
    if (clsToks(comp).some(function (x) { return /^(se-is-rep|is-rep|is-represent|rep-on|se-rep-on)$/i.test(x); })) return true;
    return repButtons(comp).some(onTok);
  }
  function repBtnDiag(comp) { var b = comp && comp.querySelectorAll ? repButtons(comp)[0] : null; return b ? brief(b) : '대표 단추 없음'; }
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
    if (!bs.length) bs = repButtons(d).filter(function (b) { return visible(b) && !/se-is-selected/.test(String(b.className)); });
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
  // v15: 툴바 '링크' 단추 → 주소 넣기 → 확인 = 네모난 제목 카드(민국이 손으로 하던 방식)
  // v32: 카드 칸 세기. 12/11 진단에도 '카드 안 생김'(실제로는 생김) → 카드 이름표(oglink) 칸 + 글자·사진·선 아닌 칸(카드가 다른 이름일 때)을 함께 셈
  var PLAIN_COMP = /se-text|se-image|se-imageGroup|se-imageStrip|se-horizontalLine|se-table|se-quotation|se-sectionTitle|se-sticker/;
  function cardCount(d) {
    var n = 0;
    d.querySelectorAll('.se-content .se-component').forEach(function (c) {
      var cls = String(c.className || '');
      if (/oglink/i.test(cls) || c.querySelector('[class*="oglink"]') || !PLAIN_COMP.test(cls)) n++;
    });
    return Math.max(n, d.querySelectorAll('.se-content .se-oglink, .se-content [class*="se-section-oglink"]').length);
  }
  function isCardComp(c) { var cls = String(c && c.className || ''); return /oglink/i.test(cls) || !!(c && c.querySelector && c.querySelector('[class*="oglink"]')) || (!!c && !PLAIN_COMP.test(cls)); }
  // v35: 12/13 민국 — 5번 중 4번 주소가 남음. 원인: 주소가 '함께 읽으면 좋은 글입니다.' 줄 끝에 붙어 들어가면(같은 줄)
  //      v32는 '함께 읽으면' 줄을 못 알아보고(정확히 그 글자만인 줄만 찾음) 주소만 있는 줄도 아니라서 건너뜀.
  //      → '함께 읽으면'으로 시작하는 줄 + 그 뒤 6칸(카드 칸 제외)에서 http로 시작하는 주소 글자만 골라(h부터 주소 끝까지)
  //        지웁니다. 지우기는 편집기가 확실히 받는 '붙여넣기'로 주소 자리를 빈칸 하나로 바꾸는 방식을 먼저, 그다음 삭제키·delete.
  //        지운 뒤 1.5초 뒤 다시 보고 되살아났으면 다음 방식. 임시저장 직전에 한 번 더 검사합니다.
  var URL_IN_RE = /https?:\/\/[^\s ​]+/;
  function urlRange(d, p, url) {
    var tw = d.createTreeWalker(p, 4, null), nodes = [], all = '', n;
    while ((n = tw.nextNode())) { nodes.push([n, all.length]); all += n.nodeValue; }
    var m = all.match(URL_IN_RE);
    if (!m) return null;
    var u = m[0].replace(/[.,)]+$/, '');
    if (!(u === url || /blog\.naver\.com/.test(u) || (url && u.indexOf(url.replace(/^https?:\/\/(m\.)?/, '')) >= 0))) return null;
    var s0 = m.index, e0 = m.index + u.length, r = d.createRange(), ss = false, se = false;
    for (var i = 0; i < nodes.length; i++) {
      var nd = nodes[i][0], st = nodes[i][1], en = st + nd.nodeValue.length;
      if (!ss && s0 >= st && s0 <= en) { r.setStart(nd, s0 - st); ss = true; }
      if (!se && e0 >= st && e0 <= en) { r.setEnd(nd, e0 - st); se = true; }
    }
    return ss && se ? r : null;
  }
  function urlTargets(d, url) {
    var comps = Array.prototype.slice.call(d.querySelectorAll('.se-content .se-component'));
    var REL_START = /^함께읽으면좋은글입니다/;
    var ri = -1;
    comps.forEach(function (c, i) { if (ri < 0 && textParas(c).some(function (p) { return REL_START.test(nz(txt(p))); })) ri = i; });
    if (ri < 0) return { ri: -1, list: [] };
    var near = comps.slice(ri, ri + 7);
    var card = near.slice(1).some(isCardComp);
    var list = [];
    near.forEach(function (c) { if (!isCardComp(c)) textParas(c).forEach(function (p) { if (urlRange(d, p, url)) list.push(p); }); });
    return { ri: ri, card: card, list: list };
  }
  // v36: 손가락으로 주소 처음(h)부터 끝까지 끌어 고르는 것처럼 마우스·포인터 이벤트로 편집기 자체 선택을 맞춤(글자 선택만 바꾸면 편집기가 모름)
  async function dragSelect(d, r) {
    var rs = r.getClientRects(); if (!rs.length) return;
    var w = d.defaultView, a = rs[0], z = rs[rs.length - 1];
    var x0 = a.left + 1, y0 = a.top + a.height / 2, x1 = z.right - 1, y1 = z.top + z.height / 2;
    var t0 = d.elementFromPoint(x0, y0) || r.startContainer.parentElement, t1 = d.elementFromPoint(x1, y1) || t0;
    var fire = function (el, t, x, y, b) { try { var E = t.indexOf('pointer') === 0 && w.PointerEvent ? w.PointerEvent : w.MouseEvent; el.dispatchEvent(new E(t, { bubbles: true, cancelable: true, view: w, clientX: x, clientY: y, buttons: b, button: 0, isPrimary: true })); } catch (e) {} };
    fire(t0, 'pointerdown', x0, y0, 1); fire(t0, 'mousedown', x0, y0, 1);
    fire(t1, 'pointermove', x1, y1, 1); fire(t1, 'mousemove', x1, y1, 1);
    var sl = d.getSelection(); sl.removeAllRanges(); sl.addRange(r);
    fire(t1, 'pointerup', x1, y1, 0); fire(t1, 'mouseup', x1, y1, 0);
    try { d.dispatchEvent(new w.Event('selectionchange')); } catch (e) {}
    await sleep(300);
    if (d.getSelection().toString().indexOf('http') < 0) { sl = d.getSelection(); sl.removeAllRanges(); sl.addRange(r); await sleep(200); }
  }
  async function stripUrlText(d, url, log) {
    var T = urlTargets(d, url);
    if (T.ri < 0 || !T.list.length) return '';
    if (!T.card) { log.push('주소 글자 있음, 카드 못 찾아 그대로 둠'); return ''; }  // 카드가 없으면 주소 글자가 유일한 링크라 남김
    var gone = function (p) { return !p.isConnected || !urlRange(d, p, url); };
    var left = 0, how = [];
    for (var i = 0; i < T.list.length; i++) {
      var p = T.list[i], ok = false;
      var ways = [
        ['끌어선택+붙여넣기', async function (ed, r) { await dragSelect(d, r); pasteOnly(focusedEl() || ed, ' ', ' '); }],
        ['붙여넣기', function (ed) { pasteOnly(ed, ' ', ' '); }],
        ['끌어선택+Backspace', async function (ed, r) { await dragSelect(d, r); key(focusedEl() || ed, 'Backspace'); }],
        ['beforeinput', function (ed) { var w = d.defaultView; ed.dispatchEvent(new w.InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true })); }],
        ['delete', function () { d.execCommand('delete', false, null); }],
        ['Backspace', function (ed) { key(ed, 'Backspace'); }]
      ];
      for (var k = 0; k < ways.length && !ok; k++) {
        if (gone(p)) { ok = true; break; }
        try {
          var ed = caretInto(p), r = urlRange(d, p, url);
          if (!r) { ok = true; break; }
          var sl = d.getSelection(); sl.removeAllRanges(); sl.addRange(r);
          await sleep(200);  // 편집기가 선택(h~주소 끝)을 읽을 시간
          await ways[k][1](ed, r);
        } catch (e) { log.push('주소 지우기 ' + ways[k][0] + ' 오류:' + e.message); }
        for (var w = 0; w < 6; w++) { await sleep(250); if (gone(p)) break; }
        if (gone(p)) { await sleep(1500); if (gone(p)) { ok = true; how.push(ways[k][0]); } }  // 되살아나면 다음 방식
      }
      if (!ok) left++;
    }
    var again = urlTargets(d, url).list.length;
    log.push('주소 글자 ' + T.list.length + '줄 지우기: ' + (how.join(',') || '안 됨') + ', 남은 줄 ' + again);
    return again ? '❌ 카드 옆 주소 글자 ' + again + '줄 남음(파란 주소 h부터 끝까지 손으로 지워 주세요)' : '✅ 카드 옆 주소 글자 지움';
  }
  // ---------- v39: 발행 전 관문 ----------
  function realImgs(d) { return contentImgs(d).filter(function (x) { return !x.closest('[class*="oglink"]'); }); }
  function relInfo(d) {
    var comps = Array.prototype.slice.call(d.querySelectorAll('.se-content .se-component')), ri = -1, rp = null;
    comps.forEach(function (c, i) { if (ri >= 0) return; textParas(c).forEach(function (p) { if (!rp && /^함께읽으면좋은글입니다/.test(nz(txt(p)))) rp = p; }); if (rp) ri = i; });
    if (ri < 0) return { ri: -1 };
    var cardAt = -1;
    for (var j = ri + 1; j < comps.length && j <= ri + 3; j++) { if (isCardComp(comps[j])) { cardAt = j; break; } if (nz(txt(comps[j])) && !/se-text/.test(String(comps[j].className))) break; if (nz(txt(comps[j])).length > 2) break; }
    var anyCard = comps.filter(isCardComp).length;
    return { ri: ri, p: rp, comps: comps, card: cardAt >= 0 ? comps[cardAt] : null, anyCard: anyCard };
  }
  function cardUrlOk(card, url) {
    if (!card || !url) return true;
    var no = (url.match(/(\d{9,})/) || [])[1];
    var hs = Array.prototype.map.call(card.querySelectorAll('a[href]'), function (a) { return a.getAttribute('href') || ''; }).join(' ') + ' ' + (card.getAttribute('data-url') || '') + ' ' + txt(card);
    return !no || hs.indexOf(no) >= 0 || !/\d{9,}/.test(hs);  // 카드 안에 글 번호가 보이면 같은지 확인, 안 보이면 통과
  }
  async function caretAtEnd(d, p) {
    var ed = caretInto(p);
    try {  // 편집기가 커서를 알아듣도록 문장 끝을 실제로 누른 것처럼
      var r = d.createRange(); r.selectNodeContents(p); var rs = r.getClientRects(), z = rs[rs.length - 1];
      if (z) { var w = d.defaultView, x = z.right - 1, y = z.top + z.height / 2, t = d.elementFromPoint(x, y) || p;
        ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (ty) { try { var E = /^pointer/.test(ty) && w.PointerEvent ? w.PointerEvent : w.MouseEvent; t.dispatchEvent(new E(ty, { bubbles: true, cancelable: true, view: w, clientX: x, clientY: y, button: 0, buttons: /down/.test(ty) ? 1 : 0, isPrimary: true })); } catch (e) {} }); }
    } catch (e) {}
    await sleep(150);
    caretInto(p); key(ed, 'End');
    await sleep(150);
    return ed;
  }
  async function guard(d, post, repImg, log) {
    var out = [], ok = true, rep = repImg;
    // ① 링크 카드
    if (post.card) {
      var url = post.card.url, st = null, fixed = [];
      for (var a = 0; a < 3; a++) {
        st = relInfo(d);
        if (st.ri < 0) break;
        var urls = urlTargets(d, url).list.length;
        if (st.card && !urls && cardUrlOk(st.card, url)) break;
        if (a === 2) break;
        if (urls) { try { await stripUrlText(d, url, log); fixed.push('주소 지움 시도'); } catch (e) {} continue; }
        if (!st.card && st.anyCard === 0) {  // 카드가 아예 없을 때만 다시 넣음(엉뚱한 곳에 생긴 카드가 있으면 또 넣지 않음)
          say('⏳ 링크 카드 다시 넣는 중… (' + (a + 1) + '/2)');
          await caretAtEnd(d, st.p);
          var h = ''; try { h = await insertCard(d, url, log); } catch (e) { log.push('카드 재시도 오류:' + e.message); }
          fixed.push('카드 다시 넣기 ' + (h ? '됨' : '안 됨'));
          for (var w = 0; w < 10 && !relInfo(d).card; w++) await sleep(300);
          continue;
        }
        break;
      }
      st = relInfo(d);
      var left = urlTargets(d, url).list.length;
      if (st.ri < 0) { ok = false; out.push('❌ 링크: \'함께 읽으면\' 줄 없음'); }
      else if (!st.card) { ok = false; out.push('❌ 링크 카드 없음' + (st.anyCard ? '(다른 자리에 카드 ' + st.anyCard + '개 — 위치 확인)' : '') + ' → 링크 단추에 손으로: ' + url); }
      else if (!cardUrlOk(st.card, url)) { ok = false; out.push('❌ 링크 카드가 다른 글을 가리킴 → ' + url); }
      else if (left) { ok = false; out.push('❌ 파란 주소 글자 ' + left + '줄 남음(h부터 끝까지 손으로 지움)'); }
      else out.push('✅ 검사: 링크 카드 자리·주소 글자 0');
      if (fixed.length) log.push('관문 링크: ' + fixed.join(','));
    }
    // ② 사진 장수
    var n = realImgs(d).length;
    if (post.imgs && n < post.imgs) { ok = false; out.push('❌ 사진 ' + post.imgs + '장 중 ' + n + '장'); }
    // ③ 대표 사진: 정한 그 사진(00.jpg 자리)인지 · 네이버 주소인지 · 대표 표시가 실제로 켜졌는지
    if (post.repIdx >= 0) {
      if (rep && !rep.isConnected) rep = null;
      if (!rep && n >= post.imgs) rep = realImgs(d)[post.repIdx] || null;
      var comp = rep ? compOf(rep) : null;
      if (!comp) { ok = false; out.push('❌ 대표 사진 칸 못 찾음(' + (post.repIdx + 1) + '번째 사진)'); }
      else if (hostOf(imgSrc(rep)) !== '네이버') { ok = false; out.push('❌ 대표 사진이 아직 ' + hostOf(imgSrc(rep)) + ' 주소(' + (post.repIdx + 1) + '번째)'); }
      else {
        // 누른 뒤 표시는 바뀌었는데 '대표'로 읽히지 않으면 다시 누르지 않음(두 번 누르면 꺼짐) → ❌로 멈춰 손으로 확인
        for (var t = 0; t < 2 && !isRep(comp); t++) { var r2 = await setRep(d, comp, log); log.push('관문 대표 ' + (t + 1) + ': ' + r2); await sleep(300); if (/표시 변화/.test(r2)) break; }
        var others = realImgs(d).filter(function (x) { var c = compOf(x); return c !== comp && isRep(c); }).length;
        if (!isRep(comp)) { ok = false; out.push('❌ 대표 표시 확인 안 됨(' + (post.repIdx + 1) + '번째 사진, 단추: ' + repBtnDiag(comp) + ')'); }
        else if (others) { ok = false; out.push('❌ 대표 표시가 다른 사진에도 ' + others + '개'); }
        else out.push('✅ 검사: 대표 = ' + (post.repIdx + 1) + '번째 사진(네이버 주소)');
      }
    }
    return { ok: ok, lines: out, rep: rep };
  }
  async function insertCard(d, url, log) {
    // v31: 네이버는 카드를 빈 줄 칸 자리에 바꿔 넣어 칸 개수가 그대로일 수 있음(12/11 진단: 카드가 생겼는데 '안 생김' → 주소 글자를 또 넣음) → 링크 카드 칸만 셈
    var cards = function () { return cardCount(d); };  // v16: 카드 칸 이름 대신 칸 개수 증가로 판단(v15는 카드가 생겼는데 ❌로 보고 주소를 한 번 더 넣음)
    var c0 = cards(), btn = null;
    allDocs().forEach(function (doc) { doc.querySelectorAll('button').forEach(function (b) { if (!btn && vis(b) && !b.closest('#ms-paste-box') && /oglink/i.test(String(b.className))) btn = b; }); });
    if (!btn) allDocs().forEach(function (doc) { doc.querySelectorAll('button').forEach(function (b) { if (!btn && vis(b) && !b.closest('#ms-paste-box') && txt(b) === '링크' && b.getBoundingClientRect().height > 30) btn = b; }); });
    if (!btn) { log.push('링크단추 없음'); return ''; }
    log.push('링크단추 ' + brief2(btn));
    var inp = function () { var r = null; allDocs().forEach(function (doc) { doc.querySelectorAll('input').forEach(function (i) { if (!r && vis(i) && !i.closest('#ms-paste-box') && /url|주소|링크|http/i.test((i.placeholder || '') + ' ' + String(i.className))) r = i; }); }); return r; };
    var how = await pressUntil(btn, function () { return !!inp(); }, '링크창', 8);
    if (!how) { log.push('링크창 안 열림'); return ''; }
    var i = inp(), pop = i.parentElement;
    // v17: 12/10 진단 '확인단추 없음' — 너무 안쪽 상자에서 찾았음 → 확인 단추가 들어 있는 조상까지 올라감
    for (var up = 0; up < 10 && pop && pop.parentElement; up++, pop = pop.parentElement) {
      if (Array.prototype.some.call(pop.querySelectorAll('button'), function (b) { return /^확인$/.test(txt(b)); })) break;
    }
    log.push('링크창: ' + brief2(i));
    try { i.focus(); } catch (e) {}
    setNative(i, url);
    keyAll(i, 'Enter', 13);
    var confirmBtn = function () { var r = null; pop.querySelectorAll('button').forEach(function (b) { if (!r && vis(b) && /^확인$/.test(txt(b))) r = b; }); return r; };
    var ready = function () { return !!pop.querySelector('img, [class*="preview"], [class*="thumb"]'); };
    for (var w = 0; w < 10 && !ready(); w++) await sleep(300);
    if (!ready()) {
      var sb = pop.querySelector('[class*="search"], [class*="oglink-button"], [class*="btn_search"]');
      if (sb) { sb.click(); for (var w2 = 0; w2 < 12 && !ready(); w2++) await sleep(300); }
    }
    var previewSeen = ready();
    log.push('미리보기=' + (ready() ? '있음' : '없음'));
    var cb = confirmBtn();
    var cHow = '';
    if (cb) cHow = await pressUntil(cb, function () { return cards() > c0 || !inp(); }, '링크확인', 8);
    // v46(12/13 진단: 우이신설·5호선 '카드 안 생김(확인단추 있음)' → 관문 ❌ → 예약 안 됨): 확인을 눌러도 창이 그대로면
    //   미리보기가 다 뜰 때까지 더 기다렸다가 확인을 다시 누름(최대 2번). 무엇이 막혔는지 진단에 남김
    for (var rt = 0; rt < 2 && cb && inp() && cards() <= c0; rt++) {
      var cb2 = confirmBtn() || cb;
      log.push('확인 뒤 창 그대로(' + (cHow || '반응 없음') + ', 확인단추 ' + (cb2.disabled || /disabled/i.test(String(cb2.className)) ? '꺼짐' : '켜짐') + ', 미리보기 ' + (ready() ? '있음' : '없음') + ') → ' + (rt + 1) + '번째 다시');
      for (var w6 = 0; w6 < 10 && (cb2.disabled || !ready()); w6++) await sleep(300);
      await sleep(1200);
      if (!ready()) { keyAll(i, 'Enter', 13); for (var w7 = 0; w7 < 10 && !ready(); w7++) await sleep(300); }
      cHow = await pressUntil(confirmBtn() || cb2, function () { return cards() > c0 || !inp(); }, '링크확인' + (rt + 2), 8);
    }
    for (var w3 = 0; w3 < 40 && cards() <= c0; w3++) await sleep(300);
    if (cards() > c0) return how;
    if (!inp()) { for (var w4 = 0; w4 < 20 && cards() <= c0; w4++) await sleep(300); if (cards() > c0) return how; }
    // v36: 12/13 진단 — '미리보기=있음'·확인 눌림·링크창 닫힘인데 카드 칸이 늦게 생겨 '카드 안 생김'으로 보고 주소 글자를 넣음
    //      → 그 주소가 '함께 읽으면' 줄 끝에 붙고, 편집기가 지우기를 되돌려 남던 것. 확인 뒤 창이 닫혔고 미리보기가 있었으면 카드가 오는 중으로 보고
    //      주소 글자를 넣지 않습니다(조금 더 기다림).
    if (!inp() && cb && previewSeen) { for (var w5 = 0; w5 < 20 && cards() <= c0; w5++) await sleep(300); log.push(cards() > c0 ? '카드 늦게 생김' : '카드 아직 안 보임, 확인 눌림·창 닫힘이라 주소 글자 안 넣음'); return how + (cards() > c0 ? '·늦게' : '·확인됨'); }
    // 실패: 창 닫기(취소·닫기만)
    if (inp()) { var x = null; pop.querySelectorAll('button').forEach(function (b) { if (!x && /^(취소|닫기)$/.test(txt(b)) || (!x && /close|cancel/i.test(String(b.className)))) x = b; }); if (x) x.click(); else keyAll(i, 'Escape', 27); await sleep(500); }
    log.push('카드 안 생김(확인단추 ' + (cb ? '있음' : '없음') + ', 칸: ' + Array.prototype.slice.call(d.querySelectorAll('.se-content .se-component')).slice(-4).map(function (c) { return String(c.className).replace(/se-component\s*/, '').slice(0, 30); }).join('|') + ')');
    return '';
  }
  // 형광펜 번짐 검사: 편집기에서 배경색이 칠해진 글자 수 vs 원고 형광펜 글자 수
  function hlDiag(d, post) {
    var n = 0;
    d.querySelectorAll('.se-content span, .se-content mark').forEach(function (el) {
      var bg = (el.style && el.style.backgroundColor) || '';
      if (!bg || /transparent|rgba\(0, 0, 0, 0\)|^(#fff(fff)?|white|rgb\(255, 255, 255\))$/i.test(bg)) return;
      if (el.querySelector('span[style*="background"]')) return;
      n += nz(el.textContent).replace(/\u200B/g, '').length;
    });
    var m = post.markChars || 0;
    return (n > m * 1.3 + 30 ? '❌ 형광펜 번짐 의심' : '✅ 형광펜 정상') + '(편집기 ' + n + '자/원고 ' + m + '자)';
  }
  // v16: 본문을 '함께 읽으면' 줄까지 한 번에 → 제목 카드 → 나머지(유의사항)
  async function bodyWithCard(d, post, how1, log, res) {
    var C = post.card, P1 = { html: C.P1.html, plain: C.P1.plain };
    var how = '';
    if (how1) how = await bodyAfterTitle(d, P1, log);
    if (!how) how = await putBody(d, P1, log);
    if (!how) return '';
    await sleep(800);
    var before = bodyStat(d);
    say('⏳ 관련 글 제목 카드 넣는 중…');
    var cardHow = '';
    try { cardHow = await insertCard(d, C.url, log); } catch (e) { log.push('카드 오류:' + e.message); }
    // v38: 카드가 안 생겨도 주소 글자를 넣지 않음(넣으면 편집기가 지우기를 되돌려 파란 주소가 남음, 12/13 2회)
    res.card = cardHow ? '✅ 관련 글 제목 카드(' + cardHow + ')' : '❌ 제목 카드 안 됨 → \'함께 읽으면\' 아래 링크 단추에 손으로: ' + C.url;
    var el3 = focusedEl() || lastGood;
    say('⏳ 본문 끝(유의사항) 넣는 중…');
    var ok2 = function () { return has(d.querySelector('.se-content') || d.body, C.P2.plain); };
    if (el3) { pasteOnly(el3, C.P2.html, C.P2.plain); for (var k2 = 0; k2 < 20 && !ok2(); k2++) await sleep(300); }
    if (!ok2()) { var h2 = await putBody(d, C.P2, log); if (!h2) res.card += ' · ❌ 유의사항 붙이기 확인 필요'; }
    return how + '+카드';
  }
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
    if (el2 && R.card) {
      // v15: B1 → 링크 단추로 제목 카드 → B2
      var C = R.card, b1 = function () { return bodyHas(d, C.B1.plain, before); };
      pasteOnly(el2, C.B1.html, C.B1.plain);
      for (var k1 = 0; k1 < 20 && !b1(); k1++) await sleep(300);
      if (b1()) {
        say('⏳ 관련 글 제목 카드 넣는 중…');
        var cardHow = '';
        try { cardHow = await insertCard(d, C.url, log); } catch (e) { log.push('카드 오류:' + e.message); }
        res.card = cardHow ? '✅ 관련 글 제목 카드(' + cardHow + ')' : '❌ 제목 카드 안 됨 → 링크 단추에 손으로: ' + C.url;
        var el3 = focusedEl() || lastGood;
        var b2 = function () { return bodyHas(d, C.B2.plain, before); };
        if (el3) { pasteOnly(el3, C.B2.html, C.B2.plain); for (var k2 = 0; k2 < 20 && !b2(); k2++) await sleep(300); }
        if (b2()) hb = '이어붙임+카드';
        else log.push('카드 뒤 붙이기 확인 안 됨');
      } else log.push('B1 붙이기 확인 안 됨');
    }
    if (el2 && !hb && !R.card) {
      pasteOnly(el2, pB.html, pB.plain);
      for (var k = 0; k < 20 && !okB(); k++) await sleep(300);
      if (okB()) hb = '이어붙임';
    }
    if (!hb && R.card) { hb = '❌ 뒷부분 일부 확인 필요'; res.order = '❌ 관련 글 앞뒤 붙이기 확인 필요'; }  // 다시 통째로 넣으면 겹치므로 멈춤
    if (!hb) hb = await putBody(d, pB, log);
    // 순서 확인: 앞부분 < 대표 사진 < 뒷부분
    var ia = textIndex(d, R.A.plain.slice(-30)), ir = res.img ? compIndex(d, res.img) : -1, ib = textIndex(d, pB.plain);
    if (!/❌/.test(res.order || '')) res.order = (ir >= 0 && ia < ir && ir < ib) ? '✅ 사진 자리 맞음' : '❌ 사진 자리 확인 필요(앞' + ia + '·사진' + ir + '·뒤' + ib + ')';
    return how + '+' + hb;
  }

  // ======================================================================
  // v13: 발행 메뉴 준비(카테고리·태그·예약). 초록 '발행'(최종) 단추는 절대 누르지 않습니다.
  // ======================================================================
  var pubDiag = [];
  // v27: 발행 뒤 페이지가 바뀌면 진단이 끊겼음 → 줄마다 바로 저장('지난 진단 복사'로 끝까지 보임)
  function pd(s) { pubDiag.push(s); try { localStorage.setItem('msPubDiag', VER + ' ' + new Date().toLocaleTimeString() + '\n' + pubDiag.join('\n')); } catch (e) {} }
  function vis(el) { if (!el || !el.isConnected) return false; var r = el.getClientRects(); if (!r.length) return false; var cs = el.ownerDocument.defaultView.getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none'; }
  function leaves(root, re) {
    var out = [];
    root.querySelectorAll('*').forEach(function (n) {
      if (n.closest('#ms-paste-box')) return;
      if (/^(SCRIPT|STYLE)$/.test(n.tagName)) return;
      var own = '';
      n.childNodes.forEach(function (c) { if (c.nodeType === 3) own += c.textContent; });
      own = own.replace(/\s+/g, ' ').trim();
      if (own && re.test(own)) out.push(n);
    });
    return out;
  }
  var INTER = 'button, input, select, textarea, [role="button"], [role="combobox"], [role="listbox"], [aria-haspopup]';
  // 발행 메뉴(카테고리·발행 시간이 함께 든 가장 작은 상자)
  function findPanel() {
    var ds = allDocs();
    for (var i = 0; i < ds.length; i++) {
      var ls = leaves(ds[i], /^카테고리$/).filter(vis);
      for (var j = 0; j < ls.length; j++) {
        var b = ls[j];
        for (var up = 0; up < 12 && b; up++, b = b.parentElement) {
          var t = b.textContent || '';
          if (/발행\s*시간/.test(t) && /태그/.test(t)) return b;
        }
      }
    }
    return null;
  }
  // 메뉴 안 한 줄(라벨 → 그 줄의 조작 칸이 처음 들어오는 조상)
  function rowOf(panel, re) {
    var l = leaves(panel, re).filter(vis)[0];
    if (!l) return null;
    for (var b = l.parentElement, up = 0; b && b !== panel && up < 8; b = b.parentElement, up++) {
      var hit = Array.prototype.slice.call(b.querySelectorAll(INTER)).filter(function (x) { return !l.contains(x) && x !== l; });
      if (hit.length) return b;
    }
    return null;
  }
  function brief2(el) { if (!el) return '-'; var c = String(el.className && el.className.baseVal == null ? el.className : '').slice(0, 30); return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (c ? '.' + c.replace(/\s+/g, '.') : '') + (el.type ? '[' + el.type + ']' : '') + (txt(el) ? '"' + txt(el).slice(0, 14) + '"' : '') + (el.placeholder ? '{' + el.placeholder.slice(0, 12) + '}' : '') + (el.value && el.tagName !== 'BUTTON' ? '=' + String(el.value).slice(0, 12) : ''); }
  function panelMap(panel) {
    if (!panel) return '메뉴 없음';
    return Array.prototype.slice.call(panel.querySelectorAll(INTER + ', label, li')).filter(vis).slice(0, 60).map(brief2).join(' | ');
  }
  // 한 번에 한 가지 누르기(두 번 누르면 열렸다 닫힘)
  var PRESS = [
    ['click', function (el) { el.click(); }],
    ['포인터', function (el) { clickEl(el); }],
    ['터치', function (el) { var w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; try { var t = new w.Touch({ identifier: Date.now(), target: el, clientX: x, clientY: y, pageX: x, pageY: y }); ['touchstart', 'touchend'].forEach(function (k) { el.dispatchEvent(new w.TouchEvent(k, { bubbles: true, cancelable: true, touches: k === 'touchstart' ? [t] : [], targetTouches: k === 'touchstart' ? [t] : [], changedTouches: [t] })); }); } catch (e) {} }]
  ];
  async function pressUntil(el, okFn, label, wait) {
    if (okFn()) return '이미';
    for (var i = 0; i < PRESS.length; i++) {
      try { PRESS[i][1](el); } catch (e) { pd(label + ' ' + PRESS[i][0] + ' 오류'); continue; }
      for (var k = 0; k < (wait || 8); k++) { await sleep(250); if (okFn()) return PRESS[i][0]; }
    }
    return '';
  }
  function isFinalBtn(b) {
    // 메뉴 안의 '발행'(최종) 단추 = 누르면 바로 발행됨
    var p = findPanel();
    return (p && p.contains(b)) || /confirm/i.test(String(b.className)) || /seOnePublishBtn/i.test(b.getAttribute('data-testid') || '');
  }
  async function openPanel() {
    if (findPanel()) return '이미 열림';
    var cands = [];
    allDocs().forEach(function (d) {
      d.querySelectorAll('button, a, [role="button"]').forEach(function (b) {
        if (b.closest('#ms-paste-box') || !vis(b)) return;
        if (/^발행/.test(txt(b)) && txt(b).length <= 6 && !isFinalBtn(b)) cands.push(b);
      });
    });
    cands.sort(function (a, b) { return (/publish/i.test(String(b.className)) ? 1 : 0) - (/publish/i.test(String(a.className)) ? 1 : 0); });
    pd('발행단추 ' + cands.length + '개: ' + cands.slice(0, 2).map(brief2).join(','));
    for (var i = 0; i < cands.length && i < 2; i++) {
      var how = await pressUntil(cands[i], function () { return !!findPanel(); }, '발행메뉴', 10);
      if (how) return how;
    }
    return '';
  }
  // v15: 목록 글자 앞 'ㄴ'이 다른 글자(∟·ᄂ 등)라 '지역 단지 분석'과 안 맞았음 → 한글 완성글자·영문·숫자만 남겨 비교
  function ncat(s) { return String(s || '').replace(/[^\uAC00-\uD7A3A-Za-z0-9]/g, ''); }
  // v14: v13은 click·포인터·터치로 목록이 안 열림 → 눌림 방식을 늘리고(mousedown만, 키보드), 열렸는지는 '아는 카테고리 이름이 새로 보이는지'로 봄
  function mev(el, types) {
    var w = el.ownerDocument.defaultView, r = el.getBoundingClientRect();
    types.forEach(function (t) { try { el.dispatchEvent(new (/^pointer/.test(t) && w.PointerEvent ? w.PointerEvent : w.MouseEvent)(t, { bubbles: true, cancelable: true, view: w, clientX: r.left + 5, clientY: r.top + r.height / 2, button: 0 })); } catch (e) {} });
  }
  var OPEN_WAYS = [
    ['mousedown', function (el) { mev(el, ['pointerdown', 'mousedown']); }],
    ['mouseup', function (el) { mev(el, ['pointerup', 'mouseup', 'click']); }],
    ['click', function (el) { el.click(); }],
    ['안쪽글자', function (el) { var c = el.querySelector('span, strong, em') || el; clickEl(c); }],
    ['Enter', function (el) { try { el.focus(); } catch (e) {} keyAll(el, 'Enter', 13); }],
    ['Space', function (el) { try { el.focus(); } catch (e) {} keyAll(el, ' ', 32); }],
    ['아래키', function (el) { try { el.focus(); } catch (e) {} keyAll(el, 'ArrowDown', 40); }],
    ['터치', function (el) { PRESS[2][1](el); }]
  ];
  function reactProps(el) { for (var k in el) if (/^__reactProps|^__reactEventHandlers/.test(k)) return el[k]; return null; }
  async function reactPress(el, okFn) {
    var tried = [];
    for (var n = el, up = 0; n && up < 5; n = n.parentElement, up++) {
      var pr = reactProps(n); if (!pr) continue;
      var names = ['onClick', 'onMouseDown', 'onMouseUp', 'onChange', 'onSelect'].filter(function (f) { return typeof pr[f] === 'function'; });
      for (var i = 0; i < names.length; i++) {
        tried.push(n.tagName + '.' + names[i]);
        var ev = { type: names[i].slice(2).toLowerCase(), target: el, currentTarget: n, button: 0, nativeEvent: {}, preventDefault: function () {}, stopPropagation: function () {}, persist: function () {}, isDefaultPrevented: function () { return false; }, isPropagationStopped: function () { return false; } };
        try { pr[names[i]](ev); } catch (e) { tried.push('오류'); }
        for (var q = 0; q < 4; q++) { await sleep(150); if (okFn()) return '리액트' + n.tagName + names[i]; }
      }
    }
    pd('리액트 처리기: ' + (tried.join(',') || '없음'));
    return '';
  }
  function catNameSet() { var o = {}; (ctx.cats || []).forEach(function (c) { o[ncat(c.name)] = 1; }); ['부동산인사이트', '내집마련실전기', '정책대출세금', '지역단지분석', '시장신호읽기'].forEach(function (k) { o[k] = 1; }); return o; }
  // 카테고리 번호(네이버 API, 못 받으면 12/10 확인 값)
  var CAT_NO = { '부동산인사이트': '1', '내집마련실전기': '8', '정책대출세금': '9', '지역단지분석': '12', '시장신호읽기': '13', '여행': '6', '생활경제시사': '7', '책소개': '15' };
  function catNo(name) { var k = ncat(name), c = (ctx.cats || []).filter(function (x) { return ncat(x.name) === k; })[0]; return c ? String(c.no) : (CAT_NO[k] || ''); }
  function catBtn() { var p = findPanel(); if (!p) return null; var r = rowOf(p, /^카테고리$/); return r ? r.querySelector('button, [role="button"], [role="combobox"], [aria-haspopup]') : null; }
  // v23: 카테고리 칸 글자가 '부동산 인사이트 > 지역 단지 분석'처럼 나와도 맞음으로 봄(끝이 같으면)
  function catIs(s, name) { var a = ncat(s), b = ncat(name); return !!b && (a === b || (a.length > b.length && a.slice(-b.length) === b)); }
  // v23: 12/10 v17 진단 — 위 칸 3개만 읽힘. 아래 칸은 이름 옆에 숨은 글자('하위 카테고리' 같은 화면읽기 글자·글 수 숫자)가
  //      함께 들어 있어 '글자 = 이름'이 성립하지 않았을 가능성 → 글자 끝/앞이 이름이고 나머지가 짧으면 그 이름으로 봄.
  //      aria-label·title에 이름이 있는 경우도 봄.
  function catKey(n, names) {
    var ss = [n.textContent, n.getAttribute && n.getAttribute('aria-label'), n.getAttribute && n.getAttribute('title')];
    var best = '';
    ss.forEach(function (s) {
      var k = ncat(s).replace(/\d+$/, ''); if (!k || k.length > 22) return;
      Object.keys(names).forEach(function (nm) {
        if (nm.length <= best.length) return;
        if (k === nm) { best = nm; return; }
        var rest = k.slice(-nm.length) === nm ? k.slice(0, -nm.length) : k.slice(0, nm.length) === nm ? k.slice(nm.length) : null;
        if (rest !== null && rest.length <= 8 && !names[rest] && !Object.keys(names).some(function (o) { return o !== nm && rest.indexOf(o) >= 0; })) best = nm;
      });
    });
    return best;
  }
  // v28: 글쓰기 칸 아래 블로그 화면에도 카테고리 목록(왼쪽 메뉴)이 있어 그쪽을 누르고 있었음(12/10 15:48) → 편집기 문서 안에서만 찾음(빨라지기도 함)
  function catDocs(btn) { return btn && btn.ownerDocument ? [btn.ownerDocument] : allDocs(); }
  function catItems(btn) {
    var names = catNameSet(), out = [];
    catDocs(btn).forEach(function (d) {
      d.querySelectorAll('li, a, button, label, span, div, p, strong, em, input, [role="option"], [role="menuitem"], [role="radio"]').forEach(function (n) {
        if (btn && (btn.contains(n) || n.contains(btn)) || n.closest('#ms-paste-box')) return;
        var k = catKey(n, names);
        if (!k) return;
        if (!vis(n) && !(n.tagName === 'INPUT' && vis(n.closest('li, label') || n.parentElement))) return;
        for (var i = 0; i < n.children.length; i++) if (catKey(n.children[i], names) === k) return;  // 더 안쪽에 같은 이름 칸이 있으면 그쪽
        n._msCat = k;
        out.push(n);
      });
    });
    return out;
  }
  // v23 진단: 목록이 열리며 새로 생긴 칸을 전부 적음(아래 칸이 어떻게 생겼는지 보려고)
  function snapAll(btn) { var s = new Set(); catDocs(btn).forEach(function (d) { d.querySelectorAll('*').forEach(function (n) { s.add(n); }); }); return s; }
  function attrBrief(n) {
    var a = [];
    for (var i = 0; i < n.attributes.length; i++) { var at = n.attributes[i]; if (/^(aria-|data-|title|role|value|for|id|type|name|tabindex)/.test(at.name)) a.push(at.name + '=' + String(at.value).slice(0, 20)); }
    var own = ''; n.childNodes.forEach(function (c) { if (c.nodeType === 3) own += c.textContent; });
    var cs = n.ownerDocument.defaultView.getComputedStyle(n), bef = '';
    try { bef = n.ownerDocument.defaultView.getComputedStyle(n, '::before').content; if (bef === 'none' || bef === 'normal') bef = ''; } catch (e) {}
    return n.tagName.toLowerCase() + '.' + String(n.className && n.className.baseVal == null ? n.className : '').replace(/\s+/g, '.').slice(0, 40) + (a.length ? '[' + a.join(' ') + ']' : '') + (own.trim() ? '"' + own.trim().slice(0, 20) + '"' : '') + (bef ? ' ::before=' + bef.slice(0, 12) : '') + (vis(n) ? '' : ' (안보임)') + (cs.pointerEvents === 'none' ? ' (누름막힘)' : '');
  }
  function diagNew(before, label, btn) {
    var fresh = [];
    catDocs(btn).forEach(function (d) { d.querySelectorAll('*').forEach(function (n) { if (!before.has(n) && !n.closest('#ms-paste-box')) fresh.push(n); }); });
    pd(label + ' 새 칸 ' + fresh.length + '개');
    fresh.slice(0, 70).forEach(function (n, i) { pd('  ' + i + ') ' + attrBrief(n)); });
    if (fresh[0]) pd('  첫 칸 HTML: ' + (fresh[0].outerHTML || '').replace(/\s+/g, ' ').slice(0, 600));
    // '지역' 글자가 든 가장 안쪽 칸들(새 칸이 아니어도)
    var hits = [];
    catDocs(btn).forEach(function (d) { d.querySelectorAll('*').forEach(function (n) { if (n.closest('#ms-paste-box')) return; if (/지역\s*단지/.test(n.textContent) && !Array.prototype.some.call(n.children, function (c) { return /지역\s*단지/.test(c.textContent); })) hits.push(n); }); });
    pd('  "지역 단지" 든 칸 ' + hits.length + '개: ' + hits.slice(0, 4).map(function (n) { var li = n.closest('li, [role="option"], label') || n.parentElement; return attrBrief(n) + ' ← ' + (li.outerHTML || '').replace(/\s+/g, ' ').slice(0, 300); }).join(' || '));
  }
  // 고를 칸 후보: 이름으로 찾은 칸 + 카테고리 번호가 든 칸(input value·data-*·id·for)
  function catTargets(btn, name) {
    var k = ncat(name), no = catNo(name), out = [];
    function add(n) { if (n && out.indexOf(n) < 0) out.push(n); }
    var its = catItems(btn).filter(function (n) { return n._msCat === k; });
    its.forEach(function (it) {
      var row = it.closest('li, [role="option"], [role="menuitem"], [role="radio"]') || it.parentElement;
      var lab = it.closest('label') || (row && row.querySelector('label'));
      var inp = (lab && lab.htmlFor && lab.ownerDocument.getElementById(lab.htmlFor)) || (row && row.querySelector('input[type="radio"], input[type="checkbox"], input'));
      add(lab); add(inp); add(it.closest('button, a, [role="option"], [role="menuitem"], [role="radio"]')); add(row); add(it);
    });
    if (no) {
      catDocs(btn).forEach(function (d) {
        d.querySelectorAll('input, li, label, button, a, [role="option"], span, div').forEach(function (n) {
          if (btn && (btn.contains(n) || n.contains(btn)) || n.closest('#ms-paste-box') || !n.closest('ul, ol, [role="listbox"], [role="menu"], [class*="list"], [class*="option"], [class*="layer"]')) return;
          for (var i = 0; i < n.attributes.length; i++) {
            var at = n.attributes[i];
            if (!/^(value|data-|id$|for$)/.test(at.name)) continue;
            var hitNo = (at.name === 'value' && n.tagName === 'INPUT' && at.value === no) || (/cat|categ|no$/i.test(at.name) && at.value === no) || (new RegExp('(^|[^0-9])' + no + '$').test(at.value) && /cat|categ/i.test(at.name + at.value));
            if (hitNo) { add(n.tagName === 'INPUT' && n.id ? (n.ownerDocument.querySelector('label[for="' + n.id + '"]') || n) : n); add(n); return; }
          }
        });
      });
    }
    return out;
  }
  async function setCategory(name) {
    var panel = findPanel(); if (!panel) return '❌ 메뉴 없음';
    var btn = catBtn();
    if (!btn) { pd('카테고리 줄 못 찾음'); return '❌ 카테고리 칸 못 찾음'; }
    pd('카테고리 칸: ' + brief2(btn) + ' aria-expanded=' + btn.getAttribute('aria-expanded'));
    var cur = function () { var b = catBtn() || btn; return txt(b); };
    var done = function () { return catIs(cur(), name); };
    if (done()) return '✅ 이미 ' + name;
    var isOpen = function () { var b = catBtn() || btn, ae = b.getAttribute('aria-expanded'); return ae === 'true' || catItems(btn).length > base; };
    var base = catItems(btn).length, opened = '', before = snapAll(btn);
    var ORDER = [1, 0, 2, 3, 4, 5, 6, 7];  // v28: 실측으로 열리는 mouseup 먼저
    for (var oi = 0; oi < ORDER.length && !opened; oi++) {
      var i = ORDER[oi];
      var b0 = catBtn() || btn;
      if (isOpen()) { opened = '이미 열림'; break; }
      try { OPEN_WAYS[i][1](b0); } catch (e) { pd('열기 ' + OPEN_WAYS[i][0] + ' 오류'); continue; }
      for (var k = 0; k < 5 && !opened; k++) { await sleep(150); if (isOpen()) opened = OPEN_WAYS[i][0]; }
      pd('열기 ' + OPEN_WAYS[i][0] + ': ' + (opened ? '열림' : '안 열림'));
    }
    if (!opened) return '❌ 목록이 안 열림';
    await sleep(200);
    var openWay = OPEN_WAYS.filter(function (w) { return w[0] === opened; })[0] || OPEN_WAYS[1];
    async function reopen() {
      if (isOpen() && catTargets(btn, name).length) return true;
      try { openWay[1](catBtn() || btn); } catch (e) {}
      for (var q = 0; q < 6; q++) { await sleep(200); if (isOpen()) return true; }
      return false;
    }
    var first = catTargets(btn, name);
    pd('보이는 이름: ' + catItems(btn).map(function (n) { return n._msCat; }).join('/') + ' · 고를 칸 ' + first.length + '개: ' + first.map(brief2).join(' , '));
    if (!first.length) { diagNew(before, '목록 열림(' + opened + ')', btn); return '❌ 목록에 "' + name + '" 못 찾음(진단 복사 보내 주세요)'; }
    // 누르는 방식(차례로). 목록이 닫혔으면 다시 열고 칸을 새로 찾음
    var WAYS = [
      ['click', function (el) { el.click(); }],
      ['mouseup', OPEN_WAYS[1][1]],
      ['mousedown', OPEN_WAYS[0][1]],
      ['포인터전부', function (el) { clickEl(el); }],
      ['Enter', OPEN_WAYS[4][1]],
      ['Space', OPEN_WAYS[5][1]],
      ['터치', OPEN_WAYS[7][1]]
    ];
    var tried = 0;
    for (var t = 0; t < first.length && t < 6; t++) {
      for (var m = 0; m < WAYS.length; m++) {
        if (!(await reopen())) { pd('다시 열기 실패'); break; }
        var tg = catTargets(btn, name)[t]; if (!tg) break;
        tried++;
        try { WAYS[m][1](tg); } catch (e) { pd('누르기 ' + WAYS[m][0] + ' 오류'); continue; }
        for (var q = 0; q < 4; q++) { await sleep(200); if (done()) return '✅ ' + name + '(' + opened + '→' + brief2(tg).slice(0, 30) + ' ' + WAYS[m][0] + ')'; }
      }
      if (await reopen()) {
        var tg2 = catTargets(btn, name)[t];
        if (tg2) { var rx = await reactPress(tg2, done); if (rx) return '✅ ' + name + '(' + opened + '→' + rx + ')'; }
      }
    }
    diagNew(before, '실패 뒤', btn);
    pd('누른 횟수 ' + tried + ', 지금 칸 글자: ' + cur());
    return '❌ "' + name + '" 눌러도 안 바뀜(지금 ' + cur() + ')';
  }
  function setNative(el, v) {
    var w = el.ownerDocument.defaultView;
    var proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
    var d = Object.getOwnPropertyDescriptor(proto, 'value');
    if (d && d.set) d.set.call(el, v); else el.value = v;
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  }
  function keyAll(el, k, code) {
    var w = el.ownerDocument.defaultView;
    ['keydown', 'keypress', 'keyup'].forEach(function (type) {
      var o = { key: k, code: k === ',' ? 'Comma' : k, keyCode: code, which: code, charCode: type === 'keypress' ? code : 0, bubbles: true, cancelable: true };
      var ev = new w.KeyboardEvent(type, o);
      try { if (!ev.keyCode) { Object.defineProperty(ev, 'keyCode', { value: code }); Object.defineProperty(ev, 'which', { value: code }); } } catch (e) {}
      el.dispatchEvent(ev);
    });
  }
  function tagArea() {
    var panel = findPanel(); if (!panel) return null;
    var inp = panel.querySelector('input[placeholder*="태그"], textarea[placeholder*="태그"]');
    var row = rowOf(panel, /^태그\s*(편집)?$/);
    if (!inp && row) inp = row.querySelector('input, textarea');
    if (!row && inp) row = inp.parentElement.parentElement || inp.parentElement;
    return inp ? { inp: inp, row: row || inp.parentElement } : null;
  }
  // 이미 들어간 태그인지: 칸 글자를 '#'로 나눈 조각과 정확히 같아야 함('위례신사선'이 '#위례신사선연장'에 걸리지 않게)
  function tagHas(a, t) {
    var k = nz(t).replace(/^#/, ''), set = {};
    nz(a.row.textContent).split('#').forEach(function (x) { set[x] = 1; });
    leaves(a.row, /\S/).forEach(function (n) { set[nz(txt(n)).replace(/^#/, '')] = 1; });
    return !!set[k];
  }
  var TAG_WAYS = [
    ['Enter', function (inp, t) { setNative(inp, t); keyAll(inp, 'Enter', 13); }],
    ['빈칸', function (inp, t) { setNative(inp, t + ' '); keyAll(inp, ' ', 32); }],
    ['blur', function (inp, t) { setNative(inp, t); inp.blur(); inp.dispatchEvent(new inp.ownerDocument.defaultView.FocusEvent('focusout', { bubbles: true })); }],
    // v25: 쉼표는 네이버가 '특수문자' 경고를 띄워 맨 뒤로(12/10 평택 글)
    ['쉼표', function (inp, t) { setNative(inp, t + ','); keyAll(inp, ',', 188); }]
  ];
  async function setTags(tags) {
    var a = tagArea();
    if (!a) return '❌ 태그 칸 못 찾음';
    pd('태그칸: ' + brief2(a.inp));
    tags = tags.slice(0, 30);
    var pre = tags.filter(function (t) { return tagHas(a, t); }).length;
    var ok = 0, way = -1, miss = [];
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i];
      a = tagArea() || a;
      if (tagHas(a, t)) { ok++; continue; }
      var got = false;
      // v25: 정해진 방식이 한 번 안 먹으면(12/10 14/15) 같은 방식 한 번 더 → 나머지 방식
      var order = way >= 0 ? [way, way].concat(TAG_WAYS.map(function (_, k) { return k; }).filter(function (k) { return k !== way; })) : TAG_WAYS.map(function (_, k) { return k; });
      for (var m = 0; m < order.length && !got; m++) {
        try { a.inp.focus(); } catch (e) {}
        try { TAG_WAYS[order[m]][1](a.inp, t); } catch (e) { pd('태그 ' + TAG_WAYS[order[m]][0] + ' 오류'); }
        for (var k = 0; k < (m ? 8 : 4) && !got; k++) { await sleep(m ? 200 : 150); a = tagArea() || a; got = tagHas(a, t); }
        if (got && way < 0) way = order[m];
        else { try { setNative(a.inp, ''); } catch (e) {} }
      }
      if (got) ok++; else { miss.push(t); if (way < 0 && i >= 1) break; }  // 두 개 연속 실패면 멈춤
    }
    var res = (ok === tags.length ? '✅ ' : '❌ ') + '태그 ' + ok + '/' + tags.length + (pre ? '(원래 있던 ' + pre + ')' : '') + (way >= 0 ? ' 방식=' + TAG_WAYS[way][0] : '');
    if (miss.length) pd('못 넣은 태그: ' + miss.join(','));
    return res;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function numOf(o) { var m = String(o.value || '').match(/\d+/) || String(o.text || '').match(/\d+/); return m ? parseInt(m[0], 10) : NaN; }
  // v29: 발행 메뉴 '발행 시간'에서 '현재'를 고름(예약이 켜져 있던 임시저장 글이어도 바로 발행으로 바꿈)
  async function setNowTime() {
    var panel = findPanel(); if (!panel) return '❌ 메뉴 없음';
    var row = rowOf(panel, /^발행\s*시간$/) || panel;
    var isNow = function () { var p = findPanel() || panel, tr = p.ownerDocument.getElementById('radio_time2'), t1 = p.ownerDocument.getElementById('radio_time1'); if (t1) return t1.checked; if (tr) return !tr.checked; return !Array.prototype.slice.call(p.querySelectorAll('select')).filter(vis).length; };
    if (isNow()) return '✅ 현재(바로 발행)';
    var lab = leaves(row, /^현재$/).filter(vis)[0];
    var lb = lab ? (lab.closest('label') || lab) : null;
    var radio = (lb && lb.htmlFor && lb.ownerDocument.getElementById(lb.htmlFor)) || (lb && lb.querySelector('input')) || panel.ownerDocument.getElementById('radio_time1');
    var how = lb ? await pressUntil(lb, isNow, '현재', 6) : '';
    if (!how && radio) how = await pressUntil(radio, isNow, '현재동그라미', 6);
    pd('현재=' + (how || '실패') + ' 글자 ' + (lab ? brief2(lab) : '없음') + ' 동그라미 ' + (radio ? brief2(radio) : '없음'));
    return how ? '✅ 현재(바로 발행)' : '❌ \'현재\'를 못 누름';
  }
  async function setReserve(when) {
    var panel = findPanel(); if (!panel) return '❌ 메뉴 없음';
    var row = rowOf(panel, /^발행\s*시간$/) || panel;
    var lab = leaves(row, /^예약$/).filter(vis)[0];
    if (!lab) return '❌ 예약 글자 못 찾음';
    var lb = lab.closest('label') || lab;
    var radio = (lb.htmlFor && lb.ownerDocument.getElementById(lb.htmlFor)) || lb.querySelector('input') || (lb.previousElementSibling && lb.previousElementSibling.tagName === 'INPUT' ? lb.previousElementSibling : null);
    var selects = function () { return Array.prototype.slice.call((findPanel() || panel).querySelectorAll('select')).filter(vis); };
    var on = function () { return (radio && radio.checked) || selects().length >= 2; };
    var how = await pressUntil(lb, on, '예약', 6);
    if (!how && radio) how = await pressUntil(radio, on, '예약동그라미', 6);
    if (!how) return '❌ 예약 눌러도 시간 칸이 안 뜸';
    await sleep(400);
    var ss = selects();
    pd('예약=' + how + ' 시간칸: ' + ss.map(function (s) { return brief2(s) + '(' + s.options.length + ')'; }).join(','));
    var hourS = ss.filter(function (s) { return /hour|시/i.test(String(s.className) + (s.title || '') + (s.getAttribute('aria-label') || '')); })[0] || ss.filter(function (s) { return s.options.length >= 12 && s.options.length <= 25; })[0];
    var minS = ss.filter(function (s) { return s !== hourS && /min|분/i.test(String(s.className) + (s.title || '') + (s.getAttribute('aria-label') || '')); })[0] || ss.filter(function (s) { return s !== hourS && s.options.length <= 12; })[0];
    var out = [];
    var pick = function (s, n, label) {
      if (!s) { out.push('❌ ' + label + '칸 없음'); return; }
      var os = Array.prototype.slice.call(s.options), best = null;
      os.forEach(function (o) { var v = numOf(o); if (!isNaN(v) && v <= n && (!best || v > numOf(best))) best = o; });
      if (!best) { out.push('❌ ' + label + ' ' + n + ' 없음'); return; }
      setNative(s, best.value);
      out.push(numOf(s.options[s.selectedIndex]) === n ? '' : '⚠️ ' + label + ' ' + n + '→' + numOf(best));
    };
    out.push(await setDate(findPanel() || panel, when));  // 날짜 먼저(날짜를 바꾸면 시각이 처음으로 돌아갈 수 있어서)
    await sleep(300);
    ss = selects();
    hourS = ss.filter(function (s) { return /hour|시/i.test(String(s.className) + (s.title || '') + (s.getAttribute('aria-label') || '')); })[0] || ss.filter(function (s) { return s.options.length >= 12 && s.options.length <= 25; })[0];
    minS = ss.filter(function (s) { return s !== hourS && /min|분/i.test(String(s.className) + (s.title || '') + (s.getAttribute('aria-label') || '')); })[0] || ss.filter(function (s) { return s !== hourS && s.options.length <= 12; })[0];
    pick(hourS, when.h, '시');
    pick(minS, when.m, '분');
    var bad = out.filter(function (x) { return /❌/.test(x); }).length;
    var note = out.filter(Boolean).join(' ');
    return (bad ? '❌ ' : '✅ ') + '예약 ' + (when.mo) + '/' + when.d + ' ' + pad2(when.h) + ':' + pad2(when.m) + (note ? ' ' + note.replace(/^✅\s*/, '') : '');
  }
  var DATE_RE = /(\d{4})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/;
  function dateInput(panel) {
    return Array.prototype.slice.call(panel.querySelectorAll('input')).filter(function (i) { return vis(i) && DATE_RE.test(i.value || i.placeholder || ''); })[0] || null;
  }
  function sameDay(v, w) { var m = String(v || '').match(DATE_RE); return !!m && +m[1] === w.y && +m[2] === w.mo && +m[3] === w.d; }
  async function setDate(panel, w) {
    var inp = dateInput(panel);
    if (!inp) { var t = (panel.textContent || '').match(DATE_RE); pd('날짜칸 input 없음, 글자: ' + (t ? t[0] : '없음')); return t && sameDay(t[0], w) ? '' : '❌ 날짜칸 못 찾음'; }
    pd('날짜칸: ' + brief2(inp));
    if (sameDay(inp.value, w)) return '';
    if (!inp.readOnly) {
      setNative(inp, w.y + '.' + pad2(w.mo) + '.' + pad2(w.d));
      await sleep(300);
      if (sameDay((dateInput(panel) || inp).value, w)) return '';
    }
    var doc = inp.ownerDocument;
    var cal = function () { return Array.prototype.slice.call(doc.querySelectorAll('.ui-datepicker, [class*="datepicker"], [class*="calendar"], [class*="Calendar"]')).filter(vis)[0] || null; };
    var how = await pressUntil(inp, function () { return !!cal(); }, '달력', 6);
    if (!how) return '❌ 달력이 안 열림';
    for (var mv = 0; mv < 3; mv++) {
      var c = cal(); if (!c) break;
      var hm = (c.textContent || '').match(/(\d{4})\s*[.\-\/년]?\s*(\d{1,2})\s*월?/);
      pd('달력 머리: ' + (hm ? hm[0] : '?'));
      if (hm && (+hm[1] !== w.y || +hm[2] !== w.mo)) {
        var nx = c.querySelector('.ui-datepicker-next, [class*="next"], [aria-label*="다음"], [title*="다음"]');
        if (!nx) return '❌ 달력 다음달 단추 없음';
        nx.click(); await sleep(400); continue;
      }
      var dayOk = function (x) { return vis(x) && txt(x) === String(w.d) && !/other|disabled|unselectable|prev|next|outside/i.test(String(x.className) + String(x.parentElement && x.parentElement.className)); };
      var cells = Array.prototype.slice.call(c.querySelectorAll('a, button')).filter(dayOk);
      if (!cells.length) cells = Array.prototype.slice.call(c.querySelectorAll('td, span, div')).filter(dayOk);
      if (!cells.length) return '❌ 달력에 ' + w.d + '일 없음(지난 날짜?)';
      var cell = cells[0].closest('a, button') || cells[0];
      var ok = await pressUntil(cell, function () { return sameDay((dateInput(panel) || inp).value, w); }, '날짜', 6);
      return ok ? '' : '❌ ' + w.d + '일 눌러도 날짜 안 바뀜';
    }
    return '❌ 달력 달 맞추기 실패';
  }
  function readState() {
    var p = findPanel(); if (!p) return null;
    var b = catBtn(), a = tagArea(), di = dateInput(p), tr = p.ownerDocument.getElementById('radio_time2');
    var ss = Array.prototype.slice.call(p.querySelectorAll('select')).filter(vis);
    var hs = ss.filter(function (s) { return /hour/i.test(String(s.className)); })[0] || ss[0], ms = ss.filter(function (s) { return /minute/i.test(String(s.className)); })[0] || ss[1];
    var chips = a ? nz(a.row.textContent).split('#').filter(function (x) { return x && !/태그편집/.test(x); }).length : -1;
    return { cat: b ? txt(b) : '?', rsv: tr ? tr.checked : !!ss.length, date: di ? di.value : '', h: hs ? numOf(hs.options[hs.selectedIndex] || {}) : NaN, m: ms ? numOf(ms.options[ms.selectedIndex] || {}) : NaN, tags: chips };
  }
  function judge(st, opt, post) {
    var out = [];
    if (opt.cat) out.push((catIs(st.cat, opt.cat) ? '✅' : '❌') + ' 카테고리 ' + st.cat);
    if (opt.when) { var w = opt.when; out.push((st.rsv && sameDay(st.date, w) && st.h === w.h && st.m === w.m ? '✅' : '❌') + ' 예약 ' + (st.rsv ? st.date + ' ' + pad2(st.h) + ':' + pad2(st.m) : '안 됨(현재)')); }
    else if (opt.now) out.push((!st.rsv ? '✅' : '❌') + ' 발행 시간 ' + (st.rsv ? '예약으로 돼 있음(' + st.date + ' ' + pad2(st.h) + ':' + pad2(st.m) + ')' : '현재(바로 발행)'));
    if (opt.tagField && post.tags.length) out.push((st.tags >= post.tags.length ? '✅' : '❌') + ' 태그 ' + st.tags + '/' + post.tags.length);
    return out;
  }
  function headerPublish() {
    var c = null;
    allDocs().forEach(function (d) { d.querySelectorAll('button, a, [role="button"]').forEach(function (b) { if (!c && !b.closest('#ms-paste-box') && vis(b) && /^발행/.test(txt(b)) && txt(b).length <= 6 && !isFinalBtn(b)) c = b; }); });
    return c;
  }
  async function closePanel() {
    var hb = headerPublish();
    if (hb) { try { hb.click(); } catch (e) {} for (var i = 0; i < 8 && findPanel(); i++) await sleep(200); }
    if (findPanel()) { var p = findPanel(), x = p.querySelector('[class*="close"], [aria-label*="닫기"]'); if (x && !isFinalBtn(x) && !/fold/.test(String(x.className))) { x.click(); await sleep(600); } }
    if (findPanel()) { keyAll(findPanel().ownerDocument.body, 'Escape', 27); await sleep(600); }
    return !findPanel();
  }
  async function applyAll(opt, post) {
    var res = [];
    try { if (opt.cat) res.push('카테고리: ' + await setCategory(opt.cat)); } catch (e) { res.push('카테고리: ❌ 오류 ' + e.message); }
    try { if (opt.when) res.push('예약: ' + await setReserve(opt.when)); else if (opt.now) res.push('발행 시간: ' + await setNowTime()); } catch (e) { res.push('발행 시간: ❌ 오류 ' + e.message); }
    try { if (post.tags.length && opt.tagField) res.push('태그: ' + await setTags(post.tags)); } catch (e) { res.push('태그: ❌ 오류 ' + e.message); }
    return res;
  }
  // v14(민국 제안): 민국이 오른쪽 위 '발행'을 직접 누름 → 메뉴에서 카테고리·예약·태그 설정 → 메뉴 닫기.
  // 다시 '발행'을 누르면 그때 실제 값을 읽어 ✅/❌로 보여 주고, 다르면 한 번 더 맞춤. 메뉴 안 초록 '발행'은 절대 안 누름.
  async function publishPrep(opt, post, show) {
    pubDiag = [];
    show('<div>👆 오른쪽 위 초록 <b>발행</b>을 눌러 주세요</div><div style="font-weight:400;font-size:3.2vw;margin-top:1vw">메뉴가 열리면 카테고리·예약·태그를 맞추고 메뉴를 닫습니다.</div>');
    for (var i = 0; i < 600 && !findPanel(); i++) { await sleep(300); }  // v22: 상자를 닫아도 계속 기다림(닫고 발행을 눌러도 맞춤). 예전 ui() 확인은 빈 상자를 만들기만 했음
    if (!findPanel()) return ['❌ 3분 동안 발행 메뉴가 안 열림'];
    show('<div>⏳ 발행 메뉴 맞추는 중… (손대지 말아 주세요)</div>');
    await sleep(700);
    pd('메뉴 지도: ' + panelMap(findPanel()));
    var res = await applyAll(opt, post);
    pd('맞춘 직후: ' + JSON.stringify(readState()));
    await sleep(400);
    var closed = await closePanel();
    res.push(closed ? '메뉴 닫음' : '⚠️ 메뉴가 안 닫힘(바깥을 한 번 눌러 주세요)');
    try { localStorage.setItem('msPubLast', new Date().toLocaleString() + ' ' + post.folder + ': ' + res.join(' / ')); } catch (e) {}
    return res;
  }
  // 다시 연 메뉴 확인: 열릴 때마다 실제 값을 읽고, 틀린 칸만 한 번 더 맞춤(최대 10분 살핌)
  async function watchReopen(opt, post, show) {
    var end = Date.now() + 600000, wasOpen = !!findPanel(), fixed = 0;
    while (Date.now() < end) {
      await sleep(400);
      if (!(box && box.isConnected)) return;  // v22: ui()는 닫힌 상자를 빈 상자로 다시 만들어 화면 위에 흰 칸이 남았음(12/10) → 있는지만 봄
      var open = !!findPanel();
      if (open && !wasOpen) {
        await sleep(700);
        var st = readState();
        if (st) {
          var j = judge(st, opt, post);
          pd('다시 연 메뉴: ' + JSON.stringify(st));
          if (j.some(function (x) { return /❌/.test(x); }) && fixed < 2) {
            fixed++;
            var jj = j.join(' ');
            show('<div>⏳ 다시 연 메뉴에서 틀린 칸 맞추는 중…</div><div style="font-weight:400;font-size:3.2vw">' + j.join('<br>') + '</div>');
            var r2 = await applyAll({ cat: /❌ 카테고리/.test(jj) ? opt.cat : '', when: /❌ 예약/.test(jj) ? opt.when : null, now: /❌ 발행 시간/.test(jj) && opt.now, tagField: /❌ 태그/.test(jj) && opt.tagField }, post);
            pd('다시 맞춤: ' + r2.join(' / '));
            st = readState() || st; j = judge(st, opt, post);
          }
          var bad = j.some(function (x) { return /❌/.test(x); });
          show((bad ? '<div style="color:#c00">⚠️ ❌ 칸은 손으로 맞춰 주세요</div>' : '<div>✅ 메뉴 값 확인됨 → 초록 <b>발행</b>을 눌러 주세요</div>') +
            '<div style="font-weight:400;font-size:3.4vw;margin-top:1vw">' + j.join('<br>') + '</div>');
          try { localStorage.setItem('msPubLast', new Date().toLocaleString() + ' ' + post.folder + ' 다시 연 메뉴: ' + j.join(' / ')); } catch (e) {}
        }
      }
      wasOpen = open;
    }
  }

  // ======================================================================
  // v24(민국 요청 12/10): 발행까지 자동. ① 오른쪽 위 '발행'을 스크립트가 눌러 메뉴를 염 ② 카테고리·예약·태그 맞춤
  // ③ 메뉴를 닫고 임시저장 한 번 더 ④ 메뉴를 다시 열어 실제 값이 전부 ✅일 때만 5초 뒤 초록 '발행'을 누름(멈추기 단추)
  // ⑤ 그다음 새 글쓰기. 하나라도 ❌면 발행하지 않고 멈춤(예약이 안 들어가 바로 발행되는 사고 막기).
  // ======================================================================
  async function saveOnce() {
    var c0 = saveCount(), s0 = saveStamp(), cands = saveCands();
    for (var c = 0; c < cands.length && c < 1; c++) {  // v28: 단추 1개만, 3초(바뀐 게 없으면 표시가 안 바뀌어 15초씩 기다렸음)
      try { cands[c].click(); } catch (e) {}
      for (var k = 0; k < 6; k++) {
        await sleep(500);
        var c1 = saveCount(), s1 = saveStamp();
        if ((c0 != null && c1 != null && c1 > c0) || (s1 && s1 !== s0) || savedToast()) return '✅ 임시저장(' + c0 + '→' + c1 + ')';
      }
    }
    return '⚠️ 임시저장 표시 변화 없음(바뀐 게 없으면 정상)';
  }
  function finalBtn() {
    var p = findPanel(); if (!p) return null;
    var bs = Array.prototype.slice.call(p.querySelectorAll('button')).filter(vis);
    return bs.filter(function (b) { return /confirm_btn/.test(String(b.className)) && /^발행$/.test(txt(b)); })[0] ||
      bs.filter(function (b) { return /^발행$/.test(txt(b)) && !/fold|close/.test(String(b.className)); }).pop() || null;
  }
  async function fixUntilOk(opt, post, label) {
    var st = readState(), j = st ? judge(st, opt, post) : ['❌ 메뉴 못 읽음'];
    for (var n = 0; n < 2 && j.some(function (x) { return /❌/.test(x); }); n++) {
      var jj = j.join(' ');
      pd(label + ' 다시 맞춤: ' + jj);
      await applyAll({ cat: /❌ 카테고리/.test(jj) ? opt.cat : '', when: /❌ 예약/.test(jj) ? opt.when : null, now: /❌ 발행 시간/.test(jj) && opt.now, tagField: /❌ 태그/.test(jj) && opt.tagField }, post);
      await sleep(400);
      st = readState(); j = st ? judge(st, opt, post) : ['❌ 메뉴 못 읽음'];
    }
    pd(label + ': ' + JSON.stringify(st));
    return j;
  }
  async function openPanelOrAsk(show) {
    var how = await openPanel();
    pd('발행 메뉴 자동 열기: ' + (how || '실패'));
    if (findPanel()) return true;
    show('<div>👆 오른쪽 위 초록 <b>발행</b>을 한 번 눌러 주세요</div><div style="font-weight:400;font-size:3.2vw;margin-top:1vw">자동으로 안 열렸습니다. 열리면 나머지는 이어서 합니다.</div>');
    for (var i = 0; i < 600 && !findPanel(); i++) await sleep(300);
    return !!findPanel();
  }
  function netHook(w) {
    try {
      if (w.__msNet) return w.__msNet;
      var log = []; w.__msNet = log;
      var X = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
      if (X) {
        var o = X.open, sd = X.send;
        X.open = function (m, u) { this.__ms = { m: String(m).toUpperCase(), u: String(u), t: Date.now() }; return o.apply(this, arguments); };
        X.send = function () { var me = this, r = me.__ms; if (r) { log.push(r); me.addEventListener('loadend', function () { r.s = me.status; }); } return sd.apply(this, arguments); };
      }
      if (w.fetch) {
        var f0 = w.fetch;
        w.fetch = function (i, init) {
          var r = { m: String(init && init.method || (i && i.method) || 'GET').toUpperCase(), u: String(i && i.url || i), t: Date.now() }; log.push(r);
          return f0.apply(this, arguments).then(function (res) { r.s = res.status; return res; }, function (e) { r.s = -1; throw e; });
        };
      }
      return log;
    } catch (e) { return []; }
  }
  function netHookInto(w, log) {
    try {
      var X = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
      if (X) {
        var o = X.open, sd = X.send;
        X.open = function (m, u) { this.__ms = { m: String(m).toUpperCase(), u: String(u), t: Date.now() }; return o.apply(this, arguments); };
        X.send = function () { var me = this, r = me.__ms; if (r) { log.push(r); me.addEventListener('loadend', function () { r.s = me.status; }); } return sd.apply(this, arguments); };
      }
      if (w.fetch) {
        var f0 = w.fetch;
        w.fetch = function (i, init) {
          var r = { m: String(init && init.method || (i && i.method) || 'GET').toUpperCase(), u: String(i && i.url || i), t: Date.now() }; log.push(r);
          return f0.apply(this, arguments).then(function (res) { r.s = res.status; return res; }, function (e) { r.s = -1; throw e; });
        };
      }
    } catch (e) {}
  }
  // v31: 화면이 그대로여도 블로그 글 목록 첫 쪽에 같은 제목이 있으면 발행된 것(12/11 중화동: '지금 바로'가 실제로는 발행됐는데 ❌로 보고)
  async function blogHasTitle(title) {
    var id = blogId() || ctx.id || 'minsoaa';
    for (var k = 0; k < 4; k++) {
      try {
        var t = await (await fetch('/PostTitleListAsync.naver?blogId=' + id + '&viewdate=&currentPage=1&categoryNo=0&parentCategoryNo=0&countPerPage=30&t=' + Date.now(), { credentials: 'include', cache: 'no-store' })).text();
        var j = JSON.parse(t.replace(/\\'/g, "'"));
        var hit = (j.postList || []).some(function (x) { return titleSim(title, unhtml(decodeURIComponent(String(x.title).replace(/\+/g, ' ')))) >= 0.72; });
        if (hit) return true;
      } catch (e) { pd('글 목록 확인 오류 ' + (e && e.message || e)); }
      await sleep(2500);
    }
    return false;
  }
  // 발행 요청(네이버 RabbitWrite 등, 자동저장 제외)이 2xx로 끝났는지
  function pubReq(net, t0) {
    var r = net.filter(function (x) { return x.t >= t0 && x.m === 'POST' && x.s >= 200 && x.s < 300 && /write|publish/i.test(x.u) && !/auto.?save|temp|draft|spell|nelo|lcs/i.test(x.u); })[0];
    return r ? String(r.u).replace(/^https?:\/\/[^/]+/, '').slice(0, 60) : '';
  }
  async function autoPublish(opt, post, show, d) {
    pubDiag = pubDiag.filter(function (x) { return /^(글쓰기|시작 화면)/.test(x); });
    var lines = [];
    show('<div>⏳ 발행 메뉴 여는 중… (손대지 말아 주세요)</div>');
    if (!(await openPanelOrAsk(show))) return { ok: false, lines: ['❌ 발행 메뉴가 안 열림'] };
    show('<div>⏳ 카테고리·예약·태그 맞추는 중…</div>');
    await sleep(700);
    pd('메뉴 지도: ' + panelMap(findPanel()));
    lines = lines.concat(await applyAll(opt, post));
    var j = await fixUntilOk(opt, post, '맞춘 직후');
    if (j.some(function (x) { return /❌/.test(x); })) return { ok: false, lines: lines.concat(j) };
    // v39: 두 번째 임시저장은 뺌(본문은 메뉴 열기 전에 저장 확인됨, 매번 '변화 없음'으로 3초만 씀). 닫았다 다시 열어 실제 값 확인은 그대로
    var closed = await closePanel();
    pd(closed ? '메뉴 닫음(값 확인용)' : '⚠️ 메뉴가 안 닫힘');
    // 메뉴 다시 열어 실제 값 확인
    show('<div>⏳ 발행 메뉴 다시 열어 값 확인 중…</div>');
    if (!findPanel() && !(await openPanelOrAsk(show))) return { ok: false, lines: lines.concat(['❌ 발행 메뉴가 다시 안 열림']) };
    await sleep(800);
    j = await fixUntilOk(opt, post, '다시 연 메뉴');
    lines = lines.concat(j);
    if (j.some(function (x) { return /❌/.test(x); })) return { ok: false, lines: lines };
    var fb = finalBtn();
    if (!fb) return { ok: false, lines: lines.concat(['❌ 메뉴 안 초록 발행 단추 못 찾음']) };
    pd('발행 단추: ' + brief2(fb));
    // 5초 기다림(멈추기 가능)
    var stop = false;
    for (var sec = autoMode() ? 0 : 1; sec > 0 && !stop; sec--) {  // v28: 5초 → 3초, v39: 1초(무인 0초, 바로 앞 값 재확인은 그대로)
      show('<div>🚀 ' + sec + '초 뒤 ' + (opt.when ? '예약 발행' : '<b>지금 바로</b> 발행') + '합니다</div><div style="font-weight:400;font-size:3.3vw;margin-top:1vw">' + j.join('<br>') + '</div>' +
        '<button id="ms-stop" style="font:700 4.2vw sans-serif;padding:2.5vw 6vw;margin-top:2vw;border:0.5vw solid #c00;border-radius:1.5vw;background:#fff0f0;color:#c00;">멈추기</button>');
      var sb = document.getElementById('ms-stop'); if (sb) sb.onclick = function () { stop = true; };
      for (var t = 0; t < 10 && !stop; t++) { await sleep(100); if (!(box && box.isConnected)) stop = true; }
    }
    if (stop) return { ok: false, stopped: true, lines: lines.concat(['⏸ 멈춤 — 발행 안 함']) };
    if (!findPanel()) return { ok: false, lines: lines.concat(['❌ 발행 직전 메뉴가 닫힘 — 발행 안 함']) };
    var st2 = readState(), j2 = st2 ? judge(st2, opt, post) : ['❌ 메뉴 못 읽음'];
    if (j2.some(function (x) { return /❌/.test(x); })) return { ok: false, lines: lines.concat(['❌ 발행 직전 값이 바뀜 — 발행 안 함']).concat(j2) };
    fb = finalBtn() || fb;
    show('<div>⏳ 발행 중…</div>');
    var net = netHook(d.defaultView), clickT = Date.now();
    // v31: 발행 요청이 편집기 칸이 아닌 다른 칸(바깥 화면)에서 나갈 수 있어 모든 칸의 요청을 같은 기록에 모음(12/11 진단 '요청: 없음')
    allDocs().forEach(function (x) { try { var ww = x.defaultView; if (ww && ww !== d.defaultView && !ww.__msNet) { ww.__msNet = net; netHookInto(ww, net); } } catch (e) {} });
    // v25: 발행하면 블로그 화면으로 넘어가며 스크립트가 꺼짐(12/10) → 결과·새 글쓰기 주소를 미리 적어 둠. 다음 실행 때 글쓰기를 엶
    try {
      var fr0 = editorFrame(d);
      localStorage.setItem('msWriteUrl', fr0 ? newFrameUrl(fr0).replace(/[?&]msn=\d+/, '') : '');
      localStorage.setItem('msPubLast', new Date().toLocaleString() + ' ' + post.folder + ': 발행 누름 · ' + lines.filter(function (x) { return /예약|카테고리/.test(x); }).join(' / '));
      localStorage.setItem('msAfterPub', String(Date.now()));
    } catch (e) {}
    if (autoMode()) autoResult({ status: 'publishing', folder: post.folder, title: post.title, msg: '발행 누름(화면이 넘어가면 발행된 것)' });
    markPubDone(post, opt);  // v29: 발행 뒤 스크립트가 꺼져도 다음 목록에서 '발행함'으로 보이게 누르기 직전에 적어 둠
    try { fb.click(); } catch (e) { pd('발행 click 오류 ' + e.message); }
    var gone = false, okPop = false;
    for (var w = 0; w < 50 && !gone; w++) {
      await sleep(400);
      // 발행 뒤 확인 창(예약 발행할까요? 등)이 뜨면 '확인'
      if (!okPop) allDocs().forEach(function (x) {
        x.querySelectorAll('button').forEach(function (b) {
          if (okPop || b.closest('#ms-paste-box') || !vis(b) || !/^확인$/.test(txt(b))) return;
          var lay = b.closest('[role="dialog"], [class*="popup"], [class*="layer"], [class*="modal"]');
          if (lay && /발행|예약/.test(lay.textContent || '')) { okPop = true; pd('확인 창: ' + txt(lay).slice(0, 60)); try { b.click(); } catch (e) {} }
        });
      });
      gone = !d.isConnected || editorDoc() !== d || (!findPanel() && !d.querySelector('.se-content'));
      // v26: 글쓰기 칸(sandbox)에서는 네이버의 페이지 이동이 막혀 화면이 그대로일 수 있음 → 발행 요청이 성공했는지로 판단
      if (!gone && w > 4 && !findPanel()) { var pq = pubReq(net, clickT); if (pq) { gone = true; pd('발행 요청 확인: ' + pq); } }
      if (!gone && w > 8 && !findPanel()) { var ed = editorDoc(); gone = !ed || !titleOk(ed, post.title); }
    }
    pd('발행 뒤: 편집기 ' + (gone ? '사라짐(발행됨)' : '그대로') + ' 메뉴 ' + (findPanel() ? '열림' : '닫힘') + ' · 요청: ' + net.filter(function (r) { return r.t >= clickT; }).map(function (r) { return r.m + ' ' + String(r.u).replace(/^https?:\/\/[^/]+/, '').slice(0, 50) + ' ' + (r.s == null ? '…' : r.s); }).slice(0, 8).join(', '));
    if (!gone && !opt.when && !findPanel()) {  // v31: 지금 바로 발행은 블로그 글 목록으로 한 번 더 확인
      show('<div>⏳ 블로그 글 목록에서 발행됐는지 확인 중…</div>');
      if (await blogHasTitle(post.title)) { gone = true; pd('블로그 글 목록에 제목 있음 → 발행됨'); }
    }
    if (!gone) { unmarkPubDone(post.folder); if (PLAN_ON) queueSkip(post.folder, '발행을 눌렀는데 확인이 안 됨: 블로그 예약 글 목록을 먼저 확인'); return { ok: false, lines: lines.concat(['❌ 발행 단추를 눌렀는데 화면이 안 바뀜 — 블로그에서 확인해 주세요' + (opt.when ? '(예약 글은 글 목록 예약 칸)' : '')]) }; }
    lines.push('✅ 발행됨' + (opt.when ? '(예약 ' + opt.when.mo + '/' + opt.when.d + ' ' + pad2(opt.when.h) + ':' + pad2(opt.when.m) + ')' : '(바로)'));
    try { localStorage.setItem('msPubLast', new Date().toLocaleString() + ' ' + post.folder + ': ' + lines.join(' / ')); } catch (e) {}
    return { ok: true, lines: lines };
  }

  // ---------- v13: 글 고를 때 함께 받는 칸(카테고리·예약·관련 글) ----------
  var FIRST_DAY = dayNum(2026, 11, 10);  // 저장소 첫 글 폴더(261113)보다 조금 앞
  var ctx = { cats: [], mine: [], pop: [], catErr: '', listErr: '' };
  function unhtml(s) { var t = document.createElement('textarea'); t.innerHTML = s; return t.value; }
  async function loadCtx(id) {
    id = id || 'minsoaa';
    var jobs = [];
    jobs.push(fetch('https://m.blog.naver.com/api/blogs/' + id + '/category-list', { credentials: 'include' }).then(function (r) { return r.json(); }).then(function (j) {
      ctx.cats = (j.result && j.result.mylogCategoryList || []).filter(function (c) { return !c.divisionLine; }).map(function (c) { return { no: String(c.categoryNo), name: c.categoryName, parent: c.parentCategoryNo, cnt: c.postCnt }; });
    }).catch(function (e) { ctx.catErr = String(e && e.message || e); }));
    // v33: 인기 글 목록(data/popular_posts.tsv, 조회수 순) — 관련 글이 없을 때 내부 순환용 링크
    jobs.push(fetch(RAW + 'data/popular_posts.tsv?t=' + Date.now()).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      ctx.pop = String(t || '').split('\n').slice(1).map(function (l) { var c = l.split('\t'); return { blog: c[0], no: c[1], views: +c[2] || 0, title: c[3] || '' }; })
        .filter(function (x) { return x.blog === id && /^\d{9,}$/.test(x.no); }).sort(function (a, b) { return b.views - a.views; });
    }).catch(function () { ctx.pop = []; }));
    // v53: 최근 150편 → 저장소의 가장 오래된 글 날짜까지 전부(옛 글을 다 보여 주므로 그때 올린 글도 알아야 '올린 글'로 걸러짐)
    var page = async function (p) {
      for (var k = 0; k < 2; k++) {
        try {
          var t = await (await fetch('/PostTitleListAsync.naver?blogId=' + id + '&viewdate=&currentPage=' + p + '&categoryNo=0&parentCategoryNo=0&countPerPage=30', { credentials: 'include' })).text();
          return (JSON.parse(t.replace(/\\'/g, "'")).postList || []).map(function (x) {
            return { no: x.logNo, title: unhtml(decodeURIComponent(String(x.title).replace(/\+/g, ' '))), cat: String(x.categoryNo), date: x.addDate };
          });
        } catch (e) { if (k) { ctx.listErr = String(e && e.message || e); return []; } await sleep(500); }
      }
    };
    jobs.push((async function () {
      for (var p = 1; p <= 60; p += 5) {
        var got = await Promise.all([p, p + 1, p + 2, p + 3, p + 4].map(page)), known = {}, fresh = 0;
        ctx.mine.forEach(function (x) { known[x.no] = 1; });
        got.forEach(function (l) { l.forEach(function (x) { if (!known[x.no]) { known[x.no] = 1; fresh++; ctx.mine.push(x); } }); });  // 끝을 넘으면 마지막 쪽이 되풀이됨
        var tail = got[4][got[4].length - 1];
        if (AUTO || !fresh || !tail || blogDay(tail.date) < FIRST_DAY) break;
      }
      ctx.listDone = true;
    })());
    await Promise.all(jobs);
    var seen = {};
    ctx.mine = ctx.mine.filter(function (x) { if (seen[x.no]) return false; seen[x.no] = 1; return true; });
    ctx.id = id;
  }
  var gramMemo = {};  // v53: 글 수백 편 × 블로그 글 수백 편을 비교하므로 한 번 센 제목은 기억(돌려준 값은 고치지 않음)
  function grams(s) {
    if (gramMemo[s]) return gramMemo[s];
    var q = nz(s).replace(/[^가-힣A-Za-z0-9]/g, ''), g = {};
    for (var i = 0; i < q.length - 1; i++) g[q.substr(i, 2)] = 1;
    return (gramMemo[s] = g);
  }
  var STOPG = { '노선': 1, '철도': 1, '국가': 1, '가철': 1, '5차': 1, '차국': 1, '계획': 1, '공개': 1, '정리': 1 };
  function related(post) {
    var tg = grams(post.title), tn = nz(post.title);
    return ctx.mine.filter(function (x) { return nz(x.title) !== tn; }).map(function (x) {
      var g = grams(x.title), s = 0, xt = nz(x.title);
      Object.keys(tg).forEach(function (k) { if (g[k] && !STOPG[k]) s += 1; });
      post.tags.slice(0, 15).forEach(function (t, i) { if (t.length >= 2 && xt.indexOf(nz(t)) >= 0) s += i < 5 ? 4 : 2; });
      return { x: x, s: s };
    }).filter(function (r) { return r.s >= 4; }).sort(function (a, b) { return b.s - a.s; });
  }
  // v55 12/31 민국: 함께 읽을 글 고르기. 전에는 제목의 두 글자 조각이 겹치는 수를 세어, 고양신사선 글에 배달 오토바이 글이 붙었음(둘 다 '법에 있었습니다'로 끝나서)
  // 글감 이름(태그)이 예전 글의 제목·태그에 있는지로 고름. 흔한 말일수록 점수가 낮고(재건축·동탄), 드문 이름일수록 높음(고양신사선)
  var REL_STOP = /^(부동산|아파트|재건축|재개발|재개발재건축|정비사업|철도|지하철|노선|신규노선|광역철도|교통|교통호재|서울교통|경기도|경기남부|경기남부교통|수도권|서울|개통|개통시기|착공|준공|완공|입주|입주시기|사업시행인가|관리처분인가|조합설립인가|분양|일반분양|분담금|위치|노선도|발표|확정|고시|국토부|국토교통부|서울시|내집마련|부동산공부|투자|호재|총정리|정리|최신)$/;
  var REL_TAIL = /(재개발|재건축|개통시기|개통|착공|준공|완공|입주시기|입주|분양가|일반분양|분양|분담금|노선도|노선|위치|아파트|부동산|교통|확정|고시|계획|연장|이전|현황|일정|시기|전망|정리|시간표|요금)+$/;
  var REL_AREA = ['동탄', '수원', '용인', '판교', '분당', '성남', '화성', '병점', '평택', '오산', '광교', '기흥', '수지', '처인', '안양', '평촌', '과천', '의왕', '군포', '산본', '안산', '시흥', '광명', '하남', '위례', '미사', '김포', '고양', '일산', '파주', '운정', '인천', '세종', '안성', '이천', '여주', '구리', '남양주', '의정부', '부천', '강남', '서초', '반포', '잠원', '송파', '잠실', '강동', '고덕', '천호', '둔촌', '목동', '신정', '여의도', '영등포', '노량진', '흑석', '용산', '한남', '성수', '압구정', '청담', '삼성동', '대치', '개포', '일원', '수서', '마포', '상암', '은평', '수색', '연신내', '서대문', '북아현', '신촌', '종로', '청량리', '이문', '중랑', '중화', '면목', '망우', '노원', '상계', '중계', '하계', '도봉', '창동', '강북', '미아', '길음', '장위', '관악', '신림', '난곡', '봉천', '구로', '금천', '가산', '독산', '시흥동', '강서', '마곡', '방화', '광진', '자양', '건대', '마천', '거여', '문정', '방배', '사당', '이수'];
  var relMemo = {};
  function relKey(s) { return relMemo[s] || (relMemo[s] = nz(s).replace(/[^가-힣A-Za-z0-9]/g, '').toUpperCase()); }
  function relNames(tags) {  // 태그 → 이름(꼬리말을 뗀 것도). [{ k 이름, w 앞쪽 태그일수록 큼 }]
    var out = {}, add = function (k, w) { if (k.length >= 2 && !REL_STOP.test(k) && REL_AREA.indexOf(k) < 0 && !/^\d+$/.test(k) && !(out[k] >= w)) out[k] = w; };
    tags.slice(0, 15).forEach(function (t, i) { var k = relKey(t), w = i < 5 ? 1 : 0.6, c = k.replace(REL_TAIL, ''); add(k, w); if (c !== k && c.length >= 3) add(c, w * 0.9); });
    return Object.keys(out).map(function (k) { return { k: k, w: out[k] }; });
  }
  function relAreas(s) { s = s.replace(/이대목동/g, ''); return REL_AREA.filter(function (a) { return s.indexOf(a) >= 0; }); }
  function relPicks(post) {
    var tn = relKey(post.title), names = relNames(post.tags), tagText = {}, N = ctx.mine.length || 1;
    if (pubHits && postsCache) postsCache.forEach(function (p) { var q = pubHits[p.folder]; if (q) tagText[q.x.no] = p.tags; });
    var cand = ctx.mine.map(function (x) { var t = relKey(x.title); return { x: x, t: t, a: relAreas(t), g: (tagText[x.no] || []).map(relKey) }; });
    var idf = function (f) { var n = cand.filter(f).length; return n ? Math.log(1 + N / n) : 0; };
    names.forEach(function (m) {
      m.on = function (c) { return c.t.indexOf(m.k) >= 0 ? 1 : c.g.some(function (g) { return g === m.k || (m.k.length >= 3 && g.indexOf(m.k) >= 0); }) ? 0.6 : 0; };
      m.f = idf(m.on); m.b = tn.indexOf(m.k) >= 0 ? 1.6 : 1;  // 이 글 제목에도 나온 이름이 주인공
    });
    // 지역은 제목에 나온 곳만. 제목에 없으면 앞쪽 태그의 지역
    var mainA = relAreas(tn); if (!mainA.length) mainA = relAreas(post.tags.slice(0, 5).map(relKey).join(' '));
    var areas = mainA.map(function (a) { return { k: a, f: idf(function (c) { return c.a.indexOf(a) >= 0; }) }; });
    var views = {}; ctx.pop.forEach(function (v) { views[v.no] = v.views; });
    return cand.filter(function (c) { return c.t !== tn && titleSim(post.title, c.x.title) < 0.6; }).map(function (c) {
      var hit = names.map(function (m) { return { k: m.k, v: m.on(c) * m.f * m.w * m.b }; }).filter(function (h) { return h.v > 0; }).sort(function (a, b) { return b.v - a.v; });
      // 같은 이름의 긴 말·짧은 말(신분당선연장 / 신분당선)은 한 번만 셈
      var used = [], s = 0;
      hit.forEach(function (h) { if (used.some(function (u) { return u.indexOf(h.k) >= 0 || h.k.indexOf(u) >= 0; })) return; s += h.v / (1 + used.length * 0.5); used.push(h.k); });
      var ar = areas.filter(function (a) { return c.a.indexOf(a.k) >= 0; });
      var as = ar.reduce(function (m, a) { return Math.max(m, a.f * 0.8); }, 0);
      if (!s && !as) return null;
      var days = Math.max(0, todayNum() - blogDay(c.x.date));
      var k = (days <= 45 ? 1 : days <= 120 ? 0.9 : 0.8) * (1 + Math.min(0.15, (views[c.x.no] || 0) / 60000));
      return { x: c.x, s: Math.round((s + as) * k * 10) / 10, why: used[0] || ar[0].k };
    }).filter(function (r) { return r && r.s >= 2; }).sort(function (a, b) { return b.s - a.s; });
  }
  // v33 민국 12/11: 관련 글이 없어도 '함께 읽으면'에는 늘 링크(내부 순환). 1순위 조회수 높은 글(popular_posts.tsv), 없으면 이 블로그 최근 글
  // v55: 겹치는 이름이 없으면 같은 카테고리 글(조회수 높은 것 → 최근 것)부터
  function relOrPopular(post, rel, cat) {
    if (rel.length) return rel;
    var tn = nz(post.title), no = cat ? catNo(cat) : '', byNo = {}, out = [], seen = {};
    ctx.mine.forEach(function (x) { byNo[x.no] = x; });
    var add = function (x, s) { if (seen[x.no] || nz(x.title) === tn || titleSim(post.title, x.title) >= 0.6) return; seen[x.no] = 1; out.push({ x: x, s: s, pop: true }); };
    var pop = ctx.pop.map(function (v) { return { x: byNo[v.no] || { no: v.no, title: v.title, cat: '' }, s: '조회 ' + v.views }; });
    if (no) { pop.forEach(function (v) { if (v.x.cat === no) add(v.x, v.s); }); ctx.mine.forEach(function (x) { if (out.length < 6 && x.cat === no) add(x, '같은 카테고리'); }); }
    pop.forEach(function (v) { add(v.x, v.s); });
    ctx.mine.slice(0, 12).forEach(function (x) { add(x, '최근 글'); });
    return out.slice(0, 6);
  }
  var CAT_KW = [
    [/세금|대출|DSR|취득세|양도세|보유세|종부세|규제|정책|청약|LTV|토지거래허가|전세대출/, ['정책 대출 세금', '규제']],
    [/내집마련|갈아타기|매수\s*후기|실전/, ['내집마련 실전기']],
    [/거래량|미분양|금리|시장|신호|가격\s*추이|매매가|전세가|입주\s*물량/, ['시장 신호 읽기', '거래']],
    [/재개발/, ['재개발', '재개발재건축']], [/재건축/, ['재건축', '재개발재건축']], [/호선|환승센터|[가-힣]선\s*(연장|재공고|개통|착공)|지하철|철도|노선|역\b|GTX|트램|버스/, ['서울교통']]
  ];
  function guessCat(post, rel) {
    var leaf = ctx.cats.filter(function (c) { return c.parent != null; });
    var pool = leaf.length ? leaf : ctx.cats;
    var byNo = {}; pool.forEach(function (c) { byNo[c.no] = c; });
    var w = {};
    rel.slice(0, 6).forEach(function (r) { if (byNo[r.x.cat]) w[r.x.cat] = (w[r.x.cat] || 0) + r.s; });
    var best = Object.keys(w).sort(function (a, b) { return w[b] - w[a]; })[0];
    var why = '';
    if (best) why = '비슷한 예전 글 ' + rel.slice(0, 6).filter(function (r) { return r.x.cat === best; }).length + '편';
    var kw = '';
    for (var i = 0; i < CAT_KW.length; i++) if (CAT_KW[i][0].test(post.title)) { var nm = CAT_KW[i][1].map(function (n) { return (pool.filter(function (c) { return ncat(c.name) === ncat(n); })[0] || {}).name; }).filter(Boolean)[0]; if (nm) { kw = nm; break; } }
    // 제목에 세금·대출·시장 같은 뚜렷한 낱말이 있으면 그것을, 아니면 비슷한 글의 카테고리를
    if (kw && kw !== (byNo[best] || {}).name && /정책|내집|시장|재개발|재건축|거래|규제|서울교통/.test(kw)) return { name: kw, why: '제목 낱말' };
    if (best) return { name: byNo[best].name, why: why };
    if (kw) return { name: kw, why: '제목 낱말' };
    var big = pool.slice().sort(function (a, b) { return (b.cnt || 0) - (a.cnt || 0); })[0];
    return big ? { name: big.name, why: '가장 많이 쓴 칸' } : { name: '', why: '' };
  }
  function optKey() { var i = (blogId() || '').toLowerCase(); return i && i !== 'minsoaa' ? 'msPubOpts_' + i : 'msPubOpts'; }  // v30: 예약 시각은 블로그마다 따로 기억
  function nextAt(hm) {
    var p = String(hm || '07:30').split(':'), h = +p[0] || 0, m = Math.floor((+p[1] || 0) / 10) * 10, now = new Date();  // 네이버 예약은 10분 단위
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    if (t.getTime() < now.getTime() + 15 * 60000) t.setDate(t.getDate() + 1);  // 15분 안쪽이면 다음 날
    return t;
  }
  function ymd(t) { return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); }
  var IN = 'font:400 3.8vw sans-serif;padding:1.5vw;border:0.3vw solid #111;border-radius:1vw;box-sizing:border-box;';
  function showOptions(post0, back) {
    var last = {}; try { last = JSON.parse(localStorage.getItem(optKey()) || localStorage.getItem('msPubOpts') || '{}'); } catch (e) {}
    var post = makePost(post0.folder, post0.src, {});
    var rel = related(post);
    var gc = guessCat(post, rel);
    rel = relOrPopular(post, relPicks(post), gc.name);
    var t = nextAt(last.hm || '07:30');
    var catNames = ctx.cats.map(function (c) { return { n: c.name, sub: c.parent != null }; });
    if (!catNames.length) catNames = [{ n: gc.name || '지역 단지 분석', sub: true }];
    var h = '<div>' + post.title.replace(/</g, '&lt;') + '</div><div style="font-weight:400;font-size:3vw;color:#555">' + post.folder + ' · 사진 ' + post.imgs + '장 · 태그 ' + post.tags.length + '개</div>';
    h += '<div style="margin-top:2.5vw">카테고리 <span style="font-weight:400;font-size:3vw;color:#888">(' + (gc.why || '목록 못 읽음 ' + ctx.catErr) + ')</span></div><select id="ms-cat" style="' + IN + 'width:100%">' +
      catNames.map(function (c) { return '<option' + (c.n === gc.name ? ' selected' : '') + '>' + (c.sub ? 'ㄴ ' : '') + c.n.replace(/</g, '&lt;') + '</option>'; }).join('') + '</select>';
    if (post0.pub && post0.pub.on) h += '<div style="font-weight:400;font-size:3.2vw;color:#c00;margin-top:1.5vw">⚠️ 이미 발행한 글로 보입니다(' + post0.pub.label + '). 다시 올리면 같은 글이 두 번 올라갑니다.</div>';
    // v29: 발행 시간 = '예약' 또는 '지금 바로'(네이버 발행 메뉴의 '현재'). 실수로 바로 올라가지 않게 열 때마다 예약이 기본
    var RB = 'font:700 3.8vw sans-serif;padding:2vw 3vw;margin:1vw 2vw 1vw 0;border:0.4vw solid #111;border-radius:1.5vw;';
    h += '<div style="margin-top:2.5vw">발행 시간</div>' +
      '<button id="ms-mode-rsv" style="' + RB + '">⏰ 예약</button><button id="ms-mode-now" style="' + RB + '">⚡ 지금 바로 발행</button>' +
      '<input type="checkbox" id="ms-rsv" checked style="display:none">' +
      '<div id="ms-rsvbox">' +
      '<input type="date" id="ms-date" value="' + ymd(t) + '" style="' + IN + 'width:40vw"> ' + '<select id="ms-hh" style="' + IN + 'width:17vw">' + Array.from({ length: 24 }, function (_, i) { return '<option' + (i === t.getHours() ? ' selected' : '') + '>' + pad2(i) + '</option>'; }).join('') + '</select> : ' +
      '<select id="ms-mm" style="' + IN + 'width:17vw">' + [0, 10, 20, 30, 40, 50].map(function (m) { return '<option' + (m === t.getMinutes() ? ' selected' : '') + '>' + pad2(m) + '</option>'; }).join('') + '</select>' +
      (last.at ? '<div style="font-weight:400;font-size:3vw;color:#888">지난 예약: ' + last.at + '</div>' : '') + '</div>' +
      '<div id="ms-nowbox" style="display:none;font-weight:400;font-size:3.3vw;color:#c00">시작을 누르면 저장 뒤 발행 메뉴에서 \'현재\'를 골라 <b>누르는 그 시각에 바로</b> 올립니다.</div>';
    h += '<div style="margin-top:2.5vw">함께 읽으면 좋은 글</div>';
    if (!post.hasRelLine) h += '<div style="font-weight:400;font-size:3vw;color:#b35c00">원고에 \'함께 읽으면 좋은 글입니다.\' 줄이 없어 링크를 넣지 않습니다.</div>';
    else {
      h += '<select id="ms-rel" style="' + IN + 'width:100%">' + rel.slice(0, 6).map(function (r, i) { return '<option value="' + r.x.no + '"' + (i ? '' : ' selected') + '>' + r.x.title.replace(/</g, '&lt;').slice(0, 40) + ' (' + (r.why || r.s) + ')</option>'; }).join('') +
        '<option value="">넣지 않음</option></select><input id="ms-relno" placeholder="직접: 글 주소나 번호" style="' + IN + 'width:100%;margin-top:1vw">' +
        (!rel.length ? '<div style="font-weight:400;font-size:3vw;color:#888">겹치는 예전 글을 못 찾음' + (ctx.listErr ? '(' + ctx.listErr + ')' : '') + '</div>'
          : rel[0].pop ? '<div style="font-weight:400;font-size:3vw;color:#888">같은 이름이 나오는 예전 글이 없어 ' + (/조회/.test(rel[0].s) ? '조회수 높은 글' : rel[0].s) + '로 넣습니다</div>' : '');
    }
    h += '<div style="margin-top:2.5vw;font-weight:400;font-size:3.4vw"><label><input type="checkbox" style="width:5vw;height:5vw;vertical-align:middle" id="ms-strip"' + (last.keepTags ? '' : ' checked') + '> 본문 끝 #태그는 빼고 태그 칸에만 넣기</label><br>' +
      '<label><input type="checkbox" style="width:5vw;height:5vw;vertical-align:middle" id="ms-pub"' + (last.noPub ? '' : ' checked') + '> 저장 뒤 발행 메뉴까지 채우기</label><br><label><input type="checkbox" style="width:5vw;height:5vw;vertical-align:middle" id="ms-auto"' + (last.noAuto ? '' : ' checked') + '> 발행 단추까지 자동(전부 ✅일 때만) → 새 글쓰기</label></div>';
    h += '<button id="ms-go" style="font:700 4.2vw sans-serif;padding:2.5vw 5vw;margin-top:3vw;margin-right:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#e5f8cd;">시작</button>' +
      '<button id="ms-back" style="font:700 4vw sans-serif;padding:2vw 4vw;border:0.4vw solid #111;border-radius:1.5vw;background:#eee;">목록</button>';
    say(h);
    document.getElementById('ms-back').onclick = back;
    var setMode = function (now) {
      document.getElementById('ms-rsv').checked = !now;
      document.getElementById('ms-rsvbox').style.display = now ? 'none' : 'block';
      document.getElementById('ms-nowbox').style.display = now ? 'block' : 'none';
      document.getElementById('ms-mode-rsv').style.background = now ? '#fff' : '#e5f8cd';
      document.getElementById('ms-mode-now').style.background = now ? '#ffe3dc' : '#fff';
      document.getElementById('ms-go').textContent = now ? '시작(바로 발행)' : '시작';
    };
    document.getElementById('ms-mode-rsv').onclick = function () { setMode(false); };
    document.getElementById('ms-mode-now').onclick = function () { setMode(true); };
    setMode(false);
    document.getElementById('ms-go').onclick = function () {
      var cat = ncat(document.getElementById('ms-cat').value).replace(/^ㄴ/, '');
      cat = (catNames.filter(function (c) { return ncat(c.n) === cat; })[0] || {}).n || document.getElementById('ms-cat').value.replace(/^ㄴ\s*/, '');
      var rsv = document.getElementById('ms-rsv').checked, dv = document.getElementById('ms-date').value, tv = document.getElementById('ms-hh').value + ':' + document.getElementById('ms-mm').value;
      var when = null;
      if (rsv && dv && tv) { var dp = dv.split('-'), tp = tv.split(':'); when = { y: +dp[0], mo: +dp[1], d: +dp[2], h: +tp[0], m: +tp[1] }; }
      var relUrl = '';
      var rs = document.getElementById('ms-rel'), rn = document.getElementById('ms-relno');
      var manual = rn && rn.value.trim();
      var no = manual ? ((manual.match(/(\d{9,})/) || [])[1] || '') : (rs ? rs.value : '');
      if (manual && /^https?:\/\//.test(manual) && !no) relUrl = manual;
      else if (no) relUrl = 'https://m.blog.naver.com/' + (ctx.id || 'minsoaa') + '/' + no;
      var opt = { cat: cat, when: when, now: !rsv, relUrl: relUrl, stripTags: document.getElementById('ms-strip').checked, publish: document.getElementById('ms-pub').checked };
      opt.auto = opt.publish && !!(document.getElementById('ms-auto') || {}).checked;
      opt.tagField = opt.publish;
      if (!opt.publish) opt.stripTags = false;  // 발행 메뉴를 안 채우면 본문 태그는 그대로(손으로 옮길 수 있게)
      try { localStorage.setItem(optKey(), JSON.stringify({ hm: tv || last.hm, now: !rsv, keepTags: !opt.stripTags, noPub: !opt.publish, noAuto: !opt.auto, at: when ? when.mo + '/' + when.d + ' ' + tv + ' (' + post.folder + ')' : last.at })); } catch (e) {}
      var p = makePost(post.folder, post.src, opt);
      copyNow(p.html, p.plain);
      run(p, opt);
    };
  }

  // ---------- 실행 ----------
  async function run(post, opt) {
    opt = opt || {};
    var step = '편집기 찾기';
    var log = [];
    var T0 = Date.now(), tLast = T0, times = [];
    var tick = function (lb) { var n = Date.now(); times.push(lb + ' ' + ((n - tLast) / 1000).toFixed(1)); tLast = n; };  // v39: 단계별 걸린 초
    stallWatch(function () { return { folder: post.folder, step: step, log: log, times: times.join(' · ') }; });  // v44
    try {
      say('⏳ 편집기 찾는 중…');
      var d = null;
      for (var i = 0; i < 40 && !d; i++) { d = editorDoc(); if (!d) await sleep(500); }
      if (!d) throw new Error('네이버 글쓰기 화면이 아닙니다. 글쓰기 화면에서 실행해 주세요');
      step = '팝업 닫기'; await closePopups(d);
      log.push(apiInfo());
      if (autoMode()) { step = '빈 편집기 확인'; d = await ensureBlank(d, post, log); }  // v41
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
      if (!how2 && post.card) {
        await sleep(500);
        step = '본문 넣기(관련 글 카드)'; say('⏳ 본문·사진 ' + post.imgs + '장 넣는 중…');
        how2 = await bodyWithCard(d, post, how1, log, res);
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
      tick('제목·본문');
      step = '사진 올라가기 기다림'; say('⏳ 사진 올라가기 기다리는 중…'); await waitImages(d); await sleep(800);
      if (!how1) { step = '제목 넣기'; say('⏳ 제목 넣는 중…'); how1 = await putTitle(d, post.title, log); }
      if (!bodyHas(d, post.plain, { t: 0, c: 0 })) throw new Error('제목을 넣는 사이 본문이 사라졌습니다');
      if (post.card || post.relDone) {  // v32: 카드 옆 주소 글자 지우기
        var rl = post.card ? post.card.url : '';
        var su = '';
        try { su = await stripUrlText(d, rl, log); } catch (e) { log.push('주소 지우기 오류:' + e.message); }
        if (su) res.card = (res.card && !/❌ 제목 카드 안 됨/.test(res.card) ? res.card + ' · ' : '✅ 관련 글 제목 카드 · ') + su;
      }
      // 대표 지정: 올린 사진(없으면 00.jpg·첫 사진)
      step = '대표 사진 지정'; say('⏳ 대표 사진 지정 중…');
      var repImg = res.img;
      if (!repImg && post.repIdx >= 0) {
        // v16: 통째 붙인 사진은 네이버가 스스로 다시 올림 → 대표 사진(몇 번째)이 네이버 주소가 될 때까지 기다림(v18: A안이 있으면 8초만)
        var rwMax = REP_REPLACE && post.rep ? 2 : 120;  // v39: 8초→1초(네이버는 깃허브 사진을 스스로 다시 올리지 않음, 교체가 본 작업)
        for (var rw = 0; rw < rwMax; rw++) {
          repImg = contentImgs(d).filter(function (x) { return !x.closest('[class*="oglink"]'); })[post.repIdx] || null;
          if (repImg && hostOf(imgSrc(repImg)) === '네이버') break;
          if (rw % 4 === 0) say('⏳ 대표 사진이 네이버에 올라가길 기다리는 중… (' + Math.round(rw / 2) + '초, 지금 ' + (repImg ? hostOf(imgSrc(repImg)) : '없음') + ')');
          await sleep(500);
        }
        if (repImg && hostOf(imgSrc(repImg)) !== '네이버' && REP_REPLACE && post.rep) {
          step = '대표 사진 교체'; say('⏳ 대표 사진을 네이버 사진으로 교체하는 중…');
          var rp = null, repEl = repImg;
          try { rp = await replaceRep(d, repImg, post.repIdx, repFile(post), log); } catch (e) { log.push('교체 오류:' + e.message); }
          if (!rp) {
            say('⏳ 교체가 안 돼 사진 자리에 00.jpg를 직접 올리는 중…');
            // v38: 순번으로 다시 찾으면 다른 사진을 지울 수 있음 → 처음 잡은 그 사진이 남아 있을 때만
            if (repEl && repEl.isConnected) { try { rp = await uploadInPlace(d, repEl, post.repIdx, repFile(post), log); } catch (e) { log.push('제자리 오류:' + e.message); } }
            else log.push('제자리: 대표 사진 칸이 사라져 건너뜀');
          }
          if (rp) { repImg = rp.img; res.order = rp.added ? '❌ 사진이 하나 더 생김(첫 사진 확인)' : '✅ 사진 자리 맞음'; }
          res.up = rp ? '✅ 대표 사진 네이버 사진으로(' + rp.how + ')' : null;
        }
        if (!res.up) res.up = repImg && hostOf(imgSrc(repImg)) === '네이버' ? '✅ 대표 사진 네이버 주소' : '❌ 대표 사진 아직 ' + (repImg ? hostOf(imgSrc(repImg)) : '없음') + ' → 대표는 손으로';
      }
      if (!repImg) { var ci = contentImgs(d); repImg = ci.filter(function (x) { return REP_RE.test(imgSrc(x)); })[0] || ci[0] || null; }
      // v39: 사라졌으면 첫 사진으로 바꾸지 않음(대표가 가운데 있는 글에서 엉뚱한 사진이 대표가 됨). 사진 수가 그대로일 때만 같은 순번
      if (repImg && !repImg.isConnected) repImg = (post.repIdx >= 0 && realImgs(d).length >= post.imgs) ? realImgs(d)[post.repIdx] || null : null;
      res.rep = await setRep(d, repImg ? compOf(repImg) : null, log);
      tick('대표 사진');
      var nNow = contentImgs(d).filter(function (x) { return !x.closest('[class*="oglink"]'); }).length;  // v38: 사진이 빠졌으면 알림
      if (post.imgs && nNow < post.imgs) res.order = '❌ 사진 ' + post.imgs + '장 중 ' + nNow + '장만 있음(빠진 사진 손으로 넣어 주세요' + (post.repIdx > 0 ? ', ' + (post.repIdx + 1) + '번째 대표 사진 자리 먼저' : '') + ')';
      // v39: 발행 전 관문 — 카드·주소 글자·대표 사진·사진 장수를 다시 보고 2번까지 고침. 남은 ❌가 있으면 자동 발행 안 함
      step = '발행 전 검사'; say('⏳ 발행 전 검사(링크 카드·대표 사진) 중…');
      var G = { ok: true, lines: [] };
      try { G = await guard(d, post, repImg, log); } catch (e) { G = { ok: false, lines: ['❌ 발행 전 검사 오류: ' + e.message] }; }
      if (G.rep) repImg = G.rep;
      res.guard = G.lines.join(' · ');
      tick('검사');
      var imgLine = [res.up, res.order, res.rep, res.card, res.guard, hlDiag(d, post), imgDiag(d, repImg)].filter(Boolean).join(' · ');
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
      tick('임시저장');
      var nImg = d.querySelectorAll('.se-content img').length;
      var info = post.title + '<br>사진 ' + nImg + '/' + post.imgs + '장 · 제목 ' + how1 + ' · 본문 ' + how2 + ' · 저장수 ' + c0 + '→' + saveCount() +
        '<br><span style="color:' + (imgAllOk ? '#888' : '#c00') + ';font-size:3vw">' + imgLine + '</span>';
      if (!saved && autoMode()) throw new Error('자동 임시저장 확인 안 됨(무인 모드)');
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
          if (!(box && box.isConnected)) return;  // 닫기 = 조용히 멈춤(빈 상자·오류 상자 안 띄움)
          var c3 = saveCount(), s3 = saveStamp();
          if ((c2 != null && c3 != null && c3 > c2) || (s3 && s3 !== s2) || savedToast()) okd = true;
        }
        lowBox(false);
        if (!okd) throw new Error('3분 동안 저장이 확인되지 않았습니다');
        info += ' · 저장 직접';
      }
      var published = '', own0 = ownFrame(), pubFr = own0 || editorFrame(d), pubFrUrl = own0 && own0._msUrl ? own0._msUrl + (own0._msUrl.indexOf('?') >= 0 ? '&' : '?') + 'msn=' + Date.now() : pubFr ? newFrameUrl(pubFr) : '';
      if (opt.publish) {
        // v14: 새 글쓰기로 넘어가지 않고, 민국이 '발행'을 누르면 메뉴를 맞춥니다. 최종 '발행'은 민국이 누름
        step = '발행 메뉴 준비'; lowBox(true);
        for (var sw0 = 0; sw0 < 15; sw0++) { if (!allDocs().some(function (x) { return /저장\s*중/.test(txt(x.body).slice(0, 3000)); })) break; await sleep(200); }
        var extra = [opt.relUrl ? (post.relDone ? (post.rep && post.rep.card ? '' : '관련 글 주소 넣음') : '❌ \'함께 읽으면\' 줄 없어 링크 못 넣음') : '', post.tagsStripped ? '본문 끝 태그 뺌' : ''].filter(Boolean);
        var diagTxt = function () { return VER + ' ' + post.folder + '\n⏱ ' + times.join(' · ') + ' · 합계 ' + ((Date.now() - T0) / 1000).toFixed(0) + '초\n' + pubDiag.join('\n') + '\n' + log.join(' / '); };
        var foot = function () {
          return '<div style="font-weight:400;font-size:3vw;color:#888;margin-top:1vw">' + extra.concat([info]).join(' · ') + '</div>' +
            '<button id="ms-diag" style="font:700 3.6vw sans-serif;padding:2vw 3vw;margin-top:2vw;margin-right:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#fff;">진단 복사</button>' +
            (post.tagsStripped ? '<button id="ms-tags" style="font:700 3.6vw sans-serif;padding:2vw 3vw;margin-top:2vw;margin-right:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#fff;">태그 복사</button>' : '') + closeBtn();
        };
        var cp = function (id, tf) { var b = document.getElementById(id); if (b) b.onclick = function () { try { navigator.clipboard.writeText(tf()).then(function () { b.textContent = '복사됨 ✅'; }, function () { b.textContent = '복사 실패'; }); } catch (e) { b.textContent = '복사 실패'; } }; };
        var show = function (html) {
          say(html + foot()); bindClose(); lowBox(true);
          cp('ms-diag', diagTxt); cp('ms-tags', function () { return post.tags.map(function (t) { return '#' + t; }).join(' '); });
          try { localStorage.setItem('msPubDiag', diagTxt()); } catch (e) {}
        };
        if (opt.auto && !G.ok) {  // v39: 관문 ❌ = 자동 발행 안 함(임시저장은 됨)
          var gmsg = G.lines.filter(function (x) { return /❌/.test(x); });
          if (autoMode()) { queueSkip(post.folder, gmsg.join(' / ')); autoResult({ status: 'skip', folder: post.folder, title: post.title, step: '발행 전 검사', msg: '임시저장만 함 · ' + gmsg.join(' / '), diag: diagTxt() }); }
          show('<div style="color:#c00">⛔ 발행 전 검사에 걸려 자동 발행 안 함 (임시저장은 됨)</div>' +
            '<div style="font-weight:400;font-size:3.3vw;margin-top:1.5vw">' + gmsg.map(function (x) { return String(x).replace(/</g, '&lt;'); }).join('<br>') +
            '<br>❌ 칸만 손으로 고치고 초록 <b>발행</b>을 직접 눌러 주세요.</div>');
          if (QUEUE_LOOP) { await sleep(1500); start(true); }  // 사파리 대기열: 이 글은 건너뛰고 다음 글
          return;
        }
        if (opt.auto) {
          tick('발행 전');
          var ap = await autoPublish(opt, post, show, d);
          if (!ap.ok && autoMode()) { autoResult({ status: 'fail', folder: post.folder, title: post.title, step: '자동 발행', msg: ap.lines.join(' / '), diag: diagTxt() }); QUEUE_LOOP = false; }
          if (!ap.ok) {
            show('<div style="color:#c00">' + (ap.stopped ? '⏸ 멈췄습니다 — 발행은 직접 눌러 주세요' : '⚠️ 자동 발행 안 함 — ❌ 칸을 손으로 맞추고 초록 <b>발행</b>을 직접 눌러 주세요') + '</div>' +
              '<div style="font-weight:400;font-size:3.3vw;margin-top:1.5vw">' + ap.lines.map(function (x) { return String(x).replace(/</g, '&lt;'); }).join('<br>') + '</div>');
            return;
          }
          published = ap.lines.filter(function (x) { return /✅ 발행됨/.test(x); })[0] || '✅ 발행됨';
          info += ' · ' + published;
          lowBox(false);
          tick('발행');
          if (autoMode()) autoResult({ status: 'ok', folder: post.folder, title: post.title, msg: published + ' · ⏱ ' + ((Date.now() - T0) / 1000).toFixed(0) + '초' });
          if (AUTO) { say('✅ 무인 발행: ' + post.title.replace(/</g, '&lt;') + '<br>' + published); return; }  // Scriptable이 다음 글을 새 화면으로 엶
        } else {
        var pr = await publishPrep(opt, post, show);
        var pbad = pr.some(function (x) { return /❌/.test(x); });
        show((pbad ? '<div style="color:#b35c00">⚠️ 일부는 손으로 맞춰 주세요</div>' : '<div>✅ 메뉴 맞춤 끝 → 다시 초록 <b>발행</b>을 누르면 실제 값을 확인해 드립니다</div>') +
          '<div style="font-weight:400;font-size:3.3vw;margin-top:1.5vw">' + pr.map(function (x) { return x.replace(/</g, '&lt;'); }).join('<br>') + '</div>');
        await watchReopen(opt, post, show);
        return;
        }
      }
      var sec = 1;  // 민국 요청(12/10): 3초 → 1초
      say((published ? '✅ ' + published.replace(/^✅\s*/, '') + ' · 새 글쓰기로' : '✅ 임시저장 완료') + '<div style="font-weight:400;font-size:3.6vw;margin-top:2vw">' + info +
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
      var fr = (ownFrame() && pubFr === ownFrame()) ? pubFr : editorFrame(d) || (pubFr && pubFr.isConnected ? pubFr : null);
      if (fr) {
        var sd = storageDiag();
        try { var nu = (published || fr === ownFrame()) && pubFrUrl ? pubFrUrl : newFrameUrl(fr); if (fr === ownFrame()) fr.src = nu; else fr.contentWindow.location.href = nu; opened = true; } catch (e) { log.push('iframe 새로열기 실패'); }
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
          if (pz > 6 && nd && nd !== d && !titleOk(nd, post.title) && !findDraftPopup()) break;  // v39: 최소 12.5초→3초(창은 watchDraftPopup이 60초 동안 계속 잡음)  // 새 화면이 떴고 창이 없으면 끝
        }
        var nd2 = editorDoc();
        log.push('끝 경로=' + (fr ? 'iframe새로열기' : '점3개') + ' 새화면=' + (nd2 ? (nd2 === d ? '옛화면' : '새화면') : '없음'));
        // v11: 편집기 iframe이 있으면 페이지 전체 이동은 하지 않음(스크립트가 꺼져 창을 못 누르게 됨)
        if (fr && fr.isConnected) nd2 = nd2 || d;
        if (nd2 && (fr || !titleOk(nd2, post.title))) {
          say('✅ 새 글쓰기 준비 완료' + (gone ? ' (작성 중인 글 창 취소함)' : '') + (popLog ? '<div style="font-weight:400;font-size:3vw;color:' + (/❌/.test(popLog) ? '#c00' : '#888') + '">작성 중 창: ' + popLog + '</div>' : '') +
            '<div style="font-weight:400;font-size:3.2vw;margin-top:1.5vw;color:' + (imgAllOk ? '#888' : '#c00') + '">' + imgLine +
            (imgAllOk ? '' : '<br>이 화면을 캡처해서 보내 주세요. (' + VER + ')<br><span style="color:#888">' + log.join(' / ') + '</span>') + '</div>' + closeBtn()); bindClose();
          if ((ownFrame() || QUEUE_LOOP) && published) { await sleep(1000); start(true); return; }  // v39: 2.5초→1초  // v26: 글쓰기 칸이면 바로 다음 글 목록
          if (imgAllOk && !/❌/.test(popLog)) setTimeout(function () { try { if (!findDraftPopup()) ui().remove(); } catch (e) {} }, 4000);
          return;
        }
      }
      // ③ 마지막: 주소로 이동(이때는 페이지가 새로 떠서 창 취소는 다음 실행 시작 때 함)
      var next = newWriteUrl();
      try { top.location.href = next; } catch (e) { location.href = next; }
    } catch (e) {
      if (!diag) diag = log.join(' / ');
      if (autoMode()) { autoResult({ status: 'fail', folder: post.folder, title: post.title, step: step, msg: String(e && e.message || e), diag: VER + ' ' + log.join(' / ') }); QUEUE_LOOP = false; }
      fail(step + ' 실패', e);
    }
  }

  var ctxP = null, postsCache = null;
  // v26(민국 제안 12/10): 블로그 메인(PC 화면)에서 단축어를 실행 → 화면 위에 '글쓰기 칸'을 직접 띄워 그 안에서 글쓰기·발행.
  //   칸에는 '바깥 페이지 이동 금지'(sandbox)를 걸어, 발행 뒤 네이버가 페이지 전체를 블로그로 옮기려 해도 스크립트가 꺼지지 않음
  //   → 발행 뒤 같은 칸에 새 글쓰기를 다시 띄우고 글 목록까지 자동으로 이어짐.
  function writeUrls(id) {
    var saved = ''; try { saved = localStorage.getItem('msWriteUrl') || ''; } catch (e) {}
    var out = [];
    if (/PostWriteForm|postwrite/i.test(saved)) out.push(saved);
    ['https://blog.naver.com/PostWriteForm.naver?blogId=' + id + '&Redirect=Write&redirect=Write&widgetTypeCall=true&directAccess=false',
      'https://blog.naver.com/' + id + '/postwrite',
      'https://blog.naver.com/' + id + '?Redirect=Write&'].forEach(function (u) { if (out.indexOf(u) < 0) out.push(u); });
    return out;
  }
  function ownFrame() { return document.getElementById('ms-ed-frame'); }
  async function openWriteFromBlog() {
    var id = blogId() || 'minsoaa', urls = writeUrls(id).slice(0, 2), tried = [];
    var tu = ''; try { tu = top.location.href; } catch (e) { tu = location.href; }
    pd('시작 화면: ' + tu.replace(/^https:\/\/blog\.naver\.com/, '').slice(0, 80) + ' · 칸 ' + allDocs().map(function (x) { try { return x.location.pathname.slice(0, 25); } catch (e) { return '?'; } }).join(','));
    // ① 화면 위 글쓰기 칸(스크립트가 꺼지지 않아 끝까지 이어짐)
    var f = ownFrame();
    if (!f) {
      f = document.createElement('iframe');
      f.id = 'ms-ed-frame';
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads');
      f.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;z-index:2147483000;background:#fff;';
      document.body.appendChild(f);
    }
    for (var i = 0; i < urls.length; i++) {
      say('⏳ 글쓰기 화면 여는 중… (' + (i + 1) + '/' + urls.length + ')');
      var fu = urls[i] + (urls[i].indexOf('?') >= 0 ? '&' : '?') + 'msn=' + Date.now();
      // 칸 이동이 '뒤로 가기' 기록에 쌓이면 꼼수가 막힘 → 두 번째부터는 replace
      if (i === 0) f.src = fu; else { try { f.contentWindow.location.replace(fu); } catch (e) { f.src = fu; } }
      for (var k = 0; k < 30; k++) {
        await sleep(500);
        if (editorDoc()) { f._msUrl = urls[i]; try { localStorage.setItem('msWriteUrl', urls[i]); } catch (e) {} pd('글쓰기 칸 ✅ ' + urls[i]); return '글쓰기 칸'; }
      }
      var now = '', has = ''; try { now = f.contentWindow.location.href; has = (f.contentDocument.body.innerText || '').replace(/\s+/g, ' ').slice(0, 40); } catch (e) { now = '읽기 막힘 ' + e.message; }
      tried.push(urls[i].replace(/^https:\/\/blog\.naver\.com/, '').slice(0, 40) + ' → ' + String(now).replace(/^https:\/\/blog\.naver\.com/, '').slice(0, 60) + ' "' + has + '"');
    }
    f.remove();
    pd('글쓰기 칸 ❌ ' + tried.join(' | '));
    // ② 민국 꼼수: 발행 직후라면 뒤로 가기 = 새 글쓰기 화면(2분 안에 두 번은 안 함)
    var ap = 0, bt = 0; try { ap = +localStorage.getItem('msAfterPub') || 0; bt = +localStorage.getItem('msBackTried') || 0; } catch (e) {}
    if (ap && Date.now() - ap < 3600000 && Date.now() - bt > 120000 && history.length > 1) {
      try { localStorage.setItem('msBackTried', String(Date.now())); } catch (e) {}
      pd('뒤로 가기 시도');
      say('<div>⏳ 뒤로 가기로 글쓰기 화면을 엽니다</div><div style="font-weight:400;font-size:3.4vw;margin-top:1vw">글쓰기 화면이 뜨면 <b>단축어를 한 번 더</b> 실행해 주세요.</div>');
      await sleep(1200);
      try { top.history.back(); } catch (e) { history.back(); }
      for (var q0 = 0; q0 < 20; q0++) { await sleep(500); if (editorDoc()) return '뒤로 가기'; }
    }
    // ③ 화면의 '글쓰기' 단추
    var w = null;
    allDocs().forEach(function (dd) { dd.querySelectorAll('a, button').forEach(function (b) { if (!w && !b.closest('#ms-paste-box') && visible(b) && /^글\s*쓰기$/.test(txt(b))) w = b; }); });
    pd('글쓰기 단추: ' + (w ? brief2(w) + ' href=' + String(w.getAttribute('href') || '').slice(0, 60) + ' target=' + (w.target || '') : '없음'));
    say('<div>⏳ 글쓰기 화면으로 갑니다</div><div style="font-weight:400;font-size:3.4vw;margin-top:1vw">글쓰기 화면이 뜨면 <b>단축어를 한 번 더</b> 실행해 주세요.</div>');
    await sleep(1200);
    if (w) { try { clickEl(w); } catch (e) {} try { w.click(); } catch (e) {} } else { try { top.location.href = newWriteUrl(); } catch (e) { location.href = newWriteUrl(); } }
    for (var q = 0; q < 20; q++) { await sleep(500); if (editorDoc()) return '글쓰기 단추'; }
    say('<div style="color:#c00">❌ 글쓰기 화면을 못 열었습니다</div><div style="font-weight:400;font-size:3.3vw;margin-top:1vw">아래 <b>진단 복사</b>를 채팅에 붙여 주세요.</div><button id="ms-odiag" style="font:700 3.8vw sans-serif;padding:2vw 4vw;margin-top:2vw;margin-right:2vw;border:0.4vw solid #111;border-radius:1.5vw;background:#fff;">진단 복사</button>' + closeBtn());
    bindClose();
    var ob = document.getElementById('ms-odiag');
    if (ob) ob.onclick = function () { try { navigator.clipboard.writeText(VER + '\n' + pubDiag.join('\n')).then(function () { ob.textContent = '복사됨 ✅'; }); } catch (e) {} };
    return '';
  }
  // ---------- v37: 무인 예약 발행 대기열 ----------
  // data/publish_queue.tsv: 폴더<TAB>블로그(seoul/minsom)<TAB>예약(YYYY-MM-DD HH:MM)<TAB>카테고리(빈칸=자동)
  var queueReset = 0, queueDone = {};  // v42: 대기열 파일의 '# reset: YYYY-MM-DD HH:MM'(한국 시각) 이전 '검사 걸림' 기록은 무시 → 처음부터 다시
  async function loadQueue() {
    var r = await fetch(RAW + 'data/publish_queue.tsv?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return [];
    var tx = await r.text(), rm = tx.match(/^#\s*reset:\s*(\d{4})-(\d\d)-(\d\d)\s+(\d\d):(\d\d)/m);
    queueReset = rm ? Date.UTC(+rm[1], +rm[2] - 1, +rm[3], +rm[4] - 9, +rm[5]) : 0;
    queueDone = {};  // v47: 5번째 칸이 '예약됨'·'발행됨'이면 이미 올린 글(손으로 올린 글도) → 대기열·목록에서 뺌
    tx.split('\n').forEach(function (l) { var c = l.replace(/\r$/, '').split('\t'); if (c[0] && /예약됨|발행됨|완료/.test(c[4] || '')) queueDone[c[0].trim()] = { when: String(c[2] || '').trim().replace(/^\d{4}-0?(\d+)-0?(\d+)/, '$1/$2'), how: (c[4] || '').trim() }; });
    return tx.split('\n').map(function (l) { return l.replace(/\r$/, ''); })
      .filter(function (l) { return l.trim() && !/^#/.test(l) && !/^폴더\t/.test(l); }).map(function (l) {
        var c = l.split('\t'), m = String(c[2] || '').match(/(\d{4})-(\d\d?)-(\d\d?)\s+(\d\d?):(\d\d)/);
        return { folder: String(c[0] || '').trim(), blog: String(c[1] || '').trim().toLowerCase(), raw: String(c[2] || '').trim(), cat: String(c[3] || '').trim(),
          when: m ? { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], m: Math.floor(+m[5] / 10) * 10 } : null };
      }).filter(function (q) { return q.folder; });
  }
  function whenMs(w) { return new Date(w.y, w.mo - 1, w.d, w.h, w.m).getTime(); }
  // v39: 발행 전 검사에 걸린 글은 3일 동안 대기열에서 건너뜀(같은 글에서 계속 멈추지 않게, 손으로 고쳐 발행하면 '발행함'으로 빠짐)
  function skipMap() { try { return JSON.parse(localStorage.getItem('msQueueSkip') || '{}') || {}; } catch (e) { return {}; } }
  function queueSkip(folder, why) { try { var m = skipMap(); m[folder] = { t: Date.now(), why: why }; localStorage.setItem('msQueueSkip', JSON.stringify(m)); } catch (e) {} }
  // v40: 12/13 민국 — 늦게 일어나 출근 시각이 지난 뒤 눌러도 그 글을 버리지 않음(rules/handoff.md 7-24)
  //   같은 날(원래 예약 날짜 = 오늘) 글만 '지금 + 20분'을 10분 단위로 올린 뒤 0~20분 더해 미룸.
  //   미룬 시각은 기억해 다음 글(같이 밀린 글)은 그 뒤 100분 이상 띄우고, 22:30을 넘으면 건너뜀.
  function shiftMap() { try { return JSON.parse(localStorage.getItem('msQueueShift') || '{}') || {}; } catch (e) { return {}; } }
  function queueShift(it) {
    var now = new Date(), m = shiftMap(), had = m[it.folder];
    if (had && whenMs(had) >= Date.now() + 15 * 60000) return had;
    if (it.when.y !== now.getFullYear() || it.when.mo !== now.getMonth() + 1 || it.when.d !== now.getDate()) return null;
    var base = Math.ceil((Date.now() + 20 * 60000) / 600000) * 600000, h = 0;
    for (var i = 0; i < it.folder.length; i++) h = (h * 31 + it.folder.charCodeAt(i)) % 997;
    var t = base + (h % 3) * 600000;
    Object.keys(m).forEach(function (k) { if (k === it.folder) return; var w = whenMs(m[k]); if (w > Date.now() - 6 * 3600000 && t < w + 100 * 60000) t = w + 100 * 60000; });
    var d = new Date(t);
    if (d.getDate() !== now.getDate() || d.getHours() * 60 + d.getMinutes() > 22 * 60 + 30) return null;
    var w = { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), m: Math.floor(d.getMinutes() / 10) * 10 };
    m[it.folder] = w;
    Object.keys(m).forEach(function (k) { if (whenMs(m[k]) < Date.now() - 2 * 86400000) delete m[k]; });
    try { localStorage.setItem('msQueueShift', JSON.stringify(m)); } catch (e) {}
    return w;
  }
  async function queueTodo(seoul, posts) {
    var q = await loadQueue(), kind = seoul ? 'seoul' : 'minsom', out = { list: [], skipped: [] }, cand = [];
    for (var i = 0; i < q.length; i++) {
      var it = q[i];
      if (it.blog && it.blog !== kind) continue;
      var p = posts.filter(function (x) { return x.folder === it.folder; })[0] || await loadPost(it.folder).catch(function () { return null; });
      if (!p) { out.skipped.push(it.folder + ' 폴더 없음'); continue; }
      if (!!p.seoul !== seoul) { out.skipped.push(it.folder + ' 다른 블로그 글'); continue; }
      cand.push({ it: it, p: p });
    }
    pubHits = null; pubMatch(posts.concat(cand.map(function (c) { return c.p; }).filter(function (p) { return posts.indexOf(p) < 0; })));
    cand.forEach(function (c) {
      if (pubState(c.p).on) return;
      var sk = skipMap()[c.it.folder];
      if (sk && sk.t > queueReset && Date.now() - sk.t < 3 * 86400000) { out.skipped.push(c.it.folder + ' 검사 걸림(임시저장됨, 손으로 발행)'); return; }
      if (!c.it.when) { out.skipped.push(c.it.folder + ' 예약 시각 형식 오류(' + c.it.raw + ')'); return; }
      if (whenMs(c.it.when) < Date.now() + 15 * 60000) {
        var sh = queueShift(c.it);  // v40: 오늘 시각이 지났으면 버리지 않고 '지금 + 20~40분'으로 미룸
        if (!sh) { out.skipped.push(c.it.folder + ' 예약 시각 지남(' + c.it.raw + ')'); return; }
        c.it.when = sh;
      }
      out.list.push(c);
    });
    return out;
  }
  function queueOpt(post0, it) {
    var post = post0.src ? makePost(post0.folder, post0.src, {}) : post0;  // v54: 시간표의 카테고리는 목록 정보(제목·태그)로 충분
    var rel = related(post), gc = guessCat(post, rel);
    var no = it.rel;  // v55: 계획 화면에서 정한 글(빈 글자 = 넣지 않음)
    if (no == null) { rel = relOrPopular(post, relPicks(post), it.cat || gc.name); no = rel.length ? rel[0].x.no : ''; }
    var relUrl = post.hasRelLine && no ? 'https://m.blog.naver.com/' + (ctx.id || blogId() || 'minsoaa') + '/' + no : '';
    return { cat: it.cat || gc.name, when: it.when, now: false, relUrl: relUrl, stripTags: true, publish: true, auto: true, tagField: true, queue: true };
  }
  // ---------- v48: 여러 편 한꺼번에 예약 ----------
  // 계획은 브라우저에 저장(msPlan_블로그) → 중간에 끊겨도 다음 실행 때 '하던 예약 이어서'. 네이버 예약은 10분 단위라 '분 랜덤'도 10분 단위로 고름.
  var PLAN_ON = false, TEN = 600000, MIN1 = 60000;
  var PLAN_GAP_MIN = 30;  // 두 글 사이 최소 간격(분)
  function planKey(seoul) { return 'msPlan_' + (seoul ? 'seoul' : 'minsom'); }
  function planLoad(seoul) { try { var p = JSON.parse(localStorage.getItem(planKey(seoul)) || 'null'); return p && p.items && p.items.length ? p : null; } catch (e) { return null; } }
  function msWhen(t) { var d = new Date(t); return { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), m: d.getMinutes() }; }
  function dayAt(t, add, min) { var d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, 0, min || 0).getTime(); }
  function dayWord(t) { var n = Math.round((dayAt(t, 0) - dayAt(Date.now(), 0)) / 864e5); return ['오늘', '내일', '모레'][n] || ''; }
  function dayName(t) { var d = new Date(t), w = dayWord(t); return (w ? w + ' ' : '') + (d.getMonth() + 1) + '/' + d.getDate() + '(' + '일월화수목금토'[d.getDay()] + ')'; }
  function hm(t) { var d = new Date(t); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  // 이 도구로 예약한 시각들(이 블로그 것만). 옛 기록(at 없음)은 '12/22 08:00' 글자를 풀어 씀
  function takenTimes(seoul, posts) {
    var m = pubDoneMap(), kind = seoul ? 'seoul' : 'minsom', out = [], now = Date.now();
    var parse = function (s) {
      var q = String(s || '').match(/(\d+)\/(\d+)\s+(\d+):(\d+)/); if (!q) return 0;
      var y = new Date().getFullYear(), t = new Date(y, q[1] - 1, +q[2], +q[3], +q[4]).getTime();
      if (t < now - 180 * 864e5) t = new Date(y + 1, q[1] - 1, +q[2], +q[3], +q[4]).getTime();
      if (t > now + 180 * 864e5) t = new Date(y - 1, q[1] - 1, +q[2], +q[3], +q[4]).getTime();
      return t;
    };
    var mine = function (f) { return posts.some(function (p) { return p.folder === f; }); };
    Object.keys(m).forEach(function (f) { var r = m[f]; if (r.blog ? r.blog !== kind : !mine(f)) return; var t = r.at || parse(r.when); if (t) out.push(t); });
    Object.keys(queueDone).forEach(function (f) { if (mine(f)) { var t = parse(queueDone[f].when); if (t) out.push(t); } });
    return out.sort(function (a, b) { return a - b; });
  }
  // v50: 하루 첫·마지막 시각 제한 없음. 자정을 넘어도 간격대로 이어짐(12/26 민국)
  // o = { n 편수(그냥 이어서), late 편수(다음 날 새벽 lh시 이후), lh 시, mode 'last'|'now'|'pick', pick 시각, gap 분, rnd 분, taken [시각] }
  function planStart(o) {
    var min = Math.ceil((Date.now() + 30 * MIN1) / TEN) * TEN, last = o.taken.length ? o.taken[o.taken.length - 1] : 0;
    if (o.mode === 'pick' && o.pick) return Math.max(min, o.pick);
    return o.mode === 'last' && last ? Math.max(min, last + o.gap * MIN1) : min;
  }
  // '다음 날 새벽': 시작 시각 뒤에 처음 오는 새벽 5시의 날짜(자정 넘어 새벽 1시에 누르면 그날 아침)
  function lateFrom(o) {
    var t = planStart(o), k = t < dayAt(t, 0, 300) ? 0 : 1;
    return dayAt(t, k, (o.lh || 5) * 60);
  }
  function planRnd(o) { return Math.max(0, Math.min(o.rnd, o.gap - PLAN_GAP_MIN)); }  // 흔들려도 두 글 사이 30분 이상(아래 lo가 한 번 더 막음)
  // 돌려주는 시각은 '그냥 이어서' n편 → '새벽 이후' late편 순서이고 늘 오름차순
  function buildPlan(o) {
    var out = [], used = {}, prev = 0, r = planRnd(o);
    var near = function (t) { return o.taken.some(function (x) { return Math.abs(x - t) < PLAN_GAP_MIN * MIN1; }); };
    o.taken.forEach(function (t) { used[hm(t)] = 1; });
    var seq = function (open, n) {
      for (var i = 0; i < n; i++) {
        var mid = open + i * o.gap * MIN1, ok = [], t;
        var lo = Math.max(i ? mid - r * MIN1 : mid, prev ? prev + PLAN_GAP_MIN * MIN1 : 0), hi = mid + r * MIN1;
        for (t = Math.ceil(lo / TEN) * TEN; t <= hi; t += TEN) if (!near(t)) ok.push(t);
        for (t = Math.ceil(Math.max(lo, mid) / TEN) * TEN; !ok.length; t += TEN) if (!near(t)) ok.push(t);
        // 바로 앞 글과 같은 '분', 이미 쓴 '시:분'은 되도록 피함
        var a = ok.filter(function (x) { return !prev || new Date(x).getMinutes() !== new Date(prev).getMinutes(); });
        var b = a.filter(function (x) { return !used[hm(x)]; });
        var pool = b.length ? b : a.length ? a : ok;
        prev = pool[Math.floor(Math.random() * pool.length)];
        used[hm(prev)] = 1; out.push(prev);
      }
    };
    seq(planStart(o), o.n);
    if (o.late) seq(Math.max(lateFrom(o), prev ? prev + o.gap * MIN1 : 0), o.late);
    return { times: out };
  }
  function planTodo(seoul, posts) {
    var pl = planLoad(seoul), out = { list: [], skipped: [], done: [] };
    if (!pl) { out.lost = true; return out; }
    pubHits = null; pubMatch(posts);
    var sm = skipMap();
    pl.items.forEach(function (it) {
      var p = posts.filter(function (x) { return x.folder === it.folder; })[0], at = whenMs(it.when), lab = dayName(at) + ' ' + hm(at) + ' ' + it.title;
      if (p && pubState(p).on) { out.done.push(lab); return; }
      if (!p) { out.skipped.push(it.title + ' (글을 못 찾음)'); return; }
      if (sm[it.folder] && sm[it.folder].t > pl.t) { out.skipped.push(it.title + ' (' + (/확인이 안 됨/.test(sm[it.folder].why || '') ? sm[it.folder].why : '발행 전 검사에 걸려 임시저장만 됨: 손으로 발행') + ')'); return; }
      if (at < Date.now() + 15 * MIN1) { out.skipped.push(it.title + ' (예약 시각이 지남: 다시 골라 주세요)'); return; }
      out.list.push({ p: p, it: it });
    });
    return out;
  }
  // v49: 두 화면(① 글 고르기 → ② 시간 정하기). 선택 칸 대신 큰 단추, 결과는 시간표로 바로 보임. 시간표의 글을 누르면 그 글만 10분씩·카테고리 조정
  var PL_CSS = '<style>#ms-paste-box{color-scheme:light}#ms-paste-box .pw{font:400 3.7vw/1.45 -apple-system,sans-serif;color:#1b1f24}#ms-paste-box .pw button,#ms-paste-box .pw select,#ms-paste-box .pw input{font:600 3.7vw/1.3 -apple-system,sans-serif;color:#1b1f24;box-sizing:border-box;-webkit-appearance:none;appearance:none;margin:0;height:auto;box-shadow:none}' +
    '#ms-paste-box .pw .hd{display:flex;align-items:center;justify-content:space-between;font-weight:800;font-size:5vw}#ms-paste-box .pw .x{border:0;background:#eef0f3;border-radius:9vw;padding:1.6vw 3.4vw}' +
    '#ms-paste-box .pw .lb{font-weight:800;font-size:4vw;margin:5vw 0 1.8vw}#ms-paste-box .pw .sub{font-size:3.2vw;color:#656d76}' +
    '#ms-paste-box .pw .row{display:flex;gap:1.6vw}#ms-paste-box .pw .chip{flex:1;border:.3vw solid #d5dae0;background:#fff;border-radius:2.4vw;padding:2.5vw .5vw;text-align:center}#ms-paste-box .pw .chip.on{background:#0b57d0;border-color:#0b57d0;color:#fff}' +
    '#ms-paste-box .pw .post{display:flex;align-items:center;gap:3vw;width:100%;text-align:left;border:.3vw solid #d5dae0;background:#fff;border-radius:2.6vw;padding:2.8vw;margin-top:1.8vw}#ms-paste-box .pw .post.on{border-color:#0b57d0;background:#eaf1fe}' +
    '#ms-paste-box .pw .no{flex:none;width:7.4vw;height:7.4vw;line-height:6.8vw;border-radius:50%;border:.3vw solid #b8c0c9;text-align:center;color:#fff;font-weight:800}#ms-paste-box .pw .on .no{background:#0b57d0;border-color:#0b57d0}' +
    '#ms-paste-box .pw .day{display:flex;align-items:center;justify-content:space-between;border-bottom:.3vw solid #1b1f24;padding:0 0 1.4vw;margin-top:4vw;font-weight:800;font-size:4.2vw}' +
    '#ms-paste-box .pw .ln{display:flex;align-items:center;gap:2vw;border-bottom:.2vw solid #e3e7eb}#ms-paste-box .pw .late{flex:none;width:17vw;min-height:12vw;padding:1.6vw .5vw;border:.3vw solid #b8c0c9;border-radius:2.4vw;background:#fff;font-size:3.3vw;text-align:center}#ms-paste-box .pw .late.on{background:#0b57d0;border-color:#0b57d0;color:#fff}#ms-paste-box .pw .grip{flex:none;width:8vw;margin-right:-1vw;align-self:stretch;display:flex;align-items:center;justify-content:center;font-size:5vw;color:#656d76;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:grab}#ms-paste-box .pw .ln.drag{position:relative;z-index:3;background:#eaf1fe;box-shadow:0 1vw 4vw rgba(0,0,0,.25)}#ms-paste-box .pw .ln.up{box-shadow:0 -.8vw 0 #0b57d0}#ms-paste-box .pw .ln.dn{box-shadow:0 .8vw 0 #0b57d0}#ms-paste-box .pw .rl{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ms-paste-box .pw .it{display:flex;gap:2vw;flex:1;min-width:0;text-align:left;border:0;border-radius:0;background:none;padding:2.3vw 0}#ms-paste-box .pw .it .tm{flex:none;width:14vw;font-weight:800;font-size:4.2vw;color:#0b57d0}#ms-paste-box .pw .it .ti{flex:1;min-width:0;font-weight:500}' +
    '#ms-paste-box .pw .ed{background:#f3f5f8;border-radius:2.4vw;padding:2.4vw;margin:1.4vw 0}#ms-paste-box .pw .fld{border:.3vw solid #b8c0c9;border-radius:2vw;background:#fff;padding:2vw}' +
    '#ms-paste-box .pw .ft{position:sticky;bottom:-3vw;display:flex;gap:2vw;background:#fff;padding:3vw 0;margin:3vw 0 -3vw;border-top:.2vw solid #e3e7eb}#ms-paste-box .pw .ft button{padding:3.4vw 3vw;border-radius:2.6vw;border:.3vw solid #b8c0c9;background:#fff}#ms-paste-box .pw .ft .go{flex:1;border-color:#0b57d0;background:#0b57d0;color:#fff;font-size:4.4vw;font-weight:800}#ms-paste-box .pw .ft .go.off{background:#b8c0c9;border-color:#b8c0c9}' +
    '#ms-paste-box .pw .warn{background:#fff4e0;color:#7a4b00;border-radius:2vw;padding:2.2vw;margin-top:2.4vw;font-size:3.4vw}</style>';
  // 네이버 글쓰기 화면 위쪽 '예약 발행 N건' 숫자(없으면 -1)
  function naverReserved() {
    var n = -1;
    allDocs().forEach(function (d) { d.querySelectorAll('button, a, span, div').forEach(function (e) { if (n >= 0 || e.closest('#ms-paste-box') || (e.textContent || '').length > 20) return; var m = nz(e.textContent).match(/^예약발행(\d+)건$/); if (m) n = +m[1]; }); });
    return n;
  }
  function showPlanner(seoul, posts, fresh) {
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var key = 'msPlanOpts_' + (seoul ? 'seoul' : 'minsom'), sv = {}; try { sv = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) {}
    var taken = takenTimes(seoul, posts), last = taken[taken.length - 1] || 0, hasLast = last > Date.now() - 6 * 3600000;
    var nv = naverReserved(), known = taken.filter(function (t) { return t > Date.now(); }).length;
    var o = { mode: hasLast ? 'last' : 'now', pick: nextAt('07:30').getTime(), gap: sv.gap || 120, rnd: sv.rnd == null ? 30 : sv.rnd, lh: sv.lh || 5, taken: taken };
    var sel = [], ord = [], late = {}, cur = [], notes = [], open = -1, cats = {};  // ord = 올라가는 순서(그냥 이어서 → 다음 날 새벽), cur[i] = ord[i]의 시각
    var catNames = ctx.cats.filter(function (c) { return c.parent != null; }).map(function (c) { return c.name; });
    if (!catNames.length) catNames = ctx.cats.map(function (c) { return c.name; });
    var catOf = function (p) { if (cats[p.folder] == null) cats[p.folder] = guessCat(p, related(p)).name || ''; return cats[p.folder]; };
    // v55: 함께 읽을 글도 여기서 보고 바꿈. 한꺼번에 올리는 글끼리는 비슷한 점수면 서로 다른 글로 연결
    var rels = {}, relL = {};
    var relList = function (p) { return relL[p.folder] || (relL[p.folder] = p.hasRelLine ? relOrPopular(p, relPicks(p), catOf(p)).slice(0, 6) : []); };
    var relOf = function (p) {
      if (rels[p.folder] == null) {
        var l = relList(p), used = sel.map(function (q) { return q === p ? '' : rels[q.folder]; });
        var free = l.filter(function (r) { return used.indexOf(r.x.no) < 0 && (r.pop || r.s >= l[0].s * 0.6); })[0] || l[0];
        rels[p.folder] = free ? free.x.no : '';
      }
      return rels[p.folder];
    };
    var relTitle = function (p) { var no = relOf(p), h = relList(p).filter(function (r) { return r.x.no === no; })[0]; return h ? h.x.title : ''; };
    var $ = function (id) { return document.getElementById('ms-pl-' + id); };
    var paint = function (h) { var b = ui(), y = b.scrollTop; b.innerHTML = PL_CSS + '<div class="pw">' + h + '</div>'; b.style.top = '2vw'; b.style.maxHeight = '94vh'; b.scrollTop = y; };
    var click = function (attr, fn) { ui().querySelectorAll('[' + attr + ']').forEach(function (e) { e.onclick = function () { fn(e.getAttribute(attr)); }; }); };
    var head = function (t) { return '<div class="hd"><span>' + t + ' <span class="sub">' + (seoul ? '서울' : '민솜') + '</span></span><button class="x" id="ms-pl-back">닫기</button></div>'; };
    var chips = function (attr, list, v) { return '<div class="row">' + list.map(function (c) { return '<button class="chip' + (c[0] === v ? ' on' : '') + '" ' + attr + '="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>'; };
    var common = function () { $('back').onclick = function () { start(true); }; };

    var step1 = function () {
      paint(head('올릴 글 고르기') + '<div class="sub">누른 순서대로 올라갑니다</div>' +
        fresh.map(function (p, i) { var n = sel.indexOf(p) + 1; return '<button class="post' + (n ? ' on' : '') + '" data-pl="' + i + '"><span class="no">' + (n || '') + '</span><span>' + esc(p.title) + '</span></button>'; }).join('') +
        '<div class="ft"><button id="ms-pl-all">' + (sel.length === fresh.length ? '모두 빼기' : '모두 고르기') + '</button><button class="go' + (sel.length ? '' : ' off') + '" id="ms-pl-next">' + (sel.length ? sel.length + '편 시간 정하기' : '글을 골라 주세요') + '</button></div>');
      common();
      click('data-pl', function (i) { var p = fresh[+i], k = sel.indexOf(p); if (k < 0) sel.push(p); else sel.splice(k, 1); step1(); });
      $('all').onclick = function () { if (sel.length === fresh.length) sel = []; else fresh.forEach(function (p) { if (sel.indexOf(p) < 0) sel.push(p); }); step1(); };
      $('next').onclick = function () { if (!sel.length) return; make(); ui().scrollTop = 0; step2(); };
    };
    var isLate = function (p) { return !!late[p.folder]; };
    var make = function () {
      open = -1; notes = [];
      var a = sel.filter(function (p) { return !isLate(p); }), b = sel.filter(isLate);
      ord = a.concat(b); o.n = a.length; o.late = b.length;
      cur = buildPlan(o).times;
    };
    var nudge = function (i, d) {
      var t = cur[i] + d * TEN, lo = Math.max(i ? cur[i - 1] + TEN : 0, Date.now() + 25 * MIN1, isLate(ord[i]) ? lateFrom(o) : 0), hi = i < cur.length - 1 ? cur[i + 1] - TEN : Infinity;
      if (t < lo || t > hi) return; cur[i] = t; step2();
    };
    // v55: 글 순서만 바꿈. 시각(몇 번째 자리)은 그대로 있고 글이 자리를 옮김. '새벽 이후' 자리로 가면 그 표시도 자리를 따라감
    var move = function (from, to) {
      to = Math.max(0, Math.min(ord.length - 1, to));
      if (from !== to) {
        ord.splice(to, 0, ord.splice(from, 1)[0]);
        ord.forEach(function (p, i) { if (i < o.n) delete late[p.folder]; else late[p.folder] = 1; });
        sel = ord.slice();
      }
      open = open === from ? to : -1; step2();
    };
    // ☰ 끌기: 끄는 동안 그 줄의 시각이 '놓으면 갈 자리'의 시각으로 바뀌고, 화면 끝에 가면 저절로 넘어감
    var grip = function (g) {
      g.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
      g.onpointerdown = function (e) {
        if (e.button) return;
        e.preventDefault();
        var box = ui(), rows = Array.prototype.slice.call(box.querySelectorAll('[data-row]')), from = +g.getAttribute('data-grip'), row = rows[from], tm = row.querySelector('.tm');
        var mid = rows.map(function (x) { var q = x.getBoundingClientRect(); return q.top + q.height / 2 + box.scrollTop; });
        var y0 = e.clientY, s0 = box.scrollTop, y = y0, to = from, live = true;
        try { g.setPointerCapture(e.pointerId); } catch (x) {}
        row.classList.add('drag');
        var draw = function () {
          var d = y - y0 + box.scrollTop - s0, c = mid[from] + d;
          row.style.transform = 'translateY(' + d + 'px)';
          to = mid.filter(function (m, i) { return i !== from && m < c; }).length;
          rows.forEach(function (x, i) { x.classList.toggle('up', i === to && to < from); x.classList.toggle('dn', i === to && to > from); });
          tm.textContent = hm(cur[to]);
        };
        var tick = function () {
          if (!live) return;
          var q = box.getBoundingClientRect(), v = y < q.top + 70 ? -9 : y > q.bottom - 120 ? 9 : 0, was = box.scrollTop;
          if (v && y !== y0) { box.scrollTop = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, was + v)); if (box.scrollTop !== was) draw(); }
          requestAnimationFrame(tick);
        };
        g.onpointermove = function (ev) { y = ev.clientY; draw(); };
        g.onpointerup = function () { if (!live) return; live = false; move(from, to); };
        g.onpointercancel = function () { if (!live) return; live = false; step2(); };
        requestAnimationFrame(tick);
      };
    };
    var step2 = function () {
      var h = head('시간 정하기'), lf = lateFrom(o), lw = dayWord(lf) || (new Date(lf).getMonth() + 1) + '/' + new Date(lf).getDate(), r = planRnd(o), day = 0;
      if (nv > known) h += '<div class="warn">네이버에 예약된 글이 ' + nv + '건인데 이 도구가 시각을 아는 글은 ' + known + '건입니다. 겹치지 않게 아래 시간표를 확인해 주세요.</div>';
      h += '<div class="lb">언제부터 올릴까요?</div>' + chips('data-mode', (hasLast ? [['last', '이어서']] : []).concat([['now', '지금부터'], ['pick', '직접 선택']]), o.mode);
      if (o.mode === 'last') h += '<div class="sub" style="margin-top:1.4vw">마지막 예약 ' + dayName(last) + ' ' + hm(last) + ' 다음부터 이어집니다</div>';
      if (o.mode === 'pick') { var pd0 = new Date(o.pick); h += '<div class="row" style="margin-top:1.8vw"><input class="fld" style="flex:2" type="date" id="ms-pl-date" value="' + ymd(pd0) + '"><input class="fld" style="flex:1" type="time" step="600" id="ms-pl-time" value="' + hm(o.pick) + '"></div>'; }
      h += '<div class="lb">몇 시간마다?</div>' + chips('data-gap', [[60, '1시간'], [120, '2시간'], [180, '3시간'], [240, '4시간'], [360, '6시간']], o.gap);
      h += '<div class="lb">시간을 얼마나 섞을까요?</div>' + chips('data-rnd', [[0, '안 섞기'], [10, '조금'], [30, '보통'], [50, '많이']], o.rnd) +
        '<div class="sub" style="margin-top:1.4vw">' + (r ? '정한 간격에서 앞뒤 최대 ' + r + '분씩 달라집니다' : '정한 간격 그대로 올라갑니다') + '</div>';
      h += '<div class="lb" style="font-size:4.6vw">이렇게 올라갑니다</div><div class="sub"><b>☰를 끌면 글 순서만 바뀌고 시각은 그대로</b>입니다. 글을 누르면 10분씩 옮기기, 카테고리, 함께 읽을 글을 바꿉니다. 밤 12시를 넘어도 이어집니다. 오른쪽 단추를 누르면 그 글만 ' + lw + ' 새벽 ' + o.lh + '시 이후로 갑니다</div>';
      if (o.late) h += '<div class="sub" style="margin-top:2.4vw">' + lw + ' 글은 몇 시 이후로?</div><div style="margin-top:1vw">' + chips('data-lh', [5, 6, 7, 8].map(function (x) { return [x, x + '시']; }), o.lh) + '</div>';
      notes.forEach(function (n) { h += '<div class="warn">' + n + '</div>'; });
      ord.forEach(function (p, i) {
        var d0 = dayAt(cur[i], 0), on = isLate(p);
        if (d0 !== day) { day = d0; h += '<div class="day"><span>' + dayName(d0) + '</span><span>' + cur.filter(function (t) { return dayAt(t, 0) === d0; }).length + '편</span></div>'; }
        h += '<div class="ln" data-row="' + i + '"><span class="grip" data-grip="' + i + '" role="button" aria-label="끌어서 순서 바꾸기">☰</span><button class="it" data-it="' + i + '"><span class="tm">' + hm(cur[i]) + '</span><span class="ti">' + esc(p.title) + '<br><span class="sub">' + esc(catOf(p) || '카테고리 자동') + ' ▾</span>' + (p.hasRelLine ? '<span class="sub rl">🔗 ' + esc(relTitle(p) || '함께 읽을 글 없음') + '</span>' : '') + '</span></button>' +
          '<button class="late' + (on ? ' on' : '') + '" data-late="' + i + '">' + (on ? '✓ ' : '') + lw + '<br>' + o.lh + '시 뒤</button></div>';
        if (open === i) h += '<div class="ed"><div class="row"><button class="chip" data-nudge="-1">10분 앞으로</button><button class="chip" data-nudge="1">10분 뒤로</button></div><div class="row" style="margin-top:1.6vw"><button class="chip" data-mv="-1">▲ 한 칸 위로</button><button class="chip" data-mv="1">▼ 한 칸 아래로</button></div>' +
          (catNames.length ? '<div class="sub" style="margin-top:1.8vw">카테고리 ▾</div><select class="fld" id="ms-pl-cat" style="width:100%">' + catNames.map(function (x) { return '<option' + (x === catOf(p) ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' : '') +
          (p.hasRelLine ? '<div class="sub" style="margin-top:1.8vw">함께 읽을 글 ▾</div><select class="fld" id="ms-pl-rel" style="width:100%">' + relList(p).map(function (x) { return '<option value="' + x.x.no + '"' + (x.x.no === relOf(p) ? ' selected' : '') + '>' + esc(x.x.title.slice(0, 44)) + ' (' + esc(x.why || x.s) + ')</option>'; }).join('') + '<option value=""' + (relOf(p) ? '' : ' selected') + '>넣지 않음</option></select>' : '') + '</div>';
      });
      h += '<div class="ft"><button id="ms-pl-prev">이전</button><button id="ms-pl-re">다시 섞기</button><button class="go" id="ms-pl-go">' + sel.length + '편 예약하기</button></div>';
      paint(h); common();
      var set = function (attr, k, num) { click(attr, function (v) { o[k] = num ? +v : v; make(); step2(); }); };
      set('data-mode', 'mode'); set('data-gap', 'gap', 1); set('data-rnd', 'rnd', 1); set('data-lh', 'lh', 1);
      click('data-late', function (i) { var f = ord[+i].folder; if (late[f]) delete late[f]; else late[f] = 1; make(); step2(); });
      click('data-it', function (i) { open = open === +i ? -1 : +i; step2(); }); click('data-nudge', function (d) { nudge(open, +d); }); click('data-mv', function (d) { move(open, open + +d); });
      ui().querySelectorAll('[data-grip]').forEach(grip);
      if ($('rel')) $('rel').onchange = function () { rels[ord[open].folder] = $('rel').value; step2(); };
      if ($('cat')) $('cat').onchange = function () { cats[ord[open].folder] = $('cat').value; step2(); };
      var pk = function () { var a = $('date').value.split('-'), b = $('time').value.split(':'); if (a.length < 3 || b.length < 2) return; o.pick = new Date(+a[0], a[1] - 1, +a[2], +b[0], Math.floor(+b[1] / 10) * 10).getTime(); make(); step2(); };
      if ($('date')) { $('date').onchange = pk; $('time').onblur = pk; }
      $('prev').onclick = function () { ui().scrollTop = 0; step1(); };
      $('re').onclick = function () { make(); step2(); };
      $('go').onclick = go;
    };
    var go = function () {
      if (cur.length !== sel.length) return;
      if (cur[0] < Date.now() + 20 * MIN1) { make(); notes.unshift('시간이 지나 시각을 다시 정했습니다. 확인하고 한 번 더 눌러 주세요.'); step2(); return; }
      var sm = skipMap();
      sel.forEach(function (p) { delete sm[p.folder]; });  // 전에 검사에 걸렸어도 다시 고른 글은 다시 시도
      try {
        localStorage.setItem('msQueueSkip', JSON.stringify(sm));
        localStorage.setItem(key, JSON.stringify({ gap: o.gap, rnd: o.rnd, lh: o.lh }));
        localStorage.setItem(planKey(seoul), JSON.stringify({ t: Date.now(), items: ord.map(function (p, i) { return { folder: p.folder, title: p.title, when: msWhen(cur[i]), cat: catOf(p), rel: p.hasRelLine ? relOf(p) : '' }; }) }));
      } catch (e) { fail('예약 계획 저장 실패', e); return; }
      PLAN_ON = true; QUEUE_LOOP = true; start(true);
    };
    ui().scrollTop = 0; step1();
  }

  async function runQueue(seoul, posts) {
    say('⏳ 대기열 확인 중…');
    stallWatch(function () { return { folder: '', step: '다음 글 불러오기(대기열 확인)', log: [] }; });  // v44
    var plan = PLAN_ON && !AUTO, qt = plan ? planTodo(seoul, posts) : await queueTodo(seoul, posts);
    if (plan && qt.lost) {  // v49: 계획이 없는데 '끝'이라고 하지 않음
      QUEUE_LOOP = PLAN_ON = false;
      say('<div style="color:#c00">❌ 예약 계획이 사라졌습니다</div><div style="font-weight:400;font-size:3.4vw;margin-top:1vw">남은 글은 예약되지 않았습니다. 네이버 예약 목록을 확인한 뒤 이 화면을 캡처해서 보내 주세요. (' + VER + ')</div>' + closeBtn());
      bindClose(); return;
    }
    if (plan && !qt.list.length) {  // v48: 한꺼번에 예약 끝 → 결과 정리
      QUEUE_LOOP = PLAN_ON = false;
      try { localStorage.removeItem(planKey(seoul)); } catch (e) {}
      var li = function (a) { return a.map(function (x) { return x.replace(/</g, '&lt;'); }).join('<br>'); };
      say('<div>✅ ' + qt.done.length + '편 예약 끝</div><div style="font-weight:400;font-size:3.4vw;margin-top:1vw">' + li(qt.done) + '</div>' +
        (qt.skipped.length ? '<div style="color:#b35c00;margin-top:2vw">⛔ 예약 안 된 글 ' + qt.skipped.length + '편</div><div style="font-weight:400;font-size:3.4vw;color:#b35c00">' + li(qt.skipped) + '</div>' : '') + closeBtn());
      bindClose();
      return;
    }
    if (!qt.list.length) {
      var wasLoop = QUEUE_LOOP; QUEUE_LOOP = false;
      autoResult({ status: 'empty', msg: '대기열에 남은 글 없음', skipped: qt.skipped });
      say('<div>' + (wasLoop || AUTO ? '✅ 대기열 끝' : '대기열에 남은 글이 없습니다') + '</div>' + (qt.skipped.length ? '<div style="font-weight:400;font-size:3.2vw;color:#b35c00;margin-top:1vw">건너뜀: ' + qt.skipped.join(' / ').replace(/</g, '&lt;') + '</div>' : '') + closeBtn());
      bindClose();
      return;
    }
    var c = qt.list[0]; await fillPost(c.p);
    var o = queueOpt(c.p, c.it), w = c.it.when;
    say('🤖 무인 예약 발행 (' + VER + ')<div style="font-weight:400;font-size:3.4vw;margin-top:1vw">' + c.p.title.replace(/</g, '&lt;') + '<br>' + w.mo + '/' + w.d + ' ' + pad2(w.h) + ':' + pad2(w.m) + ' · ' + (o.cat || '카테고리 자동') + (plan ? ' · ' + (qt.done.length + qt.skipped.length + 1) + '/' + (qt.done.length + qt.skipped.length + qt.list.length) + '편째' : ' · 남은 글 ' + qt.list.length + '편') + '</div>');
    await sleep(800);
    run(makePost(c.p.folder, c.p.src, o), o);
  }

  async function start(again) {
    done('실행됨');  // v10: 단축어는 바로 끝냄(그 뒤 일은 페이지에서 계속)
    if (!again) await sleep(300);
    lowBox(false);
    try {
      if (!again) for (var ew = 0; ew < (AUTO ? 40 : 6) && !editorDoc(); ew++) await sleep(500);  // 편집기가 늦게 뜨는 중이면 잠깐 기다림
      if (!again && !editorDoc()) {
        var ow = await openWriteFromBlog();
        if (!ow) return;  // 페이지가 바뀌는 중(다음 실행에서 이어감)
        try { localStorage.removeItem('msAfterPub'); } catch (e) {}
        await sleep(800);
      }
      say('⏳ 최근 글 불러오는 중…');
      if (!ctxP) ctxP = loadCtx(blogId()).catch(function () {});
      // 새 글쓰기 화면에 '작성 중인 글이 있습니다'가 떠 있으면 먼저 취소
      for (var pz = 0; pz < 4; pz++) { if (cancelDraftPopup()) { await sleep(700); } else if (pz) break; else await sleep(400); }
      watchDraftPopup(20000);  // 목록을 보는 사이 늦게 뜨는 창도 취소
      // v30: 서울 아이디(민솜 minsoaa가 아닌 아이디) 화면이면 서울 글만, 민솜 화면이면 민솜 글만 보여 줌(다른 블로그에 잘못 올리기 방지)
      var id = blogId();
      var seoul = !!id && id.toLowerCase() !== 'minsoaa';
      var posts = postsCache || await listPosts(id ? (seoul ? 'seoul' : 'minsom') : '');
      postsCache = posts;
      await Promise.race([ctxP, sleep(20000)]);
      if (!posts.length) throw new Error('저장소에서 글(index.html)을 찾지 못했습니다');
      if (autoMode()) { await runQueue(seoul, posts); return; }  // v37: 무인 예약 발행
      var h = '<div>올릴 글을 누르세요 (' + VER + (seoul ? ' · 서울 ' + id : id ? ' · 민솜' : '') + ')</div>' + WARN_AT;
      var warn = '', last = ''; try { last = localStorage.getItem('msPasteLast') || ''; } catch (e) {}
      var lastPop = ''; try { lastPop = localStorage.getItem('msPopLast') || ''; } catch (e) {}
      var lastPub = ''; try { lastPub = localStorage.getItem('msPubLast') || ''; } catch (e) {}
      if (lastPub) h += '<div style="font-weight:400;font-size:2.8vw;color:#888;margin-top:1vw">지난 발행 준비: ' + lastPub.replace(/</g, '&lt;') + '</div>';
      var lastDiag = ''; try { lastDiag = localStorage.getItem('msPubDiag') || ''; } catch (e) {}
      if (lastDiag) h += '<button id="ms-lastdiag" style="font:700 3.2vw sans-serif;padding:1.5vw 3vw;margin-top:1.5vw;border:0.4vw solid #111;border-radius:1.5vw;background:#fff;">지난 진단 복사</button>';
      if (lastPop) h += '<div style="font-weight:400;font-size:2.8vw;color:#888;margin-top:1vw">지난 작성 중 창: ' + lastPop.replace(/</g, '&lt;') + '</div>';
      if (last) h += '<div style="font-weight:400;font-size:2.8vw;color:#888;margin-top:1vw">지난 사진 진단: ' + last.replace(/</g, '&lt;') + '</div>';
      // v29: 이미 발행한 글은 아래로 접어 둠(회색). '발행한 글 보기'를 누르면 펼쳐짐
      try { await loadQueue(); } catch (e) {}  // v47: 대기열의 '예약됨' 표시를 목록에도 반영
      pubHits = null; pubMatch(posts);
      posts.forEach(function (p) { p.pub = pubState(p); });
      var fresh = posts.filter(function (p) { return !p.pub.on; });
      var olds = posts.filter(function (p) { return p.pub.on; }).slice(0, 12);
      // v32: 날짜별 색(오늘 초록 · 어제 노랑 · 그제 파랑 · 그 전 보라)과 날짜 표시
      var DAYC = [['#e5f8cd', '#2e7d32', '오늘'], ['#fff3bf', '#a66b00', '어제'], ['#dbeafe', '#1d4ed8', '그제'], ['#efe3ff', '#6b21a8', '']];
      var dayInfo = function (p) {
        var fd = folderDay(p.folder), m = String(p.folder).match(/^\d\d(\d\d)(\d\d)/);
        var ago = fd == null ? 3 : Math.max(0, todayNum() - fd), c = DAYC[Math.min(ago, 3)];
        var name = m ? (+m[1]) + '월 ' + (+m[2]) + '일' : '날짜 없음';
        return { key: m ? m[1] + m[2] : '', name: name, ago: ago, bg: c[0], fg: c[1], word: c[2] || (ago + '일 전') };
      };
      var btnOf = function (p, i) {
        var gray = p.pub.on, di = dayInfo(p);
        var chip = '<span style="display:inline-block;font:700 3.2vw/1.3 sans-serif;padding:0.4vw 1.6vw;margin-right:1.5vw;border-radius:1vw;background:' + (gray ? '#ddd' : di.fg) + ';color:#fff;vertical-align:0.3vw">' + di.name + '</span>';
        return '<button data-i="' + i + '" style="display:block;width:100%;text-align:left;font:700 3.8vw/1.35 sans-serif;' +
          'margin-top:2vw;padding:2.5vw;border:0.4vw solid ' + (gray ? '#bbb' : di.fg) + ';border-radius:1.5vw;background:' + (gray ? '#eee' : di.bg) + ';color:' + (gray ? '#888' : '#111') + ';">' +
          chip + p.title.replace(/</g, '&lt;') + '<br><span style="font-weight:400;font-size:3vw;color:' + (gray ? '#999' : '#555') + '">' +
          (gray ? p.pub.label + ' · ' : '') + p.folder + ' · 사진 ' + p.imgs + '장</span></button>';
      };
      var qn = 0; try { qn = (await queueTodo(seoul, posts)).list.length; pubHits = null; pubMatch(posts); } catch (e) {}
      if (qn) h += '<button id="ms-queue" style="display:block;width:100%;font:700 4vw sans-serif;margin-top:2.5vw;padding:2.5vw;border:0.5vw solid #0a58ca;border-radius:1.5vw;background:#dbeafe;color:#0a3d91;">🤖 대기열 ' + qn + '편 자동 예약 (끝까지 이어서)</button>';
      // v48: 여러 편 한꺼번에 예약(대기열 파일과 상관없이 안 올린 글이 있으면 늘 보임)
      var BB = 'display:block;width:100%;font:700 4vw sans-serif;margin-top:2.5vw;padding:2.5vw;border-radius:1.5vw;';
      var pn = planTodo(seoul, posts).list.length;
      if (pn) h += '<button id="ms-plan-go" style="' + BB + 'border:0.5vw solid #b35c00;background:#fff3bf;color:#7a4b00;">▶️ 하던 예약 이어서 (남은 ' + pn + '편)</button>';
      if (fresh.length) h += '<button id="ms-plan" style="' + BB + 'border:0.5vw solid #0a58ca;background:#0a58ca;color:#fff;">📅 여러 편 한꺼번에 예약</button>';
      if (!fresh.length) h += '<div style="font-weight:400;font-size:3.4vw;margin-top:2vw;color:#555">안 올린 글이 없습니다. 최근 글은 모두 발행했어요.</div>';
      var lastKey = null;
      fresh.forEach(function (p) {
        var di = dayInfo(p);
        if (di.key !== lastKey) {
          lastKey = di.key;
          var n = fresh.filter(function (q) { return dayInfo(q).key === di.key; }).length;
          h += '<div style="font:700 3.4vw sans-serif;color:' + di.fg + ';margin-top:3.5vw;padding-bottom:0.8vw;border-bottom:0.4vw solid ' + di.fg + '">' + di.name + ' · ' + di.word + ' · 안 올린 글 ' + n + '개</div>';
        }
        h += btnOf(p, posts.indexOf(p));
      });
      if (olds.length) {
        h += '<button id="ms-oldtog" style="display:block;width:100%;font:700 3.4vw sans-serif;margin-top:3vw;padding:2vw;border:0.3vw dashed #999;border-radius:1.5vw;background:#fafafa;color:#666;">발행한 글 ' + olds.length + '개 보기 ▾</button>' +
          '<div id="ms-olds" style="display:none">' + olds.map(function (p) { return btnOf(p, posts.indexOf(p)); }).join('') + '</div>';
      }
      // v53: 옛 글까지 다 보여 주므로 블로그 목록을 일부만 읽었으면 '이미 올린 글'이 안 올린 글로 보일 수 있음 → 맨 위에 알림
      var W = '<div style="font-weight:400;font-size:3.4vw;background:#fff4e0;color:#7a4b00;border-radius:1.5vw;padding:2vw;margin-top:2vw">⚠️ ';
      if (ctx.listErr || !ctx.listDone) warn += W + '블로그 글 목록을 다 읽지 못해 이미 올린 글이 섞여 있을 수 있습니다. 단축어를 다시 눌러 주세요.</div>';
      if (loadMiss) warn += W + '글 ' + loadMiss + '편을 불러오지 못했습니다. 안 보이는 글이 있으면 단축어를 다시 눌러 주세요.</div>';
      h = h.replace(WARN_AT, warn);
      say(h + closeBtn());
      bindClose();
      var ldb = document.getElementById('ms-lastdiag');
      if (ldb) ldb.onclick = function () { try { navigator.clipboard.writeText(lastDiag).then(function () { ldb.textContent = '복사됨 ✅ 채팅에 붙여 주세요'; }, function () { ldb.textContent = '복사 실패'; }); } catch (e) { ldb.textContent = '복사 실패'; } };
      var qb = document.getElementById('ms-queue');
      if (qb) qb.onclick = function () { PLAN_ON = false; QUEUE_LOOP = true; start(true); };
      var pg = document.getElementById('ms-plan-go'), pb = document.getElementById('ms-plan');
      if (pg) pg.onclick = function () { PLAN_ON = true; QUEUE_LOOP = true; start(true); };
      if (pb) pb.onclick = function () { showPlanner(seoul, posts, fresh); };
      var tog = document.getElementById('ms-oldtog');
      if (tog) tog.onclick = function () { var o = document.getElementById('ms-olds'), open = o.style.display !== 'none'; o.style.display = open ? 'none' : 'block'; tog.textContent = '발행한 글 ' + olds.length + '개 ' + (open ? '보기 ▾' : '접기 ▴'); };
      ui().querySelectorAll('button[data-i]').forEach(function (b) {
        b.onclick = async function () {
          var p = posts[+b.getAttribute('data-i')];
          if (!p.src) { b.disabled = true; b.style.opacity = '0.5'; }
          try { await fillPost(p); } catch (e) { fail('글 불러오기 실패', e); return; }
          showOptions(p, function () { start(true); });
        };
      });
      done('목록 표시됨: 화면에서 글을 고르세요');
    } catch (e) {
      if (autoMode()) { autoResult({ status: 'fail', step: '글 목록', msg: String(e && e.message || e) }); QUEUE_LOOP = false; }
      fail('글 목록 불러오기 실패', e);
      done('실패: ' + (e && e.message || e));
    }
  }

  if (window.__msTest) { window.__msTest({ buildPlan: buildPlan, lateFrom: lateFrom, planStart: planStart, takenTimes: takenTimes, planTodo: planTodo, showPlanner: showPlanner, runQueue: runQueue, stallWatch: stallWatch, setLoop: function (v) { QUEUE_LOOP = v; }, pubState: pubState, insertCard: insertCard, allDocs: allDocs, ensureBlank: ensureBlank, blankInfo: blankInfo, editorDoc: editorDoc, loadQueue: loadQueue, queueTodo: queueTodo, queueSkip: queueSkip, say: say, autoPublish: autoPublish, publishPrep: publishPrep, makePost: makePost, related: related, relPicks: relPicks, relOrPopular: relOrPopular, queueOpt: queueOpt, setCache: function (ps) { postsCache = ps; }, guessCat: guessCat, ctx: ctx, showOptions: showOptions, watchReopen: watchReopen, replaceRep: replaceRep, uploadInPlace: uploadInPlace, setRep: setRep, hlDiag: hlDiag, readState: readState, pubDiag: function () { return pubDiag; }, pubState: pubState, markPubDone: markPubDone, setNowTime: setNowTime, judge: judge, listPosts: listPosts, fillPost: fillPost, optKey: optKey, injectThumb: injectThumb, insertCard: insertCard, loadPost: loadPost, stripUrlText: stripUrlText, cardCount: cardCount, pubMatch: pubMatch, setPosts: function (ps) { pubHits = null; pubMatch(ps); } }); return; }  // 시험용(평소엔 없음)
  start();
  setTimeout(function () { done('실행됨'); }, 8000);
})();
