#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""검색어 빈자리 찾기: "사람들은 검색하는데 민솜에 새 글이 없는 검색어"를 위에서부터 보여 준다.

    python3 v4/tools/keyword_gap.py            # v4/keywords.tsv 전체
    python3 v4/tools/keyword_gap.py --no-ac    # 네이버 자동완성 없이(오프라인)

검색어마다: 그 낱말이 제목에 든 가장 최근 글 폴더와 며칠 전인지, 네이버 자동완성 꼬리말(독자의 질문).
오래된 순으로 정렬한다. 30일 넘게 새 글이 없는 검색어가 대표글 후보다.
"""
import datetime, glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import topic_scan  # noqa: E402


def main():
    use_ac = "--no-ac" not in sys.argv
    today = datetime.date.today()
    posts = []
    for d in sorted(glob.glob(os.path.join(ROOT, "2[0-9][0-9][0-9][0-9][0-9]-*"))):
        name = os.path.basename(d)
        ms = os.path.join(d, "원고.txt")
        if not os.path.exists(ms) or "-seoul" in name or "-v4-" in name:
            continue
        try:
            day = datetime.date(2000 + int(name[:2]), int(name[2:4]), int(name[4:6]))
        except ValueError:
            continue
        posts.append((day, name, open(ms, encoding="utf-8").readline().strip()))
    rows = []
    for line in open(os.path.join(ROOT, "v4", "keywords.tsv"), encoding="utf-8"):
        if line.startswith("#") or line.startswith("검색어\t") or not line.strip():
            continue
        kw, pat = (line.rstrip("\n").split("\t") + [""])[:2]
        hits = [p for p in posts if re.search(pat, p[2])]
        last = max(hits) if hits else None
        days = (today - last[0]).days if last else 999
        tails = ""
        if use_ac:
            ac = topic_scan.autocomplete(kw) or []
            tails = ", ".join(a.replace(kw, "").strip() or "(그대로)" for a in ac[:6])
        rows.append((days, kw, len(hits), last[1] if last else "-", tails))
    rows.sort(reverse=True)
    print("검색어 | 마지막 글(며칠 전) | 최근 글 수 | 자동완성 꼬리말")
    for days, kw, n, last, tails in rows:
        mark = "빈자리" if days >= 30 else ("곧" if days >= 14 else "")
        print("%s | %s (%s) %s | %d | %s" % (kw, last, "없음" if days == 999 else "%d일 전" % days, mark, n, tails))


if __name__ == "__main__":
    main()
