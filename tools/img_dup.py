#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""이미지 중복 검사 (2026-12-11, rules/image.md 4-4-2)

글 폴더의 사진을 지난 글 폴더 사진과 비교해 '거의 같은 그림'을 찾는다.
  ① 썸네일 00.jpg가 최근 N일 글의 썸네일·본문 사진과 거의 같음 → '멈춤'(홈판에서 같은 글로 보임)
  ② 본문 사진이 이전 글 사진과 거의 같음(재사용) → 글당 2장까지만 허용, 넘으면 '확인 필요'
  ③ 같은 글 안에서 거의 같은 사진이 바로 이어짐(같은 양식 슬라이드·같은 바탕 지도) → '확인 필요'
  ④ 지시.txt 출처 칸(2026-12-19 민국): 행정구역도(행정지도·관내도·행정구역도) → '멈춤'(image.md 4-1-1),
     같은 출처 3장 이상(통계 사이트는 표가 달라도 기관 하나로 셈: 부동산원 R-ONE·KB·KOSIS·실거래) → '멈춤'(image.md 4-4)
판정: 16x16 평균 해시 + 9x8 차이 해시를 둘 다 써서, 두 거리 모두 기준 이하일 때만 '거의 같음'(색만 다른 다른 그림을 잘못 잡지 않게).

실행(저장소 맨 위에서):
    python3 -I tools/img_dup.py 261211-폴더이름            # 최근 30일 글과 비교
    python3 -I tools/img_dup.py 261211-폴더이름 --days 60
끝 줄이 '중복 점검 통과'면 그대로 진행, '멈춤'이 있으면 그 사진을 바꾼 뒤 다시 돌린다.
"""
import argparse
import datetime
import glob
import json
import os
import re
import sys

try:
    from PIL import Image
except ImportError:  # 보통 깔려 있음. 없으면 설치 안내만 하고 끝냄
    sys.exit("Pillow가 없습니다: pip install pillow 후 다시 실행")

ADMIN_MAP = re.compile(r"행정\s*지도|행정구역\s*도|관내도|행정구역\s*\d+개\s*구|행정구역도")
PORTALS = [("한국부동산원 R-ONE", r"부동산원|R-?ONE"), ("KB", r"KB"), ("통계청 KOSIS", r"KOSIS|통계청"), ("국토부 실거래가", r"실거래가\s*공개|rt\.molit")]
SRC_MAX = 2


def src_key(src):
    for name, pat in PORTALS:
        if re.search(pat, src, re.I):
            return name
    return re.sub(r"\(.*?\)", "", src).strip()


TH_A = 14   # 평균 해시(256비트) 거리 기준
TH_D = 12   # 차이 해시(64비트) 거리 기준
REUSE_MAX = 2


def hashes(path):
    im = Image.open(path).convert("L")
    a = im.resize((16, 16))
    px = list(a.get_flattened_data() if hasattr(a, "get_flattened_data") else a.getdata())
    m = sum(px) / len(px)
    ah = sum(1 << i for i, x in enumerate(px) if x > m)
    d = im.resize((9, 8))
    q = list(d.get_flattened_data() if hasattr(d, "get_flattened_data") else d.getdata())
    dh = sum(1 << (r * 8 + c) for r in range(8) for c in range(8) if q[r * 9 + c] > q[r * 9 + c + 1])
    return ah, dh


def near(h1, h2):
    return bin(h1[0] ^ h2[0]).count("1") <= TH_A and bin(h1[1] ^ h2[1]).count("1") <= TH_D


def folder_date(name):
    m = re.match(r"(\d{2})(\d{2})(\d{2})-", name)
    if not m:
        return None
    try:
        return datetime.date(2000 + int(m.group(1)), int(m.group(2)), int(m.group(3)))
    except ValueError:
        return None


def map_title(img):
    """지도 썸네일(tools/map_thumb.js)이면 제목을 돌려준다. 같은 노선은 바탕이 같을 수밖에 없어 제목으로 가른다."""
    f = os.path.join(os.path.dirname(img), "지도.json")
    m = os.path.join(os.path.dirname(img), "썸네일.json")  # 민솜 점도표·지도(minsom_thumb.js)도 모양이 같아 제목과 금액으로 가른다
    if os.path.basename(img) == "00.jpg" and os.path.isfile(m):
        c = json.load(open(m, encoding="utf-8"))
        return re.sub(r"\s", "", "".join([c.get("name", ""), c.get("line", "")] + c.get("shown", [])))
    if os.path.basename(img) != "00.jpg" or not os.path.isfile(f):
        return None
    c = json.load(open(f, encoding="utf-8"))
    return re.sub(r"[\s*]", "", "".join(c.get(k, "") for k in ("tag", "title", "sub")))


def main():
    ap = argparse.ArgumentParser(description="글 폴더 사진 중복 검사")
    ap.add_argument("folder", help="검사할 글 폴더(예: 261211-dongtan-tram)")
    ap.add_argument("--days", type=int, default=30, help="비교할 지난 글 기간(일), 기본 30")
    a = ap.parse_args()

    folder = a.folder.strip("/")
    if not os.path.isdir(folder):
        sys.exit("폴더가 없습니다: " + folder)
    mine = sorted(glob.glob(os.path.join(folder, "*.jpg")))
    if not mine:
        sys.exit("폴더에 jpg가 없습니다: " + folder)
    base = folder_date(os.path.basename(folder)) or datetime.date.today()
    since = base - datetime.timedelta(days=a.days)

    # 비교 대상: 기간 안의 다른 글 폴더(같은 주제의 초고 폴더처럼 이름 끝만 다른 폴더도 포함)
    others = []
    for d in sorted(glob.glob("[0-9][0-9][0-9][0-9][0-9][0-9]-*")):
        if os.path.normpath(d) == os.path.normpath(folder) or not os.path.isdir(d):
            continue
        fd = folder_date(os.path.basename(d))
        if fd is None or fd < since or fd > base:
            continue
        others += glob.glob(os.path.join(d, "*.jpg"))

    H = {}
    for p in mine + others:
        try:
            H[p] = hashes(p)
        except Exception as e:  # 깨진 그림은 건너뛰고 알림
            print("읽기 실패(건너뜀): %s (%s)" % (p, e))
    stop, warn = [], []

    # ① 썸네일
    thumb = os.path.join(folder, "00.jpg")
    if thumb in H:
        mt = map_title(thumb)
        hit = [o for o in others if o in H and (map_title(o) == mt if mt and map_title(o) else near(H[thumb], H[o]))]
        if hit:
            stop.append("썸네일 00.jpg가 최근 글 사진과 거의 같음: " + ", ".join(sorted(hit)[-4:]))

    # ② 본문 재사용
    reused = []
    for p in mine:
        if p == thumb or p not in H:
            continue
        hit = [o for o in others if o in H and near(H[p], H[o])]
        if hit:
            reused.append("%s ← %s" % (os.path.basename(p), sorted(hit)[-1]))
    if len(reused) > REUSE_MAX:
        warn.append("이전 글 사진 재사용 %d장(글당 %d장까지): %s" % (len(reused), REUSE_MAX, " / ".join(reused)))

    # ③ 같은 글 안 거의 같은 사진(파일 이름 순 = 보통 본문 순서). 썸네일과 그 사본은 4-2 규칙상 허용
    body = [p for p in mine if p != thumb and p in H and re.fullmatch(r"\d{2}[a-z]?\.jpg", os.path.basename(p))]
    for x, y in zip(body, body[1:]):
        if near(H[x], H[y]):
            warn.append("같은 글 안 이어진 사진이 거의 같은 모양: %s · %s (human.md 4: 종류를 바꾸거나 사이에 다른 그림)"
                        % (os.path.basename(x), os.path.basename(y)))

    # ④ 출처 칸: 행정구역도 금지 · 같은 출처 쏠림 금지
    plan = os.path.join(folder, "지시.txt")
    if os.path.isfile(plan):
        groups = {}
        for line in open(plan, encoding="utf-8"):
            if not line.startswith("사진:") or "출처:" not in line:
                continue
            fn = line.split("|")[0].replace("사진:", "").strip()
            src = line.split("출처:", 1)[1].strip()
            if ADMIN_MAP.search(src):
                stop.append("%s 행정구역도(구·동 경계 지도)는 쓰지 않음 → 노선·역·구역·단지·사업지가 그려진 그림으로: %s" % (fn, src))
            groups.setdefault(src_key(src), []).append(fn)
        for k, fns in groups.items():
            if len(set(fns)) > SRC_MAX:
                stop.append("같은 출처 %d장(글당 %d장까지): %s ← %s → 다른 기관 자료로 바꿈"
                            % (len(set(fns)), SRC_MAX, k, ", ".join(sorted(set(fns)))))

    print("비교: 이 글 %d장 / 지난 %d일 글 사진 %d장" % (len(mine), a.days, len(others)))
    if reused and len(reused) <= REUSE_MAX:
        print("재사용(허용 범위): " + " / ".join(reused))
    for s in stop:
        print("멈춤: " + s)
    for w in warn:
        print("확인 필요: " + w)
    if not stop and not warn:
        print("중복 점검 통과")
    sys.exit(1 if stop else 0)


if __name__ == "__main__":
    main()
