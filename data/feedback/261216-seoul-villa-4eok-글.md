종류: 글
글: 서울 빌라 평균 4억 돌파, 지수로 다시 재면 3억 9천…20년 넘은 빌라 웃돈은 서북·도심권에만
날짜: 2026-12-16
사용량: 웹검색 1회(토허 연장 여부), 문서 열기 4개(부동산원 11월·10월 보도자료 hwp, 10.15 대책 PDF, R-ONE 통계표 8개), 헛걸음 2개
상태: 보류(1회 — 다음 주 같은 지적이 또 나오면 반영, 주간 최적화 2026-12-19)
1. [사용량] R-ONE 보도자료 목록은 POST /r-one/portal/bbs/pres/searchBulletin.do(bbsCd=PRES, searchWord)로 JSON, 첨부는 selectBulletin.do → downloadAttachFile.do. 통계표 목록 easyStatSearchList.do(rows=3000) → 이름으로 statblId. pip(pyhwp·olefile) 설치는 차단됨 → 표준 라이브러리 CFB 파서로 hwp 본문 추출(scratchpad hwptxt.py, tools/ 이전 제안). sttsDataPreviewList는 최근 10개월만 와서 전년 비교 불가(헛걸음 1).
2. [정확도] 인수인계 "10월 4억239만"은 R-ONE 402,395천원으로 일치. "1~3분기 거래량 증가"는 전년 수치를 못 받아 본문에서 뺌. "20년 초과 빌라 지수 최고"는 서울 전체로만 맞고 강남지역·서남권은 반대 → 각도를 권역 반박으로 바꿈(write.md 3-7 가설 대조).
3. [인사이트] R-ONE 평균가격은 9월 도심권 +10.3%(지수 +1.02%) 같은 산식 점프가 있음. '평균 돌파' 기사형 글감은 같은 달 지수·중위·실거래지수와 대조하면 L3 각도가 바로 나옴(통계 글감 공통 요령으로 topic.md 제안).
4. [규칙 충돌] human.md 2-10(1문장·5~6문장 문단 섞기, sd 0.9 이상)과 write.md 3-4·minsom_format 'shortp/longp'(문단 3~4문장)가 동시에 만족 불가. 리듬을 우선해 '1~2문장 문단 4개'·'5문장 이상 6개' 경고를 남긴 채 납품. 주간 최적화에서 도구의 shortp/longp를 2-10 기준으로 정리 필요.
5. [민국 지적] 초고 수정 없이 "최종원고로 발행해줘".
