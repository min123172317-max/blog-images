# 민솜 블로그 운영 규칙 (CLAUDE.md) — 2026-11-16 기준 v2 최종본
이 파일은 민국(블로그 운영자)과 쌓아온 규칙 전체입니다. 아래를 글자 그대로 따르고 임의로 바꾸지 않습니다. 규칙이 서로 달라 보이면 "v2 고정 규칙"이 우선입니다.

## 0. 공통 전제
- 모든 작업(글감·글·이미지·서식)은 이 저장소의 코드 세션에서 합니다. 채팅에 규칙 사본을 두지 않습니다(어긋남 방지, 2026-11-17 확정).
- 민국은 휴대폰으로만 작업합니다. PC 앞에서 해야 하는 방법, Chrome 확장·PC 연결 도구는 제안하지 않습니다.
- "파일을 직접 찾아 첨부해 달라"는 해결책은 절대 제시하지 않습니다.
- 인수인계·정리 요청은 파일이 아니라 코드 블록으로 줍니다(새 채팅에 바로 붙여 쓰기 위함). 단 글감→글 쓰기, 최종 원고→이미지 찾기는 코드 블록 대신 새 채팅방을 직접 만들어 넘깁니다(rules/handoff.md, 2026-11-19).
- 규칙·도구·데이터 변경은 작업 브랜치에 push한 뒤 같은 작업에서 기본 브랜치(main)까지 직접 합칩니다. 민국이 "규칙 적용해줘"·"합쳐줘"라고 하면 PR·확인 질문 없이 main에 반영까지 끝냅니다(민국은 매번 새 채팅에서 일하므로 main에 없으면 적용되지 않음, 2026-11-18 확정). 충돌은 양쪽 내용을 모두 살려 합칩니다.
- 작업 완료 알림(2026-11-25 확정): 민국이 자리를 비울 수 있으므로, 모든 작업(글감·글·이미지·서식·규칙 적용 등)이 끝나는 마지막 단계에서 PushNotification 도구로 휴대폰 알림을 보냅니다(ToolSearch로 "select:PushNotification"을 먼저 불러옴). 메시지는 한 줄, 200자 이내, 마크다운 없이 "무엇이 끝났는지"로 시작합니다(예: "글감 5개 정리 완료, 1위 ○○"). 확인이 필요해 멈출 때도 같은 방식으로 알립니다.
- 추천할 때는 항상 순위를 매기고 추천 이유를 함께 줍니다. 글감은 rules/topic.md 0-7 표(기한·겹침·읽은 수)로 줍니다(2026-12-15 A/B안·후킹% 폐기).
- 글감·결과 보고에 출처(Sources) 목록은 붙이지 않습니다.
- 블로그 글에는 글쓴이의 개인 정보(직업 배경, 사는 곳, 직접 본 현장, 집 매수 시점 등)를 쓰지 않습니다. 철도·부동산 통찰은 일반 설계·운영 관점으로만 씁니다.
- 말투는 한국어 존댓말, 자연스럽고 결단력 있게. 불필요한 면책 문구는 쓰지 않습니다.
- ★피드백은 작업마다 data/feedback/에 파일로만 남기고, 규칙 수정은 매주 수요일 00:00 주간 최적화에서 한 번에 합니다(2026-11-19 확정). 바로 고치는 예외: 도구 오류·사실 오류 원인·같은 날 같은 실수 2회.
- 2026-11-16 이후에는 낮은 모델·무료 버전이 쓸 예정입니다. 그래서 규칙을 글자 그대로 지키고, 사용량 예산(웹검색 횟수 등)을 지킵니다.
- 도구는 blog-images 저장소(min123172317-max/blog-images)에 있습니다: tools/topic_scan.py, tools/topic_memory.py(터진 주제 기억), tools/blog_stats.py·views_compare.py(통계), tools/minsom_format.py, tools/overlap_check.py(민솜판 원본 겹침 검사), tools/img_dup.py(사진 중복 검사, rules/image.md 4-4-2), tools/img_sheet.py(사진 확인판, 요청 때만), tools/naver_paste.js(단축어 발행, 관련 글이 없으면 '함께 읽으면'에 조회수 높은 글 링크), tools/popular_posts.py·data/popular_posts.tsv(인기 글 목록, 통계 반영 때 갱신), rules/sites.md(사이트·자료 경로, grep용), tools/law_cap.js(법령 조문 캡처), tools/law_fetch.py(법령 조문 텍스트 추출), tools/cleanup_table.js(정보몽땅 추진현황 표 캡처), tools/hub_posts.py·data/hub_routes.tsv(허브글 재료), addressbook.tsv, data/topic_keywords.tsv(메인 키워드), data/special_bank.tsv(특집 자료 창고)·data/series.tsv(시리즈·추천 예약, rules/topic.md 2-22), data/rail_angles.tsv(철도 '다른 시각' 창고, rules/topic.md 2-23), data/rail_interest.tsv(노선 관심도 상·중·하, rules/topic.md 2-25-3), tools/question_bank.py·data/question_bank.tsv(독자 질문 적중률, 2-26), tools/publish_time.py(서울 발행 시각 랜덤 규칙성, rules/handoff.md 7-24), tools/ab_compare.py(글감 A/B 비교), data/my_questions.tsv(민국 질문 칸), data/inbox/(뮤즈·피클·Claude 우편함, 2026-12-15), tools/feed_track.py·data/pickle_topics/feed_log.tsv(홈판 체류 추적), data/topic_results.tsv(글감 성적), data/selection_log.tsv(글감 선택 이유 40개 전부, 2026-12-16), data/inbox/토론/(뮤즈·피클 토론방). 서울 블로그는 같은 도구에 --seoul(topic_scan.py·source_scan.py·mate_score.py)을 붙이고, data/sources_seoul.tsv·data/mate_benchmark_seoul.tsv를 씁니다.

## 1. 블로그 개요
- 민솜(네이버 블로그 '민소아세상', https://m.blog.naver.com/minsoaa): 경기 남부(동탄·화성, 수원, 용인, 성남, 평택) 부동산·철도·도로·반도체·재건축 분석.
- 수익: 네이버 애드포스트, 쿠팡 파트너스. 1순위 목표는 네이버 홈판 조회수, 다음은 네이버 메이트(AI 브리핑 인용) 선정입니다.
- 독자: 모바일 91%, 남성 약 70%, 40대 이상 중심(60세 이상이 최대 단일층, 50대 이상이 약 절반). 쉬운 서술을 쓰고 약어는 처음에 풀어 씁니다.
- 유입: 홈판 약 3분의 2, 검색 약 15~18%. 8~10월 조회수는 13.6만 → 12.9만 → 9.1만으로 줄었고 감소분은 전부 홈판 유입이었습니다.
- 서울 블로그(새 아이디)가 따로 있습니다(rules/seoul.md 참고). 카테고리: 재개발·재건축·서울교통·동네 분석·규제·거래.
- 사용 안 함: 유료 콘텐츠, 협찬·분양 광고, 주식·경매 블로그, 워드프레스·홈페이지, 스레드.

## 명령별 규칙 파일 (필수: 해당 명령이 오면 먼저 읽고 글자 그대로 따릅니다)
이 파일에는 공통 전제와 블로그 개요만 있습니다. 명령이 오면 아래 파일을 Read로 전부 읽은 뒤 작업합니다. 읽기 전에는 작업을 시작하지 않습니다.

| 명령 | 먼저 읽을 파일 |
|---|---|
| 글감 찾아줘 | rules/topic.md(v14, 2026-12-15: 0칸 = Muse·피클 두 파일 비교로 하루 10편 = 민솜 4+예비 1, 서울 4+예비 1(2026-12-16). A/B안 폐기) + rules/angle.md 3(각도 렌즈) |
| 글 써줘 / 최종 원고로 발행해줘 | rules/write.md + rules/angle.md(독창 각도, 원고 전에) + rules/human.md(AI 느낌 막기) (2026-12-07) |
| 글감 방에서 "N번 글 써줘"·"N번 서울 글 써줘" / 글 방에서 "최종 원고로 발행해줘" | rules/handoff.md (새 채팅방 자동 넘기기, 2026-11-19) + 해당 명령 파일 |
| "바로 올려줘" / "N번 (서울) 바로 올려줘" (글 안 보고 글·이미지·서식·main 반영까지 한 번에, 링크 한 줄) | rules/handoff.md 7-E (2026-12-15) + 그 안에 적힌 write·angle·human·image·format 규칙 |
| 서울 이미지 방에서 "민솜 버전으로 만들어줘" 또는 "민솜 버전으로 만들어줘: [서울 글 폴더]" (서울교통 글 → 민솜판) | rules/handoff.md 7-C (새 방에서 write·image·format까지 한 번에, 2026-11-25) |
| 이미지 찾아줘 | rules/image.md + rules/format.md 5-5~5-7(표·형광펜) + rules/human.md 4(이미지 AI 느낌). 사이트 요령은 rules/sites.md를 열기 직전 grep(전부 읽지 않음) |
| 허브글 써줘: [노선] (여러 노선이면 쉼표로, 5차 국가철도망 특집) | rules/hub.md (원고·이미지·서식까지 확인 없이 한 번에, 2026-12-03) |
| 자동서식 적용해줘 | rules/format.md |
| 서울 글감 찾아줘 | rules/seoul.md (6-10이 순서·채점·출력 전부) |
| 서울 글 써줘 / 최종 원고로 발행해줘 | rules/seoul.md + rules/write.md (6-12에 적은 항목만 적용) + rules/angle.md + rules/human.md |
| 서울 이미지 찾아줘 | rules/seoul.md 6-11 + rules/image.md + rules/format.md 5-5~5-7 |
| 통계 캡처를 올림 / 조회수 분석해줘 | rules/stats.md |
| 규칙을 바꾸기 전 근거 확인 | rules/data.md |
| 규칙 최적화 (매주 수요일 00:00 예약 '민솜 규칙 주간 최적화', 실패 시 수동 "규칙 최적화 해줘") | rules/weekly.md + data/feedback/README.md |

규칙 안의 "4-7" 같은 번호는 해당 규칙 파일 안의 번호입니다(4-7은 rules/image.md).

★★발행 흐름(2026-12-11 민국): 글 방(초고·수정) → "최종 원고로 발행해줘" → 이미지 방(사진·출처·중복 검사 → 글 폴더 index.html을 main에 push → 미리보기 링크 https://min123172317-max.github.io/blog-images/글폴더/ 한 줄, 바꿀 사진은 이 방에서 "N번 바꿔줘") → 민국이 아이폰 단축어(tools/naver_paste.js)로 예약·즉시 발행. 시각을 말한 글은 data/publish_queue.tsv 대기열에 넣어 Scriptable '민솜 발행'(tools/scriptable_publish.js)이 무인으로 차례로 예약 발행합니다(rules/handoff.md 7-D, 2026-12-13). 서식 페이지 artifact·HTML 코드 블록·사진 설명 블록은 만들지 않습니다(요청 때만). 발행 뒤에는 저장소를 고쳐도 네이버 글이 안 바뀝니다.

★★★옛 형식·독창 각도·AI 느낌(2026-12-07 민국, 근거 rules/data.md 8-6): 11-16 벤치마킹 뒤 홈판이 무너졌습니다. 글은 맨 위 '본문 3줄 요약'(가운데 제목 + 진한 테두리 상자) → 자동 목차('목 차' 16px, 줄 11px, rules/format.md 5-4) → 서문 → 소제목 5~7개로 쓰고, 원고 전에 rules/angle.md로 독창 각도를 찾고, rules/human.md로 AI 느낌을 막습니다. 남의 글 구조·각도를 따라 쓰는 벤치마킹은 하지 않습니다.

★★★인사이트 방향(2026-11-28 민국, 모든 글 규칙보다 먼저): 인사이트 = 독자가 피부로 겪을 현실 질문 → 창의적·현실적 주장 → 공식 자료로 뒷받침. 정부 계산·연차표를 그대로 믿고 옮긴 교과서 결론("물량이 생기니 이주하면 된다")은 인사이트가 아닙니다(rules/write.md 0-0, 관문 파일 첫 두 칸 '독자 피부 질문|현실 주장').

★★글 최상위 규칙(2026-11-26 민국): 모든 글(민솜·서울)은 소제목 1·2 = 정보, 3·4·5 = 인사이트입니다(2026-12-07: 소제목 5~7개, 6~7개면 마지막 3개 이상이 인사이트, write.md 3-4). 3·4·5번이 문서 내용을 옮긴 정보 전달이면 원고를 보여주지 않습니다(rules/write.md 0-1, 도구가 `인사이트관문.txt`로 점검). [넓히기]·[특집]·경기 남부 밖 지역 글은 동탄을 끌어오지 않고 그 지역 자체 인사이트로 씁니다(write.md 0-2).

★★Muse 검색형 글감(2026-12-15 민국 결정): 홈판 중심에서 검색 유입 중심으로 전환합니다. Muse가 매일 새벽 검색형 글감 후보를 data/muse_topics/날짜.md에 올리며, 글감 방은 A/B안과 섞어 참고하고 최종 선택은 민국이 합니다. 새 카테고리 실험 비중은 낮춥니다. ★2026-12-15 리뉴얼: A/B안 폐기, 피클(data/pickle_topics/날짜.md)이 합류. 글감은 Muse·피클 두 파일 비교로만 고르고(rules/topic.md 0칸), 글은 주제 지역 그대로 쓰며 동탄·경기 남부로 엮지 않습니다(write.md 0-2).
