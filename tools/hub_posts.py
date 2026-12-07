#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""허브글 재료 모으기(rules/hub.md, 2026-12-03 민국).

내 블로그에서 그 노선 글을 찾아 글마다 주소·3줄 요약·소제목을 보여 준다(웹검색 0회).
실행:
    python3 tools/hub_posts.py 반도체선            # data/hub_routes.tsv의 노선 이름
    python3 tools/hub_posts.py "GTX-C" --kw GTX-C  # 표에 없는 노선은 --kw로 낱말 직접
"""
import argparse, html, json, re, sys, urllib.parse, urllib.request

BLOG_ID = "minsoaa"
UA = "Mozilla/5.0"


def get(url, ref=None):
    h = {"User-Agent": UA}
    if ref:
        h["Referer"] = ref
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=20) as r:
        return r.read().decode("utf-8", "ignore")


def all_titles(pages=15):
    out, seen = [], set()
    for p in range(1, pages + 1):
        u = ("https://blog.naver.com/PostTitleListAsync.naver?blogId=%s&viewdate=&currentPage=%d"
             "&categoryNo=0&parentCategoryNo=0&countPerPage=30" % (BLOG_ID, p))
        try:
            d = json.loads(get(u, "https://blog.naver.com/" + BLOG_ID).replace("\\'", "'"))
        except Exception as e:
            print("글 목록을 읽지 못했습니다(%d쪽): %s" % (p, e))
            break
        new = [(x["addDate"], x["logNo"], html.unescape(urllib.parse.unquote_plus(x["title"])))
               for x in d.get("postList", []) if x["logNo"] not in seen]
        if not new:
            break
        for n in new:
            seen.add(n[1])
        out += new
    return out


def post_text(no):
    h = get("https://blog.naver.com/PostView.naver?blogId=%s&logNo=%s" % (BLOG_ID, no))
    parts = re.findall(r'<p class="se-text-paragraph[^"]*"[^>]*>(.*?)</p>', h, re.S)
    lines = [html.unescape(re.sub(r"<[^>]+>", "", x)).replace("​", "").strip() for x in parts]
    return [l for l in lines if l]


def route_row(name):
    for line in open("data/hub_routes.tsv", encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if len(c) >= 3 and not line.startswith("#") and c[0] == name:
            return c
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("route")
    ap.add_argument("--kw", nargs="*", help="찾을 낱말 직접 지정")
    ap.add_argument("--limit", type=int, default=10)
    a = ap.parse_args()
    row = route_row(a.route)
    kws = a.kw or (row[1].split("|") if row else [a.route])
    nots = [] if not row or row[2] == "-" else row[2].split("|")
    if row and len(row) > 3 and row[3] != "-":
        print("★ 이미 만든 초안: %s/원고.txt (있으면 발표 결과 칸만 채움)" % row[3])
    hits = [t for t in all_titles() if any(k in t[2] for k in kws) and not any(n in t[2] for n in nots)]
    print("[%s] 내 글 %d편 (낱말: %s)\n" % (a.route, len(hits), ", ".join(kws)))
    for date, no, title in hits[:a.limit]:
        print("=" * 60)
        print("%s | %s\nhttps://m.blog.naver.com/%s/%s" % (date, title, BLOG_ID, no))
        try:
            L = post_text(no)
        except Exception as e:
            print("  본문을 읽지 못했습니다: %s" % e)
            continue
        lab = next((x for x in ("본문 3줄 요약", "바쁜 분은 이 3줄만", "먼저 결론부터", "핵심만 먼저") if x in L), None)
        if lab:   # 2026-12-07: 요약 제목이 '바쁜 분은 이 3줄만'으로 바뀜
            k = L.index(lab)
            for s in L[k + 1:k + 4]:
                print("  요약: " + s[:200])
        seen = set()
        for l in L:
            if re.match(r"^\d\.\s", l) and len(l) < 70 and l not in seen:
                seen.add(l)
                print("  소제목: " + l)
    if len(hits) > a.limit:
        print("\n(%d편 더 있음: --limit로 늘림)" % (len(hits) - a.limit))


if __name__ == "__main__":
    main()
