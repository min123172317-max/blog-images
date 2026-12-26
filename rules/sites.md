# 민솜 자료 경로 모음 (image.md 4-6-1~4-6-3 + write.md 3-16 + seoul.md 6-9·6-11 사이트 요령, grep 전용)
읽는 법: 처음부터 다 읽지 않습니다. 사이트·기관·문서를 열기 직전에 그 이름으로 grep해 해당 줄만 봅니다(예: `grep -n "korea.kr\|정책브리핑" rules/sites.md`).
막힌 사이트는 data/blocked_sites.md가 먼저입니다. 번호(4-6-1~4-6-3, 3-16)는 다른 규칙이 가리키므로 바꾸지 않습니다.

## A. 이미지 찾기용 (rules/image.md 4-6에서 옮김)
4-6-1. 접속·다운로드 공통
  - ★막힌 사이트는 data/blocked_sites.md 한 곳만 봅니다. 열기 전에 사이트·언론사 이름으로 grep하고, 새로 막히면 거기에 한 줄 추가합니다.
  - ★국토부 보도자료·경기도 뉴스·청와대·재정경제부는 2026-12-26부터 열림: `python3 -I tools/official_news.py`(국토부는 쿠키를 받아야 함: curl -c 파일 -L --http1.1 --retry 5). 다른 막힌 곳의 최신 결과는 data/access/결과.md.
  - 시도하지 않음: molit(국토부, 보도자료 말고 다른 메뉴)·eum(토지이음)·eiass(환경영향평가), 고시공고 첨부(eminwon.*.go.kr, 아래 예외만), 문서 미리보기(Synap 뷰어) 화면, LH 미리보기(attachApiPreviewGallery), 법령 별표 원문(law.go.kr), DART 회사명 상세검색, 경기도 온누리(gg.go.kr/onnuri). 사용자에게 파일을 요청하지 않고, 4-7 보조자료로 채운 뒤 막힌 사이트 이름만 한 줄로 알립니다.
    · eminwon 예외: 재개발·재건축 글에서 해당 구역 고시문(관리처분계획인가·정비구역 지정 변경 등, 지형도면 포함)·공람안이 필요할 때만 1회 시도합니다(수원시: 공고/고시 게시판 제목검색 → goDownLoad의 https://eminwon.suwon.go.kr/emwp/jsp/ofr/FileDown.jsp?user_file_nm=…&sys_file_nm=…&file_path=…, 구로구 FileDown.jsp는 열린 적 있음). 실패하면 바로 보조자료로 넘어가고, UA·Referer를 꾸미는 우회는 하지 않습니다(보안 검사에 막힘).
    · LH 첨부 받기(galleryDownload.es·boardDownload.es)는 열립니다.
  - ★재시도: 공공 사이트의 첫 요청 끊김은 막힘이 아닙니다(korea.kr·mediahub·news.seoul citybuild·incheon·ifez·안산·하남·용인·수원·snvision). 처음부터 `curl --retry 4 --retry-all-errors -m 시간`으로 받고, 이렇게 2번 실행해도 실패하면 넘어갑니다. 성남시 본청(seongnam.go.kr)만은 1회 시도 후 바로 넘어갑니다.
  - 시간 제한(-m)은 꼭 붙입니다: 그림·웹페이지 30초, PDF·hwp 120초, 50MB 이상 첨부 500초. 응답 없이 멈추는 첨부(수원 common-upload 등)에서 몇 분씩 버리지 않기 위함입니다.
  - 일반 첨부를 받을 때 Referer·휴대폰 UA·--http1.1 지정은 됩니다(용인·ifez·수원 ND_fileDownload). 금지는 위 eminwon 우회뿐입니다.
  - 받기 전에 파일명으로 거릅니다:
    · 첨부 파일명에 현장·행사·시장·청사·전경·조감도·투시도가 있으면 받지 않습니다(민국이 조감도를 요청한 경우만 받음).
    · 지자체 보도자료 첨부 jpg는 대부분 시장·행사·면담 사진입니다 → 파일명에 노선·위치·구상·계획·'자료사진'이 있을 때만 받고, 사업 안내 페이지(contents.do 등) 본문 그림부터 엽니다.
    · 정부·지자체 보도자료 hwp·hwpx 안 그림은 대개 로고·배너뿐입니다 → PDF·'발표자료'·첨부 png·jpg가 따로 있으면 그것부터 받고 hwp는 열지 않습니다. 서울시 보도자료도 PDF 먼저입니다.
  - 큰 첨부(50MB 이상, 서울시 보도자료 hwp는 90MB 넘기도 함)는 이어받기가 안 되므로 처음부터 `curl -sSL -m 500 … -w '%{size_download}'`로 한 번에 받고 `file`로 'Hancom HWP'가 나오는지 확인합니다(중간에 끊기면 'Can't read SAT'). 100MB 넘는 PDF(화성 2040 계획 등)는 작업 시작 때 run_in_background로 먼저 받습니다.
  - 스크립트 파일은 Bash heredoc 대신 Write 도구로 만듭니다(heredoc이 안전검사에 걸려 멈춘 적 있음). 이미 있는 도구(4-9)는 새로 짜지 않습니다.

4-6-2. 사이트별 요령
  [정부·공공기관]
  - korea.kr(정책브리핑): 발표일을 알면 웹검색 대신 `python3 -I tools/klist.py 시작일 종료일 '키워드' [최대쪽]`으로 날짜별 목록(pressReleaseList.do?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD)에서 제목을 찾습니다(검색 0회). 기간은 발표일 ±3일, 최대쪽 14 이하, 키워드는 지명 1개(요약문까지 매칭돼 넓은 낱말은 무관한 줄이 나옴). 약 1년 이전 날짜는 필터가 안 먹으므로 그때만 웹검색합니다. '부처 브리핑'(policyBriefingView)에는 첨부가 없고, 첨부는 보도자료(pressReleaseView)에서 받습니다. 정책뉴스 주소만 있으면 같은 날 보도자료에서 첨부를 찾습니다. 국토부 보도자료 첨부도 여기서 받습니다.
  - 정책뉴스 본문 그림(newsWeb/resources/attaches): 2021년 이전 광역교통 지도 원본이 여기 있습니다. 4-3 언론 그래픽 여부를 확인합니다.
  - 국가철도공단(kr.or.kr): 사업현황 페이지 그림(img_05010402_NN.jpg 등, alt에 노선명)을 씁니다. 받은 그림 주소는 주소록에 적어 다음 글이 페이지를 다시 열지 않게 합니다. 사업현황 글을 찍을 때는 Playwright로 txt_box만, 고정 머리줄(position fixed·sticky)을 숨기고 폭 560px로 찍습니다. 4차 철도망 소개 페이지(m=05010102)에는 계획도가 없습니다. 월판선 글은 공단 보도자료 hwp(2019) BIN0001 노선도부터 봅니다.
  - 법령: ★2026-12-11부터 법령 조문·별표 캡처는 본문 사진으로 쓰지 않습니다. 아래는 민국이 직접 요청할 때만. 조문 본문은 `node tools/law_cap.js "법령명" "제8조(" 출력.png ["멈출항"] ["시작항"]` → `python3 -I tools/cap.py 출력.png 최종.jpg`(좌표 없음)로 찍습니다. 도구가 멈출 항부터·시작 항 앞, 아이콘 줄·체크박스·떠 있는 버튼을 숨기고 조문(.lawcon)만 찍으며, 시작 항을 주면 조 제목을 맨 위에 다시 붙이고, 실패하면 스스로 3회까지 다시 엽니다. 별표(소음 기준 등 기준표)는 law.go.kr에서 받지 않고 같은 기준표가 실린 지자체 매뉴얼·업무편람 PDF로 바로 대체합니다.
  - DART: 공시일을 알면 날짜별 목록 https://dart.fss.or.kr/dsac001/mainK.do?selectDate=YYYY.MM.DD (코스닥, 페이지는 search(n))에서 회사명으로 rcpNo를 찾고, 본문은 main.do의 목차 값으로 /report/viewer.do를 Playwright로 열어 표 요소만 캡처합니다. 공시일은 회사 IR 페이지(irgo.co.kr) 공시 목록이나 웹검색 1회로 확인합니다.
  - ★분양가·공급금액: 청약홈 입주자모집공고(www.applyhome.co.kr·static.applyhome.co.kr)가 1순위, 막히면 KB부동산(kbland.kr·api.kbland.kr) 분양 정보, 공고문 PDF 사본(files-scs.pstatic.net)도 씁니다. 첫 사용 때 접속 결과를 data/blocked_sites.md에 적습니다. 공급금액 표는 글자형(4-4-1)입니다.
  - 통계: 시군구 주간인구지수는 공식 그림이 없습니다(통계청 2020 총조사 보도자료는 시도별 그림 20뿐). 찾지 말고 처음부터 보조자료(그림 20 또는 같은 글의 통근 통계 그래프)로 채우고, 원고에 쓸 때는 4-8 ④에 [원고 근거] 'KOSIS 수치, 공식 그림 없음'을 적습니다.
  [서울]
  - mediahub(내 손안에 서울): 본문 HTML의 uploads 주소를 grep해 한 번에 받고, 같은 그림이 로고 있는 판·없는 판 둘이면 로고 없는 판을 고릅니다. uploads/2026/01·02 경로는 모든 글에 붙는 사이드바 공통 그림이라 받지 않습니다.
  - 정보몽땅(재개발·재건축): 첨부는 게시판 페이지를 쿠키 저장으로 연 뒤 dwldWithCsrf.do POST로 받고, 조합 진행단계 캡처는 `.main-view-wrap` 첫 요소입니다. 추진현황 표는 tools/cleanup_table.js.
  [경기]
  - 시·군 사업 그림: 검색 전에 시청 누리집 '주요사업' 소개 페이지(contents.do?key=…)의 본문 이미지(/site/www/images/contents/cts{key}_imgNN.jpg)부터 받습니다. 위치도가 그대로 있는 경우가 많습니다.
  - 경기도교통정보센터(gits): 본문 그림은 img 주소가 아니라 data:image base64로 박혀 있으니 그것을 꺼냅니다.
  - 수원: 교통·통계 글은 수원시정연구원(suwon.re.kr) 보고서 PDF부터(철도 글은 SRI Brief 112호 7·9쪽). 수원시 첨부는 /component/file/ND_fileDownload.do?id=… + Referer로 받습니다(common-upload 경로는 HTML이 오거나 멈춤, -m 30). 군공항 페이지(airforce_new) 그림은 투명 PNG입니다(4-6-3).
  - 화성: 철도 공정 글은 화성시 월간 철도현황 PDF(1쪽 줄글·2쪽 노선도, 띠 노선도는 마스크에 흰 배경 합성)와 공단 사업현황 그림. 통계는 검색 대신 화성시 통계 자료실 https://www.hscity.go.kr/www/user/bbs/BD_selectBbsList.do?q_bbsCode=1023 을 한 번 열어 사회조사·사업체조사·통계연보 첨부(/component/file/ND_fileDownload.do)를 바로 받습니다. 사회조사 PDF는 권역별 통근·통학 표·교통수단 그래프, 사업체조사 zip 안 '01. … 결과.hwp'는 BIN0001 종사자 추이 그래프라 화성 일자리 글은 이 hwp부터 엽니다.
  - 용인: 끊기면 휴대폰 UA로 다시 받습니다. 제목 검색 https://www.yongin.go.kr/user/bbs/BD_selectBbsList.do?q_bbsCode=1020&q_searchKeyTy=sj___1002&q_searchVal=검색어&q_rowPerPage=50, 첨부 /component/file/ND_fileDownload.do?q_fileSn=…&q_fileId=…
  - 성남: 비전성남(소식지)은 처음부터 휴대폰 주소 https://m.snvision.seongnam.go.kr/a.html?uid=번호 로 받고, 그림(snvision.seongnam.go.kr/imgdata/…)은 재시도 규칙대로 받습니다. 위례삼동선·8호선 판교연장 등 성남 철도 노선도가 여기 있습니다(기자회견·시청 전경 사진도 섞여 있음).
  - 1기 신도시 재건축: 해당 시 '노후계획도시 정비사업 공지사항' 게시판의 특별정비계획서 PDF부터 엽니다(군포: www.gunpo.go.kr/www/selectBbsNttList.do?bbsNo=1003416&key=1008926, 3~4쪽 위치도). 분당 선도지구(시범·샛별·목련·양지) 공식 조감도는 비전성남·정책브리핑에 없고 기사는 항공사진뿐이니 찾지 말고 4-2 일반 썸네일로 갑니다.
  - 역세권 생활권 글은 지자체 버스노선 개편 자료(전체노선도)를 먼저 봅니다(역·마을이 한 지도에 나옴).

4-6-3. 문서 다루기
  - 큰 PDF(100쪽 이상)는 쪽마다 pdftotext를 돌리지 않고 `pdftotext -layout 문서.pdf 전체.txt 2>/dev/null` 한 번으로 뽑아 쪽 구분 문자(\f)로 나눠 표·그림 제목을 grep해 쪽 번호를 찾습니다. 주소록에는 'PDF n쪽(인쇄 m쪽)'을 함께 적습니다(인쇄 쪽과 어긋나는 문서가 많음).
  - 해상도 먼저: 고시·시보 PDF 속 도면은 `pdfimages -f 쪽 -l 쪽 -list 문서.pdf`로 그림 크기·ppi부터 봅니다. 150ppi 미만이거나 그림 폭 700px 미만이면 글자가 안 읽히므로 렌더링·미리보기 없이 건너뜁니다.
  - 가로 띠로 쪼개진 PDF 그림: 띠 3장 안팎이면 pdfimages로 꺼내 세로로 이어 붙이고(원본 해상도), 그보다 많거나(4차 철도망 8쪽 전국 계획도 띠 12장 등) 글자가 띠 경계에 걸리면 쪽을 250~400dpi로 렌더한 뒤 cap.py로 지역만 자릅니다.
  - 끊긴 PDF는 안의 JPEG를 직접 추출합니다.
  - HWP는 `python3 -I tools/hwp_images.py 문서.hwp 출력폴더`로 그림을 꺼내고, hwpx는 렌더를 시도하지 말고 unzip → BinData입니다. 꺼낸 그림은 BIN 번호·내용을 주소록에 적습니다(4-9).
  - 투명 PNG(RGBA): 그대로 모아보기하면 글자가 까맣게 보이므로 흰 배경을 합성한 뒤 모아보기·cap.py에 넣습니다.
  - 값이 머리줄과 뒤바뀌어 보이는 표(예: 면적 칸에 면수)는 독자가 잘못 읽으므로 캡처하지 않고 다른 그림으로 채웁니다.


## B. 글 조사용 (rules/write.md 3-16에서 옮김)
3-16. 조사 경로 (웹검색 전에 먼저 엶)
  - 경기 남부 철도 일정·사업비: 화성시 '철도사업 추진현황(월간)' hscity.go.kr q_bbsCode=1131(첨부 /component/file/ND_fileDownload.do, 1쪽 줄글·2쪽 노선도) → 국가철도공단 사업현황 kr.or.kr/sub/info.do?m=05010202(일반철도)·m=05010402(광역철도): 사업기간·총사업비·공정률. 착공 전(이월) 사업은 공단에 없음.
  - 발표 직전·당일 국토부: korea.kr 보도자료 최신 목록 pressReleaseList.do?pageIndex=1 → 없으면 정책뉴스(공청회 당일 오후에 계획안 숫자가 먼저 올라옴). molit.go.kr 상세는 막힘.
  - korea.kr 첨부: 게시물 페이지에서 fileId grep → download.do(Referer에 원 게시물 주소). 첫 요청 끊김이 잦으니 처음부터 `curl --retry 4 --retry-all-errors`. 용인·하남·인천·안산 등 시청도 같음(휴대폰 UA).
  - 지자체 일정·재정의 속내: 시의회 회의록(화성 council.hscity.go.kr mntsViewer.php는 curl로 본문 통째) · 시의회 결의안 첨부(의왕 bill.do → billAttachDownload hwpx). 보도자료보다 일정·사업 구분을 정직하게 보여 줌.
  - 지자체 목록 검색: 하남 sosik 목록 searchCnd=SJ&searchKrwd=노선명, 남양주 nyj.go.kr searchKrwd, 화성 보도자료 q_rowPerPage=100 한 번에 훑기, 광명 news.gm.go.kr는 목록·검색이 무시되므로 view.html?idxno=번호 직접(약 월 150번씩), 의정부 원문은 경기도교통정보센터 gits.gg.go.kr/web/newboard/3386.do(시군 재게시).
  - 예타 통과 노선: KDI 예타 보고서 PDF(/common/studydown.jsp, Referer·UA 필요). 예산 특집: 국회예산정책처 '예산안 위원회별 분석(국토교통위원회)' PDF.
  - 국회 법안 원문: opinion.lawmaking.go.kr/gcom/nsmLmSts/out/{의안번호}/detailRP(상세 페이지로 쿠키를 받은 뒤 Referer를 붙여 /better/atchFile/download/{번호}). likms·open.assembly는 막힘.
  - 법령 조문: `tools/law_fetch.py`. 조문마다 부르지 말고 `--grep 낱말` 또는 `--save` 한 번 후 grep(조문 반복 호출은 '14의2'에서 멈춤). 비교 사례: korea.kr 보도자료 날짜별 목록.
  - 통계(직장인·인구·통근): 화성시 통계 자료실 https://www.hscity.go.kr/www/user/bbs/BD_selectBbsList.do?q_bbsCode=1023 사회조사 최신 PDF(2025년판 14-3·14-4쪽 권역별 통근 지역·시간 표), 다른 시는 '○○시 사회조사 보고서', 도시 간 비교는 수원시정연구원 제120호 주간인구지수. 200쪽 넘는 PDF는 pdftotext 뒤 통근·종사자·권역을 grep해 그 쪽만 읽습니다.
  - 서울: 노선 글은 도시철도망 요약보고서 pdftotext 후 노선명 grep(표 4-xx 직승·환승, 10-xx 버스 중복) → mediahub 10문10답·내 손안에 서울. 전월세 계약 수는 부동산정보광장 land.seoul.go.kr getPriceList.do(주소록에 호출법). 자치구 공약 관리카드 PDF(예: 양천 pledge9_xx.pdf)에 노선도·일정이 한 번에.
  - 공공데이터포털 파일: /tcs/dss/selectFileDataDownload.do?publicDataPk=…&publicDataDetailPk=…로 atchFileId → /cmm/cmm/fileDownload.do?atchFileId=…&fileDetailSn=1.
  - KB 통계: kbland.kr 자동 접속은 끊김 → kbfg.com 주택시장리뷰 PDF(reportList.do→FileDown.do).
  - 도시기본계획 원문: 화성은 고시공고가 아니라 '부서별 새소식' q_bbsCode=1183. 170MB급 PDF는 run_in_background로 먼저 받고 %%EOF로 끝까지 받았는지 확인.
  - HWP 원문: `pip install olefile` 뒤 BodyText 스트림을 zlib(-15)로 풀고 레코드 tag 67(문단 텍스트)을 UTF-16으로 읽습니다.


## C. 서울 블로그용 (seoul.md 6-9·6-11에서 옮김, 2026-12-19, 원문 그대로)
  · 통합심의 결과(2026-11-18 목동 재건축 글): 웹검색 대신 www.seoul.go.kr/news/news_report.do?bbsNo=158&srchKey=sj&srchText=통합심의&cntPerPage=40 목록에서 회차별 글(nttNo)을 열고, 첨부 hwp(seoulboard getFile)를 받아 본문 텍스트에서 단지명을 grep합니다(웹검색 약 2회 절약). 목록·첨부가 끊기면 2~3회 재시도합니다.
  · ★1단계는 정비사업 정보몽땅 구역 페이지(2026-11-17 노량진1구역 글: 검색 0회로 3장 확보). 웹검색 1회로 cafeId(구역 조합 페이지 주소의 cafeId=…)를 찾은 뒤 아래 4개를 바로 받습니다. 위치도 `https://cleanup.seoul.go.kr/cafe/mastr-cleanup-bsnsSumry/execute.do?cafeId=ID&stepSeCode=103&div=locImage`, 배치도 `div=posImage`, 조감도 `div=sceImage`(썸네일 후보), 단위세대 평면도 `https://cleanup.seoul.go.kr/service/opendata/cafeOthbc/vscrCafe.do?cafeId=ID&othbcIemSn=205`(84 타입 img는 '84A' 표 바로 뒤). 페이지 HTML에서 `/servlet/image…` 주소를 grep해 받습니다. 정보몽땅 그림은 사업시행인가 당시 계획일 수 있으므로 최신 세대수·층수는 서울시 보도자료 첨부 도면을 우선합니다(옛 배치도는 '계획 변경 전후'·'공사비 기준 계획' 증명에 씀).
  · 정보몽땅 메모(2026-11-25): stepSeCode는 추진위 101·조합 102·사업시행 이후 103 / 조합설립 전 단지는 정보몽땅을 건너뛰고 고시문·수권분과 보도자료로 / 추진현황 표 고시일이 고시문과 다르면 캡처하지 않음 / 84 평면도는 없을 수 있음 / 서울 노선 글은 도시철도망 보고서를 pdftotext로 먼저 / news.seoul.go.kr/citybuild 첨부 zip은 cp949라 python zipfile로 풂.
  · ★보도자료 제목에는 단지명이 없을 때가 많습니다(예: 「제13차 신속통합기획 수권분과위원회 개최결과」, 2026-11-17 풍납극동 글). 단지명 제목 검색이 비면 웹검색하지 말고 회의 종류로 목록을 찾습니다: `www.seoul.go.kr/news/news_report.do?bbsNo=158&srchKey=sj&srchText=수권분과`(또는 통합심의·도시계획위원회) → 회의일 다음 1~3일 등록 글. 한 첨부에 여러 안건 보도자료가 들어 있으므로 본문에서 단지명을 확인합니다.
  · hwpx 첨부는 zip입니다: `unzip -q 파일 -d 폴더` 뒤 BinData/의 원본 그림을 쓰고, Contents/section0.xml에서 각 그림 앞 글자(□ 위치도·배치도·조감도)로 어느 단지 그림인지 확인합니다(PDF 캡처보다 해상도 높음, 검색 0회). hwp(옛 형식)는 tools/hwp_images.py.
  · 자치구 '재건축단지·재개발구역' 현황 페이지(예: 송파구 www.songpa.go.kr/www/contents.do?key=6165)에 추진내역 날짜와 '정비사업 추진단계' 그림이 있어 1번 소제목(지금 어느 단계) 자료로 씁니다. 건축계획 줄은 옛 안일 수 있으니(풍납극동: 45층 570세대로 남아 있었음) 날짜·단계만 근거로 쓰고, 캡처는 추진내역 마지막 줄~추진단계 그림만 자릅니다.
  · 정비구역 지정 고시가 나면 서울시보 고시문 PDF(urban.seoul.go.kr/UpisArchive/DATA/PM/pdf/…, 서울도시공간포털)를 1번 소제목 1순위로 엽니다(정비구역 결정도·토지이용계획도). 웹검색 allowed_domains에 urban.seoul.go.kr을 넣으면 바로 나옵니다.
  · 서울 자료원(2026-11-17 서부선 글에서 확인, 검색 0회로 먼저 엶): ① 서울시 교통 뉴스 news.seoul.go.kr/traffic/?s=노선명 (보도 본문 그림·첨부 pdf, 도시철도망 구축계획 본보고서 archives/519066: 노선별 노선도·사업비·재원조달 표) ② 서울시 보도자료 www.seoul.go.kr/news/news_report.do?nttNo=… 첨부 hwp(seoulboard.seoul.go.kr/comm/getFile, 큰 파일은 백그라운드로 받음; 그림은 tools/hwp_images.py, 1쪽 줄글은 hwp 안 PrvImage) ③ 정비사업 정보몽땅 cleanup.seoul.go.kr 구역 사업개요의 위치도(div=locImage)·배치도(posImage)·조감도(sceImage) ④ 연계 광역철도는 korea.kr 국토부 보도자료 pdf '참고' 노선도. ⑤ 서울시 예산서 사업설명서 yesan.seoul.go.kr/upload/…pdf(웹검색 allowed_domains에 yesan.seoul.go.kr, "사업명(민자)" 검색 1회): 철도 총사업비·국비/시비/민자 분담·연장·정거장 수·추진경위(협약·실시계획 날짜)가 5쪽 안에 있어 사업비 소제목 근거로 바로 씀(2026-11-18 동북선 글: 2021 예산서로 총사업비 1조4,360억 확인).

## D. 2026-12-19 주간 최적화로 더한 요령 (피드백 반복·헛걸음)
  - korea.kr pressReleaseList의 srchKeyword는 무시됨 → klist.py 날짜별 목록이나 최신 목록 1~2쪽만 훑기. 목록·보도자료 첫 요청 끊김이 잦으니 --http1.1 + --retry 4.
  - 농식품부(mafra.go.kr) 보도·설명자료는 끊김 → korea.kr '사실은 이렇습니다'(actuallyView)에서 같은 PDF를 받음(klist.py는 pressReleaseList만 봄).
  - 안양시: anyang.go.kr는 'www.' 없이 curl하면 끊기고 www.를 붙이면 열림. 고시공고(emwsWebView.do)는 오류 페이지로 리다이렉트 → 보도자료(selectPressRelease)·contents.do를 씀. 보도자료 첨부 jpg는 대부분 행사·청사 사진.
  - 서울 지하철 역간거리·소요시간: data.go.kr 2026판은 소요시간 열이 빠짐 → 서울열린데이터광장 OA-12034. 역별 승하차 openapi.seoul.go.kr:8088은 포트 차단(blocked_sites).
  - 역 층·출구·단지 거리: data.go.kr 국가철도공단 역구조·엘리베이터·철도역 정보 + 시 공동주택현황(좌표)으로 검색 없이.
  - 레저세·지방세 세목 글: 국회예산정책처 「대한민국 조세」(세목별 징수액 그래프·지역별 표)부터.
  - 공공 자료 열쇠(API) 목록(2026-12-25, 오픈소스 public-apis-4Kr에서 우리 글에 맞는 것만 추림): 모두 무료 인증키가 필요하고 아직 키가 없습니다. 전체 목록은 https://github.com/yybmion/public-apis-4Kr
    · 아파트 실거래가(국토부): apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev. 막힌 rt.molit.go.kr의 우회로 후보. 이 환경에서 https는 끊기고 http는 응답함(키 없음 401)
    · 환경영향평가 사업구역: www.eiass.go.kr/openapiguide(이 환경에서 접속 안 됨) · 경기데이터드림 openapi.gg.go.kr(열림) · 철도산업정보센터 openapi.kric.go.kr(열림) · 국가교통정보센터 openapi.its.go.kr:9443(접속 안 됨)
