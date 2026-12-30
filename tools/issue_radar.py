#!/usr/bin/env python3
"""이슈 레이더 (시험판, 2026-12-26). 카페가 떠들기 전에, 여러 언론이 한꺼번에 받아쓰는 발표를 잡는다.

  python3 -I tools/issue_radar.py            지난 24시간, 위에서 25개
  python3 -I tools/issue_radar.py --hours 6  지난 6시간만
  python3 -I tools/issue_radar.py --save     data/stock/issue.md로 남김
  python3 -I tools/issue_radar.py --seoul    서울판: 서울 검색어, 지난 96시간, 매체 2곳부터 (--save면 issue_seoul.md)
  python3 -I tools/issue_radar.py --conflict 논란판: 주민·입주민·조합 갈등, 지난 96시간, 매체 2곳부터 (--save면 issue_conflict.md)

hot(topic_stock.py)은 카페·유튜브 반응을 세므로 정치·경제면 발표(한국은행 세종 이전, 2026-12-23)는 걸러져 안 보인다.
여기서는 지역 낱말을 요구하지 않는다. 같은 일을 몇 개 매체가 썼는지(매체 수)와 처음 나온 시각만 본다.
제목은 무슨 일이 났는지 아는 용도다. 숫자·사실은 공식 원문에서 다시 확인한다.
"""
import argparse, csv, datetime as dt, email.utils, glob, html, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KST = dt.timezone(dt.timedelta(hours=9))
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"

FEEDS = [("연합뉴스", "https://www.yna.co.kr/rss/news.xml"),
         ("연합뉴스", "https://www.yna.co.kr/rss/economy.xml"),
         ("매일경제", "https://www.mk.co.kr/rss/50300009/"),
         ("한국경제", "https://rss.hankyung.com/feed/realestate.xml"),
         ("중부일보", "https://www.joongboo.com/rss/allArticle.xml")]
# 구글 뉴스 검색(지난 하루). 넓게 던지고 아래 DOMAIN·TRIGGER로 거른다.
QUERIES = ["속보 정부 발표", "공공기관 이전", "본사 이전", "국가철도망", "GTX", "KTX OR SRT", "철도 착공 OR 개통",
           "예비타당성 통과", "반도체 클러스터", "삼성전자 OR SK하이닉스 공장", "신도시 발표", "재건축 선도지구",
           "국토교통부 발표", "경기도 발표", "동탄 OR 화성시", "수원 OR 용인 OR 평택", "성남 OR 분당 OR 판교",
           "서울시 발표 재개발 OR 재건축", "고속도로 개통 OR 착공", "세종 이전"]

# 서울판(2026-12-26 민국 "서울 이슈 탐색기도"). 구 단위 소식은 매체가 적고 며칠에 걸쳐 나와 기간을 길게 본다.
QUERIES_SEOUL = ["서울시 재개발 OR 재건축", "서울 도시계획위원회 통합심의", "신속통합기획 확정", "서울 지하철 착공 OR 개통 OR 연장",
                 "서울시장 주택 공급", "공공기관 이전 부지 서울", "토지거래허가구역 서울", "서울 정비구역 지정 고시",
                 "위례신사선 OR 서부선 OR 강북횡단선 OR 목동선", "용산국제업무지구", "재초환 OR 재건축초과이익환수",
                 "시공사 선정 서울 재개발", "한국은행 본점"]
SEOUL = re.compile(r"서울|재초환|한국은행|한은|용산|여의도|압구정|반포|잠실|목동|성수|한남|노량진|흑석|상계|창동|마천|방배|개포|은마|신월곡|수색|북아현"
                   r"|(?:종로|성동|광진|동대문|중랑|성북|강북|도봉|노원|은평|서대문|마포|양천|강서|구로|금천|영등포|동작|관악|서초|강남|송파|강동)구"
                   r"|위례신사|서부선|횡단선|동북선|면목선|신림선")
DOMAIN_SEOUL = re.compile(r"모아타운|모아주택|재초환|초과이익|신통기획|신속통합|정비사업|정비계획|도시계획|세대|가구|부담금|횡단선|서부선|동북선|신사선")

# 논란판(2026-12-31 민국 "택배 못 들어오게 한 단지, 재건축 상가 갈등, 댓글 많은 기사"). 발표가 아니라 다툼이라 TRIGGER·DOMAIN으로는 안 잡힌다.
QUERIES_CONFLICT = ["아파트 입주민 갈등", "아파트 택배 OR 배달 출입 금지", "아파트 외부인 출입 OR 공공보행통로", "아파트 주차 갈등",
                    "재건축 상가 갈등", "재건축 OR 재개발 조합 소송", "조합장 해임", "재건축 분담금 갈등", "주민 반발 경기도", "주민 반대 서울",
                    "입주예정자 반발", "임대주택 반대 주민", "아파트 관리비 논란", "층간소음 아파트", "데이터센터 OR 소각장 주민 반대",
                    "동탄 OR 화성 OR 수원 OR 용인 주민 갈등", "성남 OR 분당 OR 평택 OR 안양 주민 갈등"]
CONFLICT = re.compile(r"갈등|반발|반대|논란|소송|해임|비대위|금지|막은|막는|막힌|제동|가처분|항의|민원|집회|농성|충돌|대립|불만|분쟁|파행|무산|취소|고발|층간소음|갑질|서명|촉구|거부|부담금")
PLACE_HOME = re.compile(r"아파트|단지|입주민|입주예정|주민|재건축|재개발|조합|상가|정비사업|임대주택|신도시|보행통로|데이터센터|소각장|택지|태릉CC")
SKIP_CONFLICT = re.compile(r"주가|코스피|증시|특징주|부고|인사\]|포토|사설|칼럼|기고|승소사례|입찰공고|모집공고|선정 입찰|분양 ?광고|견본주택|기부|표창|수상|美|日|도쿄|사망|살인|폭행|시신|숨진|극단"
                           r"|우크라|이스라엘|트럼프|북한|하노이|호치민|호찌민|베트남|與|野|민주당|국민의힘|국힘|노조|파업")

TRIGGER = re.compile(r"속보|발표|확정|이전|착공|개통|준공|예타|지정|선정|통과|유치|신설|백지화|무산|연기|중단|취소|승인|고시|의결|체결|추진|철회|개편|해제")
DOMAIN = re.compile(r"공공기관|한국은행|한은|국책은행|본사|사옥|청사|철도|GTX|KTX|SRT|지하철|\d호선|트램|역세권|노선|반도체|삼성전자|하이닉스|클러스터|산단|산업단지"
                    r"|데이터센터|신도시|재건축|재개발|정비구역|선도지구|공급대책|택지|그린벨트|토지거래|토허|국토부|국토교통부|고속도로|나들목|터널|대교|공항|군공항"
                    r"|돔구장|경마장|대학병원|캠퍼스|이전지|혁신도시|세종|행정수도|특별법|특례시")
SKIP = re.compile(r"주가|코스피|코스닥|증시|특징주|목표가|종목|비트코인|환율|날씨|부고|인사\]|포토|사설|칼럼|기고|운세|청약|줍줍|모집공고|분양 ?광고|견본주택"
                  r"|사고|화재|사망|체포|구속|살인|폭행|축제|봉사|기부|표창|수상|우크라|이스라엘|트럼프|일본|중국|미국|북한|러시아|호치민|호찌민|하노이|베트남|인도네시아|태국|대만"
                  r"|장사시설|노조|노사|죽창|천박|與|野|민주당|국민의힘|국힘|규탄|파업")
STOP = set("속보 종합 종합2보 단독 정부 발표 확정 추진 오늘 내일 올해 내년 관련 대한 위해 통해 결국 이번 것으로 한다 간다 한다고 됐다 등 및 또 더 첫 새 전 후 중 내 위 약 총"
           .split())

COMMON = re.compile(r"^(착공|개통|노선|의원|대표|지원|발의|이전|지방|공공기관|계획|사업|신규|설치|유치|통과|본회의|검토|재검토|반대|추진|조성|\d+\S{0,2}|대통령|[가-힣]*특례시|경기도|서울시)$")
COMMON_CONFLICT = re.compile(r"^(아파트|단지|주민\S?|입주민|입주예정\S*|재건축|재개발|조합\S?|조합장|데이터센터|갈등|반대|반발|논란|소송|사고|촉구|서명|더니|상시|개방|국토장관|부담금|건설|법원)$")
BIG = [("공공기관·한국은행 이전", re.compile(r"공공기관|한은|한국은행|마사회|교직원공제회|세종 이전|지방 ?이전"))]   # 며칠 이어지는 큰 발표는 한 줄로 접는다


def fetch(job):
    name, url = job
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        x = urllib.request.urlopen(req, timeout=20).read().decode("utf8", "ignore")
    except Exception as e:
        return [], "%s: %s" % (name, type(e).__name__)
    out = []
    for it in re.findall(r"<item>(.*?)</item>", x, re.S):
        t = re.search(r"<title>(.*?)</title>", it, re.S)
        d = re.search(r"<pubDate>(.*?)</pubDate>", it)
        if not t or not d:
            continue
        title = html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", t.group(1))).strip()
        src = name
        if name == "구글":      # '제목 - 매체' 꼴
            m = re.match(r"(.*) - ([^-]{2,20})$", title)
            if m:
                title, src = m.group(1).strip(), m.group(2).strip()
        try:
            when = email.utils.parsedate_to_datetime(d.group(1)).astimezone(KST)
        except Exception:
            continue
        out.append({"t": title, "src": src, "when": when})
    return out, None


def tokens(title):
    t = re.sub(r"\[[^\]]*\]|\([^)]*\)|[\"'“”‘’…·,]", " ", title)
    ws = re.findall(r"[가-힣A-Za-z0-9\-]{2,}", t)
    out = set()
    for w in ws:
        w = re.sub(r"(으로|에서|에게|까지|부터|이다|한다|된다|에는|에도|이나|라는|하는|했다|됐다|은|는|이|가|을|를|의|에|로|도|과|와|만)$", "", w) or w
        if len(w) >= 2 and w not in STOP:
            out.add(w)
    return out


def cluster(items):
    groups = []
    for it in sorted(items, key=lambda x: x["when"]):
        tk = tokens(it["t"])
        best, score = None, 0
        for g in groups:
            n = len(tk & g["tk"])
            if n > score:
                best, score = g, n
        # 낱말 3개 이상 겹치거나, 짧은 제목은 절반 이상 겹치면 같은 일
        if best and (score >= 3 or score >= 2 and score * 2 >= len(tk)):
            best["items"].append(it)
            best["count"].update({w: best["count"].get(w, 0) + 1 for w in tk})
            # 묶음의 뼈대 낱말: 절반 넘는 기사에 나온 것만(느슨하게 번지는 것을 막는다)
            n = len(best["items"])
            core = {w for w, c in best["count"].items() if c * 2 >= n}
            best["tk"] = core if len(core) >= 3 else best["tk"] | tk
        else:
            groups.append({"tk": set(tk), "items": [it], "count": {w: 1 for w in tk}})
    return groups


def cafe_talk(days=3, top=10):
    """댓글이 많은 카페 글(정치 글 제외). 카페 제목은 짧아서 다툼 낱말로 거르면 거의 다 빠진다. 무엇에 말이 많은지만 본다(제목·글·댓글은 옮기지 않는다)."""
    path = os.path.join(ROOT, "data", "stock", "cafe_log.tsv")
    if not os.path.exists(path):
        return []
    since = (dt.datetime.now(KST) - dt.timedelta(days=days)).strftime("%Y-%m-%d")
    with open(path, encoding="utf8") as f:
        rows = list(csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE))
    num = lambda v: int(v) if (v or "").isdigit() else 0
    out = [r for r in rows if (r.get("처음") or "") >= since and num(r.get("댓글")) >= 20
           and not re.search(r"민주당|국민의힘|국힘|대통령|지지율|이재명|정부가", r.get("제목") or "")]
    return sorted(out, key=lambda r: -num(r["댓글"]))[:top]


def stock_text(days=3):
    since = (dt.datetime.now(KST) - dt.timedelta(days=days)).strftime("%Y-%m-%d")
    txt = ""
    for p in glob.glob(os.path.join(ROOT, "data", "stock", "20*.md")):
        if os.path.basename(p)[:10] >= since:
            txt += open(p, encoding="utf8").read()
    folders = " ".join(sorted(f for f in os.listdir(ROOT) if re.match(r"\d{6}-", f))[-80:])
    return txt, folders


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--hours", type=int, default=24)
    ap.add_argument("--top", type=int, default=25)
    ap.add_argument("--min", type=int, default=3, help="이 수 이상의 매체가 쓴 일만")
    ap.add_argument("--save", action="store_true")
    ap.add_argument("--seoul", action="store_true", help="서울판")
    ap.add_argument("--conflict", action="store_true", help="논란판")
    a = ap.parse_args()
    if a.seoul and a.conflict:
        ap.error("--seoul과 --conflict는 따로 돌립니다(논란판은 두 블로그 공용)")
    if a.seoul or a.conflict:
        a.hours = 96 if a.hours == 24 else a.hours
        a.min = 2 if a.min == 3 else a.min

    queries = QUERIES_CONFLICT if a.conflict else QUERIES_SEOUL if a.seoul else QUERIES
    jobs = FEEDS + [("구글", "https://news.google.com/rss/search?q=%s&hl=ko&gl=KR&ceid=KR:ko"
                     % urllib.parse.quote(q + " when:%dd" % max(1, -(-a.hours // 24))))
                    for q in queries]
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(fetch, jobs))
    fails = [f for _, f in res if f]
    if len(fails) == len(jobs):
        sys.exit("멈춤: 모든 출처를 못 열었습니다.\n" + "\n".join(fails[:5]))

    now = dt.datetime.now(KST)
    cutoff = now - dt.timedelta(hours=a.hours)
    seen, items = set(), []
    for got, _ in res:
        for it in got:
            key = (it["src"], it["t"][:30])
            if key in seen or it["when"] < cutoff or it["when"] > now + dt.timedelta(minutes=10):
                continue
            seen.add(key)
            if a.conflict:
                if not SKIP_CONFLICT.search(it["t"]) and CONFLICT.search(it["t"]) and PLACE_HOME.search(it["t"]):
                    items.append(it)
                continue
            if a.seoul:
                if SKIP.search(it["t"]) or not (SEOUL.search(it["t"]) and (DOMAIN.search(it["t"]) or DOMAIN_SEOUL.search(it["t"]))):
                    continue
                items.append(it)
                continue
            if SKIP.search(it["t"]) or not (TRIGGER.search(it["t"]) and DOMAIN.search(it["t"])):
                continue
            items.append(it)

    stock, _ = stock_text()
    rows = []
    for g in cluster(items):
        srcs = {x["src"] for x in g["items"]}
        if len(srcs) < a.min:
            continue
        first = min(x["when"] for x in g["items"])
        flash = any("속보" in x["t"] for x in g["items"])
        age = (now - first).total_seconds() / 3600
        heat = len(srcs) * 10 + (15 if flash else 0) + max(0, 12 - age)
        head = min(g["items"], key=lambda x: (0 if "속보" in x["t"] else 1, x["when"]))["t"]
        # 창고에 있나: 이 일의 뼈대 낱말(절반 넘는 기사에 나온 것) 가운데 3개 이상이 지난 3일 창고에 있으면 '있음'
        n = len(g["items"])
        core = [w for w, c in sorted(g["count"].items(), key=lambda kv: -kv[1]) if c * 2 >= n and len(w) >= 2][:6]
        hit = [w for w in core if w in stock]
        # 흔한 낱말만 겹친 것은 같은 일이 아니다(호치민 지하철이 '착공·노선·3개'로 있음이 됐었음)
        own = [w for w in hit if not COMMON.search(w) and not (a.conflict and COMMON_CONFLICT.search(w))]
        rows.append((heat, len(srcs), first, flash, head, "있음(%s)" % "·".join(hit[:3]) if len(hit) >= 3 and own else "◆글감 없음"))
    rows.sort(key=lambda r: -r[0])
    kept, folded = [], {}
    for r in rows:
        name = None if a.conflict else next((n for n, p in BIG if p.search(r[4])), None)
        if name and name in folded:
            folded[name].append(r[4])
            continue
        if name:
            folded[name] = []
        kept.append(r)
    rows = kept

    lines = ["# 이슈 레이더%s (시험판. 여러 매체가 한꺼번에 쓴 %s. 제목은 무슨 일인지 보는 용도이고 옮기지 않습니다)"
             % (" 논란판" if a.conflict else " 서울판" if a.seoul else "", "다툼" if a.conflict else "발표"), "",
             "%s 기준, 지난 %d시간, 기사 %d건에서 %d묶음. 창고에 없는 것: %d개"
             % (now.strftime("%Y-%m-%d %H:%M"), a.hours, len(items), len(rows), sum(1 for r in rows[:a.top] if "없음" in r[5])), "",
             "매체 수 | 처음 나온 시각 | 제목 하나 | 창고"]
    for heat, n, first, flash, head, st in rows[:a.top]:
        lines.append("%4d | %s%s | %s | %s" % (n, first.strftime("%m-%d %H:%M"), " 속보" if flash else "", head[:70], st))
    for name, more in folded.items():
        if more:
            lines += ["", "%s: 이어진 소식 %d개(새 사실이 있는 것만 봅니다)" % (name, len(more))] + ["  - " + t[:70] for t in more[:8]]
    if a.conflict:
        talk = cafe_talk()
        lines += ["", "카페에서 댓글이 많은 글(다툼인지는 읽고 가립니다. 최근 3일, 댓글 20개부터. 사실 확인 전이고 제목·댓글을 옮기지 않습니다)"]
        lines += ["  댓글 %s · 조회 %s | %s | %s" % (r["댓글"], r["조회"], (r["출처"] + " " + r["게시판"])[:16], r["제목"][:60]) for r in talk] or ["  없음"]
        lines += ["", "뉴스 댓글 수는 여기서 세지 않습니다. 매체 수와 카페 댓글로만 봅니다.",
                  "다음 할 일: rules/view.md '[논란] 글감'대로 ① 양쪽 주장 ② 판가름할 법·고시·판결 ③ 우리 단지라면 무엇이 달라지나를 적습니다"]
    else:
        lines += ["", "다음 할 일: '글감 없음'마다 ① 공식 원문(보도자료·고시)을 찾고 ② 파급 질문 3개를 적습니다",
                  "  - 우리 동네: " + ("그 구역·역이 지금 어느 단계이고 다음 문턱이 언제인가" if a.seoul
                                      else "동탄·수원·용인·분당·평택에서 거기까지 몇 분, 누가 옮겨 가고 누가 오나"),
                  "  - 내 돈·시간: 통근, 전세, 분담금, 개통 시기가 어떻게 달라지나",
                  "  - 선례: 지난번 같은 발표(1차 이전, 4차 철도망) 뒤에 실제로 어떻게 됐나"]
    if fails:
        lines.append("못 연 출처: " + ", ".join(fails[:6]))
    out = "\n".join(lines) + "\n"
    print(out)
    if a.save:
        with open(os.path.join(ROOT, "data", "stock", "issue_conflict.md" if a.conflict else "issue_seoul.md" if a.seoul else "issue.md"), "w", encoding="utf8") as f:
            f.write(out)


if __name__ == "__main__":
    main()
