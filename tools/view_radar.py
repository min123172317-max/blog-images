#!/usr/bin/env python3
"""시선 레이더 (2026-12-29 민국 "다양한 시선으로 한국 부동산을 보고 싶다"). 전문가·연구기관·중앙은행·언론의 새 제목을 한 표로 모은다.

  python3 -I tools/view_radar.py            화면에만
  python3 -I tools/view_radar.py --save     data/stock/view.md로 남김
  python3 -I tools/view_radar.py --list     읽는 곳과 고른 이유
  python3 -I tools/view_radar.py --test     거르는 낱말 검산(접속 안 함)

issue_radar는 '여러 매체가 한꺼번에 쓴 국내 발표'를 잡고 외국 기사는 뺀다. 여기서는 반대로 밖에서 본 시선과 동네 신문을 잡는다.
출처는 data/view_sources.tsv. 제목은 물음을 찾는 용도이고 옮기지 않는다. 쓰는 법과 지킬 선은 rules/view.md.
"""
import argparse, csv, datetime as dt, email.utils, html, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KST = dt.timezone(dt.timedelta(hours=9))
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
SRC = os.path.join(ROOT, "data", "view_sources.tsv")
NOTES = os.path.join(ROOT, "data", "view_notes")
OUT = os.path.join(ROOT, "data", "stock", "view.md")
GROUPS = (("전문가", "전문가·연구기관", 36), ("공식", "중앙은행·국제기구 원문", 12), ("해외", "해외 언론", 8),
          ("국내", "국내 경제지", 10), ("지역", "경기 지역신문", 16))

HOUSE = re.compile(r"(?<!in-)\bhous(?:e|es|ing)\b|home ?(?:price|buy|sale|owner|value)|\bhomes\b|real estate|\bproperty\b|mortgage|condo|apartment|land prices?|\brents?\b|\brental|landlord|tenant"
                   r"|マンション|地価|不動産|住宅|空き家|집값|주택|아파트|부동산|전세|월세|주담대|가계부채|가계대출|빈집|재건축|재개발|집주인|세입자", re.I)
MACRO = re.compile(r"interest rate|rate (?:cut|hike|rise|path)|\brates\b|monetary policy|household (?:debt|credit|spending)|bubble|recession|population|demograph|ageing|aging|semiconductor|\bchips?\b|inflation"
                   r"|金利|人口|利上げ|금리|통화정책|인구|고령|저출생|반도체|경기침체|금융안정|환율", re.I)
FRAME = re.compile(r"미국|일본|도쿄|중국|영국|런던|뉴욕|홍콩|싱가포르|글로벌|세계|해외|외신|연준|한은|한국은행|KDI|IMF|OECD|연구원|보고서|전문가|교수|전망|통계|인구|고령|금리|가계부채|상위 \d|격차|10년|30년")
SKIP = re.compile(r"in pictures|dream home|couple|celebrit|mansion|penthouse|recipe|quiz|podcast|jewellery|scammer|crossword|homes for sale|What You Get|homeless|asylum|Stock Price|\b(?:Corp|Inc|Co|Ltd|LLC)\.?$|^About |of the Month|Delhi|Mumbai|\bNCR\b|Dubai|Nairobi|Overview \(|Meet Ask|Gaza|Profile and Biography|Intellectual property|\[프로필"
                  r"|체포|징역|마약|이송|사망|구속|불법 콜"
                  r"|청약|줍줍|견본주택|모집공고|분양 ?(?:중|나서|돌입)|\[포토|부고|인사\]|운세|특징주|종부세|양도세|취득세|증여세|수주|신임|캠페인|기부|봉사|업무협약|MOU", re.I)
PLACE = re.compile(r"수원|용인|성남|분당|판교|화성|동탄|평택|오산|안양|군포|의왕|과천|광명|안산|시흥|부천|김포|하남|구리|남양주|고양|일산|광주시|이천|안성|병점|광교|기흥|수지|평촌|산본|위례|경기도|경기 ?남부|경기국제공항")
EXPERT = re.compile(r"철도|교통|GTX|신도시|공공기관|주거|입주|건설|건축|도시|공급|정비사업|자산가|가구|부자|マンション|中古", re.I)   # 연구기관 보고서는 집값이란 말이 없어도 볼 것
NOTICE = re.compile(r"채용|공고|공모|모집|입찰|업무협약|안내|휴관|세미나 ?개최|브랜드평판|인턴")
LOCAL = re.compile(r"부지|이전|착공|준공|개통|노선|철도|[가-힣](?<![징지구권영])역\b|역세권|트램|GTX|도로|터널|재건축|재개발|신도시|택지|산단|반도체|공장|데이터센터|병원|백화점|쇼핑|코스트코|공항|전세|월세|집값|아파트|개발|입주|학교 신설|주민 반발|소각장|터미널")
OUTLETS = re.compile(r"Bloomberg|Reuters|Wall Street Journal|WSJ|Financial Times|Nikkei|BBC|CNBC|New York Times|Economist|South China|AP News|Straits Times|Korea (?:Herald|Times|JoongAng)|Yonhap|Japan Times|Guardian|Forbes|Fortune|Investing", re.I)
CITY = (("미국", r"\bU\.?S\.?\b|America|New York|Fed\b|미국|뉴욕|연준|アメリカ|Case-Shiller|\bNew Home Sales"), ("일본", r"Japan|Tokyo|BOJ|Osaka|일본|도쿄|東京|日銀|日本|マンション"),
        ("영국", r"London|\bUK\b|Britain|England|영국|런던"), ("중국·홍콩", r"China|Chinese|Hong Kong|Beijing|Shanghai|중국|홍콩"),
        ("한국", r"Korea|Seoul|서울|한국|한은|수도권|강남"), ("세계", r"global|world|OECD|IMF|세계|글로벌"))
TOPIC = (("집값", r"price|bubble|집값|가격|価格|地価|value"), ("금리·대출", r"\brates?\b|mortgage|debt|금리|대출|부채|金利|ローン"),
         ("전세·임대", r"\brent|landlord|tenant|전세|월세|임대|家賃"), ("인구·빈집", r"population|demograph|aging|ageing|인구|고령|빈집|空き家|人口"),
         ("공급", r"공급|착공|입주|수주|건설경기|housing supply|homebuilding|housing starts|New Home"), ("철도·교통", r"철도|교통|GTX"), ("이전", r"공공기관|혁신도시|균형발전"),
         ("반도체", r"chip|semiconductor|반도체"))


def load():
    rows = [l for l in open(SRC, encoding="utf8") if not l.startswith("#") and l.strip()]
    return list(csv.DictReader(rows, delimiter="\t", quoting=csv.QUOTE_NONE))


def when_of(s):
    if not s:
        return None
    s = s.strip()
    try:
        t = email.utils.parsedate_to_datetime(s)
    except Exception:
        try:
            t = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None
    return (t if t.tzinfo else t.replace(tzinfo=KST)).astimezone(KST)


def fetch_page(s, url, days):
    """연구기관 누리집의 목록 화면: 제목 링크와 그 가까이에 있는 날짜를 짝짓는다."""
    err = ""
    for _ in range(2):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "ko-KR"})
            with urllib.request.urlopen(req, timeout=14) as r:
                x = r.read().decode(r.headers.get_content_charset() or "utf8", "ignore")
            break
        except Exception as e:
            err = "%s: %s" % (s["이름"], str(e)[:50] or type(e).__name__)
    else:
        return s, [], err
    x = re.sub(r"<(script|style)\b.*?</\1>|<!--.*?-->", " ", x, flags=re.S)
    out, seen, links = [], set(), list(re.finditer(r"<a\b([^>]*)>(.*?)</a>", x, re.S))
    for m in links:
        full = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m.group(2)))).strip()
        near = re.sub(r"<[^>]+>", " ", x[m.start():m.end() + 700])
        d = re.search(r"(20\d\d)[.\-/년] ?(\d{1,2})[.\-/월] ?(\d{1,2})", near)
        full = re.sub(r"^(?:20\d\d[.\-]\d+[.\-]\d+\s*|새글\s+|부동산\s+|공지사항\s+)+", "", full)
        title = re.split(r"\s*(?:저자|작성자|▣|■|⊙|부동산연구팀|20\d\d[.\-]\d)", full)[0].strip()[:110]
        half = re.match(r"(.{8,}?) \1", title)         # 같은 제목이 두 번 붙어 나오는 누리집
        title = half.group(1) if half else title
        if len(title) < 10 or not d or title[:20] in seen or NOTICE.search(title):
            continue
        try:
            when = dt.datetime(*map(int, d.groups()), tzinfo=KST)
        except ValueError:
            continue
        seen.add(title[:20])
        when = min(when, dt.datetime.now(KST)) if (when - dt.datetime.now(KST)).days < 5 else when      # 인쇄일이 며칠 뒤로 적힌 보고서
        h = re.search(r'href=["\']([^"\']+)', m.group(1))
        js = re.search(r"viewCntAdd\('[^']*','[^']*','(/[^']+)'", html.unescape(m.group(1)))       # 국토연구원: javascript:함수('…','/library/…/8073131')
        if js:
            h = js
        link = "https://library.krihs.re.kr" + js.group(1) if js and "krihs" in url else urllib.parse.urljoin(url, html.unescape(h.group(1))) if h and not re.match(r"javascript|#", h.group(1)) else url
        out.append({"g": s["묶음"], "s": s["이름"], "t": title, "when": when, "url": link, "days": days, "direct": True})
    return s, out, "" if out else s["이름"] + ": 목록에서 읽힌 글 0개"


def fetch(s):
    url, days = s["주소"], int(s["며칠"])
    if url.startswith("H:"):
        return fetch_page(s, url[2:], days)
    must = None
    if url.startswith("G!"):        # 구글은 이름이 안 나오는 기사도 섞어 주므로 제목에 이름이 있는 것만
        must, q = url[2:].split("!", 1)
        must, url = re.compile(must, re.I), "G:" + q
    google = url.startswith("G:")
    if google:
        q = url[2:]
        loc = "hl=ko&gl=KR&ceid=KR:ko" if re.search("[가-힣]", q) or "kyeong" in q else "hl=en-US&gl=US&ceid=US:en"
        url = "https://news.google.com/rss/search?q=%s&%s" % (urllib.parse.quote("%s when:%dd" % (q, days)), loc)
    err = ""
    for _ in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=12) as r:
                x = r.read().decode("utf8", "ignore")
            break
        except Exception as e:
            err = "%s: %s" % (s["이름"], str(e)[:50] or type(e).__name__)
    else:
        return s, [], err
    out = []
    for it in re.findall(r"<(?:item|entry)\b.*?</(?:item|entry)>", x, re.S):
        t = re.search(r"<title[^>]*>(.*?)</title>", it, re.S)
        d = re.search(r"<(?:pubDate|published|updated|dc:date)[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<", it)
        l = re.search(r"<link[^>]*>(?:<!\[CDATA\[)?\s*(http[^<\]]+)", it) or re.search(r'<link[^>]*href="([^"]+)"', it)
        if not t:
            continue
        title = re.sub(r"\s+", " ", html.unescape(html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", t.group(1))))).strip()
        name = s["이름"]
        if google:      # '제목 - 매체' 꼴
            m = re.match(r"(.*) - (.{2,60})$", title)
            if m:
                title = m.group(1).strip()
                if "외신" in name:
                    if not OUTLETS.search(m.group(2)):
                        continue
                    name = m.group(2)
        if must and not must.search(title):
            continue
        out.append({"g": s["묶음"], "s": name, "t": title, "when": when_of(d.group(1)) if d else None,
                    "url": "" if google or not l else l.group(1).strip(), "days": days})
    return s, out, "" if out or must and "<rss" in x else s["이름"] + ": 읽힌 글 0개"


def score(g, t):
    """글감 재료로 볼 만한 정도. 0이면 버린다."""
    if SKIP.search(t):
        return 0
    h, m, f = bool(HOUSE.search(t)), bool(MACRO.search(t)), bool(FRAME.search(t))
    if g == "지역":
        return 2 * bool(PLACE.search(t)) + bool(LOCAL.search(t)) + h if PLACE.search(t) and LOCAL.search(t) else 0
    if g == "국내":
        return 2 + f + m if h and (f or m) else 0
    if g == "해외":
        return 3 + m + bool(re.search(CITY[0][1] + "|" + CITY[1][1] + "|" + CITY[2][1] + "|" + CITY[4][1], t)) if h else 1 if m else 0
    if g == "전문가":
        return 0 if NOTICE.search(t) else 3 + m if h else 2 if EXPERT.search(t) else 1 if m else 0
    return 3 + m if h else 1 if m else 0


def tags(t):
    c = [n for n, p in CITY if re.search(p, t, re.I if n == "세계" else 0)][:2]
    k = [n for n, p in TOPIC if re.search(p, t, re.I) and (n != "집값" or HOUSE.search(t))][:2]   # 소비자물가의 price는 집값이 아니다
    return c, k


def test():
    ok = True
    for g, t, want in (("해외", "London house prices set to fall further in 2027, according to FT poll", True),
                       ("해외", "Prime Tokyo Condo Prices Fall as BOJ Rate Outlook Weighs", True),
                       ("해외", "The best dream homes for sale in England - in pictures", False),
                       ("해외", "Palestinians Stream Back to Northern Gaza on Foot", False),
                       ("국내", "34억 아파트 1000만원 내릴 때 5억짜리는 5600만원…전문가 전망", True),
                       ("국내", "래미안 견본주택 개관, 청약 일정은", False),
                       ("지역", "수원 군공항 이전 부지, 주민 설명회", True), ("지역", "인천대 학생들, 탄원서 전달", False),
                       ("지역", "마약 투약하고 원주~수원 108㎞ 운전한 30대, 징역 1년 6개월", False),
                       ("해외", "BYD's Europe expansion puts its in-house EV playbook to the test", False),
                       ("전문가", "부동산정책과 시장참여자의 대응: 주택가격 상승기 시뮬레이션", True), ("전문가", "2026년 3급행정원 공개채용 공고", False),
                       ("공식", "Inflation, households, and central banks around the world", True)):
        if bool(score(g, t)) != want:
            ok = False
            print("틀림:", g, t, score(g, t))
    if when_of("Tue, 29 Dec 2026 06:30:10 +0000").hour != 15 or when_of("2026-12-29 14:35:00").hour != 14:
        ok = False
        print("틀림: 시각")
    if tags("Prime Tokyo Condo Prices Fall as BOJ Rate Outlook Weighs") != (["일본"], ["집값", "금리·대출"]):
        ok = False
        print("틀림: 꼬리표", tags("Prime Tokyo Condo Prices Fall as BOJ Rate Outlook Weighs"))
    print("검산 통과" if ok else "검산 실패")
    sys.exit(0 if ok else 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--save", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--test", action="store_true")
    a = ap.parse_args()
    if a.test:
        test()
    srcs = load()
    if a.list:
        for g, label, _ in GROUPS:
            print("\n## %s" % label)
            for s in srcs:
                if s["묶음"] == g:
                    print("- %s: %s / 조심: %s / 본문 %s" % (s["이름"], s["왜 골랐나"], s["조심할 점"], s["본문"]))
        return
    with ThreadPoolExecutor(12) as ex:
        res = list(ex.map(fetch, srcs))
    fails = [e for _, _, e in res if e]
    if len(fails) == len(srcs):
        sys.exit("멈춤: 모든 출처를 못 열었습니다.\n" + "\n".join(fails[:5]))

    now = dt.datetime.now(KST)
    old = open(OUT, encoding="utf8").read() if os.path.exists(OUT) else ""
    seen, items = set(), []
    for _, got, _ in res:
        for x in got:
            key = re.sub(r"\W", "", x["t"].lower())[:40]
            sc = score(x["g"], x["t"])
            if not sc or key in seen or not x["when"] or not dt.timedelta(minutes=-60) <= now - x["when"] <= dt.timedelta(days=x["days"]):
                continue
            seen.add(key)
            x["new"], (x["c"], x["k"]) = x["t"][:60] not in old, tags(x["t"])
            x["score"] = sc + 2 * ("집값" in x["k"]) + ("금리·대출" in x["k"]) if x["g"] != "지역" else sc   # 집값·대출을 바로 다룬 제목을 위로
            items.append(x)

    lines = ["# 시선 레이더 (전문가·연구기관·중앙은행·언론. 제목은 물음을 찾는 용도이고 옮기지 않습니다. 쓰는 법은 rules/view.md)", "",
             "%s 기준. %d곳 가운데 %d곳을 읽어 %d건을 남김. ★는 지난 회차에 없던 것" % (now.strftime("%Y-%m-%d %H:%M"), len(srcs), len(srcs) - len(fails), len(items))]
    lines += ["", "## 큰 흐름 (연구기관·중앙은행·언론이 같은 주제를 몇 곳에서 다뤘나)"]
    flow = {}
    for x in items:
        if x["g"] != "지역":
            for k in x["k"]:
                flow.setdefault(k, []).append(x)
    for k, L in sorted(flow.items(), key=lambda kv: -len({x["s"] for x in kv[1]})):
        n = len({x["s"] for x in L})
        if n > 1:
            L.sort(key=lambda x: (x["g"] not in ("전문가", "공식"), -x["when"].timestamp()))
            lines.append("- %s: %d곳" % (k, n))
            lines += ["    · %s | %s" % (x["s"], x["t"][:80]) for x in L[:3]]
    notes = "".join(open(os.path.join(NOTES, f), encoding="utf8").read() for f in sorted(os.listdir(NOTES)) if f.endswith(".md")) if os.path.isdir(NOTES) else ""
    deep = sorted((x for x in items if (x.get("direct") or x["s"].startswith("한국은행")) and x["score"] >= 2 and x["url"] not in notes and re.search("[가-힣]", x["t"])),
                  key=lambda x: (-x["score"], -x["when"].timestamp()))
    lines += ["", "## 피클이 깊이 읽을 보고서 (위에서부터 하루 1편. 읽는 법 rules/view_read.md)"]
    pick, keys, orgs = [], [], set()
    for x in deep:      # 같은 보고서가 누리집 두 곳에 나오고, 한 기관이 표를 채우지 않게
        k, org = set(re.findall(r"[가-힣]{2,}", re.sub(r"\[[^\]]*\]", "", x["t"]))), x["s"].split()[0]
        if org in orgs or any(len(k & y) >= 3 for y in keys):
            continue
        orgs.add(org); keys.append(k); pick.append(x)
    lines += ["- %s | %s | %s | %s" % (x["when"].strftime("%m-%d"), x["s"], x["t"], x["url"]) for x in pick[:6]] or ["- 새 보고서 없음"]
    for g, label, top in GROUPS:
        L = sorted((x for x in items if x["g"] == g), key=lambda x: (-x["score"], not x["new"], -x["when"].timestamp()))
        per, kept = {}, []
        for x in L:         # 한 매체가 표를 채우지 않게 4개까지
            per[x["s"]] = per.get(x["s"], 0) + 1
            if per[x["s"]] <= {"지역": 6, "전문가": 2}.get(g, 3):
                kept.append(x)
        lines += ["", "## %s (%d건 중 %d건)" % (label, len(L), min(top, len(kept)))]
        for x in kept[:top]:
            lines.append("- %s%s | %s | %s%s%s" % ("★" if x["new"] else "", x["when"].strftime("%m-%d %H:%M"), x["s"], x["t"][:110],
                                                 " | " + "·".join(x["c"] + x["k"]) if x["c"] + x["k"] else "", " | " + x["url"] if x["url"] else ""))
    lines += ["", "다음 할 일: 여기서 물음 2~3개를 고르고, 기사가 근거로 든 원자료(통계·보고서)를 열어 숫자를 확인한 뒤 [시선] 글감으로 올립니다."]
    if fails:
        lines.append("못 읽은 곳 %d: %s" % (len(fails), ", ".join(fails)))
    out = "\n".join(lines) + "\n"
    print(out)
    if a.save:
        with open(OUT, "w", encoding="utf8") as f:
            f.write(out)


if __name__ == "__main__":
    main()
