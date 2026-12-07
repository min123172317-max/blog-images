#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""독자 질문 은행(글감 B안, rules/topic.md 2-26)을 실제 조회수로 다시 계산한다(웹검색 0회).

data/views_monthly.tsv(월간 순위)와 data/blog_stats.tsv(모든 글 제목)를 합쳐,
글마다 '독자 질문' 하나(첫 번째로 맞는 질문)에 넣고 질문별 글 수·중앙값·1,000회 이상 비율을 낸다.
순위권 밖 글은 0회로 센다(대상: 2026-08-01 이후 발행, 최근 15일 발행 글은 조회가 덜 쌓여 뺌).
결과를 data/question_bank.tsv에 덮어쓴다(질문 문장·패턴·예시는 이 파일의 Q 목록이 원본).

실행: python3 tools/question_bank.py            # 표 출력 + tsv 갱신
      python3 tools/question_bank.py --dry      # 출력만
"""
import csv, os, re, statistics as st, sys
from datetime import date, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, "..", "data")
norm = lambda s: re.sub(r"[^0-9A-Za-z가-힣]", "", s)

# (id, 독자 질문, 제목 패턴) — 앞에서부터 처음 맞는 질문 하나에만 넣는다.
Q = [
    ("Q1", "우리 노선은 언제·어디로(개통·정거장·착공·노선 확정)", r"개통|정거장|착공|노선 확정|노선도|역 위치|몇 년|언제"),
    ("Q2", "큰 시설·사업이 어디로 오나(입지 발표)", r"이전지|부지|예정지|어디로|유치|병원|돔구장|법원|경마|군공항|들어오"),
    ("Q3", "우리 동네가 어떻게 바뀌나(대변화)", r"천지개벽|대변화|바뀌|달라지"),
    ("Q7", "재건축·정비는 어디까지 왔나", r"재건축|재개발|선도지구|정비"),
    ("Q9", "숫자로 보면 어디가 앞서나(통계·비교)", r"승하차|통계|순위|TOP|1위|비율|%"),
    ("Q10", "청약·분양 넣을까", r"청약|분양|입주자"),
    ("Q4", "다들 아는 것 말고 또 있나(통념 깨기)", r"말고|숨은|정작|진짜|사실은|몰랐"),
    ("Q6", "반도체·일자리가 내 동네에 무엇을", r"반도체|삼성|하이닉스|일자리|산단"),
    ("Q8", "정책·제도가 나에게 무엇을(해설)", r"특별법|토허제|규제|대책|세금|예산|DSR|제도"),
    ("Q5", "집값 기록·격차", r"억|돌파|신고가|시세|분담금"),
]


def main():
    dry = "--dry" in sys.argv
    posts = list(csv.DictReader(open(os.path.join(D, "blog_stats.tsv"), encoding="utf-8"), delimiter="\t"))
    views = list(csv.DictReader(open(os.path.join(D, "views_monthly.tsv"), encoding="utf-8"), delimiter="\t"))
    tot = {}
    for v in views:
        k = (v["date"], norm(v["title_prefix"])[:6])
        tot[k] = tot.get(k, 0) + int(v["views"])
    last = max(v["date"] for v in views)
    cut = (date.fromisoformat(last) - timedelta(days=15)).isoformat()
    rows = []
    for p in posts:
        if not ("2026-08-01" <= p["date"] <= cut):
            continue
        n = norm(p["title"])
        vv = sum(x for (d, k), x in tot.items() if d == p["date"] and n.startswith(k))
        rows.append((p["title"], vv))
    out = []
    for qid, q, pat in Q:
        v = [(x, t) for t, x in rows if re.search(pat, t)
             and not any(re.search(pp, t) for qq, _, pp in Q[:[z[0] for z in Q].index(qid)])]
        if not v:
            continue
        xs = [x for x, _ in v]
        top = sorted(v, reverse=True)[:2]
        out.append([qid, q, pat, len(xs), int(st.median(xs)), round(100 * sum(x >= 1000 for x in xs) / len(xs)),
                    sum(x >= 3000 for x in xs), " / ".join("%s %d" % (t[:20], x) for x, t in top)])
    out.sort(key=lambda r: (-r[5], -r[4]))
    print("독자 질문 은행 (대상 %d편, 2026-08-01~%s 발행, 순위권 밖 0회)" % (len(rows), cut))
    for r in out:
        print("%-4s 적중률 %3d%%  중앙 %5d  글 %3d  3000+ %d  %s" % (r[0], r[5], r[4], r[3], r[6], r[1]))
    if not dry:
        with open(os.path.join(D, "question_bank.tsv"), "w", encoding="utf-8") as f:
            f.write("id\t독자 질문\t제목 패턴\t글 수\t중앙값\t적중률(1000회 이상 %)\t3000회 이상\t대표 글\t갱신일\n")
            for r in out:
                f.write("\t".join(str(x) for x in r) + "\t%s\n" % date.today().isoformat())
        print("→ data/question_bank.tsv 갱신")


if __name__ == "__main__":
    main()
