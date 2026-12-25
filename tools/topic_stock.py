#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""글감 창고(data/stock/). 피클·뮤즈·Claude가 하루 세 번 쌓고, 고르는 일은 나중에 한다(rules/stock.md).

    python3 -I tools/topic_stock.py cafe                 # Claude: 카페·유튜브·뉴스 랭킹 반응을 cafe_log.tsv에 쌓기
    python3 -I tools/topic_stock.py hot                  # 지금 화제인데 창고에 글감이 없는 것부터 보여 주기
    python3 -I tools/topic_stock.py check 파일.md [...]  # 올리기 전 양식 검사 + 검색어 자동완성 O/X
    python3 -I tools/topic_stock.py list [--seoul]       # 지금 쓸 수 있는 글감을 한 표로(겹친 출처·요즘 쓴 주제 표시)
    python3 -I tools/topic_stock.py use 파일이름#번호 글폴더   # 방을 열기 전에 '사용' 표시

버리지 않는다: 겹치거나 약한 글감도 창고에 남기고 list에서 표시만 한다.
"""
import argparse, csv, datetime as dt, glob, json, os, re, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import source_scan as ss  # noqa: E402

STOCK = os.path.join(ROOT, "data", "stock")
LOG = os.path.join(STOCK, "cafe_log.tsv")
USED = os.path.join(STOCK, "used.tsv")
LOG_COLS = ["처음", "최근", "블로그", "출처", "게시판", "제목", "조회", "지난조회", "댓글", "주소"]
KEEP_DAYS = 14          # 카페 기록을 남기는 날
RECENT_DAYS = 7         # '요즘 씀'으로 보는 날
NEED = ["블로그", "주제키", "출처", "검색어", "질문", "기한"]
SOURCES = ("홈판", "고시", "보도자료", "정책브리핑", "카페", "호갱노노", "검색어", "뉴스", "유튜브")
OFFICIAL = ("고시", "보도자료", "정책브리핑")
YT_DAYS, YT_VIEWS = 14, 30000   # 유튜브는 며칠에 걸쳐 터진다: 어제 이후만 보면 100만 회 영상도 놓친다(2026-12-25)
MEDIA_SKIP = re.compile(r"#shorts|분양청문회|\[AD\]|모집공고|줍줍|탄핵|코스피|증시|비트코인|날씨")
# 회차마다 꼭 있어야 하는 것(2026-12-26 07시 회차부터 check가 막음). 못 채우면 파일에 '못 채움: 출처 - 이유' 한 줄.
QUOTA_FROM = "2026-12-26"
QUOTA = {"pickle": (("홈판", 6), ("유튜브", 2)), "muse": (("뉴스", 5),), "claude": (("카페", 5), ("유튜브", 2))}
MINSOM_MIN = {"pickle": 8, "muse": 10, "claude": 5}
WIDE_MIN = 3            # 민솜 글감 중 '범위: 수도권' 또는 '범위: 전국'
OFFICIAL_MAX = 0.6      # 고시·보도자료만으로 된 글감의 비율 상한
BANNED = re.compile(r"청약|줍줍|무순위|모집공고|종부세|양도세|취득세|증여세")
# 같은 주제인지 보는 이름: 역·노선·구역·지구·터널·도로·동네
NAME = re.compile(r"GTX-?[A-F]|아이파크캐슬|롯데캐슬|파크포레온|[가-힣]{2,8}\d{0,2}(?:구역|지구)|[가-힣]{2,8}(?:터널|고속도로|고속화도로|환승센터|버스터미널|호수공원|아파트)(?![가-힣])"
                  r"|[가-힣]{2,6}(?:주공|시영)\d*단지|(?:경기남부광역|동서|남북)철도|[가-힣]{2,6}트램|K-?컬처"
                  r"|[가-힣]{2,6}\d?동(?![가-힣])|[가-힣]{2,7}역(?![가-힣])|[가-힣]{2,8}선(?![가-힣])|\d호선")
# 카페 관심 집계용 동네 이름, 카페 글에서 남길 말과 뺄 말(정치·잡담)
PLACE = re.compile(ss.REGION_TOP.pattern + "|" + ss.REGION_OK.pattern + "|" + ss.SEOUL_TOP.pattern)
KEEP = re.compile(PLACE.pattern + "|" + ss.RAIL.pattern + "|" + ss.JB.pattern + "|" + ss.RULE.pattern
                  + r"|아파트|집값|부동산|전세|월세|\d억|\d평|백화점|공원|부지|학교|병원|도로|터널|상권|이사|입주")
OPEN_BOARD = re.compile(r"자유|이슈토론|뉴스")
POLITICS = re.compile(r"대학생|궐기|총학|규탄|보수|진보|좌파|우파|좌,우|세력|윤어게인|탄핵|국회의원|총선|대선|이준석|장동혁|김어준|망언|시위|집회|연예")
COMMON = {"서울아파트", "수도권아파트", "신축아파트", "분당아파트", "지하철역", "정차역", "환승역", "특별정비구역", "정비구역", "공공주택지구", "허가구역", "택지지구", "우선", "노선", "공동", "이동", "변동",
          "특별계획구역", "제한지역", "도로구역", "도시개발구역", "지구단위계획구역", "재정비촉진지구", "사업시행구역", "토지거래허가구역", "행정동", "부동"}
GENERIC = re.compile(r"(?:공공주택지구|정비촉진지구|계획구역|허가구역|정비구역)$")   # 앞이 잘려 나온 '제역세권공공주택지구' 같은 것
# 역·노선 이름이 없는 제목은 '동네+사업'이 같으면 같은 주제로 본다(분당 재건축 3차 = 1기 신도시 재건축, 산본은…)
AREA = re.compile(r"분당|산본|평촌|일산|중동|교산|원삼|용인|평택|화성|기흥|이천|미사|세교|병점|압구정|은마|상계|목동|여의도|노량진|성수|반포|잠실|한남")
WORK = (("재건축", re.compile(r"재건축|재개발|선도지구|정비구역|신도시|은마|주공")), ("반도체", re.compile(r"반도체|클린룸|하이닉스")),
        ("개발제한", re.compile(r"개발행위|제한지역|컬처지구")))
ISSUE = (("토지거래허가", re.compile(r"토지거래허가|토허제")), ("1기신도시", re.compile(r"1기 ?신도시")))
HOT_WORD = re.compile(r"공공기관|철도망|급매|신고가|하이닉스|삼성전자|돔구장|경마장|신공항|KTX|GTX-?[A-F]?|행신역|버스터미널|수영장|코스트코|상가|시공사|신사옥|전세|월세")
WEAK = {"수도권", "아파트", "서울", "강남", "반포", "분당", "동탄", "화성", "용인", "수원", "성남", "역세권", "확정", "노선", "개통", "연장", "철도", "착공", "재건축", "재개발", "조합", "구역", "강동", "송파", "서초"}
# '3만 1,188', '1만5,420' 같은 큰 수가 같으면 같은 발표로 본다
BIGNUM = re.compile(r"\d+만 ?\d,?\d{3}")


def now():
    return dt.datetime.now(ss.KST)


def names(text):
    # '오산~용인 고속도로', '오산·용인고속도로', '오산용인고속도로'를 같은 이름으로 본다
    text = text.replace("_", " ")
    more = {a + "·" + w for w, p in WORK if p.search(text) for a in AREA.findall(text)}
    more |= {w for w, p in ISSUE if p.search(text)} | {re.sub(r"[ ,]", "", n) for n in BIGNUM.findall(text)}
    text = re.sub(r"(?<=[가-힣])[~∼-](?=[가-힣]+ ?(?:고속|복선|철도|선(?![가-힣])))", "", text)
    text = re.sub(r"(?<=[가-힣]) (?=고속도로|고속화도로|환승센터|버스터미널|호수공원|내륙선)", "", text)
    return {w.replace("GTX-", "GTX") for w in NAME.findall(text.replace("동탄 트램", "동탄트램")) if not GENERIC.search(w)} - COMMON | more


def same(a, b):
    """'오산 용인 고속도로'처럼 띄어 써서 앞이 잘린 이름도 같은 것으로 본다(5자 이상이고 뒤가 같을 때)"""
    x, y = sorted((a, b), key=len)
    return x == y or (len(x) >= 5 and y.endswith(x))


def read_tsv(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE))


def clean(s):
    return re.sub(r"\s+", " ", str(s)).strip()


# ── cafe ──
def cmd_cafe(a):
    """출처마다 어제 0시 이후 글을 모아 주소 기준으로 합친다. 다시 본 글은 조회수를 고치고 앞 값을 '지난조회'에 둔다."""
    today = now().replace(hour=0, minute=0, second=0, microsecond=0)
    cutoff = (today - dt.timedelta(days=a.days)).timestamp() * 1000
    yt_cutoff = (today - dt.timedelta(days=YT_DAYS)).timestamp() * 1000
    jobs, seen = [], set()
    for blog, fname in (("민솜", "data/sources.tsv"), ("서울", "data/sources_seoul.tsv")):
        for s in ss.load_sources(fname):
            if s["type"] == "cafe":
                # 게시판마다 나눠 받는다. 두 블로그에 같은 게시판이 있으면 한 번만.
                for m in s["menus"] or [""]:
                    if (s["id"], m) not in seen:
                        seen.add((s["id"], m))
                        jobs.append((blog, dict(s, menus=[m] if m else [])))
            elif s["type"] in ("youtube", "hankyung", "kyeonggi", "naver") and (s["type"], s["id"]) not in seen:
                seen.add((s["type"], s["id"]))
                jobs.append((blog, s))

    def run(job):
        blog, s = job
        try:
            got = {"cafe": lambda: ss.cafe_items(s, cutoff),
                   "youtube": lambda: ss.youtube_items(s, yt_cutoff, YT_VIEWS),
                   "hankyung": lambda: ss.hankyung_items(s),
                   "kyeonggi": lambda: ss.kyeonggi_items(s),
                   "naver": lambda: ss.naver_items(s)}[s["type"]]()
            return [(blog, s["type"], x) for x in got], None
        except Exception as e:
            return [], "%s %s: %s %s" % (s["name"], ",".join(s["menus"]), type(e).__name__, str(e)[:60])

    # 네이버에 부담을 주지 않게 동시에 4개까지만
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(run, jobs))
    fails = [f for _, f in res if f]
    if len(fails) == len(jobs):
        sys.exit("멈춤: 모든 출처를 못 열었습니다. 기록은 그대로 둡니다.\n" + "\n".join(fails[:5]))

    stamp = now().strftime("%Y-%m-%d %H:%M")
    rows = {r["주소"]: r for r in read_tsv(LOG)}
    new = up = 0
    for got, _ in res:
        for blog, typ, x in got:
            title = clean(x["title"])
            if typ in ("youtube", "naver"):
                if MEDIA_SKIP.search(title) or BANNED.search(title):
                    continue
                blog = "서울" if ss.SEOUL_TOP.search(title) and not ss.RAIL.search(title) else "민솜"
            elif ss.EXCLUDE.search(title) or BANNED.search(title):
                continue
            if POLITICS.search(title) or x["src"] != "역쟁이TV" and (typ != "cafe" or OPEN_BOARD.search(x["menu"])) and not KEEP.search(title):
                continue
            if typ == "cafe" and x["views"] < a.views and x["comments"] < a.comments:
                continue
            if typ in ("hankyung", "kyeonggi", "naver"):
                x["views"] = 0      # 순위를 환산한 가짜 조회수라 적지 않는다(순위는 게시판 칸)
            r = rows.get(x["url"])
            if r is None:
                rows[x["url"]] = dict(zip(LOG_COLS, [stamp, stamp, blog, x["src"], clean(x["menu"]), title,
                                                    str(x["views"]), "", str(x["comments"]), x["url"]]))
                new += 1
            else:
                r.update({"최근": stamp, "지난조회": r["조회"], "조회": str(x["views"]), "댓글": str(x["comments"]),
                          "게시판": clean(x["menu"])})
                up += 1
    old = (now() - dt.timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%d %H:%M")
    keep = sorted((r for r in rows.values() if r["최근"] >= old), key=lambda r: (r["최근"], int(r["조회"] or 0)), reverse=True)
    os.makedirs(STOCK, exist_ok=True)
    with open(LOG, "w", encoding="utf-8") as f:
        f.write("\t".join(LOG_COLS) + "\n" + "".join("\t".join(r[c] for c in LOG_COLS) + "\n" for r in keep))
    print("카페 기록 %d건 (새 글 %d, 조회수 고침 %d) → data/stock/cafe_log.tsv" % (len(keep), new, up))

    print("\n이름별 관심(이번에 본 카페 글, 조회 합) — 글 2개 이상")
    tally = {}
    for r in keep:
        if r["최근"] == stamp and "cafe.naver" in r["주소"]:
            for w in names(r["제목"]) | set(PLACE.findall(r["제목"])):
                t = tally.setdefault(w, [0, 0, 0])
                t[0] += 1; t[1] += int(r["조회"]); t[2] += int(r["댓글"])
    for w, (n, v, c) in sorted(tally.items(), key=lambda t: -t[1][1])[:25]:
        if n > 1:
            print("  %s: 글 %d · 조회 %d · 댓글 %d" % (w, n, v, c))
    for blog in ("민솜", "서울"):
        print("\n%s 새 글 상위 20 (조회/댓글)" % blog)
        L = [r for r in keep if r["처음"] == stamp and r["블로그"] == blog]
        for r in sorted(L, key=lambda r: -(int(r["조회"]) + 100 * int(r["댓글"])))[:20]:
            print("  %s/%s | %s | %s | %s" % (r["조회"], r["댓글"], r["출처"] + " " + r["게시판"][:10], r["제목"][:60], r["주소"]))
    if fails:
        print("\n못 연 출처 %d/%d" % (len(fails), len(jobs)))
        for f in fails:
            print("  -", f)


# ── 글감 카드 ──
def parse(path):
    """'### 번호. 제목안' 아래 '- 칸: 값' 줄. 값이 여러 줄이면 다음 '- 칸:'까지 이어 붙인다."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    cards = []
    for m in re.finditer(r"^### +(\d+)\. *(.+?)\n(.*?)(?=^### |\Z)", text, re.S | re.M):
        c = {"번호": m.group(1), "제목안": m.group(2).strip(), "파일": os.path.basename(path)}
        for k, v in re.findall(r"^- ([가-힣 ]{1,8}): *(.*?)(?=^- [가-힣 ]{1,8}:|^상태:|\Z)", m.group(3), re.S | re.M):
            c[k.strip()] = v.strip()
        c["id"] = c["파일"][:-3] + "#" + c["번호"]
        cards.append(c)
    return cards, bool(re.search(r"^상태: *완료 *$", text, re.M))


def words(c):
    return [w for w in (re.sub(r"\((?:O|X|o|x)\)", "", x).strip() for x in re.split(r"[,/\n]", c.get("검색어", ""))) if w]


def suggested(q):
    """자동완성에 이 말로 시작하는 검색어가 있으면 O, 없으면 X, 못 쟀으면 ?"""
    try:
        d = json.loads(ss.get("https://ac.search.naver.com/nx/ac?q=%s&con=1&frm=nv&ans=2&r_format=json&r_enc=UTF-8"
                              "&r_unicode=0&t_koreng=1&run=2&rev=4&q_enc=UTF-8&st=100" % urllib.parse.quote(q), timeout=8))
        n = lambda s: re.sub(r"[\s\-]", "", s).lower()
        return "O" if any(n(x[0]).startswith(n(q)) for x in (d.get("items") or [[]])[0]) else "X"
    except Exception:
        return "?"


def deadline(c):
    m = re.match(r"(\d{4})-(\d\d)-(\d\d)", c.get("기한", ""))
    try:
        return dt.date(*map(int, m.groups())) if m else None
    except ValueError:
        return None


def quota_errors(path, cards):
    """회차 파일이 고시·보도자료로만 차는 것을 막는다(2026-12-25: 13시·19시 98개 중 카페·홈판 0개)."""
    m = re.fullmatch(r"(\d{4}-\d\d-\d\d)-\d\d-(pickle|muse|claude)\.md", os.path.basename(path))
    if not m or m.group(1) < QUOTA_FROM or not cards:
        return []
    who, out = m.group(2), []
    with open(path, encoding="utf-8") as f:
        why = " ".join(re.findall(r"^못 채움: *(.{8,})$", f.read(), re.M))
    for src, need in QUOTA[who]:
        n = sum(src in c.get("출처", "") for c in cards)
        if n < need and src not in why:
            out.append("%s 글감 %d개(최소 %d). 정말 못 봤으면 '못 채움: %s - 이유' 한 줄" % (src, n, need, src))
    mins = [c for c in cards if c.get("블로그") == "민솜"]
    if len(mins) < MINSOM_MIN[who] and "민솜" not in why:
        out.append("민솜 글감 %d개(최소 %d)" % (len(mins), MINSOM_MIN[who]))
    if any(c.get("범위") not in ("경기남부", "수도권", "전국") for c in mins):
        out.append("민솜 글감에 '범위: 경기남부/수도권/전국' 칸이 빠짐")
    wide = sum(c.get("범위") in ("수도권", "전국") for c in mins)
    if wide < WIDE_MIN and "범위" not in why:
        out.append("민솜 수도권·전국 글감 %d개(최소 %d)" % (wide, WIDE_MIN))
    only = sum(all(k in OFFICIAL for k in [s for s in SOURCES if s in c.get("출처", "")]) for c in cards)
    if only > len(cards) * OFFICIAL_MAX and "공식" not in why:
        out.append("고시·보도자료만 근거인 글감이 %d/%d개(%d%%까지)" % (only, len(cards), OFFICIAL_MAX * 100))
    return out


def topic_words(text):
    """제목끼리 같은 화제인지 보는 말: 역·노선·구역 이름, 동네, 큰 화제 낱말."""
    out = names(text) | set(PLACE.findall(text)) | set(HOT_WORD.findall(text))
    return {w for w in out if len(w) > 1 and w not in WEAK}


def heat_of(r):
    """카페 = 조회 + 댓글 100, 유튜브 = 조회 100분의 1, 뉴스 랭킹 = 순위 점수. 서로 견줄 만한 크기로만 맞춘 값."""
    if r["출처"] == "네이버뉴스":
        m = re.search(r"(\d+)위", r["게시판"])
        return max(0, 6 - int(m.group(1))) * 300 if m else 0
    v = int(r["조회"] or 0)
    return v // 100 if "youtube" in r["주소"] else v + 100 * min(int(r["댓글"] or 0), 60)   # 댓글 수백 개는 홍보·출석 글인 때가 많다


def cmd_hot(a):
    """최근 2일 화제를 위에서부터 보여 주고, 창고 글감과 겹치지 않는 것은 '글감 없음'으로 표시한다."""
    since = (now() - dt.timedelta(days=2)).strftime("%Y-%m-%d %H:%M")
    cards = [c for p in sorted(glob.glob(os.path.join(STOCK, "20*.md")))[-24:] for c in parse(p)[0]]
    cw = [(c, topic_words(" ".join((c["제목안"], c.get("주제키", "").replace("_", " "), c.get("검색어", ""))))) for c in cards]
    recent = recent_posts()
    for blog in ("민솜", "서울"):
        L = sorted((r for r in read_tsv(LOG) if r["최근"] >= since and r["블로그"] == blog), key=heat_of, reverse=True)[:a.top]
        print("\n# %s 화제 %d개 (세기 | 출처 | 제목 | 창고에 있는 글감)" % (blog, len(L)))
        for r in L:
            w = topic_words(r["제목"])
            best = max(cw, key=lambda x: len(w & x[1]), default=None)
            hit = best and w & best[1]
            wrote = sorted({"%s %s" % (x, recent[y]) for x in names(r["제목"]) for y in recent if same(x, y)})
            print("  %5d | %s %s | %s | %s%s" % (heat_of(r), r["출처"], r["게시판"][:8], r["제목"][:52],
                  "비슷: %s (%s)" % (best[0]["id"][5:], "·".join(sorted(hit)[:3])) if hit else "◆글감 없음",
                  "  ★" + ", ".join(wrote[:2]) if wrote else ""))
    print("\n'비슷'은 낱말이 같다는 뜻일 뿐이니 같은 사건인지 눈으로 봅니다. ★는 7일 안에 쓴 이름이고, 새 사건이면 [후속]으로 올립니다.")


def cmd_check(a):
    bad = 0
    for path in a.files:
        cards, done = parse(path)
        print("== %s: 글감 %d개" % (os.path.basename(path), len(cards)))
        if not re.fullmatch(r"\d{4}-\d\d-\d\d-\d\d-(pickle|muse|claude)\.md", os.path.basename(path)):
            print("  고칠 것: 파일 이름은 YYYY-MM-DD-HH-pickle.md 꼴"); bad += 1
        if not cards:
            print("  고칠 것: '### 1. 제목안' 꼴 글감이 없음"); bad += 1
        if not done:
            print("  고칠 것: 마지막 줄 '상태: 완료' 없음"); bad += 1
        for e in quota_errors(path, cards):
            print("  고칠 것: " + e); bad += 1
        nums = [c["번호"] for c in cards]
        for n in sorted({n for n in nums if nums.count(n) > 1}):
            print("  고칠 것: %s번이 두 개" % n); bad += 1
        allw = sorted({w for c in cards for w in words(c)})
        with ThreadPoolExecutor(4) as ex:
            sug = dict(zip(allw, ex.map(suggested, allw)))
        recent = recent_posts()
        for c in cards:
            hot = sorted({"%s %s" % (w, recent[r]) for w in names(c.get("주제키", "") + " " + c["제목안"]) for r in recent if same(w, r)})
            err = ["'%s' 칸 없음" % k for k in NEED if not c.get(k)]
            if c.get("블로그") and c["블로그"] not in ("민솜", "서울"):
                err.append("블로그는 민솜/서울")
            kinds = [s for s in SOURCES if s in c.get("출처", "")]
            if c.get("출처") and not kinds:
                err.append("출처는 %s 중에서" % "·".join(SOURCES))
            if set(kinds) & set(OFFICIAL):
                if "http" not in c.get("원문", ""):
                    err.append("공식 자료인데 '원문' 주소 없음")
                if len(c.get("발췌", "")) < 40:
                    err.append("공식 자료인데 '발췌'(원문 문장 그대로) 없음")
            if c.get("기한") and not deadline(c):
                err.append("기한은 YYYY-MM-DD")
            if BANNED.search(c["제목안"]):
                err.append("세금·청약은 쓰지 않는 주제")
            bad += len(err)
            print("  %s. %s%s" % (c["번호"], " ".join("%s(%s)" % (w, sug[w]) for w in words(c)) or "검색어 없음",
                                  "  ← 고칠 것: " + " / ".join(err) if err else "") + ("  ★요즘 씀: " + ", ".join(hot) if hot else ""))
    print("\n통과" if not bad else "\n고칠 것 %d개" % bad)
    sys.exit(1 if bad else 0)


def recent_posts():
    """최근 글 폴더의 제목에서 이름을 뽑는다. {이름: 날짜}"""
    out = {}
    for d in sorted(glob.glob(os.path.join(ROOT, "2[0-9][0-9][0-9][0-9][0-9]-*"))):
        b = os.path.basename(d)
        try:
            day = dt.datetime.strptime(b[:6], "%y%m%d").date()
        except ValueError:
            continue
        p = os.path.join(d, "원고.txt")
        if (now().date() - day).days <= RECENT_DAYS and os.path.exists(p):
            with open(p, encoding="utf-8") as f:
                for w in names(f.readline()):
                    out[w] = day.strftime("%m-%d")
    return out


def cmd_list(a):
    used = {r["글감"] for r in read_tsv(USED)}
    cards, half = [], []
    for p in sorted(glob.glob(os.path.join(STOCK, "20*.md"))):
        got, done = parse(p)
        if not done:
            half.append(os.path.basename(p))
        cards += got
    blog = "서울" if a.seoul else "민솜"
    live = [c for c in cards if c["id"] not in used and c.get("블로그") == blog and (deadline(c) or dt.date.max) >= now().date()]
    recent = recent_posts()
    heat = {}
    for r in read_tsv(LOG):
        for w in names(r["제목"]):
            heat[w] = heat.get(w, 0) + heat_of(r)
    # 이름이 하나라도 같으면 한 묶음으로 보여 준다
    groups = []
    for c in live:
        c["이름"] = names(c.get("주제키", "") + " " + c["제목안"])
        hit = [g for g in groups if any(same(x, y) for x in g["이름"] for y in c["이름"])]
        g = {"이름": set(c["이름"]), "글감": [c]}
        for h in hit:
            g["이름"] |= h["이름"]; g["글감"] = h["글감"] + g["글감"]
            groups.remove(h)
        groups.append(g)
    for g in groups:
        g["출처"] = sorted({s for c in g["글감"] for s in SOURCES if s in c.get("출처", "")})
        g["관심"] = max([v for w, v in heat.items() if any(same(w, x) for x in g["이름"])] or [0])
        g["요즘"] = sorted({"%s %s" % (w, recent[r]) for w in g["이름"] for r in recent if same(w, r)})
    groups.sort(key=lambda g: (g["관심"] < 2000, -g["관심"] if g["관심"] >= 2000 else 0, bool(g["요즘"]), -len(g["출처"]), -g["관심"]))
    print("# %s 창고: 글감 %d개, 주제 %d묶음 (화제 2,000 이상이 먼저, 요즘 %d일 안에 쓴 이름은 ★)" % (blog, len(live), len(groups), RECENT_DAYS))
    for g in groups:
        print("\n[%s] 출처 %d곳(%s) · 화제 %d%s" % (", ".join(sorted(g["이름"])[:5]) or "이름 없음", len(g["출처"]), "·".join(g["출처"]),
              g["관심"], " · ★요즘 씀: " + ", ".join(g["요즘"]) if g["요즘"] else ""))
        for c in g["글감"]:
            print("  %s | %s | ~%s | %s" % (c["id"], c["제목안"], c.get("기한", "?")[:10], ", ".join(words(c)[:3])))
    if half:
        print("\n'상태: 완료'가 없는 파일(올리는 중일 수 있음):", ", ".join(half))


def cmd_use(a):
    ids = {c["id"] for p in glob.glob(os.path.join(STOCK, "20*.md")) for c in parse(p)[0]}
    if a.card not in ids:
        sys.exit("멈춤: 창고에 없는 글감 " + a.card)
    for r in read_tsv(USED):
        if r["글감"] == a.card:
            sys.exit("멈춤: 이미 사용 표시됨 (%s, %s)" % (r["때"], r["글폴더"]))
    first = not os.path.exists(USED)
    with open(USED, "a", encoding="utf-8") as f:
        f.write(("때\t글감\t글폴더\n" if first else "") + "%s\t%s\t%s\n" % (now().strftime("%Y-%m-%d %H:%M"), a.card, a.folder))
    print("사용 표시:", a.card, "→", a.folder)


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    c = sp.add_parser("cafe")
    c.add_argument("--days", type=int, default=1, help="며칠 전 0시부터(기본 1 = 어제 0시)")
    c.add_argument("--views", type=int, default=500)
    c.add_argument("--comments", type=int, default=10)
    h = sp.add_parser("hot"); h.add_argument("--top", type=int, default=25)
    k = sp.add_parser("check"); k.add_argument("files", nargs="+")
    l = sp.add_parser("list"); l.add_argument("--seoul", action="store_true")
    u = sp.add_parser("use"); u.add_argument("card"); u.add_argument("folder")
    a = ap.parse_args()
    {"cafe": cmd_cafe, "hot": cmd_hot, "check": cmd_check, "list": cmd_list, "use": cmd_use}[a.cmd](a)


if __name__ == "__main__":
    main()
