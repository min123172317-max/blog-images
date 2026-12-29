#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""발행한 글의 성적을 글마다 쌓는다: 검색 노출(자동) + 글별 통계(민국 캡처·뮤즈) → 원인 진단 (rules/stats.md 9-9)

실행(저장소 맨 위에서)
  python3 -I tools/post_feedback.py exposure          # 발행 7일·30일 된 글이 검색에 나오는지 재서 data/exposure.tsv에 추가(약 1분, 남으면 다시 실행)
  python3 -I tools/post_feedback.py exposure --find "브레인시티"   # 제목에 이 말이 든 글만 지금 바로
  python3 -I tools/post_feedback.py pick              # 통계 화면을 열어 볼 글 25편까지 고르기(새 글 먼저, 남는 자리는 한 번도 안 본 옛 글)
  python3 -I tools/post_feedback.py report            # 노출 + 조회수로 글마다 원인 진단
  python3 -I tools/post_feedback.py report --day 2026-12-26   # 그날 노출이나 통계가 새로 들어온 글만(중앙값은 전체 기준)

글별 통계는 data/post_stats/날짜-누구.tsv(칸: STAT_FIELDS)에 둔다. 모르는 칸은 비운다.
순위 = 휴대폰 통합검색에 나온 블로그 글 가운데 몇 번째인지(광고·뉴스·웹문서 제외, 첫 쪽만). 0 = 첫 쪽에 없음.
"""
import argparse
import csv
import datetime as dt
import glob
import html
import json
import os
import re
import statistics
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BLOGS = {"minsoaa": "민솜", "minsadong17": "서울"}
KST = dt.timezone(dt.timedelta(hours=9))
UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
EXPO = os.path.join(ROOT, "data", "exposure.tsv")
EXPO_FIELDS = ["checked", "blog", "logNo", "date", "point", "keyword", "suggest", "briefing", "rank", "total", "above", "title"]
STAT_FIELDS = ["checked", "blog", "logNo", "title", "views", "search_pct", "keywords", "source"]
POINTS = {7: range(7, 14), 30: range(30, 38)}   # 며칠째 잴지: 이 기간 안에 한 번
PICK = 25       # 하루에 통계를 볼 글 수. 하루 20편을 내도 새 글이 밀리지 않게
norm = lambda s: re.sub(r"[^0-9A-Za-z가-힣]", "", s or "")


def get(url, referer=None):
    err = None
    for i in range(2):
        try:
            h = {"User-Agent": UA}
            if referer:
                h["Referer"] = referer
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=15) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception as e:
            err = e
            time.sleep(1.5)
    raise err


def read(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def today():
    return dt.datetime.now(KST).date()


def list_posts(blog, days):
    """공개 글 목록. [{blog, logNo, date, title, comments}]"""
    out, seen = [], set()
    for page in range(1, 40):
        d = json.loads(get("https://blog.naver.com/PostTitleListAsync.naver?blogId=%s&viewdate=&currentPage=%d"
                           "&categoryNo=0&parentCategoryNo=0&countPerPage=30" % (blog, page),
                           "https://blog.naver.com/" + blog).replace("\\'", "'"), strict=False)
        fresh = [x for x in d.get("postList", []) if x["logNo"] not in seen]
        if not fresh:
            break
        old = False
        for x in fresh:
            seen.add(x["logNo"])
            m = re.match(r"(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})", x.get("addDate", "").strip())
            day = dt.date(*map(int, m.groups())) if m else today()
            if (today() - day).days > days:
                old = True
                continue
            out.append({"blog": blog, "logNo": x["logNo"], "date": day.isoformat(),
                        "title": html.unescape(urllib.parse.unquote_plus(x["title"])),
                        "comments": int(x.get("commentCount") or 0)})
        if old:
            break
    return out


def suggests(q):
    """네이버 자동완성에 이 말로 시작하는 검색어가 있는가 = 실제로 찾는 사람이 있는 말인가"""
    d = json.loads(get("https://ac.search.naver.com/nx/ac?q=%s&con=1&frm=nv&ans=2&r_format=json&r_enc=UTF-8"
                       "&r_unicode=0&t_koreng=1&run=2&rev=4&q_enc=UTF-8&st=100" % urllib.parse.quote(q)))
    return any(norm(x[0]).startswith(norm(q)) for x in (d.get("items") or [[]])[0])


def folder_tags():
    """제목 → 원고 태그"""
    out = {}
    for p in glob.glob(os.path.join(ROOT, "26*", "원고.txt")) + glob.glob(os.path.join(ROOT, "27*", "원고.txt")):
        with open(p, encoding="utf-8") as f:
            t = f.read().strip()
        out[norm(t.split("\n", 1)[0])] = re.findall(r"#([0-9A-Za-z가-힣_]+)", t.rsplit("\n", 1)[-1])
    return out


def keywords(post, tags, inflow):
    """글마다 두 개까지: ① 통계에서 확인된 실제 유입 검색어 ② 제목 앞머리(찾는 사람이 있는 가장 긴 말) ③ 원고 태그"""
    out = [(k, True) for k in inflow.get(post["logNo"], [])[:2]]
    head = re.sub(r"^\s*(\[[^\]]*\]|\([^)]*\))\s*", "", post["title"])
    words = re.sub(r"[\"'“”‘’]", "", re.split(r"[,…?!|:]|\.\.\.", head)[0]).split()
    if len(out) < 2 and words:
        for n in range(min(4, len(words)), 0, -1):
            q = " ".join(words[:n])
            if len(norm(q)) >= 3 and suggests(q):
                out.append((q, True))
                break
        else:
            out.append((" ".join(words[:3]), False))
    for t in tags.get(norm(post["title"]), [])[:4]:
        if len(out) >= 2:
            break
        if all(norm(t) != norm(k) for k, _ in out) and suggests(t):
            out.append((t, True))
    return out[:2]


def parse_search(page, blog, log_no):
    """통합검색 HTML → (브리핑 상태, 순위, 블로그 글 수, 위에 있는 글 주소들)"""
    blocks = re.split(r'data-block-id="', page)[1:]
    if not blocks:
        raise ValueError("검색 화면 구조가 바뀌었거나 막혔습니다(data-block-id 없음)")
    brief, seen = "브리핑없음", []
    for b in blocks:
        kind = b.split('"', 1)[0]
        ids = re.findall(r"blog\.naver\.com/([\w-]+)/(\d{9,})", b)
        if kind.startswith("ai-briefing"):
            mine = {n for i, n in ids if i == blog}
            brief = "인용" if log_no in mine else "내다른글" if mine else "안됨"
        elif kind.startswith("review"):
            m = re.search(r'href="https?://(?:m\.)?blog\.naver\.com/([\w-]+)/(\d{9,})', b)
            if m and m.groups() not in seen:
                seen.append(m.groups())
    rank = next((i for i, x in enumerate(seen, 1) if x == (blog, log_no)), 0)
    above = seen[:rank - 1] if rank else seen
    return brief, rank, len(seen), ["%s/%s" % x for x in above[:3]]


def stats():
    """글별 통계 파일을 모두 읽어 글마다 가장 최근 것"""
    out = {}
    for p in sorted(glob.glob(os.path.join(ROOT, "data", "post_stats", "*.tsv"))):
        for r in read(p):
            if not r.get("logNo"):
                print("(글 번호가 없어 건너뜀: %s — %s)" % (os.path.basename(p), (r.get("title") or "")[:30]))
                continue
            old = out.get(r["logNo"], {})
            new = {k: v for k, v in r.items() if k and v}
            out[r["logNo"]] = {**old, **new} if (r.get("checked") or "") >= old.get("checked", "") else {**new, **old}
    return out


def inflow_words(st):
    # keywords 칸: "남사터널 개통시기 32%; 남사터널 12%"
    return {n: [re.sub(r"\s*[\d.]+\s*%?\s*$", "", k).strip() for k in r["keywords"].split(";") if k.strip()]
            for n, r in st.items() if r.get("keywords")}


def measure(p, point, tags, inflow):
    got = []
    for kw, sug in keywords(p, tags, inflow):
        page = get("https://m.search.naver.com/search.naver?query=" + urllib.parse.quote(kw))
        brief, rank, total, above = parse_search(page, p["blog"], p["logNo"])
        got.append({"checked": today().isoformat(), "blog": p["blog"], "logNo": p["logNo"], "date": p["date"],
                    "point": point, "keyword": kw, "suggest": "O" if sug else "X", "briefing": brief,
                    "rank": rank, "total": total, "above": " ".join(above), "title": p["title"]})
        time.sleep(0.5)
    return got


def show(got):
    for g in got:
        print("%s %s | '%s'%s → %s · 브리핑 %s | %s" % (
            BLOGS[g["blog"]], g["date"][5:], g["keyword"], "" if g["suggest"] == "O" else "(찾는 말 아님)",
            "%d/%d번째" % (g["rank"], g["total"]) if g["rank"] else "첫 쪽에 없음", g["briefing"], g["title"][:30]))


def cmd_exposure(a):
    rows = read(EXPO)
    done = {(r["logNo"], r["point"]) for r in rows}
    # 막혔을 때 '안 보임'으로 잘못 쌓이지 않게, 블로그 글이 늘 많은 말로 먼저 시험한다
    if parse_search(get("https://m.search.naver.com/search.naver?query=" + urllib.parse.quote("동탄 맛집")), "x", "0")[2] < 3:
        sys.exit("멈춤: 네이버 검색 화면을 제대로 읽지 못합니다. 아무것도 기록하지 않았습니다")
    posts = [p for b in BLOGS for p in list_posts(b, 400 if a.find else 38)]
    todo = []
    for p in posts:
        age = (today() - dt.date.fromisoformat(p["date"])).days
        if a.find:
            if norm(a.find) in norm(p["title"]):
                todo.append((p, "수시%d" % age))
        else:
            todo += [(p, str(k)) for k, r in POINTS.items() if age in r and (p["logNo"], str(k)) not in done]
    todo.sort(key=lambda x: x[0]["date"])           # 재는 기간이 먼저 끝나는 글부터
    if a.find and not todo:
        sys.exit("제목에 '%s'가 든 글이 없습니다" % a.find)
    tags, inflow, start, n = folder_tags(), inflow_words(stats()), time.time(), 0
    new = not os.path.exists(EXPO)
    with open(EXPO, "a", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, EXPO_FIELDS, delimiter="\t", lineterminator="\n")
        if new:
            w.writeheader()
        with ThreadPoolExecutor(3) as ex:           # 네이버에 부담을 주지 않게 세 편씩만
            while n < len(todo) and time.time() - start < a.seconds:
                batch = todo[n:n + 3]
                for got in list(ex.map(lambda x: measure(*x, tags, inflow), batch)):
                    w.writerows(got)
                    show(got)
                f.flush()
                n += len(batch)
    print("\n%d편 기록, 남은 글 %d편%s" % (n, len(todo) - n, " → 한 번 더 실행하세요" if len(todo) > n else ""))


def exposure_at(point):
    """그 시점(7 또는 30)에 잰 기록. 두 곳에서 같은 글을 재도 검색어마다 하나만 남긴다"""
    out = {}
    for r in read(EXPO):
        if r["point"] == str(point):
            out.setdefault(r["logNo"], {}).setdefault(r["keyword"], r)
    return {n: list(v.values()) for n, v in out.items()}


def views_of(st, post_date):
    """발행 7~14일째에 본 누적 조회수만 서로 비교한다(오래된 글일수록 커지므로). 그 밖이면 None"""
    m = re.fullmatch(r"([\d,]+)\s*회?", (st.get("views") or "").strip())
    src = st.get("source") or ""
    # 조회수가 한 주 값일 때만 뺀다. 뮤즈 표의 "검색 …주간"은 검색어 기간이고 조회수는 누적이다
    if not m or re.search(r"조회수[^,]*주간", src) or ("주간" in src and "검색" not in src and "조회수 발행" not in src):
        return None
    try:
        age = (dt.date.fromisoformat(st["checked"]) - dt.date.fromisoformat(post_date)).days
    except (KeyError, ValueError):
        return None
    return int(m.group(1).replace(",", "")) if 7 <= age <= 14 else None


def kind(title):
    """글 유형. 제목 앞머리를 먼저 보고, 없으면 제목 전체를 본다"""
    rules = [("재개발·재건축", r"재개발|재건축|모아타운|모아주택|신속통합|신통|분담금|재초환|리모델링|\d구역"),
             ("노선·역·도로", r"GTX|KTX|SRT|철도|터널|도로|트램|지하화|환승|직결|복복선|[가-힣\d]선(?=[ ,·]|$)|(?<![구지])역(?=[ ,·]|$)"),
             ("집값·거래", r"매매|실거래|집값|전세|월세|아파트 가격|빌라"),
             ("정책·세금", r"토허제|규제|양도세|종부세|세금|대출|혁신도시|공공기관|임대차|갱신")]
    for text in (re.split(r"[,…]", title)[0], title):
        for name, pat in rules:
            if re.search(pat, text):
                return name
    return "그 밖"


def seen_well(rs):
    """사람들이 실제로 찾는 말에서 3위 안이거나 AI 브리핑이 인용한 글"""
    return any(r["suggest"] == "O" and (r["briefing"] == "인용" or 1 <= int(r["rank"]) <= 3) for r in rs)


def unseen_old(st):
    """발행 15일이 넘었는데 조회수를 한 번도 안 본 글, 최근 것부터 (2026-12-29 민국: 쓴 글을 모두 본다)"""
    posts = {r["logNo"]: (r["date"], r["blog"], r["logNo"], r["title"]) for r in read(EXPO)}
    for r in read(os.path.join(ROOT, "data", "blog_stats.tsv")):
        posts.setdefault(r["logNo"], (r["date"], "minsoaa", r["logNo"], r["title"]))
    out = []
    for n, p in posts.items():
        try:
            age = (today() - dt.date.fromisoformat(p[0])).days
        except ValueError:
            continue
        if age > 14 and not st.get(n, {}).get("views"):
            out.append(p)
    return sorted(out, reverse=True)


def cmd_pick(a):
    ex, st = exposure_at(7), stats()
    cand = {n: rs for n, rs in ex.items() if views_of(st.get(n, {}), rs[0]["date"]) is None and 7 <= (today() - dt.date.fromisoformat(rs[0]["date"])).days <= 14}
    well = [n for n in cand if seen_well(cand[n])]
    key = lambda n: cand[n][0]["date"]
    chosen = sorted(cand, key=key)[:PICK]     # 고르지 않고 오래된 글부터 모두: 잘 보이는 글만 보면 중앙값이 틀어짐
    old = unseen_old(st)
    chosen_old = old[:PICK - len(chosen)]
    if not chosen and not chosen_old:
        sys.exit("볼 글이 없습니다(exposure를 먼저 실행하거나 이미 다 채움)")
    lines = []
    for i, n in enumerate(chosen, 1):
        r = cand[n][0]
        lines.append("%d. [%s %s] %s\n   https://m.blog.naver.com/%s/%s  (%s)" % (
            i, BLOGS[r["blog"]], r["date"][5:], r["title"], r["blog"], n,
            "검색에 잘 보임 — 정말 눌리는지 확인" if n in well else "검색에 안 보임 — 어디서 들어오는지 확인"))
    for i, (d, blog, n, title) in enumerate(chosen_old, len(chosen) + 1):
        lines.append("%d. [%s %s] %s\n   https://m.blog.naver.com/%s/%s  (옛 글, 통계를 처음 봄 — 조회수와 유입 검색어)" % (i, BLOGS[blog], d, title, blog, n))
    lines.append("\n새 글 %d편 가운데 %d편, 한 번도 안 본 옛 글 %d편 가운데 %d편" % (len(cand), len(chosen), len(old), len(chosen_old)))
    text = "\n".join(lines)
    print(text)
    with open(os.path.join(ROOT, "data", "post_stats", "todo.md"), "w", encoding="utf-8") as f:
        f.write("# 오늘 통계를 볼 글 (%s, tools/post_feedback.py pick이 씀)\n\n%s\n" % (today(), text))


def health(st):
    """누가 멈췄는지 바로 보이게: 자료별 마지막 날짜와 이상한 값"""
    d = os.path.join(ROOT, "data", "post_stats")
    last = lambda pat: max((os.path.basename(f)[:10] for f in glob.glob(os.path.join(d, pat))), default="없음")
    print("수집 상태(오늘 %s) | 노출 %s | 뮤즈 통계 %s | 피클 비교 %s" % (
        today(), max((r["checked"] for r in read(EXPO)), default="없음"), max((os.path.basename(f)[:10] for f in glob.glob(os.path.join(d, "*-muse*.tsv")) if any(r.get("views") for r in read(f))), default="없음(빈칸뿐)"), last("*-피클-비교.md")))
    known = {r["logNo"]: r for r in read(EXPO)}
    for n, r in st.items():
        why = ("모르는 글 번호" if n not in known else
               "제목이 글 번호와 다름" if r.get("title") and norm(r["title"])[:6] != norm(known[n]["title"])[:6] else
               "조회수가 숫자가 아님" if r.get("views") and not re.fullmatch(r"[\d,]+\s*회?", r["views"].strip()) else "")
        if why:
            print("  확인 필요: %s — %s %s" % (why, n, (r.get("title") or "")[:24]))
    print()


def diagnose(rs, views, mid):
    """노출 × 조회수 → 무엇을 고칠지"""
    if views is not None and mid and views >= 2 * mid:
        return "잘됨: 같은 검색어로 후속 글"
    if not any(r["suggest"] == "O" for r in rs):
        return "글감: 찾는 사람이 적은 말로 제목을 시작함"
    if not seen_well(rs):
        if mid and views is not None and views >= mid:
            return "보통: 우리가 잰 말 말고 다른 검색어로 들어옴"
        if any(r["briefing"] == "내다른글" for r in rs):
            return "겹침: 같은 말에 내 다른 글이 대신 보임"
        return "노출: 위에 있는 글이 답한 질문을 우리가 빠뜨렸는지 볼 것"
    if views is None:
        return "노출 좋음: 조회수 모름"
    return "제목: 보이는데 덜 눌림" if mid and views < mid else "보통"


def cmd_report(a):
    ex, st, ex30 = exposure_at(7), stats(), exposure_at(30)
    health(st)
    if not ex:
        sys.exit("data/exposure.tsv가 비어 있습니다. exposure를 먼저 실행하세요")
    for blog, name in BLOGS.items():
        mine = {n: rs for n, rs in ex.items() if rs[0]["blog"] == blog and rs[0]["date"] >= a.since}
        if not mine:
            continue
        view = {n: views_of(st.get(n, {}), rs[0]["date"]) for n, rs in mine.items()}
        vs = [v for v in view.values() if v is not None]
        mid = statistics.median(vs) if len(vs) >= 5 else None
        if a.day:
            mine = {n: rs for n, rs in mine.items() if a.day in (rs[0]["checked"], st.get(n, {}).get("views") and st[n].get("checked"))}
            if not mine:
                print("== %s: %s에 새로 들어온 글 없음\n" % (name, a.day))
                continue
        well = sum(seen_well(rs) for rs in mine.values())
        brief = sum(any(r["briefing"] == "인용" for r in rs) for rs in mine.values())
        nokw = sum(not any(r["suggest"] == "O" for r in rs) for rs in mine.values())
        print("== %s: %d편 | 3위 안 또는 브리핑 인용 %d편(%d%%) | 브리핑 인용 %d편 | 찾는 말이 없는 제목 %d편 | 조회수 아는 글(전체) %d편%s" % (
            name, len(mine), well, 100 * well / len(mine), brief, nokw, len(vs),
            ", 중앙값 %d" % mid if mid else " (5편부터 조회수로 판정)"))
        groups = {}
        for n, rs in mine.items():
            v = view[n]
            groups.setdefault(diagnose(rs, v, mid), []).append((n, rs, v))
        for d, items in sorted(groups.items(), key=lambda x: -len(x[1])):
            print("[%s] %d편" % (d, len(items)))
            for n, rs, v in sorted(items, key=lambda x: (-(x[2] or 0), x[1][0]["date"]))[:a.top]:
                print("  %s %s%s | %s" % (rs[0]["date"][5:], rs[0]["title"][:34], " · 조회 %d" % v if v is not None else "",
                      " / ".join("%s %s%s" % (r["keyword"], r["rank"] + "위" if r["rank"] != "0" else "없음",
                                 "·브리핑" if r["briefing"] == "인용" else "") for r in rs)))
        if not a.day:
            by = {}
            for n, rs in mine.items():
                by.setdefault(kind(rs[0]["title"]), []).append((seen_well(rs), view[n]))
            print("[유형별 노출] " + " / ".join("%s %d편 중 %d편%s" % (k, len(v), sum(w for w, _ in v), (
                "(조회 중앙값 %d)" % statistics.median([x for _, x in v if x is not None]) if sum(x is not None for _, x in v) >= 3 else ""))
                for k, v in sorted(by.items(), key=lambda x: -len(x[1]))))
            both = [n for n in mine if n in ex30 and seen_well(mine[n])]
            if both:
                print("[오래가는지] 7일에 보이던 %d편 중 30일에도 보이는 글 %d편" % (len(both), sum(seen_well(ex30[n]) for n in both)))
        print()


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    e = sub.add_parser("exposure")
    e.add_argument("--find")
    e.add_argument("--seconds", type=int, default=50, help="이 시간이 지나면 멈추고 다음 실행에서 이어 감")
    sub.add_parser("pick")
    r = sub.add_parser("report")
    r.add_argument("--day", help="YYYY-MM-DD: 그날 새로 들어온 글만")
    r.add_argument("--since", default="2026-12-01")
    r.add_argument("--top", type=int, default=6)
    a = ap.parse_args()
    {"exposure": cmd_exposure, "pick": cmd_pick, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__":
    main()
