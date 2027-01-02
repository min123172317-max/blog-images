# 막힌 사이트 기록 (민국이 모아서 한꺼번에 해결할 목록 — 기억용)
기록만 하는 파일입니다. 해결 전까지 이미지 찾기는 rules/image.md 4-6의 '시도하지 않는 사이트' 규칙을 따릅니다.
새로 막히는 사이트가 생기면 맨 아래 표에 한 줄 추가하고 사진과 같은 push에 포함합니다.

| 사이트 | 증상 | 처음/최근 확인 | 필요했던 자료 |
|---|---|---|---|
| molit.go.kr (국토교통부) | 접속 차단(고정) | ~2026-11-14 | 보도자료·정책 절차도 → korea.kr로 대체 ※2026-12-07 재점검: 여전히 막힘(접속 직후 끊김, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| eum.go.kr (토지이음) | 매번 연결 끊김(고정 차단) | 2026-11-14 | 지구단위계획·고시 도면 ※2026-12-07 재점검: 여전히 막힘(접속 직후 끊김, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| eiass.go.kr (환경영향평가) | 인증서 오류(보안검사 끄기 금지라 불가) | 2026-11-14 | 환경영향평가서 도면 ※2026-12-07 재점검: 여전히 막힘(인증서 오류, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| ggc.go.kr (경기도의회) 첨부 | 연결 끊김 2회 | 2026-11-15 | 동탄숲 생태터널 관련 첨부 |
| icheon.go.kr (이천시) | 게시글이 오류 페이지로 열리고, 재시도 시 연결 끊김 | 2026-11-16 | 이천시 '반도체선' 경기도 철도기본계획 반영 게시글(idx=301113) 노선도 |
| gc.go.kr (과천시) PDF | PDF 주소인데 웹페이지(HTML)가 내려옴 | 2026-11-16 | 철도 추진절차도(민선7기 공약 7-2.pdf) |
| law.go.kr (국가법령정보센터) 별표 | 별표 원문 파일 받기 어려움. ※법령 본문은 열림 → tools/law_fetch.py 사용(2026-11-18) | 2026-11-17 | 소음 기준 등 법령 별표 |
| suwon.go.kr (수원시) ckeditor PDF | 연결 끊김(Connection reset) 2회 | 2026-11-17 | 동탄인덕원선 복선전철 건설사업 현황 PDF |
| gg.go.kr (경기도) uploads PDF·eiass | '보안 정책에 의해 차단' 안내 페이지가 내려옴 | 2026-11-17 | 2026 경기도 주거종합계획 PDF, 금정역세권1구역 환경영향평가(eiass/project/126) |
| lh.or.kr 첨부(attachApiPreviewGallery) | 본문은 열리나 첨부 받기에서 연결 끊김 2회 | 2026-11-17 | 군포산본 선도지구 특별정비구역 지정 완료 보도자료 PDF(list_no=11957) |
| eminwon.gunpo.go.kr (군포시 고시공고 첨부) | 연결 끊김. 대신 www.gunpo.go.kr 정비사업 공지사항(bbsNo=1003416) 첨부는 받아짐 | 2026-11-17 | 2026 선도지구 외 지정계획 공고 hwp |
| ep.go.kr (은평구) | 연결 끊김(Connection reset) | 2026-11-17 | 새절역 주변 수색·증산 정비구역 자료(시도만) |
| files-scs.pstatic.net (네이버 부동산 공고문 사본) | 프록시 403 → 2026-11-17 허용 목록에 추가함. 다음 작업에서 확인 | 2026-11-17 | 아크로 리버스카이 입주자모집공고문 PDF |
| kbland.kr (KB부동산, 청약홈 대체) | 프록시 403 → 2026-11-17 허용 목록에 추가함(kbland.kr·www·m·api). 다음 작업에서 확인 | 2026-11-17 | 분양 공급금액 |
| samsung.com·news.samsung.com (삼성전자) | 프록시 403(작업 환경 허용 목록 밖) | 2026-11-17 | 사업장별 직원 수·캠퍼스 주소 확인 ※2026-12-07 재점검: 여전히 막힘(응답 없음(15초), 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| kyeongin.com·newsis.com·1gan.co.kr (경인일보·뉴시스·일간경기) | 이 환경에서 주소를 못 찾음(ENOTFOUND) | 2026-11-17 | 군공항 갈등관리 용역 세부·광주 군공항 일지 → 검색 요약만 참고, 본문엔 안 씀 ※2026-12-07: 경인일보·뉴시스 첫 페이지 열림(일간경기는 미확인) |
| likms.assembly.go.kr·open.assembly.go.kr·pal.assembly.go.kr (국회) | 400·연결 끊김 | 2026-11-17 | 법안 원문 → opinion.lawmaking.go.kr 국회입법현황으로 대체(write.md 3-23) |
| gg.go.kr/onnuri (경기도 정비사업 정보공개 온누리) | '보안 정책에 의해 차단' 안내 페이지(429바이트)가 내려옴 | 2026-11-17 | 영통2구역(매탄주공4·5단지) 추진 단계·조감도 |
| roama.mnd.go.kr (국방부 군공항이전) | http·https 모두 400 Bad Request | 2026-11-17 | 군공항 이전 절차·기부 대 양여 구조도 |
| dart.fss.or.kr (전자공시) | 상세검색 POST가 오류 페이지(error1.htm)로 넘어감 | 2026-11-17 | GS건설 영통2구역 단일판매·공급계약 정정공시(도급금액 1조645억→1조5,003억) |
| korea.kr 보도자료 목록 검색 | 검색어(srchKeyword)가 무시되고 최신 목록만 나옴 → 목록 검색에 쓰지 않고 newsId 직접 주소만 사용 | 2026-11-17 | 재건축부담금 개정 보도자료 |
| kbthink.com (국토부 보도자료 사본) | 주소 확인 불가(작업 환경 허용 목록 밖) | 2026-11-17 | 2024-02-01 재건축이익환수법 하위법령 입법예고 보도자료 |
| cis.seoul.go.kr (서울시 건설알림이, 공사 결재문서·공정) | 연결 끊김(connection reset) 2회 | 2026-11-18 | 동북선 서울 글 |
| rt.molit.go.kr (국토부 실거래가 공개시스템) | 첫 페이지는 200, 다운로드(/pt/xls/xls.do)는 웹 방화벽 차단 페이지 | 2026-11-18 | 판교·분당·송파·동탄 단지 실거래가 |
| data-api.kbland.kr·data.kbland.kr·kbland.kr (KB부동산 통계) | 2026-11-27 허용 목록에 data-api·data 추가했으나 서버가 TLS 연결 뒤 자동 접속을 끊음(Broken pipe). 브라우저 위장 우회는 쓰지 않음 → KB경영연구소 www.kbfg.com 「KB주택시장리뷰」 PDF로 대체(열림) | 2026-11-27 | 매수우위지수·전세가율 시계열 ※2026-12-07 재점검: 여전히 막힘(kbland.kr 서버가 자동 접속 끊음, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| khs.go.kr (국가유산청 문화유산위원회 회의자료 게시판·BoardFileDown) | 연결 끊김(Connection reset) 4회 재시도 실패 | 2026-12-15 | 세운4구역 매장유산분과 회의자료(유구 도면) |
| kind.krx.co.kr (KRX 전자공시 KIND) | Access Denied(아카마이 차단) 1회 | 2026-12-19 | GS건설 방배13구역 단일판매·공급계약 공시(1,208,833,248,000원·51개월) → 정보몽땅 연면적×840만 원 계산으로 대체 |

## 참고: 불안정하지만 열리는 곳
- law.go.kr(국가법령정보센터) 법령 본문: GET 페이지에서 lsiSeq·efYd 추출 → LSW/lsInfoR.do에 POST하면 조문 전체가 옴. tools/law_fetch.py가 자동 처리(2026-11-18).
- yongin.go.kr(용인시): 자주 끊기지만 2~4회 재시도하면 열림. 휴대폰 UA로 받음. 첨부 경로 /component/file/ND_fileDownload.do
- uiwang.go.kr(의왕시): 이미지(/comm/getImage) 받기가 가끔 끊기지만 1~3회 재시도하면 열림(2026-11-17).
- dongtan.lh.or.kr(LH 동탄): 2026-11-17 '홈페이지 점검 안내'로 막힘(일시 점검으로 보임). 다음에 1회만 다시 시도하고 또 막히면 위 표로 옮김.
- www.seoul.go.kr 보도자료(news_report.do)·seoulboard.seoul.go.kr 첨부(getFile): 가끔 연결 끊김, 2~3회 재시도하면 열림. 첨부 hwp가 수십 MB라 curl -m 60이 시간초과될 수 있어 길게(백그라운드) 받음(2026-11-17).
- news.seoul.go.kr/traffic(서울시 교통 뉴스): 잘 열림. 검색 ?s=키워드, 첨부는 /traffic/files/연/월/*.pdf. 도시철도망 계획 보고서(472쪽)도 여기서 받음(2026-11-17).
- suwon.go.kr/resources/web/airforce_new(수원시 군공항 이전 페이지 그림): 연결 끊김 잦음, 2~3회 재시도하면 받아짐. PNG가 투명 배경이라 흰 배경 합성 필요(2026-11-17).
- snvision.seongnam.go.kr(비전성남): PC 주소는 연결 끊김이 잦음 → m.snvision.seongnam.go.kr/a.html?uid= 로 받으면 열림. 그림 imgdata는 2~3회 재시도(2026-11-19).
- rt.molit.go.kr(국토부 실거래가 공개시스템): 연결 실패(2026-11-20 올림픽선수촌 서울 글). 매매·전월세 실거래 비교 소제목(6-5 3·4)을 못 채움 → 허용 목록 추가 필요. 같은 날 dailian·daum(v.daum.net)·mtn·fnnews 뉴스 본문도 프록시 403/연결 실패(검색 요약만 참고).
| dongtan.lh.or.kr (LH 동탄2 홈페이지) | https는 TLS 오류(tlsv1 alert internal error), http는 401 | 2026-11-20 | 화성동탄(2) 지구단위계획 도면18차(목동·신동·송동), 토지이용계획도 18차 |
| busan.go.kr (부산시 보도자료) | 연결 끊김(Connection reset) 2회 | 2026-11-20 | BuTX 민자적격성 통과 보도자료(nbtnewsBU/1700398) 추진 경과 표 ※2026-12-07 재점검: 여전히 막힘(응답 없음, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| suwon.go.kr (수원시) 교통정책 페이지 | 연결 끊김(Connection reset) 1회, 휴대폰 UA도 동일 | 2026-11-21 | 수원발 KTX 직결 노선도 소개 페이지 |
| www.gg.go.kr/cmmn/download.do (경기도 고시 첨부)·news.suwon.go.kr (수원시 뉴스) | 연결 끊김(Connection reset) 각 2회. 게시판 본문(boardView.do)은 2회째 열림 | 2026-11-23 | 수원 국제회의복합지구 지정 고시문 hwp(행정구역도) |
| pangyotechnovalley.org (판교테크노밸리 누리집) | 프록시 403(작업 환경 허용 목록 밖) | 2026-11-23 | 2025 판교테크노밸리 실태조사 인포그래픽(임직원·제2판교) |
| 언론사 묶음: yna·newdaily(프록시 403), kgnews·heraldk·ajunews·segye·etnews·dailymedi·cm.asiae·metroseoul·m.go.seoul.co.kr(ENOTFOUND), biz.sbs·bizwatch(본문 0자), dailian(일부 205바이트) | 열리지 않음. MTN은 열림, kyeonggi.com은 curl로 www.만 됨 | 2026-11-25 | 글 근거 기사 확인 → 언론사 주소는 1회 실패하면 바로 공식 원문으로 ※2026-12-07: 연합뉴스·데일리안 첫 페이지 열림(나머지 미확인) |
| dapt.kr·nowon.kr·eminwon.nowon.kr | 프록시 403 | 2026-11-25 | 노원 정비사업 공람·고시 ※2026-12-07 재점검: 여전히 막힘(봇 차단(사람 확인 화면) 403, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| yuc.co.kr·eiec.kdi.re.kr·KDI pimac 일부 | 연결 실패·빈 페이지 | 2026-11-25 | 예타 보고서·유치권 자료 |
| www.gjcity.go.kr 그림·suwon.go.kr ND_fileDownload PDF | 받는 중 끊김 | 2026-11-25 | 광주시 노선 그림·수원시 첨부 PDF |
| www.bucheon.go.kr (부천시 누리집 철도 안내) | Playwright 'upstream request failed', curl 끊김. WebFetch로 글자만 읽힘 | 2026-11-26 | 제2경인선 추진현황 목록 캡처 → 인천시 공약 PDF 일정으로 대체 |
- lh.or.kr galleryDownload.es?bid=0003&list_no=…&seq=N: 2026-11-26 PDF 정상 받음(list_no=11537). 미리보기(attachApiPreviewGallery)만 막힘.
| seosan.go.kr (서산시) DATA 첨부 PDF | 응답 없음(000, 0바이트) 2회 | 2026-12-05 | 서산시 2026 주요업무계획(중부권 동서횡단철도·철도 현황) |
| gb.go.kr (경상북도) | 연결 끊김 3회(ws_closed, 휴대폰 UA 포함) | 2026-12-05 | 도지사 공약 실천계획 PDF(min07_plan_08b.pdf) ※2026-12-07 재점검: 여전히 막힘(응답 없음, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
| council.chungnam.go.kr (충남도의회) | 첨부 download.do 연결 끊김 2회 | 2026-12-05 | 건설교통국 업무보고 |
| ui4u.go.kr (의정부시) | 접속 불가(000) | 2026-12-04 | 의정부 보도자료 → gits.gg.go.kr 3386.do 시군 재게시본 ※2026-12-07 재점검: 여전히 막힘(접속 직후 끊김, 사이트 쪽 해외 IP·봇 차단이라 환경 설정으로 해결 불가) |
- 열리지만 첫 요청이 자주 끊기는 곳(막힘 아님, `curl --retry 4 --retry-all-errors`): korea.kr, mediahub.seoul.go.kr, news.seoul.go.kr/citybuild, incheon.go.kr(WebFetch 저장본도 됨), ifez.go.kr(--http1.1+Referer), yongin.go.kr, hanam.go.kr, ansan.go.kr, snvision. bucheon.go.kr는 2~4회째 받아짐(2026-12-07 주간 정리).

## 2026-12-07 재점검: 다시 열린 곳 (첫 페이지 기준)
- 작업 환경 네트워크는 2026-12-07 기준 '제한 없음'(전체 허용)이라 '프록시 403(허용 목록 밖)'은 더 이상 원인이 아닙니다. 남은 막힘은 사이트 쪽 차단(해외 IP 방화벽·봇 차단·인증서)이라 환경 설정으로 풀 수 없습니다.
- 아래 줄은 첫 페이지 접속만 확인했습니다. 첨부·다운로드는 다음 작업에서 1회 시도하고, 다시 막히면 위 표로 되돌립니다.
- 그 밖에 열림: gg.go.kr 첫 페이지(200), rt.molit.go.kr 첫 페이지(200, 다운로드는 미확인), suwon.go.kr·korea.kr·info.korail.com은 재시도 2회째 열림(`curl --retry 4 --retry-all-errors`), law.go.kr 200.

| 사이트 | 예전 증상 | 처음/최근 확인 | 필요했던 자료 |
|---|---|---|---|
| gnews.gg.go.kr (경기도 뉴스포털) | 연결 끊김(Connection reset), 2회 연속 실패 | 2026-11-15 / 2026-11-16 | 2024-03-19 '경기도 철도기본계획(2026~2035)' 보도자료 첨부 노선 위치도(반도체선·경기남부 동서횡단선) →2026-12-07 열림 |
| seongnam.go.kr (성남시) | 연결 끊김(1회만 시도 규칙) | 2026-11-16 | 경기남부광역철도 노선도(안)·운행계획(4량·5분 간격) 원본 →2026-12-07 열림 ※같은 날 11:20 source_scan은 Connection reset(불안정)  ※2026-12-18 www·m.seongnam.go.kr·eum.go.kr·gg.go.kr/onnuri 모두 Connection reset(재시도 4회) |
| opengov.seoul.go.kr (서울 정보소통광장) | 연결 끊김(Connection reset) | 2026-11-17 | 서부선 2021 예산서·실시협약 민투심 보도자료(press/32463683) →2026-12-07 열림 |
| applyhome.co.kr (청약홈) | 프록시 403 → 2026-11-17 작업 환경 허용 목록에 추가함(www·static). 다음 작업에서 접속 확인 후 이 줄 정리 | 2026-11-17 | 노량진8구역 아크로 리버스카이 입주자모집공고 공급금액표 →2026-12-07 열림 |
| opengov.seoul.go.kr (서울 정보소통광장) | 연결 끊김(Connection reset) 2회 | 2026-11-17 | 노량진1구역 재정비촉진계획 변경(안) 협의 회신(sanction/35447075) →2026-12-07 열림 |
| hwaseongcci.korcham.net (화성상공회의소) | 프록시 403(작업 환경 허용 목록 밖) | 2026-11-17 | 2024 4분기 화성시 산업경제 Overview PDF(사업체·제조업 현황) → 화성시 사회조사 보고서 13쪽 종사자 표로 대체 →2026-12-07 열림 |
| reb.or.kr (한국부동산원) | 연결 끊김(Connection reset) 2회 | 2026-11-19 | 주간아파트가격동향 PDF(시군구 변동률 지도) →2026-12-07 열림 |
| schoolzone.emac.kr (학구도안내서비스 GIS) | 프록시 403(작업 환경 허용 목록 밖) | 2026-11-21 | 위례 초등학교 통학구역 지도 → LH 위례 토지이용계획도로 대체 →2026-12-07 열림 |
| info.korail.com (한국철도공사 광역열차 운영노선·통계자료) | 프록시 403(CONNECT tunnel failed) | 2026-11-25 | 수인분당선 노선도·역별 수송통계 → 수원시정연구원 보고서 그림으로 대체 →2026-12-07 열림 |
| shinbundang.co.kr (신분당선 운영사) | 프록시 403 | 2026-12-03 | 운임표 → 수원시 사업현황 PDF로 대체 →2026-12-07 열림 |
| gangseo.seoul.kr (강서구·강서구의회) | 프록시 403 | 2026-12-03 | 가양·등촌 회의록 →2026-12-07 열림 |
| pimac.kdi.re.kr (KDI 공공투자관리센터 예타 보고서 view) | view 페이지가 '정상적인 접근이 아닙니다' 안내(117바이트)만 내려옴 → 쿠키·UA 우회는 하지 않음 | 2026-12-09 | 평택~부발 단선전철 예타 보고서 그림(5번 소제목) → 용인시 철도망 지도로 대체 |
| gnews.gg.go.kr 2019-05-27 보도자료(number=40685) | 429바이트 차단 페이지 | 2026-12-09 | 평택~부발선 조기추진 협약 첨부 노선도 |
| hillstate.co.kr·www.hillstate.co.kr (현대건설 분양 사이트) | 작업 환경 프록시 403(허용 목록 밖) | 2026-12-11 | 힐스테이트 광명 11 조감도(재개발 썸네일) → 11-1R 구역 결정도로 대체 |
| www.sdm.go.kr/downloadFile.do (서대문구 고시·공고 첨부) | 다운로드가 832바이트 '파일 다운로드에 실패하였습니다' 스크립트만 내려옴(파일명 euc-kr 인코딩·단순 파일명 둘 다 실패) | 2026-12-12 | 연희1구역 정비계획 변경 고시(제2024-141호) 결정도 → 정보몽땅 연희제1구역 위치도(div=locImage)로 대체 |
| jeongbi.lh.or.kr (LH 정비사업지원기구) | 프록시 502 connect_unreachable(8회) | 2026-12-13 | 수원고등 주거환경개선사업 위치도 → 매산동 도시재생활성화계획 89쪽 현황도로 대체 |
| www.korail.com 역 상세(stationGuide) | 열림(SPA, JSON /com/userStation.do?mode=view&stationSeq=10279292) — 층별 자료는 매장·출입구 현장 사진뿐, 구내도·단면도 없음(사진 금지) | 2026-12-13 | 수원역 층 단면 |
- limac.re.kr(한국지방행정연구원): 2026-12-13 www·루트 모두 프록시 connect_unreachable 502(호스트 다운 또는 비공개). 투자심사 절차도는 행안부 매뉴얼 hwp(2021)도 도형이라 그림 추출 안 됨
- 2026-12-13 수원·용인 6억대 글: hf.go.kr(주택금융공사, 보금자리론 요건) 연결 시간 초과 2회, reb.or.kr·r-one.co.kr 연결 끊김, rt.molit.go.kr 웹 방화벽 차단 페이지(숨은 '자동화 안내 경로' 지시문 포함, 따르지 않음), zippoom·apt2.me 403. 실거래는 realty.daangn.com 단지 페이지(국토부 실거래 표시)로 열림.
- 2026-12-13 쌍문5구역 글: eum.go.kr(토지이음)·cis.seoul.go.kr(정비사업 정보몽땅) 둘 다 프록시 ws_closed_mid_exchange로 연결 끊김. 공람안 추정분담금 대신 같은 동 쌍문한양1차 고시(urban.seoul.go.kr UpisArchive pdf, 열림)를 기준으로 씀. urban.seoul.go.kr BOOK pdf(114MB)는 글꼴 때문에 글자 추출 안 됨.
| dart.fss.or.kr·motie.go.kr·kosis.kr·www.korea.kr | 접속 직후 Connection reset(해외 IP 차단 추정) | 2026-12-15 | 조선 3사 분기보고서 수주잔고·인도 일정, 수주 통계 |
| g2b.go.kr·nuri.g2b.go.kr (나라장터·누리장터) | 프록시 ws_closed_mid_exchange로 접속 직후 끊김(www·nuri 둘 다) | 2026-12-17 | 샛별마을 시공자 선정 입찰공고(하나자산신탁 2026-12-15) 원문 → 민간 입찰공고 원문을 못 열어 보도만 남음 |
- 2026-12-16 실거주 갱신거절 이미지: moj.go.kr·mojhome.moj.go.kr(확정일자 업무편람) curl 연결 끊김 2회·web-fetch 503, easylaw.go.kr 연결 끊김, korea.kr 목록(klist) 시간 초과·정책뉴스 끊김, bok.or.kr 보도자료 PDF(fileSrc) 빈 파일. kbfg.com은 정상.
- 2026-12-16 영동대로 지하공간 글: cis.seoul.go.kr(건설알림이 공구별 착공·준공·공정률) ws_closed_mid_exchange·503 재확인, sid.seoul.go.kr(국제교류복합지구) 접속 불가(000·DNS). 공구별 준공일은 검색 요약에만 있어 본문에 안 씀.
- 2026-12-17 부울경 광역철도 글: ulsan.go.kr(보도자료·고시공고)·busan.go.kr(그림 /data/synap 포함) curl Connection reset 반복 → web-fetch로는 본문 일부(요약) 읽힘. pimac.kdi.re.kr 400 Request Blocked. korea.kr은 --http1.1 + --retry 4로 열림(목록은 첫 요청 끊김 잦음).
- 2026-12-19 주간 최적화(피드백 2회 이상 모음): openapi.seoul.go.kr:8088(서울 지하철 역별 승하차 API) 포트 차단 2회 / innocity.molit.go.kr(혁신도시) 연결 끊김 3회 / mafra.go.kr(농식품부) 끊김 → korea.kr actuallyView로 대체 / dapa.go.kr 상세 400·mnd.go.kr 접속 불가(000) / kra.co.kr(마사회) 이사회·약도 페이지 500 / anyang.go.kr 'www.' 없이 끊김(www. 붙이면 열림), 고시공고 emwsWebView.do 오류 리다이렉트 / pimac.kdi.re.kr 400 Request Blocked.
- 2026-12-19 동탄역롯데캐슬 단지 시리즈 글: api.kbland.kr(KB시세 단지 검색) '요청 오류' 페이지 2회 → KB시세는 realty.daangn.com 단지 페이지(KB시세 최저~최고·기준일 표시)로 읽힘. 국토부 실거래는 m.richgo.ai 단지 페이지(국토부 신고 평형별 계약일·층·가격 표시)도 열림.
| www.suwonudc.co.kr (수원도시공사 공영주차장 목록) | curl TLS 검증 실패(인증서 체인), web-fetch 에이전트로는 열림 | 2026-12-19 | 꽃뫼환승 143면 등 주차장 시설 목록 |
| gnews.gg.go.kr 보도(number=64209·66866)·www.gg.go.kr boardView(입찰방법 공고)·ggc.go.kr 의원 블로그·petitions.gg.go.kr | 429바이트 차단 페이지 | 2026-12-20 | 강동하남남양주선 2~6공구 계약의뢰·유찰 공식 근거 → 강동구 핫이슈 페이지(1공구)·하남시 보도자료로 대체 |
- jincheon.go.kr (진천군): 2026-12-21 curl 연결 재설정(Connection reset) 3회 — 수도권내륙선 사업 페이지 열리지 않음, 화성시 월간 추진현황으로 대체
- 2026-12-23 하남 미사동 글: eum.go.kr curl 끊김(web-fetch는 열리나 한글 깨짐) → 하남시청 고시공고(sosik/selectGosiList.do?key=10055, searchCnd=SJ) 첨부로 대체, eminwon.hanam.gyeonggi.kr FileDown.jsp 열림(1~2회). law.go.kr(law_fetch.py)·korea.kr은 이날 재시도 5회 이상 모두 끊김.
- korea.kr (정책브리핑): 2026-12-23 curl·klist.py 전부 연결 끊김(재시도 5회 포함). web-fetch 에이전트로는 목록(pressReleaseList)·보도자료·download.do PDF가 열리고 파일도 저장됨
- 2026-12-24 대왕판교IC 글: korea.kr download.do는 curl 재시도 5회 모두 끊김, web-fetch 도구로는 PDF가 받아짐(10MB 넘는 파일은 실패). eum.go.kr curl 끊김(web-fetch는 열리나 한글 깨짐). gbis.go.kr 노선 조회는 '일시적 에러'.
| gwanbo.go.kr (전자관보) | curl 연결 끊김(Connection reset), web-fetch는 '전자관보 홈페이지' 한 줄만 열림 | 2026-12-24 | 국토교통부 고시 제2026-786호(의왕군포안산 지구지정 변경 1차) 원문. 같은 날 molit 고시 게시판은 web-fetch도 리다이렉트 반복, eum 상세는 web-fetch로 열리나 한글이 깨지고 첨부 PDF는 못 받음 |
- 2026-12-24 월세 비중 글: bok.or.kr fileSrc PDF는 게시글 페이지에서 쿠키를 받고 Referer를 붙이면 열림(없으면 0바이트). law.go.kr·reb.or.kr(R-ONE)·korea.kr·stat.molit.go.kr은 연결 끊김. rt.molit.go.kr 자료제공 CSV는 열림(재시도 2~3회, 건수 대조 필요).
- 2026-12-24 다시 열림: eum.go.kr 고시 상세는 `curl --retry 4 --retry-all-errors`로 1~2회째 열리고(EUC-KR), 첨부 PDF는 페이지의 download()와 같은 POST(/web/FileDownload.do, file 경로 EUC-KR·gosi=Y·seq)로 받아짐. dongtan.lh.or.kr도 열림(첨부는 쿠키+Referer). law.go.kr은 tools/law_fetch.py로 열림. molit.go.kr은 여전히 끊김.
- 2026-12-25 안양시 고시공고 열림: 목록 selectEminwonList.do?notAncmtSeCode=01,04&key=4101&pageIndex=N(검색어는 안 먹힘, 쪽을 넘겨 찾음) → 상세 selectEminwonView.do → 첨부 eminwon.anyang.go.kr FileDown.jsp(Referer 필요, 한글 이름 URL 인코딩) hwpx 받아짐. 정정고시는 원고시보다 몇 쪽 앞 목록에 따로 올라옴.
- 2026-12-25 성수4지구 글: eminwon.sd.go.kr·www.sd.go.kr(성동구) curl은 인증서 체인 오류. www.sd.go.kr은 web-fetch로는 열리나 공고 첨부는 못 받음 → 구보·시보는 news.seoul.go.kr/citybuild 주간 zip, 공고문 1쪽은 adminlaw.co.kr 정리 페이지 그림으로 대체.
- 2026-12-25 용산역 환승센터 글: kr.or.kr(국가철도공단) curl 빈 응답 5회. korea.kr 보도자료·download.do와 urban.seoul.go.kr 고시 PDF는 `curl --http1.1 --retry 4 --retry-all-errors`로 열림.
- 2026-12-25 목록 화면 재점검(휴대폰 UA, 3번씩): 3번 다 열림 = www.seoul.go.kr 보도자료·seongnam.go.kr·hanam.go.kr / 됐다 안 됐다 = suwon.go.kr(2/3)·eum.go.kr(1/3) / 3번 다 끊김 = molit.go.kr·www.anyang.go.kr. gunpo.go.kr은 438바이트만 와서 내용은 미확인. 첨부는 안 재 봄. 뮤즈·피클이 원문 발췌를 붙이는 방식으로 메움(rules/stock.md)
- 2026-12-26 전체 재점검(첫 화면, curl 3번씩, 185곳): 결과는 data/access/목록.tsv, 뮤즈·피클이 이어서 엽니다(data/access/결과.md). 기록이 틀렸던 것: molit.go.kr 보도자료는 차단이 아니라 쿠키를 주고 다시 보내는 방식이라 쿠키를 받으면 열림, president.go.kr은 주소가 /briefings로 바뀜, 기획재정부는 재정경제부 mofe.go.kr로 바뀜, gnews.gg.go.kr은 다시 열면 열림.
| datafile.seoul.go.kr (열린데이터광장 파일 받기) | 연결 끊김(000) 2회 | 2026-12-27 | 9호선 역별 시간별 혼잡도 xlsx(OA-22197). 데이터 설명 화면(data.seoul.go.kr)은 열림 |
- 2026-12-27 eiass.go.kr(환경영향평가) 열림: 주소에서 www를 빼면(https://eiass.go.kr) 인증서가 정상이라 보안검사를 끄지 않아도 됨. www가 붙은 주소만 인증서 오류. 초안 찾기 = `curl --retry 5 --retry-all-errors --data-urlencode 'search_text=사업명' --data-urlencode 'search_value=사업명' -d 'currentPage=1&JONG_CD=1' https://eiass.go.kr/partcptn/choan/choanSperssListData.do` → 나온 번호 두 개로 choanSperssView.do에 POST(JONG_CD, BIZ_CD, BIZ_SEQ) → 첨부는 /common/file/downloadFileByFileSeq.do?FILE_SEQ=번호&SYSTEM_NAME=PERSS. 자주 끊기고 큰 파일은 수십 MB라 필요한 장만 받음.
- 2026-12-27 한국은행 이전 글: www.joongang.co.kr은 web-fetch 거부, news.nate.com은 web-fetch에서 글자 깨짐 → SBS·경향·세계일보로 대체. naacc.go.kr(행복청)은 curl에 83바이트 빈 화면.
- 2026-12-27 성남역 위치 글: gtx-a.com(GTX-A 운영사)은 curl에 차단 페이지가 내려옴 → 출구 안내도 미확인, 출구 좌표는 api.openstreetmap.org map.json(bbox)으로 대체. 보행 거리는 valhalla1.openstreetmap.de·routing.openstreetmap.de로 열림.
- 2026-12-28 병점 홈플러스 글: eum.go.kr 고시 상세·첨부는 재시도로 열리나 필지별 토지이용계획(luLandDet)은 빈 화면 → 용도지역 미확인. localdata.go.kr·corporate.homeplus.co.kr·my.homeplus.co.kr은 안 열림. dart.fss.or.kr은 curl로 본문·PDF 모두 열림. 화성시 고시공고(eminwon)는 검색 화면에 따라 같은 낱말 건수가 50/64로 달라 건수를 본문에 쓰지 않음.
- 2026-12-28 롯데백화점 분당점 글(열리는 길): 성남시청은 www.seongnam.go.kr이 재시도(--retry 4 --retry-all-errors)로 열림. 게시판 첨부는 `게시판/atchFileDetail?pstSn=번호`(목록 JSON) → `게시판/getFile?bbsCrtSn=…&pstSn=…&fileNo=…`. 분기별 건축허가·착공 명단은 ct-bbs040102, 지구단위계획은 ct-bbs020101. 성남시의회는 https가 아니라 http://www.sncouncil.go.kr 로 열림. 이지스자산운용 보도자료 목록은 화면이 비어 원문 미확인.
- 2026-12-28 북아현3구역 글: 서대문구의회 회의록(*.sdmcouncil.go.kr)은 curl 206바이트·web-fetch 503 → 확인 못 함. 정보몽땅 조감도·배치도(12MB)는 25초로 끊기니 -m 400으로 백그라운드로 받음.
- 2026-12-29 김포공항 고도제한 글: law.go.kr 별표 원문은 '법령별표서식/(법령이름,별표N)' 화면을 Playwright로 열면 요청 목록에 LSW/viewer 주소의 key=숫자가 보이고, 그 숫자를 LSW/flDownload.do?flSeq=에 넣으면 curl로 PDF가 받아짐. icao.int PDF는 로봇 확인 화면만 옴(영국 정부 NPA 26/28로 대체). overpass-api.de는 붐빔, overpass.private.coffee는 이 접속 주소를 막았다고 알림 → 활주로 좌표는 OurAirports runways.csv로 대체.
- 2026-12-29 롯데백화점 미아점 글: www.lotteshopping.com·culture.lotteshopping.com 자동 접속 403 → 검색 발췌로만 확인. law.go.kr 법령 본문은 빈 화면 → easylaw.go.kr(생활법령)은 열림. dart.fss.or.kr은 날짜별 목록(dsac001/search.ax)·보고서 PDF(pdf/download/pdf.do) 모두 열림.
- 2026-12-28 gwanbo.go.kr(전자관보) 열림: 날짜별 목록은 searchDaily.do에서 쿠키를 받고 POST /SearchRestApi.jsp (mode=daily, index=gwanbo, query=keyword_field_regdate:[20261228 TO 20261228] AND  keyword_category_order:(@@ORDER_NUM), pageNo=1, listSize=10000) → JSON에 고시 제목과 tocId. 원문 PDF는 stored_field_url을 한 번 연 뒤 POST /user/common/ofcttCntntDownload.do cntnt_seq_no=tocId(빈 응답이면 재시도). 2018년 관보도 됨. eum.go.kr 고시 검색은 zonenm을 EUC-KR로 넣은 gvGosiList.jsp가 열림.
- 2026-12-29 상급종합병원 글: hira.or.kr 병원정보(hospInfoAjax) curl·Playwright·web-fetch 모두 안 열림 → 공공데이터포털 15051059(전국 병의원 현황 zip)로 대체하면 전국 병원의 병상 수가 다 있음. 파일 번호는 www.data.go.kr/tcs/dss/selectFileDataDownload.do?publicDataPk=…&publicDataDetailPk=uddi:… 응답의 atchFileId. law.go.kr 고시 본문은 LSW/admRulInfoR.do에 admRulSeq POST로 열림.
- 2026-12-29 백현마이스 글: 성남도시개발공사(www.isdc.co.kr) 첨부는 board/boardDefaultDown.asp?bno=2&pk=번호&no=1 로 열림. 큰 파일(공모지침서 33MB)은 중간에 끊기고 이어받기도 안 됨 → 같은 공모의 사업설명회 자료(pk=2195)를 쓰기.
- 2026-12-29 AK플라자 분당점 글(열리는 길): dart.fss.or.kr 회사명 검색도 열림 → main.do(dsab007)에서 쿠키를 받고 POST /dsab007/detailSearch.ax (textCrpNm=회사 이름, startDate, endDate, maxResults=100)에 X-Requested-With 머리말을 붙이면 공시 목록과 rcpNo가 나옴. 회사 이름은 전자공시 표기(에이케이플라자)로. 거래소 공시는 PDF가 없어 viewer.do로 열고, 글자는 utf-8로 읽음. m.akplaza.com/board/event/list?store=03(분당 행사)은 휴대폰 UA로 열림.
- 2026-12-28 molit.go.kr 고시·공고 게시판 열림: `curl -L --http1.1 -c 쿠키 -b 쿠키 -m 12`(휴대폰 UA)를 2~4번 되풀이하면 목록 https://www.molit.go.kr/USR/BORD0201/m_69/LST.jsp?search_regdate_s=2026-12-27&search_regdate_e=2026-12-31&lcmspage=2 (search 낱말은 무시되니 날짜로 좁힘), 상세 DTL.jsp?mode=view&idx=번호, 첨부 /LCMS/DWN.jsp(Referer=상세)로 zip·pdf까지 받아짐. 관보에는 요약만 실리고 세부 공고(역·횟수·재원)는 이 게시판 첨부에 있음.
- 2026-12-29 판교 엔씨 신사옥 글: bai.go.kr(감사원)은 화면이 스크립트로만 그려져 감사보고서 원문을 못 엶 → 보도로 확인. dart.fss.or.kr의 주요사항·분기보고서 PDF는 /pdf/download/main.do?rcp_no=&dcm_no= 를 쿠키 저장하며 연 뒤 /pdf/download/pdf.do 로 받으면 열림(dcm_no는 main.do의 dcmNo). 성남시의회 검색은 committeeCode=A·C·E·J를 넣어야 회의록 링크가 나옴.
- 2026-12-29 메타폴리스 2단계 글(열리는 길): 경기도 환경영향평가 gg.go.kr/eiass 첨부는 페이지 안 files의 id로 https://www.gg.go.kr/eiass/bapi/api/file/download/{id} (느려서 뒤에서 받기). 전자공시 회사명 검색은 기간을 3~4년씩 끊어야 목록이 나옴(10년이면 '조회 결과가 없습니다').
- 2026-12-30 강남세브란스 글: www.hira.or.kr(본인부담 안내·요양급여비용 책)·nhis.or.kr 리플릿이 curl과 Playwright에서 끊김 → 시행령 별표 2와 산정특례 고시 별표 6(law.go.kr)은 1~2회에 받아짐. 시행규칙 별표 6은 GIF 그림으로 옴. 상급종합병원 경증 재진 100% 고시(제2020-221호)의 현행 원문은 못 찾음.
- 2026-12-30 홈플러스 야탑점 글(열리는 길): eum.go.kr 필지별 토지이용계획은 luLandDet.jsp?isNoScr=script&mode=search&pnu=19자리(법정동코드 10+대지 1+본번 4+부번 4)로 curl에서 열림(cp949, 첫 요청은 끊기기도 함). law.go.kr 조문은 Playwright로 /법령/이름 을 연 뒤 모든 프레임의 글자를 모으면 읽힘. www.inews24.com은 web-fetch 403, 휴대폰 머리말 curl은 열림. 경기도 대규모점포 현황 엑셀(gg.go.kr 사전공표 boardIdx=KXB)은 첨부 주소를 못 찾음.
- 2026-12-30 용산공원 글(열리는 길): opinion.lawmaking.go.kr 국회입법현황은 User-Agent를 브라우저로 꾸미면 빈 화면, 꾸미지 않은 curl이면 열림. 이름 검색은 out?scBlNm=scBlNm_blNm&scBlNmSct=낱말. 상세 페이지에 소위 회의 결과까지 있고 fnDownload(번호)는 쿠키+Referer로 /better/atchFile/download/번호. petitions.assembly.go.kr(국민동의청원)은 400·502로 안 열려 보도로 대체.
- 2026-12-30 방배13구역 글: dart.fss.or.kr 거래소 공시 본문은 main.do의 openPdfDownload 안 dcmNo를 report/viewer.do에 넣으면 열리고 글자는 cp949(열리는 길). 정보몽땅 총회·분양(조합원) 문서는 목록만 보이고 본문은 로그인 필요. housing.seocho.go.kr은 curl TLS 오류(35).
- 2026-12-30 GTX-D 글(열리는 길): molit.go.kr 정책자료(USR/policyData/m_34681/lst.jsp?search=낱말, 상세 dtl.jsp?id=번호)도 휴대폰 UA·--http1.1·쿠키로 되풀이하면 열림. 5차 국가철도망 전문은 id=4943, PDF는 curl -C - 로 이어받아야 끝까지 받아짐
- 2026-12-30 아파트 글 시안(열리는 길): rt.molit.go.kr 자료제공 CSV = xls.do를 열어 쿠키를 받고 /pt/xls/ptXlsCSVDown.do에 POST(srhThingNo=A, srhDelngSecd 1매매·2전월세, srhAddrGbn=1, srhFromDt·srhToDt, srhSidoCd=41000, srhSggCd 동탄구 41597·병점구 41595·만세구 41591·효행구 41593, sggNm에 구 이름). cp949, 머리줄은 'NO'. 1,006바이트면 오류 화면이니 다시 받고, ptXlsDownDataCheck.do의 cnt와 줄 수를 맞춤. 해제·등기일·동·거래유형까지 나옴. 지도 화면(gis.do)은 브라우저로 끊김. 막힘: k-apt.go.kr 본 화면, eais.go.kr(건축물대장), kogl.or.kr. hogangnono.com은 robots.txt에 서면 허락 없는 수집 금지라 자동으로 열지 않음. 순위는 분기 발표 보도(company.zigbang.com/newsroom, 기사)로 확인.
- i-sh.co.kr(SH 공고 첨부): 게시글은 curl로 열리지만 첨부 다운로드와 htmlConverter 주소는 오류 화면으로 돌아감(2026-12-30). 돌아가는 길: Playwright로 게시글을 열고 첨부의 '미리보기'를 누르면 새 창에 문서가 뜸. PDF는 쪽 그림(…files/1.png), hwp는 글자(…files/1.html). 공고 찾기는 list.do에 srchTp=0&srchWord=낱말
- 2026-12-31 용인 상현동 글: council.yongin.go.kr(용인시의회) curl 연결 끊김. law.go.kr 별표는 LSW/lsInfoR.do에 lsiSeq·efYd POST → 답 안의 flSeq로 flDownload.do 받기가 1회에 됨.
- 2026-12-30 도쿄·동탄 글: reb.or.kr(R-ONE) 연결 시간 초과 5회, imf.org PDF 403(초록은 econpapers.repec.org에서 열림), dir.co.jp 점검 중. rt.molit.go.kr 자료제공 CSV는 재시도하면 열림.
- 2027-01-01 성남시 준예산 글: 성남시 연도별 예산서(cn03050201) PDF는 화면의 내려받기 주소(/contents/down/budget/2026/)가 모두 404 → 예산 내용은 시의회 예결위 회의록으로 대체. 시의회 최근 회의록은 http://www.sncouncil.go.kr/kr/assembly/late.do 에서 열림. 자치법규는 law.go.kr/자치법규/이름을 Playwright로 여러 번 열면 본문이 나옴.
- 2027-01-01 news.gm.go.kr(광명시 보도자료): 60쪽을 한꺼번에 요청한 뒤 200이지만 0바이트만 옴. 몇 쪽씩 나눠 받을 것
- 2027-01-01 전세대출 글: khug.or.kr(HUG 공지) curl·Playwright 모두 406 또는 시간 초과. 공지 내용은 보도로만 확인. fsc.go.kr은 가끔 끊기지만 다시 받으면 열림(첨부는 /comm/getFile, 카드뉴스는 srvcId=CARDNEWS).
- 2027-01-01 이천과학고 글(열리는 길): 이천시의회 회의록은 council.icheon.go.kr 최근회의록(latelyMinutes.html) 목록의 /mnts/asvr/cnts/mnt/mntViewer.php?params= 링크를 curl로 하나씩 받으면 본문 통째로 열림(한꺼번에 여러 개 받으면 끊김. 검색에 나오는 minutesViewer.php?id= 주소는 404). 교육지원청 공지(goeic.kr)의 가정통신문은 본문 그림 파일로 올라옴.
- 2027-01-01 동탄 1위 글: reb.or.kr(R-ONE)은 curl·Playwright가 끊겨도 web-fetch 에이전트로는 열림. 보도자료 hwp는 downloadAttachFile.do에 bbsCd·seq·fileSeq 셋을 모두 넣으면 파일로 저장됨(10MB까지라 55MB 시계열 엑셀은 못 받음). hwp·hwpx 쪽 그림은 npm @rhwp/core + Chromium으로 SVG를 그려 PDF로 뽑으면 doc_mark.py가 글자를 찾음(글꼴은 npm pretendard).
- 2027-01-02 영통2구역 글: www.mk.co.kr 기사는 사람 확인 화면 → news.nate.com 전재본(curl, cp949)으로 전문이 열림. law_cap.js는 '조문 못 찾음' 3회 → lsInfoR.do에 POST(lsiSeq=277019&efYd=20251001)로 받은 본문을 PDF로 인쇄해 doc_mark.py로 칠함. eminwon.suwon.go.kr·korea.kr 첨부는 3~5회 재시도로 열림.
- 2027-01-02 광명3구역 글: eminwon.gm.go.kr(광명시 고시공고) 본문·첨부(FileDown.jsp, Referer)는 `curl --retry 5 --retry-all-errors`로 열림(첫 요청은 끊김). www.gm.go.kr 목록은 재시도로 열리나 q_searchVal 한글 검색은 500. law_cap.js로 도시정비법 시행령 33조 캡처 3회 실패.
- 2027-01-02 성남 공공기관 부지 글: eum.go.kr 필지 화면은 한 번에 4곳까지, 10초에 끊고 3번 되풀이하면 대부분 열림(빈 화면은 시간을 두고 다시). 도로명을 지번으로 바꾸려면 m.search.naver.com에서 '도로명 지번'을 검색한 화면의 주소 칸을 봄(juso.go.kr·map.kakao.com은 안 됨). 성남시 조례는 law.go.kr LSW/ordinInfoR.do에 ordinSeq=2205251 POST. moti.or.kr·exservice.co.kr·kdhc.co.kr은 안 열림. codil.or.kr(국토부 백서)도 이날 안 받아짐.
- 2027-01-02 용인 M4166 글: molit.go.kr 대광위 공지사항(mtc BORD0201 m_36761) curl 시간 초과, web-fetch는 리다이렉트 반복. 용인시 보도자료 제목 검색(q_searchVal)은 재시도 2~3회 안에 열림
- 2027-01-02 동북선 노선도 글(열리는 길): cis.seoul.go.kr(건설알림이) curl로 열림(PopInfo.action?cmd=info1&pjt_cd=, 잠깐 끊기면 재시도). opengov.seoul.go.kr 결재문서도 열리고 본문 hwpx가 받힘(부분공개는 * 처리). 서울시의회 회의록은 ms.smc.seoul.kr/kr/assembly/late.do?page=N 목록 → /record/recordView.do?key= 로 본문 통째. overpass-api.de는 끊기고 overpass.kumi.systems는 열림(공사 중 노선 선형을 썸네일 지도에 씀).
- 2027-01-02 분당선 오산 노선도 글: osan.go.kr 하위 쪽 curl 연결 끊김(첫 화면만 열림), 2026-12-31 보도자료 원문 못 찾음 → 보도 4건으로 대체. hscity.go.kr 월간 추진현황은 새 달 자료가 오르면 지난 게시물 주소가 사라짐 → 목록(q_bbsCode=1131)에서 새 번호를 찾을 것.
- 2027-01-02 위례신사선 노선도 글: 서울시 고시공고(news_notice.do?bbsNo=277&nttNo=464266, 전략환경영향평가 항목 공개)는 기간이 지나 본문·첨부가 비어 있음. opengov.seoul.go.kr 검색(/sanction/list, /budget/list)과 시의회 상세검색(ms.smc.seoul.kr/kr/assembly/details.do 화면의 _csrf 값으로 recordLocation.do에 POST, sTh=12·keyword)은 curl로 잘 열림. hanam.go.kr은 첫 요청이 자주 끊겨 --retry 6.
- 2027-01-02 9호선 연장 노선도 글: kms.ggc.go.kr·ggc.go.kr(경기도의회 회의록·의안) 429바이트 차단 화면 → 하남시 보도자료 제목 검색(hanam.go.kr sosik 목록 searchCnd=SJ, 본문이 목록에 같이 나옴)으로 대체. korea.kr 날짜별 목록(klist.py)은 55초 안에 안 열림.
- 2027-01-02 GTX-B 서울 노선도 글(열리는 길): 토지이음에는 국토부 철도 고시가 일부만 있음(GTX-B 2026년 고시 3건이 안 나옴) → gwanbo.go.kr 목록을 한 달씩(keyword_field_regdate:[20260401 TO 20260431]) 받아 노선 이름으로 grep하면 최신 고시까지 나옴. 동시에 2~3개까지만(더 하면 연결 끊김). nabo.go.kr은 Referer를 넣고 재시도하면 열림.
