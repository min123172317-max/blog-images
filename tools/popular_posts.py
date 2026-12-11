#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""인기 글 목록 만들기 (2026-12-11, 단축어 '함께 읽으면' 내부 순환용)

data/views_monthly.tsv(월별 조회수 상위)와 data/views_weekly.tsv의 조회수를 글마다 더하고,
data/blog_stats.tsv의 글 번호(logNo)와 제목으로 짝지어 data/popular_posts.tsv를 만듭니다.
단축어(tools/naver_paste.js)는 관련 글이 없으면 이 목록의 조회수 1위 글을 링크합니다.

실행(저장소 맨 위에서, 통계 캡처를 반영한 뒤 rules/stats.md 순서대로):
    python3 -I tools/popular_posts.py
서울 블로그 조회수가 생기면 같은 형식(blog=minsadong17) 줄을 views 파일에 넣거나 이 파일에 직접 더합니다.
"""
import csv
import os
import re
import sys

BLOG = "minsoaa"
TOP = 30
OUT = "data/popular_posts.tsv"


def norm(s):
    return re.sub(r"[^가-힣A-Za-z0-9]", "", s or "")


def read(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def main():
    stats = read("data/blog_stats.tsv")
    if not stats:
        sys.exit("data/blog_stats.tsv가 없습니다(tools/blog_stats.py 먼저)")
    views = {}
    for path in ("data/views_monthly.tsv", "data/views_weekly.tsv"):
        for r in read(path):
            key = (r.get("date", ""), norm(r.get("title_prefix", ""))[:12])
            try:
                views[key] = views.get(key, 0) + int(r.get("views") or 0)
            except ValueError:
                continue
    rows, seen = [], set()
    for (date, pre), v in sorted(views.items(), key=lambda x: -x[1]):
        if not pre:
            continue
        hit = [s for s in stats if norm(s["title"]).startswith(pre)]
        if len(hit) > 1:  # 같은 앞글자가 여럿이면 날짜로 좁힘
            hit = [s for s in hit if s.get("date") == date] or hit
        if not hit or hit[0]["logNo"] in seen:
            continue
        seen.add(hit[0]["logNo"])
        rows.append((BLOG, hit[0]["logNo"], v, hit[0]["title"]))
        if len(rows) >= TOP:
            break
    # 다른 블로그(서울 등) 줄을 손으로 넣어 두었으면 지우지 않고 남김
    keep = [r for r in read(OUT) if r.get("blog") and r["blog"] != BLOG]
    with open(OUT, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t", lineterminator="\n")
        w.writerow(["blog", "logNo", "views", "title"])
        for r in rows:
            w.writerow(r)
        for r in keep:
            w.writerow([r["blog"], r["logNo"], r["views"], r["title"]])
    print("완료: %s (%s %d편%s)" % (OUT, BLOG, len(rows), ", 다른 블로그 %d줄 유지" % len(keep) if keep else ""))


if __name__ == "__main__":
    main()
