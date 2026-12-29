#!/usr/bin/env python3
"""시선 레이더 (2026-12-29 민국 "다양한 시선으로 한국 부동산을 보고 싶다"). 외신·중앙은행·전문가·경제지·지역신문의 새 제목을 한 표로 모은다.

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
OUT = os.path.join(ROOT, "data", "stock", "view.md")
GROUPS = (("해외", "밖에서 본 집값·경제", 16), ("공식", "중앙은행·국제기구 원문", 12), ("전문가", "전문가·연구기관", 12),
          ("국내", "국내 경제지", 14), ("지역", "경기 지역신문", 16))

HOUSE = re.compile(r"(?<!in-)\bhous(?:e|es|ing)\b|home ?(?:price|buy|sale|owner|value)|\bhomes\b|real estate|\bproperty\b|mortgage|condo|apartment|land prices?|\brents?\b|\brental|landlord|tenant"
                   r"|マンション|地価|不動産|住宅|空き家|집값|주택|아파트|부동산|전세|월세|주담대|가계부채|가계대출|빈집|재건축|재개발|집주인|세입자", re.I)
MACRO = re.compile(r"interest rate|rate (?:cut|hike|rise|path)|\brates\b|monetary policy|household (?:debt|credit|spending)|bubble|recession|population|demograph|ageing|aging|semiconductor|\bchips?\b|inflation"
                   r"|金利|人口|利上げ|금리|통화정책|인구|고령|저출생|반도체|경기침체|금융안정|환율", re.I)
FRAME = re.compile(r"미국|일본|도쿄|중국|영국|런던|뉴욕|홍콩|싱가포르|글로벌|세계|해외|외신|연준|한은|한국은행|KDI|IMF|OECD|연구원|보고서|전문가|교수|전망|통계|인구|고령|금리|가계부채|상위 \d|격차|10년|30년")
SKIP = re.compile(r"in pictures|dream home|couple|celebrit|mansion|penthouse|recipe|quiz|podcast|jewellery|scammer|crossword|homes for sale|What You Get|homeless|asylum|Stock Price|\b(?:Corp|Inc|Co|Ltd|LLC)\.?$|^About |of the Month|Meet Ask|Gaza|Profile and Biography|Intellectual property|\[프로필"
                  r"|체포|징역|마약|이송|사망|구속|불법 콜"
                  r"|청약|줍줍|견본주택|모집공고|분양 ?(?:중|나서|돌입)|\[포토|부고|인사\]|운세|특징주|종부세|양도세|취득세|증여세|수주|신임|캠페인|기부|봉사|업무협약|MOU", re.I)
PLACE = re.compile(r"수원|용인|성남|분당|판교|화성|동탄|평택|오산|안양|군포|의왕|과천|광명|안산|시흥|부천|김포|하남|구리|남양주|고양|일산|광주시|이천|안성|병점|광교|기흥|수지|평촌|산본|위례|경기도|경기 ?남부|경기국제공항")
LOCAL = re.compile(r"부지|이전|착공|준공|개통|노선|철도|[가-힣](?<![징지구권영])역\b|역세권|트램|GTX|도로|터널|재건축|재개발|신도시|택지|산단|반도체|공장|데이터센터|병원|백화점|쇼핑|코스트코|공항|전세|월세|집값|아파트|개발|입주|학교 신설|주민 반발|소각장|터미널")
OUTLETS = re.compile(r"Bloomberg|Reuters|Wall Street Journal|WSJ|Financial Times|Nikkei|BBC|CNBC|New York Times|Economist|South China|AP News|Straits Times|Korea (?:Herald|Times|JoongAng)|Yonhap|Japan Times|Guardian|Forbes|Fortune|Investing", re.I)
CITY = (("미국", r"\bU\.?S\.?\b|America|New York|Fed\b|미국|뉴욕|연준|アメリカ|Case-Shiller|\bNew Home Sales"), ("일본", r"Japan|Tokyo|BOJ|Osaka|일본|도쿄|東京|日銀|日本|マンション"),
        ("영국", r"London|\bUK\b|Britain|England|영국|런던"), ("중국·홍콩", r"China|Chinese|Hong Kong|Beijing|Shanghai|중국|홍콩"),
        ("한국", r"Korea|Seoul|서울|한국|한은|수도권|강남"), ("세계", r"global|world|OECD|IMF|세계|글로벌"))
TOPIC = (("집값", r"price|bubble|집값|가격|価格|地価|value"), ("금리·대출", r"\brates?\b|mortgage|debt|금리|대출|부채|金利|ローン"),
         ("전세·임대", r"\brent|landlord|tenant|전세|월세|임대|家賃"), ("인구·빈집", r"population|demograph|aging|ageing|인구|고령|빈집|空き家|人口"),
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


def fetch(s):
    url, days = s["주소"], int(s["며칠"])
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
        out.append({"g": s["묶음"], "s": name, "t": title, "when": when_of(d.group(1)) if d else None,
                    "url": "" if google or not l else l.group(1).strip(), "days": days})
    return s, out, "" if out else s["이름"] + ": 읽힌 글 0개"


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

    lines = ["# 시선 레이더 (외신·중앙은행·전문가·경제지·지역신문. 제목은 물음을 찾는 용도이고 옮기지 않습니다. 쓰는 법은 rules/view.md)", "",
             "%s 기준. %d곳 가운데 %d곳을 읽어 %d건을 남김. ★는 지난 회차에 없던 것" % (now.strftime("%Y-%m-%d %H:%M"), len(srcs), len(srcs) - len(fails), len(items))]
    pair = {}
    for x in items:
        if x["g"] != "지역" and x["score"] >= 2:
            for c in x["c"][:1]:
                for k in x["k"][:1]:
                    pair.setdefault((c, k), []).append(x)
    big = sorted(((len({x["s"] for x in L}), ck, L) for ck, L in pair.items()), key=lambda t: -t[0])
    lines += ["", "## 여러 곳이 같이 말하는 것 (출처 2곳 이상)"]
    lines += ["- %s %s: %d곳 (%s)" % (ck[0], ck[1], n, ", ".join(sorted({x["s"] for x in L})[:6])) for n, ck, L in big if n > 1][:10] or ["- 없음"]
    for g, label, top in GROUPS:
        L = sorted((x for x in items if x["g"] == g), key=lambda x: (-x["score"], not x["new"], -x["when"].timestamp()))
        per, kept = {}, []
        for x in L:         # 한 매체가 표를 채우지 않게 4개까지
            per[x["s"]] = per.get(x["s"], 0) + 1
            if per[x["s"]] <= (6 if g == "지역" else 3):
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
