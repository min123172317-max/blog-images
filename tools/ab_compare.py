#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""글감 A안(v11) vs B안(독자 질문 역산) 비교(rules/topic.md 2-26-6, 웹검색 0회).

data/delivered.tsv에서 theme이 '[A]' 또는 '[B]'로 시작하는 줄을 읽고,
낸 날부터 4일 안에 발행된 글(data/blog_stats.tsv) 중 제목 낱말이 2개 이상 겹치는 글과 맞춘다.
조회수는 data/views_weekly.tsv의 그 글 주간 조회수 합(여러 주면 합산)을 쓴다.
B안 줄의 '예상:' 칸(상/중/하)과 실제를 대조해 적중을 센다(상 = 1,000↑, 중 = 300↑, 하 = 그 밖, 주간 합 기준).

실행: python3 tools/ab_compare.py
"""
import csv, os, re, statistics as st
from datetime import date, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, "..", "data")
norm = lambda s: re.sub(r"[^0-9A-Za-z가-힣]", "", s)
STOP = {"5차", "국가철도망", "임박", "노선", "연장", "동탄", "이유", "정작"}
tok = lambda s: {w for w in re.findall(r"[가-힣A-Za-z0-9]{2,}", s) if w not in STOP}


def grade(x):
    return "상" if x >= 1000 else ("중" if x >= 300 else "하")


def main():
    dl = list(csv.reader(open(os.path.join(D, "delivered.tsv"), encoding="utf-8"), delimiter="\t"))
    posts = list(csv.DictReader(open(os.path.join(D, "blog_stats.tsv"), encoding="utf-8"), delimiter="\t"))
    wk = {}
    for r in csv.DictReader(open(os.path.join(D, "views_weekly.tsv"), encoding="utf-8"), delimiter="\t"):
        k = (r["date"], norm(r["title_prefix"])[:6])
        wk[k] = wk.get(k, 0) + int(r["views"])
    res = {"A": [], "B": []}
    hit, n_pred = 0, 0
    for row in dl[1:]:
        if len(row) < 5:
            continue
        d, theme, title = row[0], row[3], row[4]
        m = re.match(r"\s*\[(A|B)\]", theme)
        if not m:
            continue
        try:
            d0 = date.fromisoformat(d)
        except ValueError:
            continue
        T = tok(theme + " " + title)
        best = None
        for p in posts:
            try:
                pd = date.fromisoformat(p["date"])
            except ValueError:
                continue
            if d0 <= pd <= d0 + timedelta(days=4):
                sc = len(T & tok(p["title"]))
                if sc >= 2 and (best is None or sc > best[0]):
                    best = (sc, p)
        if not best:
            continue
        p = best[1]
        n = norm(p["title"])
        v = sum(x for (dd, k), x in wk.items() if dd == p["date"] and n.startswith(k))
        res[m.group(1)].append((v, p["title"][:30]))
        pm = re.search(r"예상[:：]\s*(상|중|하)", " ".join(row))
        if m.group(1) == "B" and pm:
            n_pred += 1
            hit += pm.group(1) == grade(v)
    for k in ("A", "B"):
        xs = [x for x, _ in res[k]]
        if not xs:
            print("%s안: 쓴 글 0편" % k)
            continue
        print("%s안: 쓴 글 %d편, 주간 조회 중앙값 %d, 1,000회 이상 %d편, 300회 이상 %d편"
              % (k, len(xs), st.median(xs), sum(x >= 1000 for x in xs), sum(x >= 300 for x in xs)))
        for x, t in sorted(res[k], reverse=True)[:5]:
            print("   %5d  %s" % (x, t))
    if n_pred:
        print("B안 예상 등급 적중: %d/%d" % (hit, n_pred))
    print("※ 주간 캡처가 없는 주의 글은 0회로 셉니다. 비교는 같은 기간에 쓴 글끼리만 의미가 있습니다.")


if __name__ == "__main__":
    main()
