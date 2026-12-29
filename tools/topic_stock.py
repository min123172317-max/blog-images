#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""글감 창고(data/stock/). 피클·뮤즈·Claude가 하루 세 번 쌓고, 고르는 일은 나중에 한다(rules/stock.md).

    python3 -I tools/topic_stock.py cafe                 # Claude: 카페·유튜브·뉴스 랭킹 반응을 cafe_log.tsv에 쌓기
    python3 -I tools/topic_stock.py hot [--save]         # 지금 화제인데 창고에 글감이 없는 것부터 보여 주기(--save: data/stock/hot.md로 남김)
    python3 -I tools/topic_stock.py check 파일.md [...]  # 올리기 전 양식 검사 + 검색어 자동완성 O/X
    python3 -I tools/topic_stock.py list [--seoul]       # 지금 쓸 수 있는 글감을 한 표로(겹친 출처·요즘 쓴 주제 표시)
    python3 -I tools/topic_stock.py asked [--days 14]    # 독자가 실제로 쳐서 들어온 물음(⭐ 글감 재료)
    python3 -I tools/topic_stock.py use 파일이름#번호 글폴더   # 방을 열기 전에 '사용' 표시

    python3 -I tools/topic_stock.py kw [--limit 40]      # 남은 글감의 관련 키워드 개수를 재서 kw.tsv에(이미 잰 것은 14일 동안 다시 안 잼)
    python3 -I tools/topic_stock.py tidy [--dry]         # 쓴 것·기한 지난 것·민국이 뺀 것을 한 줄만 남기고 창고에서 뺌(archive.tsv)
    python3 -I tools/topic_stock.py drop 파일이름#번호 이유  # 민국이 '봤·안·멀'이라고 한 글감을 바로 뺌

겹치거나 약하다는 이유로는 빼지 않는다. 빼는 기준은 rules/stock.md '창고 비우기' 네 가지뿐이고, 원문 카드는 git 기록에 남는다.
"""
import argparse, csv, datetime as dt, glob, json, os, re, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import source_scan as ss  # noqa: E402
import ask_map  # noqa: E402

STOCK = os.path.join(ROOT, "data", "stock")
LOG = os.path.join(STOCK, "cafe_log.tsv")
USED = os.path.join(STOCK, "used.tsv")
KW = os.path.join(STOCK, "kw.tsv")
KW_COLS = ["글감", "잰날", "키워드", "물음", "잰이름"]
ARCHIVE = os.path.join(STOCK, "archive.tsv")
ARC_COLS = ["뺀날", "글감", "블로그", "이유", "주제키", "제목안", "원문"]
KW_AGAIN = 14           # 키워드를 다시 재는 날
WAIT_DAYS = 3           # 쓴 뒤·기한이 지난 뒤 기다리는 날(글이 엎어지거나 후속이 나올 수 있어서)
LONG_DAYS = 60          # 관련 키워드가 많은 검색형을 더 두는 날
ARCHIVE_DAYS = 365      # 한 줄 기록을 남기는 날
LOG_COLS = ["처음", "최근", "블로그", "출처", "게시판", "제목", "조회", "지난조회", "댓글", "주소"]
KEEP_DAYS = 14          # 카페 기록을 남기는 날
ASKING = re.compile(r"위치|출구|노선도|노선 |개통|완공|준공|착공|시기|시간|언제|몇|일정|발표|예정|후보지|부지|정차|요금|시세|가격|분담금|세대수|입주|조감도|진행|현황|연장|호재")
RECENT_DAYS = 7         # '요즘 씀'으로 보는 날
NEED = ["블로그", "주제키", "출처", "검색어", "질문", "기한"]
SOURCES = ("홈판", "고시", "보도자료", "정책브리핑", "카페", "호갱노노", "검색어", "뉴스", "유튜브")
OFFICIAL = ("고시", "보도자료", "정책브리핑")
YT_DAYS, YT_VIEWS = 14, 30000   # 유튜브는 며칠에 걸쳐 터진다: 어제 이후만 보면 100만 회 영상도 놓친다(2026-12-25)
MEDIA_SKIP = re.compile(r"#shorts|분양청문회|\[AD\]|모집공고|줍줍|탄핵|코스피|증시|비트코인|날씨")
# 출처별 최소 개수·고시 60% 상한은 2026-12-26에 없앴다: 출처 칸에 낱말만 넣으면 통과돼 약한 글감만 늘린다.
# 대신 check와 hot이 '화제 상위 10개 중 창고에 없는 것'을 세어 보여 준다. 범위 칸만 12-26 회차부터 검사한다.
RANGE_FROM = "2026-12-26"
# 카페 글에서 버릴 제목. '분양·대출·미달·모집공고'는 버리지 않는다(2026-12-26: 그날 카페 1위 반포124 분양 글이 통째로 빠졌음)
CAFE_SKIP = re.compile(r"청약|당첨|줍줍|무순위|가입인사|등업|광고|홍보|직거래|매물|대통령|정치|국힘|민주당|한동훈|체포|불법촬영|성범죄|살인|사망|폭행|경찰|장관동정|종부세|양도세|취득세|증여세")
# NAME(역·노선·구역)에 안 걸리는 단지·터 이름. 화제에 자주 나오는데 대조에서 빠지면 여기에 한 낱말 더한다.
LANDMARK = re.compile(r"은마|잠실주공5|잠5|그라시움|파크포레온|올파포|헬리오|엘스|리센츠|원베일리|마래푸|문복|아크메르|메타폴리스|하이닉스|공공기관 ?이전|코스트코|돔구장|경마장")
LANDMARK_AS = {"올파포": "파크포레온", "잠5": "잠실주공5", "공공기관 이전": "공공기관이전"}
# '반포124', '문복12', 'C32' 같은 번호 붙은 이름. 화제와 글감이 같은 사건인지 볼 때 쓴다.
CODE = re.compile(r"[가-힣]{2,4} ?\d{1,3}(?![\d,.]|억|만|평|%|년|월|일|시|위|회|차|개|명|건|호선|단지|구역|지구|동|층|세대|가구|분|km|㎡|조|배|살|대|번|곳|편|주|타입|평형)|(?<![A-Za-z])[A-Z]-?\d{1,2}(?![\d.])")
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
ISSUE_NAMES = {"토지거래허가", "1기신도시"}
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
            elif typ == "cafe" and CAFE_SKIP.search(title) or typ != "cafe" and (ss.EXCLUDE.search(title) or BANNED.search(title)):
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


def last_day(c, kw):
    """창고에 두는 마지막 날. 날짜를 안 타는 검색형(기한 = 올린 날 + 30일쯤)이고 관련 키워드가 15개 이상이면 60일 더 둔다."""
    end = deadline(c)
    if end is None:                     # 기한을 못 읽으면 올린 날 + 30일
        return dt.date.fromisoformat(c["id"][:10]) + dt.timedelta(days=30)
    made = dt.date.fromisoformat(c["id"][:10])
    if 28 <= (end - made).days <= 31 and int(kw.get(c["id"], {}).get("키워드") or 0) >= ask_map.GOOD:
        end += dt.timedelta(days=LONG_DAYS)
    return end


def all_cards():
    return [c for p in sorted(glob.glob(os.path.join(STOCK, "20*.md"))) for c in parse(p)[0]]


def read_kw():
    return {r["글감"]: r for r in read_tsv(KW)}


def write_tsv(path, cols, rows):
    cell = lambda v: re.sub(r"[\t\r\n]+", " ", "" if v is None else str(v)).strip()
    with open(path, "w", encoding="utf-8") as f:
        f.write("\t".join(cols) + "\n" + "".join("\t".join(cell(r.get(k)) for k in cols) + "\n" for r in rows))


# 검색어 끝의 물음 말을 떼면 이름이 남는다: '북수원역 위치' → '북수원역'
TAIL = re.compile(r"\s+(?:위치|출구|노선도|노선|개통 ?시기|개통일?|착공일?|공사|공정률|일정|발표|현황|진행 ?상황|후보지|부지|조감도|시세|실거래가|전세|가격|분양가?|분담금|시공사|입주 ?시기|입주|시간|요금|배차간격?|비교|계획|확정|개발|언제|\d[\d,.]*(?:차|세대|호|가구|년|월|일)?)$")


def base_names(c):
    """키워드를 잴 이름 후보 2개까지. 글감의 검색어에서 뽑은 어림이라, 고를 때는 별명을 넣어 ask_map.py로 다시 잰다"""
    text = " ".join(words(c))
    hit = sorted((w for w in names(text) if "·" not in w and w not in ISSUE_NAMES and w in text
                  and not re.search(r"동$|^\d호선$|^연장선$", w)), key=text.find)
    if hit:                             # 동 이름은 맛집까지 세어서 뺌. 역·노선·구역 이름이 있으면 그것부터(대장홍대선 계양 → 대장홍대선)
        return hit[:2]
    out = []
    for w in words(c):
        while TAIL.search(w) and TAIL.sub("", w).strip():
            w = TAIL.sub("", w).strip()
        if len(squash(w)) >= 3 and w not in WEAK and squash(w) not in map(squash, out):
            out.append(w)
    return sorted(out, key=lambda w: (len(w.split()), len(w)))[:2]


def cmd_kw(a):
    """남은 글감 가운데 아직 안 잰 것부터 --limit개. 같은 이름은 한 번만 잰다"""
    kw, used, today = read_kw(), {r["글감"] for r in read_tsv(USED)}, now().date()
    live = [c for c in all_cards() if c["id"] not in used and last_day(c, kw) >= today]
    old = lambda c: c["id"] not in kw or (today - dt.date.fromisoformat(kw[c["id"]]["잰날"])).days >= KW_AGAIN
    todo = [c for c in live if old(c)]
    todo.sort(key=lambda c: (c["id"] in kw, [-ord(x) for x in c["id"][:13]]))      # 새로 올린 것부터
    seen, memo, fails = ask_map.typed(), {}, 0
    for c in todo[:a.limit]:
        best = (0, 0, "")
        for n in base_names(c):
            if n not in memo:
                asks, plain, odd, _, miss = ask_map.gather([n], seen)
                memo[n] = None if miss else (ask_map.size(asks, plain), len(asks), n)
                fails += miss
            if memo[n] and memo[n] > best:
                best = memo[n]
            if best[0] >= ask_map.MIN:
                break
        if best[2] or not any(memo.get(n, 1) is None for n in base_names(c)):      # 못 읽은 것은 적지 않고 다음에 다시
            kw[c["id"]] = dict(zip(KW_COLS, [c["id"], str(today), best[0], best[1], best[2]]))
        if fails > 20:
            print("멈춤: 자동완성을 자꾸 못 읽어 여기까지만 적습니다. 다음 회차에 이어서 잽니다")
            break
    keep = {c["id"] for c in live}
    write_tsv(KW, KW_COLS, [kw[k] for k in sorted(kw) if k in keep])
    n = [int(kw[c["id"]]["키워드"]) for c in live if c["id"] in kw]
    print("키워드 잰 글감 %d/%d개: ◎ 15개 이상 %d, ○ 10~14개 %d, △ 10개 미만 %d" % (
        len(n), len(live), sum(x >= 15 for x in n), sum(10 <= x < 15 for x in n), sum(x < 10 for x in n)))


def take_out(out, dry=False):
    """{글감 id: 이유}를 카드 파일에서 빼고 archive.tsv에 한 줄로 남긴다"""
    today, rows = now().date(), []
    for p in sorted(glob.glob(os.path.join(STOCK, "20*.md"))):
        cards = parse(p)[0]
        gone = [c for c in cards if c["id"] in out]
        if not gone:
            continue
        rows += [dict(zip(ARC_COLS, [str(today), c["id"], c.get("블로그"), out[c["id"]], c.get("주제키"), c["제목안"],
                                    (re.findall(r"https?://\S+", c.get("원문", "")) or [""])[0]])) for c in gone]
        if dry:
            continue
        if len(gone) == len(cards):
            os.remove(p)
            continue
        with open(p, encoding="utf-8") as f:
            text = f.read()
        nums = {c["번호"] for c in gone}
        # 끝의 '상태: 완료'와 '못 채움' 줄은 마지막 카드와 함께 지워지지 않게 남긴다
        text = re.sub(r"^### +(\d+)\..*?(?=^### |^못 채움:|^상태:|\Z)", lambda m: "" if m.group(1) in nums else m.group(0), text, flags=re.S | re.M)
        with open(p, "w", encoding="utf-8") as f:
            f.write(text)
    if rows and not dry:
        had = {r["글감"] for r in rows}
        since = str(today - dt.timedelta(days=ARCHIVE_DAYS))
        write_tsv(ARCHIVE, ARC_COLS, [r for r in read_tsv(ARCHIVE) if r["글감"] not in had and r["뺀날"] >= since] + rows)
    return rows


def cmd_tidy(a):
    today, kw, out = now().date(), read_kw(), {}
    wait = dt.timedelta(days=WAIT_DAYS)
    used = {r["글감"]: r for r in read_tsv(USED)}
    passed = {}
    for r in read_tsv(os.path.join(ROOT, "data", "selection_log.tsv")):
        if r.get("결정") == "안고름" and "#" in (r.get("출처") or ""):
            passed.setdefault(r["출처"], []).append(r.get("이유(한 줄)") or "")
    cards = all_cards()
    for c in cards:
        i = c["id"]
        if dt.date.fromisoformat(i[:10]) + wait > today:        # 막 올린 회차는 확인·고치는 중이라 건드리지 않는다
            continue
        if i in used:
            if dt.date.fromisoformat(used[i]["때"][:10]) + wait <= today:
                out[i] = "씀: " + used[i]["글폴더"]
        elif any(re.match(r"봤|안|멀", x) for x in passed.get(i, [])):
            out[i] = "민국이 뺌: " + next(x for x in passed[i] if x)
        elif len(passed.get(i, [])) >= 3:
            out[i] = "세 번 안 고름"
        elif last_day(c, kw) + wait < today:
            out[i] = "기한 지남"
    rows = take_out(out, a.dry)
    tally = {}
    for r in rows:
        k = r["이유"].split(":")[0]
        tally[k] = tally.get(k, 0) + 1
    left = len(cards) - len(rows)
    print("%s %d개(%s) · 남은 글감 %d개" % ("뺄 것" if a.dry else "창고에서 뺌", len(rows), ", ".join("%s %d" % x for x in tally.items()) or "없음", left))
    if left > 600:
        print("※ 글감이 600개를 넘음: 하루에 들어오는 수가 너무 많거나 기한이 너무 긺. 민국에게 알릴 것")


def cmd_drop(a):
    if a.card not in {c["id"] for c in all_cards()}:
        sys.exit("멈춤: 창고에 없는 글감 " + a.card)
    take_out({a.card: "민국이 뺌: " + a.why})
    print("뺌:", a.card)


def quota_errors(path, cards):
    """민솜 글감에 범위 칸이 있는지만 본다(개수 검사는 2026-12-26에 없앰)."""
    m = re.fullmatch(r"(\d{4}-\d\d-\d\d)-\d\d-(pickle|muse|claude)\.md", os.path.basename(path))
    if not m or m.group(1) < RANGE_FROM:
        return []
    if any(c.get("범위") not in ("경기남부", "수도권", "전국") for c in cards if c.get("블로그") == "민솜"):
        return ["민솜 글감에 '범위: 경기남부/수도권/전국' 칸이 빠짐"]
    return []


def codes(text):
    """번호 붙은 이름 + 자주 화제가 되는 단지·터 이름(줄임말은 본이름으로)"""
    return {re.sub(r"[ -]", "", x) for x in CODE.findall(text)} | {LANDMARK_AS.get(x, x) for x in LANDMARK.findall(text)}


def card_text(c):
    return " ".join((c["제목안"], c.get("주제키", "").replace("_", " "), c.get("검색어", "")))


def match(title, cards):
    """화제 제목과 같은 사건으로 볼 글감. 역·노선·구역 이름이나 번호 붙은 이름이 같거나, 화제 낱말이 둘 이상 겹칠 때만.
    (낱말 하나만 겹쳐도 '비슷'이라 하던 때는 '강북'·'급매'·'수영장'으로 다른 사건이 가려졌다.)"""
    n, k, w = {x for x in names(title) if "·" not in x and x not in ISSUE_NAMES}, codes(title), topic_words(title)
    best, why = None, set()
    for c, cn, ck, cw in cards:
        hit = {x for x in n for y in cn if same(x, y)} | (k & ck)
        if not hit and len(w & cw) >= 2:
            hit = w & cw
        if len(hit) > len(why):
            best, why = c, hit
    return best, why


def hot_rows(top):
    """최근 2일 화제를 블로그별로 센 순서대로. [(블로그, 기록, 같은 글감, 겹친 말)]"""
    since = (now() - dt.timedelta(days=2)).strftime("%Y-%m-%d %H:%M")
    cards = [c for p in sorted(glob.glob(os.path.join(STOCK, "20*.md")))[-24:] for c in parse(p)[0]]
    cc = [(c, names(card_text(c)), codes(card_text(c)), topic_words(card_text(c))) for c in cards]
    out = []
    for blog in ("민솜", "서울"):
        L = sorted((r for r in read_tsv(LOG) if r["최근"] >= since and r["블로그"] == blog), key=heat_of, reverse=True)[:top]
        out += [(blog, r) + match(r["제목"], cc) for r in L]
    return out


def missing(rows, n=10):
    """블로그별 화제 상위 n개 중 창고에 글감이 없는 개수"""
    out = {}
    for blog in ("민솜", "서울"):
        L = [x for x in rows if x[0] == blog][:n]
        out[blog] = (sum(1 for x in L if not x[2]), len(L))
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
    rows, recent, out = hot_rows(a.top), recent_posts(), []
    miss = missing(rows)
    out.append("화제 상위 10개 중 창고에 글감이 없는 것: " + ", ".join("%s %d/%d" % (b, m, n) for b, (m, n) in miss.items())
               + "  (%s 기준)" % now().strftime("%Y-%m-%d %H:%M"))
    for blog in ("민솜", "서울"):
        L = [x for x in rows if x[0] == blog]
        out.append("\n# %s 화제 %d개 (세기 | 출처 | 제목 | 창고에 있는 글감)" % (blog, len(L)))
        for _, r, best, hit in L:
            wrote = sorted({"%s %s" % (x, recent[y]) for x in names(r["제목"]) for y in recent if same(x, y)})
            out.append("  %5d | %s %s | %s | %s%s" % (heat_of(r), r["출처"], r["게시판"][:8], r["제목"][:52],
                       "있음: %s (%s)" % (best["id"][5:], "·".join(sorted(hit)[:3])) if best else "◆글감 없음",
                       "  ★" + ", ".join(wrote[:2]) if wrote else ""))
    out.append("\n'있음'은 이름이 같다는 뜻이니 같은 사건인지 눈으로 봅니다. ★는 7일 안에 쓴 이름이고, 새 사건이면 [후속]으로 올립니다.\n"
               "시세 나열·하락 논쟁·맛집·잡담은 글감이 아닙니다. 고유 이름(단지·구역·역)과 날짜 있는 사건만 글감으로 올립니다.")
    text = "\n".join(out)
    print(text)
    if a.save:
        with open(os.path.join(STOCK, "hot.md"), "w", encoding="utf-8") as f:
            f.write("# 지금 화제 (Claude가 06:47·12:47·18:47에 새로 만듦. 카페 글 제목은 관심이 어디 몰리는지 보는 용도이고 옮기지 않습니다)\n\n" + text + "\n")
        print("\n→ data/stock/hot.md")


def cmd_check(a):
    bad, few = 0, []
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
            if len(words(c)) < 10:
                few.append("%s번 %d개" % (c["번호"], len(words(c))))
            print("  %s. %s%s" % (c["번호"], " ".join("%s(%s)" % (w, sug[w]) for w in words(c)) or "검색어 없음",
                                  "  ← 고칠 것: " + " / ".join(err) if err else "") + ("  ◇요즘 씀: " + ", ".join(hot) if hot else ""))
    try:
        print("\n참고(막지 않음): 화제 상위 10개 중 창고에 글감이 없는 것 " + ", ".join("%s %d/%d" % (b, m, n) for b, (m, n) in missing(hot_rows(10)).items())
              + " — `hot`으로 무엇인지 봅니다")
    except Exception:
        pass
    if few:
        print("\n보완(막지 않음): 관련 키워드 10개 미만 — " + ", ".join(few) + ". `python3 -I tools/ask_map.py 이름 별명`으로 더 모으고, 그래도 모자라면 모자란 대로 올립니다")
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
    typed = {squash(q["말"]): q for q in asked_words(None)}
    kw = read_kw()
    size = lambda c: int(kw[c["id"]]["키워드"]) if c["id"] in kw else None
    live = [c for c in cards if c["id"] not in used and c.get("블로그") == blog and last_day(c, kw) >= now().date()]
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
    top = lambda g: max([size(c) if size(c) is not None else 10 for c in g["글감"]])      # 아직 안 잰 것은 가운데(○)로 본다
    groups.sort(key=lambda g: (top(g) < 10, top(g) < 15, g["관심"] < 2000, -g["관심"] if g["관심"] >= 2000 else 0, bool(g["요즘"]), -len(g["출처"]), -g["관심"]))
    print("# %s 창고: 글감 %d개, 주제 %d묶음 (관련 키워드 ◎ 15개 이상, ○ 10~14개, △ 모자람, ? 아직 안 잼 순서이고 그 안에서 화제 2,000 이상이 먼저, 요즘 %d일 안에 쓴 이름은 ◇, 독자가 실제로 친 말은 ⭐)" % (blog, len(live), len(groups), RECENT_DAYS))
    for g in groups:
        print("\n[%s] 출처 %d곳(%s) · 화제 %d%s" % (", ".join(sorted(g["이름"])[:5]) or "이름 없음", len(g["출처"]), "·".join(g["출처"]),
              g["관심"], " · ◇요즘 씀: " + ", ".join(g["요즘"]) if g["요즘"] else ""))
        for c in g["글감"]:
            star = [q for q in (typed.get(squash(w)) for w in words(c)) if q]
            print("  %s%s %s | %s | ~%s | %s" % ("⭐ " if star else "", "?" if size(c) is None else "%s%d" % (ask_map.grade(size(c)), size(c)), c["id"], c["제목안"], c.get("기한", "?")[:10],
                  ", ".join('"%s" %s%%' % (q["말"], q["비중"]) for q in star[:2]) or ", ".join(words(c)[:3])))
    if half:
        print("\n'상태: 완료'가 없는 파일(올리는 중일 수 있음):", ", ".join(half))


squash = lambda s: re.sub(r"\s", "", s).lower()


def asked_words(days):
    """독자가 실제로 쳐서 들어온 말 가운데 물음이 든 것(data/post_stats/의 유입 검색어). 이름만 친 말은 무엇이 궁금한지 몰라서 뺀다"""
    best = {}
    for p in sorted(glob.glob(os.path.join(ROOT, "data", "post_stats", "2*.tsv"))):
        for r in read_tsv(p):
            try:
                if days and (now().date() - dt.date.fromisoformat(r.get("checked") or "")).days > days:
                    continue
            except ValueError:
                continue
            for part in (r.get("keywords") or "").split(";"):
                m = re.match(r"\s*(.+?)\s+([\d.]+)\s*%?\s*$", part)
                if m and ASKING.search(m.group(1)):
                    q = {"말": m.group(1), "비중": m.group(2), "블로그": "서울" if r.get("blog") == "minsadong17" else "민솜",
                         "글": r.get("title") or "", "조회": r.get("views") or "?"}
                    k = squash(q["말"])
                    if k not in best or float(q["비중"]) > float(best[k]["비중"]):
                        best[k] = q
    return sorted(best.values(), key=lambda q: -float(q["비중"]))


def cmd_asked(a):
    """⭐ 글감 재료: 이 말로 들어온 글을 열어 답이 있는지 보고, 없거나 늦으면 새 글감으로 낸다"""
    got = asked_words(a.days)
    print("# 독자가 실제로 친 물음 %d개 (최근 %d일 통계, 비중은 그 글 유입 가운데 몫)" % (len(got), a.days))
    for q in got:
        print('⭐ [%s] "%s" %s%% ← %s (조회 %s)' % (q["블로그"], q["말"], q["비중"], q["글"][:45], q["조회"]))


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
    h = sp.add_parser("hot"); h.add_argument("--top", type=int, default=25); h.add_argument("--save", action="store_true")
    k = sp.add_parser("check"); k.add_argument("files", nargs="+")
    l = sp.add_parser("list"); l.add_argument("--seoul", action="store_true")
    q = sp.add_parser("asked"); q.add_argument("--days", type=int, default=14)
    u = sp.add_parser("use"); u.add_argument("card"); u.add_argument("folder")
    w = sp.add_parser("kw"); w.add_argument("--limit", type=int, default=40)
    y = sp.add_parser("tidy"); y.add_argument("--dry", action="store_true")
    d = sp.add_parser("drop"); d.add_argument("card"); d.add_argument("why")
    a = ap.parse_args()
    {"cafe": cmd_cafe, "hot": cmd_hot, "check": cmd_check, "list": cmd_list, "asked": cmd_asked, "use": cmd_use, "kw": cmd_kw, "tidy": cmd_tidy, "drop": cmd_drop}[a.cmd](a)


if __name__ == "__main__":
    main()
