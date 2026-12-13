#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
서울 글 발행 시각 '랜덤 규칙성' 정하기 (rules/handoff.md 7-24, 2026-12-13)

왜: 매일 같은 시각이나 늘 같은 분에 올라가면 예약 발행 티가 납니다.
    그래서 사람이 그날그날 고른 것처럼 보이는 시각을 날짜마다 다르게 정합니다.

규칙(민국 확정 2026-12-13):
  - 시작 시각 S: 기본 08:30. 민국이 교대근무라 04:30~08:30 사이에 일어나므로 가장 늦게 일어나는 시각을 씁니다.
    민국이 채팅에서 "9시부터"처럼 말하면 --start 09:00, 지금 바로면 --start now.
  - 첫 편 = S + 20~60분. 단축어는 '누른 시각 + 15분 넘게 뒤'만 예약되므로 최소 20분을 둡니다.
  - 그다음 편 간격은 3~4시간(180~240분, 10분 단위). 22:30을 넘으면 간격을 고르게 줄이되 최소 100분.
    그래도 안 들어가면 남은 편은 다음 날 S 기준으로 이어서 배정합니다.
  - 분은 00·10·20·30·40·50만 씁니다. 날마다 '하루 유형'을 먼저 정합니다:
      전부 정각(23일 중 이틀, 약 9%) / 첫 편만 정각(약 30%) / 섞임(약 61%, 정각이 조금 더 잘 나옴).
  - 주기 23일: 날짜 순번 % 23을 시드로 써서 23일마다 같은 패턴이 돌아옵니다(7의 배수가 아니라 요일과 안 맞물림).
    같은 날은 몇 번 다시 돌려도 결과가 같습니다.
  - 바로 전날, 지난주 같은 요일과 시각 조합이 똑같으면 다시 뽑습니다.
  - 편수는 4~6편이 기본이고, 덜 끝난 날은 끝난 편수(1편 이상)만큼만 배정합니다.

실행 방법:
  # 앞으로 14일 미리보기(대기열은 건드리지 않음)
  python3 tools/publish_time.py --preview 14
  # 새벽 작업: 오늘(KST) 글 폴더를 대기열에 넣기
  python3 tools/publish_time.py --folders 261214-aaa 261214-bbb 261214-ccc 261214-ddd
  # 민국이 "9시부터 발행"이라고 한 날: 오늘 날짜 폴더의 서울 줄을 9시 기준으로 다시 배정
  python3 tools/publish_time.py --start 09:00
  # 실제로 쓰지 않고 결과만 보기
  python3 tools/publish_time.py --folders a b c d --dry-run
"""
import argparse
import datetime as dt
import hashlib
import os
import random
import sys

try:
    from zoneinfo import ZoneInfo
    KST = ZoneInfo("Asia/Seoul")
except Exception:  # zoneinfo가 없는 환경 대비
    KST = dt.timezone(dt.timedelta(hours=9))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUEUE = os.path.join(ROOT, "data", "publish_queue.tsv")

DEFAULT_START = "08:30"    # 가장 늦은 기상 시각(교대근무 04:30~08:30)
DAY_END = 22 * 60 + 30     # 22:30까지만 발행(민국 확정)
MIN_LEAD = 20              # 시작 뒤 최소 20분(네이버 예약은 누른 시각 + 15분 넘게 뒤)
GAP_MIN, GAP_MAX = 180, 240  # 기본 간격 3~4시간
GAP_FLOOR = 100            # 줄여도 최소 100분(6편 날 민국 확정)
CYCLE = 23                 # 패턴 반복 주기(일)
EPOCH = dt.date(2026, 1, 1)
ALL00_DAYS = {5, 16}       # 23일 주기 중 '전부 정각'인 날(약 9%)
WEEK = "월화수목금토일"


def parse_hm(s):
    """'09:00' 같은 글자를 분(0~1439)으로. 잘못되면 오류."""
    try:
        h, m = s.strip().split(":")
        h, m = int(h), int(m)
        if not (0 <= h < 24 and 0 <= m < 60):
            raise ValueError
        return h * 60 + m
    except Exception:
        sys.exit(f"[오류] 시각 형식이 잘못됐습니다: {s!r} (예: 09:00)")


def ceil10(m):
    return (m + 9) // 10 * 10


def rng_for(day, n, start, salt=0):
    """날짜 순번 % 23 + 편수 + 시작 시각으로 시드를 만듭니다(같은 입력 = 같은 결과)."""
    idx = (day - EPOCH).days % CYCLE
    key = f"{idx}|{n}|{start}|{salt}".encode()
    return random.Random(int(hashlib.sha256(key).hexdigest()[:16], 16))


def plan_once(day, n, start, salt=0):
    """하루 배정 한 번. 반환: [(날짜, 분)] n개."""
    r = rng_for(day, n, start, salt)
    # 1) 하루 유형
    x = r.random()
    idx = (day - EPOCH).days % CYCLE
    kind = "all00" if idx in ALL00_DAYS else ("first00" if x < 0.33 else "mix")

    # 2) 첫 편과 간격
    first = ceil10(start + MIN_LEAD) + r.choice([0, 10, 20, 30, 40])
    if kind in ("all00", "first00"):
        first = (first + 59) // 60 * 60  # 다음 정각으로
    gaps = [r.randrange(GAP_MIN, GAP_MAX + 1, 10) for _ in range(n - 1)]

    # 3) 22:30 안에 들어가도록 간격을 고르게 줄임(최소 100분)
    room = DAY_END - first
    if gaps and sum(gaps) > room:
        scale = room / sum(gaps)
        gaps = [max(GAP_FLOOR, int(g * scale) // 10 * 10) for g in gaps]

    times = [first]
    for g in gaps:
        times.append(times[-1] + g)

    # 4) 분 다듬기
    out = []
    for i, t in enumerate(times):
        if kind == "all00" or (kind == "first00" and i == 0):
            t = (t + 59) // 60 * 60 if i else t
        elif kind == "mix" and i > 0:
            # 정각이 조금 더 잘 나오게(00:20%, 나머지 16%씩, 첫 편 정각과 합쳐 하루 전체로는 약 35%)
            m = r.choices([0, 10, 20, 30, 40, 50], weights=[20, 16, 16, 16, 16, 16])[0]
            cand = t // 60 * 60 + m
            if cand < t - 20:  # 너무 앞당겨지면 다음 시간대로
                cand += 60
            t = cand
        # 앞 편과 최소 100분
        if out and t - out[-1] < GAP_FLOOR:
            t = ceil10(out[-1] + GAP_FLOOR)
        out.append(t)

    # 5) 22:30 안에 들어갈 수 있으면 뒤쪽 편을 당겨 넣음(앞 편과 최소 100분 유지)
    if out[-1] > DAY_END and out[0] + GAP_FLOOR * (n - 1) <= DAY_END:
        for i in range(n - 1, 0, -1):
            out[i] = min(out[i], (DAY_END - GAP_FLOOR * (n - 1 - i)) // 10 * 10)
        for i in range(1, n):
            out[i] = max(out[i], out[i - 1] + GAP_FLOOR)

    # 6) 그래도 22:30을 넘는 편은 다음 날로 이어 붙임
    res, carry = [], []
    for t in out:
        (res if t <= DAY_END else carry).append(t)
    # 전부 정각인 날이 아닌데 우연히 모든 분이 같으면 다시 뽑게 함
    if kind != "all00" and len(out) > 1 and len({t % 60 for t in out}) == 1:
        return None
    plan = [(day, t) for t in res]
    if carry:
        nxt = None
        for k in range(20):
            nxt = plan_once(day + dt.timedelta(days=1), len(carry), parse_hm(DEFAULT_START), salt + 7 + k)
            if nxt:
                break
        if not nxt:
            return None
        plan += nxt
    return plan


def plan_day(day, n, start=None):
    """중복 피하기까지 한 최종 배정."""
    s = parse_hm(DEFAULT_START) if start is None else start
    combo = lambda p: tuple(t for _, t in p)
    def base(d):  # 중복 비교용(그날 기본 배정)
        for salt in range(20):
            q = plan_once(d, n, parse_hm(DEFAULT_START), salt)
            if q:
                return combo(q)
    avoid = {base(day - dt.timedelta(days=k)) for k in (1, 7)}
    last = None
    for salt in range(40):
        p = plan_once(day, n, s, salt)
        if not p:
            continue
        last = p
        if combo(p) not in avoid:
            return p
    if last is None:
        sys.exit("[오류] 시각을 정하지 못했습니다. 편수나 시작 시각을 확인해 주세요.")
    return last


def fmt(t):
    return f"{t // 60:02d}:{t % 60:02d}"


def read_queue():
    if not os.path.exists(QUEUE):
        sys.exit(f"[오류] 대기열 파일이 없습니다: {QUEUE}")
    with open(QUEUE, encoding="utf-8") as f:
        return f.read().splitlines()


def write_queue(lines):
    with open(QUEUE, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main():
    ap = argparse.ArgumentParser(description="서울 글 발행 시각 정하기(rules/handoff.md 7-24)")
    ap.add_argument("--date", help="기준 날짜 YYYY-MM-DD (기본: 오늘 KST)")
    ap.add_argument("--start", help="시작 시각 HH:MM 또는 now (기본 08:30)")
    ap.add_argument("--folders", nargs="*", help="대기열에 넣을 글 폴더(쓴 순서대로)")
    ap.add_argument("-n", type=int, default=4, help="미리보기 편수(기본 4)")
    ap.add_argument("--preview", type=int, metavar="DAYS", help="앞으로 DAYS일 미리보기만 출력")
    ap.add_argument("--blog", default="seoul", choices=["seoul", "minsom"])
    ap.add_argument("--dry-run", action="store_true", help="대기열에 쓰지 않고 결과만 출력")
    a = ap.parse_args()

    now = dt.datetime.now(KST)
    try:
        day = dt.date.fromisoformat(a.date) if a.date else now.date()
    except ValueError:
        sys.exit(f"[오류] 날짜 형식이 잘못됐습니다: {a.date!r} (예: 2026-12-14)")

    start = None
    if a.start:
        start = now.hour * 60 + now.minute if a.start == "now" else parse_hm(a.start)

    if a.preview:
        if not 1 <= a.n <= 8:
            sys.exit("[오류] 편수는 1~8 사이여야 합니다.")
        print(f"날짜\t요일\t{a.n}편 시각 (시작 {fmt(start) if start is not None else DEFAULT_START})")
        for k in range(a.preview):
            d = day + dt.timedelta(days=k)
            p = plan_day(d, a.n, start)
            s = " / ".join((fmt(t) if pd == d else f"(다음날){fmt(t)}") for pd, t in p)
            print(f"{d}\t{WEEK[d.weekday()]}\t{s}")
        return

    lines = read_queue()
    folders = a.folders
    replace = False
    if not folders:
        # --start만 준 경우: 그 날짜(YYMMDD-) 폴더의 같은 블로그 줄을 다시 배정
        prefix = day.strftime("%y%m%d") + "-"
        folders = [l.split("\t")[0] for l in lines
                   if l and not l.startswith("#") and l.split("\t")[0].startswith(prefix)
                   and len(l.split("\t")) > 1 and l.split("\t")[1] == a.blog]
        replace = True
        if not folders:
            sys.exit(f"[오류] 대기열에 {prefix}로 시작하는 {a.blog} 폴더가 없습니다. --folders로 적어 주세요.")
    for f in folders:
        if not os.path.isdir(os.path.join(ROOT, f)):
            print(f"[경고] 저장소에 폴더가 없습니다: {f} (그래도 대기열에는 넣습니다)", file=sys.stderr)

    plan = plan_day(day, len(folders), start)
    # 오늘 배정이 이미 지났거나 너무 가까우면(지금 + 20분 이전) 지금 기준으로 다시
    if day == now.date():
        nowm = now.hour * 60 + now.minute
        if plan[0][0] == day and plan[0][1] < nowm + MIN_LEAD:
            plan = plan_day(day, len(folders), nowm)

    rows = [f"{f}\t{a.blog}\t{d} {fmt(t)}\t" for f, (d, t) in zip(folders, plan)]
    if replace or a.folders:
        names = set(folders)
        lines = [l for l in lines if not (l and not l.startswith("#") and l.split("\t")[0] in names)]
    lines = lines + rows

    for r in rows:
        print(r)
    print("알림용: " + " / ".join(fmt(t) if d == day else f"{d.month}/{d.day} {fmt(t)}" for d, t in plan))
    if a.dry_run:
        print("(dry-run: 대기열에 쓰지 않음)")
        return
    write_queue(lines)
    print(f"대기열에 {len(rows)}줄 기록: {QUEUE}")


if __name__ == "__main__":
    main()
