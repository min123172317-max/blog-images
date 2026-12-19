# 규칙 다이어트 대조표 (2026-12-19, '빠진 규칙 없음' 확인)
되돌리기: 다이어트 전 원본 전체 = rules/archive/full_20261219/ (CLAUDE.md + rules/*.md 그대로). 명령 때 이 폴더는 읽지 않습니다.

## 1. 원칙과 확인 방법
- 지우지 않고 옮김: 날짜·'민국 확정' 경위·근거 연구·폐기된 옛 규칙·시험 기록 → rules/archive/(topic_old.md, evidence.md, handoff_tests.md, claude_md_20261219.md, full_20261219/).
- 금지·절대·★ 규칙, 숫자 기준, 도구 명령어, 출력 형식은 뜻을 바꾸지 않고 남김. 번호(0-x, 2-x, 3-x, 4-x, 5-x, 6-x, 7-x, 9-x)는 그대로라 원본 번호 = 새 파일 같은 번호입니다(옮긴 것만 아래 표).
- 기계 대조: 원본의 금지·★·숫자 문장마다 숫자(단위 포함)와 따옴표 낱말을 뽑아 새 규칙 파일 전체에서 찾음(스크립트 결과 112줄 미검출 → 모두 아래 3절 분류로 확인). 금지 문장 낱말 겹침 75% 미만 12줄도 수작업 확인(표현만 바뀜).

## 2. 파일별 이동표 (원본 → 새 위치)
| 원본 | 새 위치 |
|---|---|
| CLAUDE.md 0 공통 전제 | CLAUDE.md 0 (개인정보 금지·폰 전용·파일 첨부 요구 금지·알림 형식 200자 등 글자 그대로) |
| CLAUDE.md 0 도구 목록 긴 문단 | rules/tools.md (grep 전용) |
| CLAUDE.md 1 유입 수치(15~18%, 13.6만→12.9만→9.1만) | rules/data.md 8-2 (근거 데이터, 원래 같은 수치 있음) |
| CLAUDE.md 날짜별 ★★★ 단락 4개 | CLAUDE.md '최상위 원칙' 한 줄씩 + write.md 0-0·0-1·3-4, topic.md 0칸, handoff.md 7-B, format.md 5-4 |
| CLAUDE.md 명령 표 | CLAUDE.md 표(서울 글감 → seoul_topic.md, 서울 이미지 → seoul_image.md, 민솜판 → handoff_minsompan.md, 재개발·시리즈 → write_extra.md 추가) |
| write.md 0-0~0-2, 3-1~3-7, 3-8, 3-9~3-14 | write.md 같은 번호 |
| write.md 3-8-1 내 돈 3구간 | rules/write_extra.md 3-8-1 (재개발·재건축 글일 때 읽음, CLAUDE 표·write.md 머리에 명시) |
| write.md 3-15 천지개벽·이슈·내집마련 | write_extra.md 3-15-1 (한 채팅 1편·하루 3편 상한은 write.md 3-15에 남김) |
| write.md 3-12 점검 목록 | write.md 각 항목의 [도구] 표시 + 3-12 한 줄(금지 표기 SRT·결절점·앞으로의 전망·여러분은 어떻게·정리하며는 글자 그대로) |
| write.md 3-14 ①~④ 발행 단계 | handoff.md 7-9 ② (PDF n쪽(인쇄 m쪽)·BIN 번호·drafts 썸네일 저장·원고.txt 덮어쓰기 그대로) |
| write.md 예시(분당 이주 실패 예, 3-1·3-4 판교·3-5-1 2·3번·3-9 서부선) | full_20261219/write.md (예시 1개씩만 남김) |
| topic.md 0칸 0-1~0-12 | topic.md 0칸 같은 번호 + 0-13(옛 1-5 렌즈 번호) |
| topic.md 1(A/B안), 2-0~2-7, 2-12, 2-13, 2-15, 2-18, 2-20, 2-21, 2-22-3~6, 2-23-1~2, 2-24, 2-25-0·2·4·5, 2-26 | rules/archive/topic_old.md (2026-12-15 v14 0-1이 폐기한 A/B안 기계 장치) |
| topic.md 2-8, 2-9(★근거 날짜·★고속철 이름·의안번호), 2-9-1, 2-10, 2-11, 2-14, 2-16, 2-17, 2-19, 2-22 창고·시리즈, 2-23 창고·사실 주의, 2-25-3 | topic.md 2칸 같은 번호 |
| seoul.md 6-1~6-9, 6-12 | seoul.md 같은 번호 |
| seoul.md 6-10 | rules/seoul_topic.md 6-10 |
| seoul.md 6-11 규칙(장수·단축어 주소·찾는 순서·eminwon 1회 예외·예산 5회) | rules/seoul_image.md 6-11 |
| seoul.md 6-9 통합심의 요령, 6-11 사이트 요령 8줄(정보몽땅 주소·메모·보도자료 제목·hwpx·자치구·시보·서울 자료원) | rules/sites.md C (원문 그대로) |
| seoul.md 6-13 근거 | rules/archive/evidence.md |
| image.md 4-0~4-9 | image.md 같은 번호 (경위 문장만 뺌) |
| handoff.md 7-1~7-13, 7-E | handoff.md 같은 번호 |
| handoff.md 7-C(7-14~7-17) | rules/handoff_minsompan.md |
| handoff.md 7-D(7-18~7-20, 7-24, 7-25) | rules/handoff_queue.md (같은 번호) |
| handoff.md 7-21·7-22·7-23(잠금·충전기·클라우드 로그인 시험 기록) | rules/archive/handoff_tests.md |
| angle.md 1, human.md 1(연구 근거·민국 인용) | rules/archive/evidence.md |
| angle.md 2~4, human.md 2~5 | 같은 번호 |
| format.md, hub.md, stats.md, weekly.md | 같은 파일·번호(날짜 괄호만 뺌) |
| data.md, sites.md A·B | 그대로(sites.md에 C·D 추가) |

## 3. 기계 대조 미검출 112줄 분류
- (a) 민국 발언 인용·연구 수치·실패 사례 숫자(예: "62장 중 33장", "104편 2,886문단", "521회→155회", 크랩 수치) → 근거라 archive. 규칙 문장과 숫자 기준은 남음.
- (b) 예시 문장(제목·소제목·요약 나쁨/좋음 예 여러 개, 서부선 결론 예, 흑석10구역 서문 예, 5호선·서부선 오류 경위) → 예시 1개씩만 남기고 archive.
- (c) 폐기 규칙(topic.md A/B안: 7~10개·칸 수·B안 예상 등급·저녁 속보·특집 주 2~3편·월요일 시리즈 제안, seoul.md '합쳐 하루 4편 상한', stats.md question_bank·ab_compare) → topic_old.md·full. 근거: topic.md v14 0-1(2026-12-15 민국), seoul 6-2(2026-12-16 민국).
- (d) 표현만 바뀜(따옴표 낱말 문장 부호 차이, '칸은'→'칸', '서울 2개'→'아침 배달의 서울 칸', '다음 개선 제안'→'피드백 기록(4-8 ④)').
- (e) 도구가 정하는 값(publish_time의 '첫 편만 정각 약 33%', 23일 주기) → handoff_queue.md 7-24 "도구가 정함" 한 줄. 교대근무 기상 시간(04:30~08:30, 5~10분)은 개인 일정이라 full 원본에만.

## 4. 이번에 고친 부딪힘 (weekly.md 4: 최신·민국 확정 우선)
- write.md 3-4 문단 '3~4문장·200자·3~5문단' vs human.md 2-10(12-16) → 2-10 우선을 문장에 명시(이미 원본에도 우선 표시, 숫자는 대체 사실로 남김).
- seoul 6-10 ⑧ 출력의 '후킹%' vs CLAUDE '2026-12-15 후킹% 폐기' → seoul_topic.md에서 후킹% 대신 고른 이유(기한·겹침·읽은 수). write.md 3-13 제목 후보 '후킹%'는 글감이 아니라 원고 납품이라 그대로 둠.
- handoff 7-7 인수인계 틀의 A/B 관찰 태그·부동산 엮기·기억 근거 줄 vs topic v14 0-4 10('각도'·'글 흐름' 줄) → 틀을 v14에 맞춤(글 흐름·출처 Muse/피클 줄 추가, write.md 0-2 줄은 항상).
- weekly 7-1 A/B 관찰 태그 비교 vs v14 → topic_results.tsv·selection_log.tsv 성적 비교로.
- stats 9-5·9-7 question_bank·ab_compare → 폐기 표시, 9-5 ⑨ 글감 성적 칸 채우기.

## 5. 이번 주 피드백 반영(규칙 문장)
- write.md 3-1 ★답을 숨기지 않음·후킹 강화(민국 지적 3회) / 3-4·3-6 ★비유 낱말 금지 천장·빈 날짜·그릇·줄·칸·가림막(2회) / 0-0·3-8 ★출퇴근 분 단위 고정 가정 계산(3회) / 3-8 목록형 정보는 공통점 먼저 / 3-7 ⑧ 옛 승인 보도자료 총사업비 대조, 기사 근거 예외 / 3-13 ⑨ 썸네일 추천 전 최근 30일 사용 확인(2회) / 3-15 상한 초과 지시 시 "오늘 N편째".
- human.md 2-2·2-8 비유 낱말 [도구]. image.md 4-4-1 목록형 표 이미지(2회). write_extra.md 3-8-1 1기 신도시 지정 전 단계 3구간 보류 표시.
- 도구: minsom_format.py '~요' 어미 오탐(수요·필요·중요·주요·개요) 수정, 비유 낱말 4개 AI_WORDS3 추가.
- data/blocked_sites.md·rules/sites.md D: openapi.seoul 8088, innocity.molit, mafra→actuallyView, dapa·mnd, kra, anyang www., korea.kr srchKeyword 무시, OA-12034, nabo 대한민국 조세.
