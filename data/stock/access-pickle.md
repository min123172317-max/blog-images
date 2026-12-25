# 글감 창고 접속 시험 — 피클 (2026-12-25)

- 시험 시각: 2026-12-25 09:05~09:55 KST
- 원칙: 출처마다 최근 문서 1건, 접속 시도는 최대 2회. 자동입력 방지 화면·로그인 요구는 나오지 않았고 우회하지 않았음.
- 경로: **curl** = 이 작업 환경의 shell curl(휴대폰 UA) · **web_fetch** = 수집기 도구 · **브라우저** = 원격 Chrome(Windows, exit: KR)
- 요약: 12곳 중 **열림 10, 부분 열림 2(성동구·강남구)**. curl만 되는 곳 6곳(서울시 보도자료·송파·양천·서울시보·전자관보·정보몽땅), 브라우저·web_fetch만 되는 곳 1곳(성동구·국토부도 curl 막힘), 기타 경로별 차이는 아래 표의 비고 참고.

| # | 대상 출처 | 시도 결과 | 최근 문서 제목 | 날짜 | 본문 한 문장 (원문 그대로) | 첨부 열림 여부 | 비고/오류 문구 (URL 포함) |
|---|---|---|---|---|---|---|---|
| 1 | 국토부 보도자료 (molit.go.kr) | 열림 (web_fetch·브라우저) | 철도안전 강화 종합대책 발표 “사후 대응에서 선제적 예방으로 전환” (철도안전정책과) | 2026-12-24 06:00 | 선로작업 안전관리 통합시스템 구축, 기관 간 소통개선을 위한 거버넌스 강화 | 열림 (브라우저 문서뷰어 6쪽) | https://www.molit.go.kr/USR/NEWS/m_71/dtl.jsp?lcmspage=1&id=95092790 · **curl 막힘**: 307 Temporary Redirect가 자기 주소로 반복(`Location: https://www.molit.go.kr/USR/NEWS/m_71/lst.jsp`, 2회) · web_fetch 열림(목록·상세) · 브라우저(exit KR) 목록·상세 열림·뷰어 6쪽 · 첨부 PDF web_fetch는 HTTP 500 |
| 2 | 국토부 고시 (molit.go.kr) | 열림 (web_fetch·브라우저) | 건설근로자의 기능등급 구분 관리 등에 관한 기준 (국토교통부 고시 제2026-830호, 공정건설지원과) | 2026-12-24 | 국토교통부 고시 제2026 - 830호 「건설근로자의 기능등급 구분 관리 등에 관한 기준」을 다음과 같이 일부개정합니다. | 열림 (브라우저 문서뷰어 7쪽) | https://www.molit.go.kr/USR/I0204/m_45/dtl.jsp?gubun=4&lcmspage=1&idx=19095 · **curl 막힘**: 307 반복(보도자료와 같은 증상) · web_fetch 열림(목록 gubun=4·상세) · 브라우저 열림, 바로보기 클릭→문서뷰어 7쪽 · 첨부 PDF web_fetch HTTP 500 |
| 3 | 토지이음 고시 (eum.go.kr) | 열림 (curl·브라우저) | 상주 도시관리계획(공원조성계획) 결정(변경) 및 지형도면 등 고시 (경상북도 상주시 고시 제2026-381호) | 2026-12-24 | 상주시 개운동 일원 남산근린공원 도시관리계획(공원조성계획) 결정(변경)에 대하여 「국토의 계획 및 이용에 관한 법률」 제30조, 제32조 및 「도시공원 및 녹지 등에 관한 법률」 제16조의2, 「토지이용규제기본법」 제8조의 규정에 따라 도시관리계획 결정(변경)과 지형도면 등을 다음과 같이 고시합니다. | 열림 (브라우저 다운로드 96,636 bytes) | https://www.eum.go.kr/web/gs/gv/gvGosiDet.jsp?seq=649516 · curl 상세 200(EUC-KR, --retry 2) · **첨부 curl은 막힘**: POST /web/FileDownload.do → HTTP 500 (2회) · 브라우저: 상세 열림, 첨부 클릭 시 상주시_2026-381호_고시.pdf 다운로드 · web_fetch: amMain 목록 열림 |
| 4 | 전자관보 (gwanbo.go.kr) | 열림 (curl) | 국토교통부고시 제2026-813호(수원〜인천 복선전철 건설사업 실시계획 변경(17차) 승인 고시) — 관보 제21390호 | 2026-12-24 | 국토교통부고시 제2026-366호(2026.07.15.)로 고시된 수원〜인천 복선전철 건설사업의 실시계획에 대하여 「철도의 건설 및 철도시설 유지관리에 관한 법률」 제9조 및 같은법 시행령 제14조에 따라 다음과 같이 고시합니다. | 열림 (PDF 5쪽, 199,267 bytes) | https://www.gwanbo.go.kr/ezpdf/customLayout.jsp?contentId=I0000000000000001797928407053000&tocId=I0000000000000001797840996174000&isTocOrder=N · curl: main.do 200 → /SearchRestApi.jsp POST(mode=daily, query=keyword_field_regdate:[20261224 TO 20261224] …) 200(27만 바이트 JSON) → /user/common/ofcttCntntDownload.do POST(cntnt_seq_no=tocId) 200으로 PDF 수신 · 오늘(12-25)은 "오늘 관보는 발행되지 않았습니다" (0건) · **브라우저 막힘**: searchDaily.do·main.do 2회 모두 30초 타임아웃·빈 문서 |
| 5 | 정책브리핑 첨부 PDF (korea.kr) | 열림 (curl) | 성탄절 연휴 한파·강설 대비, 안전관리 총력 (행정안전부, newsId=156795378) | 2026-12-24 18:00 (보도시점) | 이에 행정안전부(장관 한준호)는 12월 24일(목), 김용균 자연재난실장 주재로 ‘12.25.~28. 한파·강설 대비 관계기관 대책회의’를 개최했다. | 열림 (PDF 2쪽, 134,846 bytes) | https://www.korea.kr/briefing/pressReleaseView.do?newsId=156795378 · curl(--http1.1 --retry 3): 목록·상세 200, /common/download.do?fileId=198618503&tblKey=GMN 200(application/x-download) · **브라우저 부분**: pressReleaseList.do 1회 `net::ERR_TUNNEL_CONNECTION_FAILED`, 홈(korea.kr)은 7.1초에 열림 |
| 6 | 서울시 보도자료 (seoul.go.kr) | 열림 (curl) | ‘크리스마스까지 3만 호’ 시민 약속 지켰다…서울시, 올해 정비사업 3만 1,188호 착공 (주거정비과, nttNo=472879) | 2026-12-24 | 올해 25개 정비사업장에서 총 3만 1,188호가 착공해 연간 목표의 104%를 달성했다. | 열림 (PDF 9쪽, 448,484 bytes) | https://www.seoul.go.kr/news/news_report.do?bbsNo=158&nttNo=472879 · curl: 목록 200·상세 200·첨부 seoulboard.seoul.go.kr/comm/getFile?…fileNo=2 200 · **브라우저 부분**: 상세·목록 2회 모두 30초 타임아웃(제목만, 본문 "로딩중입니다") |
| 7 | 성동구 고시 (sd.go.kr) | 부분 열림 (web_fetch만) | 2027년도 사회복지법인 예산서 공고(화성영아원) (아동청년과, nttNo=364515) | 2026.12.24 | 「사회복지법인 및 사회복지시설 재무ㆍ회계 규칙」제10조(예산의 편성 및 결정절차) 제4항과 관련하여 우리 구 소재 사회복지법인 화성영아원의 2027년도 예산서를 아래와 같이 공고합니다. | 미확인 (PDF·xlsx 있음, 열기 미시도) | https://www.sd.go.kr/main/selectBbsNttView.do?bbsNo=184&nttNo=364515&key=1473 · **curl 막힘**: `curl: (60) SSL certificate problem: unable to get local issuer certificate` (2회) · web_fetch: 목록·상세 열림 · 브라우저: 상세 30초 타임아웃(빈 문서), 홈 sd.go.kr→/main/index.do는 제목·헤더 로드(계속 로딩) |
| 8 | 송파구 고시 (songpa.go.kr) | 열림 (curl) | 잠실미성크로바아파트 주택재건축정비사업 준공인가 및 공사완료 고시 (서울특별시 송파구 고시 제2026-154호) | 2026-12-24 | 신천동 17-6번지 일원 잠실미성크로바아파트 주택재건축정비사업에 대하여 「도시 및 주거환경정비법」제83조 규정에 의하여 준공인가를 하고, 같은 법 제83조제3항 및 같은 법 시행령 제74조 규정에 따라 다음과 같이 고시합니다. | 열림 (hwpx 92,383 bytes) | https://www.songpa.go.kr/www/selectGosiData.do?not_ancmt_mgt_no=34498&searchCnd=all&searchKrwd=&pageIndex=1&key=2776 · curl: 목록 200·상세 200·첨부 songpa.eminwon.seoul.go.kr/emwp/jsp/ofr/FileDown.jsp 200(쿼리 URL 인코딩 필요) · **브라우저 막힘**: 상세·홈 2회 모두 30초 타임아웃·빈 문서 |
| 9 | 강남구 고시 (gangnam.go.kr) | 부분 열림 (목록·상세만 curl) | 강남구도시관리공단 회계감사인 선임 결과 공고 (서울특별시 강남구 공고 제2026-2982호, 기획예산과) | 2026-12-25 | 2026~2028회계연도 강남구도시관리공단 회계감사인 선임 결과를 붙임과 같이 공고합니다. | 막힘 (SSL 인증서 오류) | https://www.gangnam.go.kr/notice/view.do?not_ancmt_mgt_no=66587&mid=ID05_040201 · curl: 목록 200·상세 200 · **첨부 막힘**: gangnam.eminwon.seoul.go.kr FileDown_gn.jsp → `[SSL: CERTIFICATE_VERIFY_FAILED] unable to get local issuer certificate` · 미리보기 /file/1/get/…/noticePreview.do는 200(HTML만) · **브라우저 부분**: 상세 제목 로드, 본문 미표시 30초 타임아웃 |
| 10 | 양천구 고시 (yangcheon.go.kr) | 열림 (curl) | 조합설립인가 및 지형도면 고시(목4동 78-1번지 일대 모아타운 A1구역 가로주택정비사업) (서울특별시 양천구 고시 제2026-119호) | 2026-12-24 | 우리 구 목동 728-1번지 일대 “목4동 728-1번지 일대 모아타운 A1구역 가로주택정비사업”의 조합설립인가 신청과 관련하여 「빈집 및 소규모주택 정비에 관한 특례법」 제23조제1항 규정에 따라 조합설립인가 처리하고 제9항 및 「토지이용규제 기본법」 제8조에 따라 사업시행구역에 관한 지형도면을 다음과 같이 고시합니다. | 열림 (hwpx 312,108 bytes) | https://www.yangcheon.go.kr/site/yangcheon/ex/seol/seolContentDeailView.do?not_ancmt_mgt_no=48980 · curl: 목록·상세 200, 첨부 eminwon.yangcheon.go.kr/emwp/jsp/ofr/FileDown.jsp 200 · 브라우저: 30초 타임아웃 후 약 40초에 본문 표시(느림) |
| 11 | 서울시보 (공식: www.seoul.go.kr/func/seoulsibo/list.do) | 열림 (curl) | 서울시보 제4200호 — 서울특별시 고시 제2026-733호 이수~과천 복합터널 민간투자사업 실시계획(변경) 승인 고시 (31쪽) | 2026-12-24 | 이수~과천 복합터널 민간투자사업의 실시계획에 대하여 ｢사회기반시설에 대한 민간투자법｣ 제15조 제1항, ｢국토의 계획 및 이용에 관한 법률｣ 제88조 및 제91조에 따라 승인하고, …(중략)… 다음과 같이 고시합니다. | 열림 (PDF 114.1MB·1,034쪽, 119,663,152 bytes 전부 수신) | https://www.seoul.go.kr/func/seoulsibo/list.do → 상세 https://www.seoul.go.kr/func/seoulsibo/detailview.do?cn_seq=27830 → PDF https://www.seoul.go.kr/func/seoulsibo/fileDownload.do?fileName=seoulsibo_20261223170155_02628.pdf · event.seoul.go.kr는 www.seoul.go.kr 메인으로 리다이렉트 · curl: 목록 200·상세 200·PDF 200(curl -m 280) · **브라우저 막힘**: list.do 30초 타임아웃·빈 문서 |
| 12 | 정비사업 정보몽땅 (cleanup.seoul.go.kr) | 열림 (curl) | 오류동 4번지 일대 주택정비형 재개발사업 조합설립주민협의체 부위원장(주민대표) 선거일 및 선거인명부 확정 등 공고 (2026-12-23, 구로구, bbsSn=13277) | 2026-12-23 | 「서울특별시 도시 및 주거환경정비 조례」제82조 및 「조합설립 지원을 위한 업무기준」(서울시 고시 제2016-354호, 2016.11.10.) 제8조에 따른 조합설립주민협의체 구성을 위한 부위원장(주민대표) 선거일 및 선거인명부 확정, 위원 추첨 일정 등에 관한 사항을 다음과 같이 공고합니다. | 열림 (PDF 5쪽, 1,484,226 bytes) | https://cleanup.seoul.go.kr/cleanup/bbs/vscr.do?cpage=1&searchCode=&searchValue=&bbsClCode=100&ctgryClCode=100&bbs.bbsSn=13277 · curl: 목록·상세 200, 첨부는 페이지 CSRFToken+쿠키로 POST /cleanup/cmmn/cmmn-atchmnfl/dwldWithCsrf.do 200 · 브라우저: 30초 타임아웃 후 약 40초에 본문 표시(느림) |

## 경로별 결과 요약 (curl / web_fetch / 브라우저)

| 출처 | shell curl | web_fetch | 브라우저(원격 Chrome) |
|---|---|---|---|
| 1 국토부 보도자료 | 막힘 (307 반복) | 열림 | 열림 (뷰어 6쪽) |
| 2 국토부 고시 | 막힘 (307 반복) | 열림 | 열림 (뷰어 7쪽) |
| 3 토지이음 | 열림 (첨부 POST 500) | 열림(목록) | 열림 (첨부 다운로드 성공) |
| 4 전자관보 | 열림 (API POST) | 미시도(기존 기록: 한 줄만) | 막힘 (30초 타임아웃·빈 문서) |
| 5 정책브리핑 PDF | 열림 | 미시도 | 부분 (목록 터널 실패, 홈 열림) |
| 6 서울시 보도자료 | 열림 | 미시도 | 부분 (타임아웃, 본문 로딩중) |
| 7 성동구 | 막힘 (SSL 인증서) | 열림 | 부분 (홈만 로드, 상세 타임아웃) |
| 8 송파구 | 열림 | 미시도 | 막힘 (30초 타임아웃·빈 문서) |
| 9 강남구 | 부분 (목록·상세 200, 첨부 SSL 막힘) | 미시도 | 부분 (제목만 로드, 본문 미표시) |
| 10 양천구 | 열림 | 미시도 | 열림 (약 40초 걸림) |
| 11 서울시보 | 열림 | 미시도 | 막힘 (30초 타임아웃·빈 문서) |
| 12 정보몽땅 | 열림 | 미시도 | 열림 (약 40초 걸림) |

## 다음에 쓸 요령
- 국토부(molit.go.kr)는 curl이 307 리다이렉트로 막히므로 **브라우저**(또는 web_fetch)로 연다.
- 성동구·강남구·송파구·서울시보·서울시 보도자료는 **curl**이 빠르고 확실하다(브라우저는 30초 타임아웃 잦음).
- 첨부: 토지이음 PDF는 curl POST가 500이므로 브라우저 클릭으로 받는다. 강남구(eminwon) 첨부는 curl SSL 인증서 오류로 막혔다. 양천·송파 첨부는 쿼리(파일명에 공백·한글)를 URL 인코딩해야 받아진다.
- 전자관보는 curl로 `/user/search/getDailyBaseInfo.do`·`/SearchRestApi.jsp`(mode=daily) POST 후 `/user/common/ofcttCntntDownload.do`(cntnt_seq_no=tocId)로 PDF를 받는다. 12-25는 관보 미발행.
- 공공 사이트 다수는 첫 요청이 끊기거나 느리므로 curl은 `--retry 3 --retry-all-errors`, 브라우저는 30초 뒤 한 번 더 기다려 본다(양천·정보몽땅은 40초쯤에 열림).
