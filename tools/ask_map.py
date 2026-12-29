#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""물음 지도: 관련 키워드를 모아 같은 물음끼리 묶는다(2026-12-29 민국 확정, rules/renewal.md '물음 지도').

    python3 -I tools/ask_map.py 월곶판교선 월판선                    # 지도 보기. 첫 말이 이름, 뒤는 별명(별명을 꼭 넣을 것)
    python3 -I tools/ask_map.py 월곶판교선 월판선 --out drafts/글폴더  # 물음지도.txt로 저장(글 쓰는 방이 답할 자리를 채움)
    python3 -I tools/ask_map.py --count 난곡선 "월곶판교선,월판선" …    # 글감 고를 때: 글감마다 키워드·물음 개수 한 줄

모으는 곳: 네이버 자동완성(이름 + 개통·위치 같은 말) + data/post_stats/의 실제 유입 검색어(⭐).
키워드가 있다는 것만 알 수 있고 몇 명이 찾는지는 모른다. 묶기는 낱말로 하므로 글 쓰는 사람이 읽고 고친다.
"""
import argparse, csv, datetime as dt, glob, json, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN, GOOD = 10, 15      # 2026-12-29 민국: "최소 10개에서 20개 사이, 보통 15개 이상"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36"
HOME = re.compile(r"재건축|재개발|구역|아파트|단지|뉴타운|모아타운|주공|자이|래미안|힐스테이트|푸르지오|캐슬")
RAIL = re.compile(r"선$|역$|GTX|KTX|CTX|트램|철도|터널|도로|IC$|대교|환승센터|터미널|호선", re.I)
MORE = {"집": ["위치", "착공", "분양", "분담금", "시세", "시공사", "입주", "이주", "세대수"],
        "길": ["개통", "노선", "위치", "착공", "시간", "요금", "연장", "역", "발표", "아파트"],
        "터": ["위치", "개장", "공사", "착공", "발표", "일정", "규모", "조감도", "아파트"]}
# 위에서부터 먼저 맞는 물음에 넣는다
ASK = [("분담금은 얼마", r"분담금|추가 ?분담|재초환|부담금"),
       ("분양가는 얼마", r"분양가"),
       ("시세·매물", r"시세|매물|급매|매매|실거래|가격|전세|월세|프리미엄|호가|분양권|집값"),
       ("분양·청약은 언제", r"분양|청약|모집"),
       ("언제 개통·완공·입주", r"개통|완공|준공|입주|개장|오픈|개원|재개장|언제 ?(타|열)"),
       ("착공·공사는 어디까지", r"착공|공정|공사|철거|이주"),
       ("발표·심사 결과는", r"예타|예비타당성|kdi|발표|심의|결과|확정|통과|고시|인가|승인|취소|총회|민투심|유찰|입찰|선정|가능성|진행|현황|일정|추진|계획"),
       ("걸리는 시간·배차·급행", r"시간|배차|급행|몇 ?분|첫차|막차|소요"),
       ("요금은 얼마", r"요금|통행료|가격표|입장료"),
       ("연장되나", r"연장"),
       ("위치·출구는 어디", r"위치|출구|출입구|예정지|부지|후보지|장소|어디|지도|주소|가는 ?(법|길)"),
       ("노선도·어느 역에 서나", r"노선|정차|정거장|역$|역 "),
       ("시공사는 어디", r"시공사|건설사|브랜드"),
       ("규모·조감도", r"세대수|조감도|규모|평면|배치도|층수|용적률|크기|좌석"),
       ("주변 단지·동네 영향", r"아파트|수혜|호재|상권|주변|학군|빌라|오피스텔")]
ASK = [(n, re.compile(p, re.I)) for n, p in ASK]
PLAIN = re.compile(r"재건축|재개발|경전철|복선전철|광역철도|지하철|나무위키|뉴스|서울|경기|동탄|사업|구역|조합|신설|역$|선$")
squash = lambda s: re.sub(r"[\s\-~·]", "", s).lower()


def suggest(q):
    """자동완성 목록. 못 읽으면 None"""
    url = ("https://ac.search.naver.com/nx/ac?q=%s&con=1&frm=nv&ans=2&r_format=json&r_enc=UTF-8"
           "&r_unicode=0&t_koreng=1&run=2&rev=4&q_enc=UTF-8&st=100" % urllib.parse.quote(q))
    for wait in (0, 1.5):
        time.sleep(wait)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=8) as r:
                return [x[0] for x in (json.loads(r.read().decode("utf-8")).get("items") or [[]])[0]]
        except Exception:
            pass
    return None


def typed():
    """독자가 실제로 치고 들어온 말 전부"""
    out = {}
    for p in glob.glob(os.path.join(ROOT, "data", "post_stats", "2*.tsv")):
        with open(p, encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
                for part in (r.get("keywords") or "").split(";"):
                    m = re.match(r"\s*(.+?)\s+[\d.]+\s*%?\s*$", part)
                    if m:
                        out.setdefault(squash(m.group(1)), m.group(1))
    return out


def belongs(word, names):
    """이름의 낱말이 모두 든 검색어만 우리 것으로 본다"""
    w = squash(word)
    return any(all(squash(t) in w for t in n.split()) for n in names)


def rest(word, names):
    """이름을 뺀 나머지 말. 역 이름의 '역'이 정차역 물음으로 잡히지 않게 한다"""
    w = word
    for n in sorted(names, key=len, reverse=True):
        for t in [n] + n.split():
            w = re.sub(r"\s*".join(map(re.escape, re.sub(r"\s", "", t))), " ", w, flags=re.I)
    return re.sub(r"\s+", " ", w).strip()


def ask_of(word, names):
    r = rest(word, names)
    for name, pat in ASK:
        if pat.search(r):
            return name
    return "" if not squash(PLAIN.sub("", r)) else None      # "" = 이름만, None = 직접 묶을 것


def gather(names, seen=None):
    """({물음: [말]}, 이름만, 직접 묶을 것, ⭐ 말, 못 읽은 개수)"""
    kind = "집" if HOME.search(names[0]) else "길" if RAIL.search(names[0]) else "터"
    qs = [q for i, n in enumerate(names) for q in [n] + [n + " " + m for m in MORE[kind][:None if not i else 6]]]
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(suggest, qs))
    words = {}
    for w in [w for g in got if g for w in g]:
        if belongs(w, names):
            words.setdefault(squash(w), w)
    star = {k for k, w in (seen if seen is not None else typed()).items() if belongs(w, names) and not words.setdefault(k, w) == ""}
    asks, plain, odd = {}, [], []
    for k, w in words.items():
        a = ask_of(w, names)
        show = ("⭐" if k in star else "") + w
        if a:
            asks.setdefault(a, []).append(show)
        else:
            (plain if a == "" else odd).append(show)
    return dict(sorted(asks.items(), key=lambda x: -len(x[1]))), plain, odd, star, sum(g is None for g in got)


def size(asks, plain):
    """관련 키워드 수. 물음을 모르는 말(직접 묶을 것)은 맛집·산책 코스처럼 딴 검색어일 때가 많아 세지 않는다"""
    return sum(map(len, asks.values())) + len(plain)


def grade(n):
    return "◎" if n >= GOOD else "○" if n >= MIN else "△"


def text_of(names, asks, plain, odd):
    n = size(asks, plain)
    L = ["# 물음 지도: " + " · ".join(names),
         "# 관련 키워드 %d개 %s · 물음 %d개 (자동완성 %s, ⭐ = 독자가 실제로 치고 들어온 말)" % (n, grade(n), len(asks), dt.date.today()),
         "# 끝 칸에 답할 곳을 적음: 소제목 N / 요약 / 한눈에 / 서문 / 다음 글 / 뺌: 이유. 소제목 3개쯤은 물음에, 1~2개는 인사이트에.",
         "# 같은 물음인데 갈라졌으면 한 줄로 합치고, 다른 물음이 섞였으면 나눔."]
    L += ["물음: %s | %s | " % (a, ", ".join(w)) for a, w in asks.items()]
    L += ["이름만: " + ", ".join(plain)] if plain else []
    L += ["직접 묶을 것(물음이나 이름만 줄로 옮겨야 셈에 들어감): " + ", ".join(odd)] if odd else []
    return "\n".join(L + ["인사이트: (독자가 몰랐고 읽고 나서 다르게 할 것 한 문장) | "]) + "\n"


def read_map(text):
    """gate.py가 읽는다. (키워드 수, [(물음, 답할 곳)], [(인사이트, 답할 곳)], 예외 이유)"""
    words, asks, ins, why = set(), [], [], ""
    for line in text.splitlines():
        m = re.match(r"(물음|이름만|인사이트|예외):\s*(.*)$", line.strip())
        if not m:
            continue
        cells = [c.strip() for c in m.group(2).split("|")]
        if m.group(1) == "예외":
            why = m.group(2).strip()
        elif m.group(1) == "인사이트":
            ins.append((cells[0], cells[1] if len(cells) > 1 else ""))
        else:
            src = cells[1] if m.group(1) == "물음" and len(cells) > 1 else cells[0] if m.group(1) != "물음" else ""
            words |= {squash(w.replace("⭐", "")) for w in src.split(",") if w.strip()}
            if m.group(1) == "물음":
                asks.append((cells[0], cells[2] if len(cells) > 2 else ""))
    return len(words), asks, ins, why


def map_problems(text, sections):
    """물음지도.txt의 문제를 돌려준다. sections = 원고의 소제목 개수"""
    n, asks, ins, why = read_map(text)
    heads = lambda rows: {int(x) for _, at in rows for g in re.findall(r"소제목\s*(\d+(?:\s*[,·]\s*\d+)*)", at) for x in re.findall(r"\d+", g)}
    bad = []
    if n < MIN and not why:
        bad.append("관련 키워드 %d개(최소 %d개): 별명을 더 넣어 다시 모으거나, 민국이 고른 새 사건이면 '예외: 이유' 줄을 적을 것" % (n, MIN))
    for a, at in asks:
        if not at:
            bad.append("물음 '%s'에 답할 곳이 비어 있음" % a)
    a, b = heads(asks), heads(ins)
    for x in sorted((a | b)):
        if not 1 <= x <= sections:
            bad.append("물음 지도의 소제목 %d이 원고에 없음" % x)
    if len(a) < min(3, len(asks)):
        bad.append("물음에 답하는 소제목이 %d개(3개쯤 필요)" % len(a))
    if not b or any(not t or t.startswith("(") for t, _ in ins):
        bad.append("인사이트를 다루는 소제목이 없거나 문장이 비어 있음(1~2개)")
    elif not b - a:
        bad.append("인사이트 소제목이 물음 소제목과 모두 겹침: 물음에 없던 이야기를 할 소제목 1~2개를 둘 것")
    return bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="+")
    ap.add_argument("--count", action="store_true")
    ap.add_argument("--out")
    a = ap.parse_args()
    if a.count:
        seen, fails = typed(), 0
        print("등급 | 키워드 | 물음 | 글감 | 큰 물음 (◎ %d개 이상, ○ %d개 이상, △ 모자람)" % (GOOD, MIN))
        rows = []
        for item in a.names:
            names = [x.strip() for x in item.split(",") if x.strip()]
            asks, plain, odd, star, miss = gather(names, seen)
            fails += miss
            n = size(asks, plain)
            rows.append((n, len(asks), "%s | %d | %d | %s%s | %s" % (grade(n), n, len(asks), "⭐ " if star else "", " · ".join(names),
                         ", ".join("%s(%d)" % (k, len(v)) for k, v in list(asks.items())[:3]) + ("" if len(asks) > 2 else "  ※ 물음 적음"))))
        print("\n".join(r[2] for r in sorted(rows, key=lambda r: (-r[0], -r[1]))))
    else:
        asks, plain, odd, _, fails = gather(a.names)
        out = text_of(a.names, asks, plain, odd)
        print(out, end="")
        if a.out:
            path = os.path.join(a.out, "물음지도.txt")
            if os.path.exists(path):
                sys.exit("멈춤: 이미 있음(적어 둔 답할 곳을 지우지 않으려고 덮어쓰지 않음): " + path)
            os.makedirs(a.out, exist_ok=True)
            with open(path, "w", encoding="utf-8") as f:
                f.write(out)
            print("→ " + path)
    if fails:
        print("※ 자동완성을 못 읽은 말 %d개: 개수가 실제보다 적을 수 있음" % fails)


if __name__ == "__main__":
    main()
