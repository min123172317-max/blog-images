#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""국토부 실거래가에서 한 단지·한 면적의 매매를 받아 점도표 재료(실거래.json)로 저장한다 (2026-12-31)

    python3 -I tools/rt_deals.py --sgg 41597 --gu 동탄구 --from 2025-01-01 --to 2026-12-31 --find 그린힐      # 단지 이름과 면적별 건수 보기
    python3 -I tools/rt_deals.py --sgg 41597 --gu 동탄구 --from 2025-01-01 --to 2026-12-31 \\
        --apt "그린힐 반도유보라 아이비파크 10(1단지)" --area 59.7731 --out 글폴더/실거래.json

시군구 코드: 동탄구 41597 · 병점구 41595 · 만세구 41591 · 효행구 41593 (다른 곳은 법정동코드 앞 5자리, 시도는 --sido)
--area: 59.7731(그 면적만) 또는 84(84㎡대 전부). 해제된 거래는 뺀다. 받은 원본은 저장소 밖 임시 폴더에 두고 하루 동안 다시 쓴다.
사이트가 자주 끊겨 1년치마다 여러 번 다시 받는다. 끝내 안 되면 멈추므로 잠시 뒤 다시 돌린다.
"""
import argparse, collections, concurrent.futures as cf, csv, datetime, io, json, os, subprocess, sys, tempfile, time

B = "https://rt.molit.go.kr"
UA = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
CACHE = os.path.join(tempfile.gettempdir(), "rt_deals")


def parse(path):
    lines = open(path, "rb").read().decode("cp949", "replace").splitlines()
    head = [k for k, l in enumerate(lines) if l.startswith('"NO"') or l.startswith("NO")]
    if not head:
        raise ValueError("머리줄이 없음(오류 화면)")
    rows = list(csv.DictReader(io.StringIO("\n".join(lines[head[-1]:]))))
    if rows and any(v is None for v in rows[-1].values()):
        raise ValueError("끝이 잘린 파일")
    return rows


def fetch(sido, sgg, gu, a, b):
    out = os.path.join(CACHE, f"{sgg}_{a}_{b}_{datetime.date.today()}.csv")
    if os.path.exists(out):
        return parse(out)
    ck, part, page = out + ".ck", out + ".part", B + "/pt/xls/xls.do?mobileAt="
    f = dict(srhThingNo="A", srhDelngSecd="1", srhAddrGbn="1", srhLfstsSecd="1", sidoNm="", sggNm=gu, emdNm="", loadNm="", areaNm="", hsmpNm="",
             mobileAt="", srhFromDt=a, srhToDt=b, srhNewRonSecd="", srhSidoCd=sido, srhSggCd=sgg, srhEmdCd="", srhRoadNm="", srhLoadCd="",
             srhHsmpCd="", srhArea="", srhFromAmount="", srhToAmount="", srhLrArea="")
    data = [x for k, v in f.items() for x in ("--data-urlencode", f"{k}={v}")]
    base = ["curl", "-sS", "-f", "--http1.1", "-A", UA]
    why = ""
    for i in range(14):
        if i:
            time.sleep(1)
        r = subprocess.run(base + ["-m", "10", "-c", ck, "-o", os.devnull, page], capture_output=True, text=True)
        if r.returncode == 0:
            r = subprocess.run(base + ["-m", "45", "-b", ck, "-e", page, *data, "-o", part, B + "/pt/xls/ptXlsCSVDown.do"], capture_output=True, text=True)
        if r.returncode:
            why = r.stderr.strip()
            continue
        try:
            rows = parse(part)
        except ValueError as e:
            why = str(e)
            continue
        os.replace(part, out)
        return rows
    sys.exit(f"멈춤: {a}~{b} 자료를 못 받음({why}). 잠시 뒤 다시 돌릴 것")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--sido", default="41000"); p.add_argument("--sgg", required=True); p.add_argument("--gu", required=True)
    p.add_argument("--from", dest="a", required=True); p.add_argument("--to", dest="b", required=True)
    p.add_argument("--find"); p.add_argument("--apt"); p.add_argument("--area"); p.add_argument("--out")
    o = p.parse_args()
    if not o.find and not (o.apt and o.area and o.out):
        p.error("--find 또는 --apt·--area·--out이 있어야 함")
    os.makedirs(CACHE, exist_ok=True)
    a, b = datetime.date.fromisoformat(o.a), datetime.date.fromisoformat(o.b)
    spans = [(max(a, datetime.date(y, 1, 1)).isoformat(), min(b, datetime.date(y, 12, 31)).isoformat()) for y in range(a.year, b.year + 1)]
    with cf.ThreadPoolExecutor(3) as ex:
        rows = [x for part in ex.map(lambda s: fetch(o.sido, o.sgg, o.gu, *s), spans) for x in part]
    live = [x for x in rows if x["해제사유발생일"].strip() in ("-", "")]
    if o.find:
        n = collections.Counter((x["단지명"], x["시군구"].split()[-1], x["전용면적(㎡)"]) for x in live if o.find.replace(" ", "") in x["단지명"].replace(" ", ""))
        for (apt, dong, area), k in sorted(n.items()):
            print(f"{k:4d}건  {apt} | {dong} | {area}㎡")
        return print("찾은 단지 없음") if not n else None
    same = (lambda v: v == o.area) if "." in o.area else (lambda v: int(float(v)) == int(o.area))
    pick = [x for x in live if x["단지명"] == o.apt and same(x["전용면적(㎡)"])]
    if not pick:
        sys.exit("멈춤: 그 단지·면적의 거래가 없음. --find로 이름과 면적을 확인할 것")
    dong = {x["시군구"] for x in pick}
    if len(dong) > 1:
        sys.exit("멈춤: 이름이 같은 단지가 여러 동에 있음: " + ", ".join(sorted(dong)))
    deals = sorted([f'{x["계약년월"][:4]}-{x["계약년월"][4:]}-{x["계약일"].strip().zfill(2)}', int(x["거래금액(만원)"].replace(",", "")), x["층"].strip(), x["거래유형"].strip()] for x in pick)
    json.dump({"단지": o.apt, "동": dong.pop(), "면적": o.area, "from": o.a, "to": o.b, "받은날": datetime.date.today().isoformat(),
               "출처": "국토교통부 실거래가 공개시스템(해제 제외)", "거래": deals}, open(o.out, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"저장: {o.out} ({len(deals)}건, 직거래 {sum(d[3] == '직거래' for d in deals)}건)")
    m = collections.defaultdict(list)
    for d in deals:
        if d[3] != "직거래":
            m[d[0][:7]].append(d[1])
    for k in sorted(m)[-8:]:
        v = sorted(m[k]); h = len(v) // 2
        print(f"  {k} 중개 {len(v)}건 중간값 {v[h] if len(v) % 2 else (v[h-1] + v[h]) / 2:,.0f}만")


if __name__ == "__main__":
    main()
