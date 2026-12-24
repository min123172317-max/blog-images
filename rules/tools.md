# 도구·데이터 파일 목록 (CLAUDE.md에서 옮김, 2026-12-19)
읽는 법: 처음부터 다 읽지 않습니다. 필요한 도구·파일 이름으로 grep합니다. 저장소: min123172317-max/blog-images.

## 도구 (tools/)
- topic_scan.py(연관어·중복 확인, --kw·--check·--seoul) · source_scan.py(외부 반응, --seoul) · topic_memory.py(터진 주제 기억, --week·--month·--offline)
- blog_stats.py·views_compare.py(통계) · popular_posts.py → data/popular_posts.tsv(인기 글 목록, 통계 반영 때 갱신)
- gate.py(올리기 전 관문. 원고만 볼 때 --text) · minsom_format.py(서식. 옛 문체 점검은 --old-check) · overlap_check.py(민솜판 원본 겹침 검사)
- img_dup.py(사진 중복 검사, gate.py가 부름) · img_sheet.py(사진 확인판, 요청 때만) · cap.py(캡처 마무리) · hwp_images.py(한글 그림 꺼내기) · klist.py(korea.kr 날짜별 목록)
- naver_paste.js(단축어 발행, 여러 편 한꺼번에 예약 handoff_queue.md 7-26, 관련 글이 없으면 '함께 읽으면'에 조회수 높은 글 링크) · scriptable_publish.js(Scriptable '민솜 발행', 대기열 무인 예약) · publish_time.py(서울 발행 시각, handoff_queue.md 7-24)
- law_cap.js(법령 조문 캡처, 요청 때만) · law_fetch.py(법령 조문 텍스트) · cleanup_table.js(정보몽땅 추진현황 표 캡처)
- hub_posts.py(허브글 재료, data/hub_routes.tsv) · feed_track.py(홈판 체류 추적, data/pickle_topics/feed_log.tsv)
- question_bank.py·ab_compare.py: 옛 B안·A/B 비교용(2026-12-15 폐기, 기록용)
- mate_collect.js·mate_score.py(메이트 블로그 수집·채점, --seoul)
- 서울 블로그는 topic_scan.py·source_scan.py·mate_score.py에 --seoul을 붙이고 data/sources_seoul.tsv·data/mate_benchmark_seoul.tsv를 씁니다.

## 데이터 (data/·루트)
- addressbook.tsv(근거 문서·쪽·사진 주소록) · data/blocked_sites.md(막힌 사이트) · rules/sites.md(사이트·자료 경로)
- data/topic_keywords.tsv(메인 키워드) · data/special_bank.tsv(특집 자료 창고) · data/series.tsv(시리즈·추천 예약) · data/rail_angles.tsv(철도 '다른 시각' 창고) · data/rail_interest.tsv(노선 관심도 상·중·하)
- data/my_questions.tsv(민국 질문 칸) · data/question_bank.tsv(옛 B안)
- data/pickle_write/(★12-20 중단, 기록용: 피클 연습 글 과제표 orders.md·진행 log.tsv·점검 review/, 규칙 rules/pickle_write.md·pickle_review.md) · data/inbox/(뮤즈·피클·Claude 우편함) · data/inbox/토론/(뮤즈·피클 토론방)
- data/muse_topics/·data/pickle_topics/(글감 재료) · data/topic_results.tsv(글감 성적) · data/selection_log.tsv(글감 40개 선택 이유) · data/delivered.tsv(배달 기록)
- data/yearend/originals/(연말결산 1~19번 원글 사진 원본·목록.tsv, 수정·삭제 금지, yearend.md Y-6) · data/yearend/muse_test_01-10.tsv(1~10번 출처 보강 목록) · data/originals_index/(7월~11월 12일 옛 글 사진 목록·출처 단서, image.md 4-6 1-1단계, README)
- data/publish_queue.tsv(발행 대기열) · data/feedback/(작업 피드백) · data/weekly_compare.tsv(주간 비교표)
- data/blog_stats.tsv·views_monthly.tsv·views_weekly.tsv·views_daily.tsv·monthly_summary.tsv(통계)
