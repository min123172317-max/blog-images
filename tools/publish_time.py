#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
서울 글 발행 시각 '랜덤 규칙성' 정하기 (rules/handoff.md 7-24, 2026-12-13)

왜: 매일 같은 시각이나 늘 같은 분에 올라가면 예약 발행 티가 납니다.
    그래서 사람이 그날그날 고른 것처럼 보이는 시각을 날짜마다 다르게 정합니다.

규칙(민국 확정 2026-12-13: 사람들이 그나마 글을 읽는 출근·퇴근 시간에 꼭 올림):
  - 슬롯: 출근 07:00~08:50 / 점심 11:30~12:50 / 오후 14:30~16:00 / 퇴근 17:40~19:20 / 밤 21:00~22:30.
    4편 = 출근·점심·퇴근·밤, 5편 = 전부, 6편 = 출근이나 퇴근에 한 편 더(100분 이상 띄움). 덜 끝난 날은
    3편 = 출근·퇴근·밤, 2편 = 출근·퇴근, 1편 = 출근.
  - 분은 00·10·20·30·40·50만 씁니다. 날마다 '하루 유형'을 먼저 정합니다:
      전부 정각(23일 중 이틀, 약 9%) / 첫 편만 정각(약 33%) / 섞임(나머지, 정각이 조금 더 잘 나옴).
  - 주기 23일: 날짜 순번 % 23을 시드로 써서 23일마다 같은 패턴이 돌아옵니다(7의 배수가 아니라 요일과 안 맞물림).
    같은 날은 몇 번 다시 돌려도 결과가 같습니다.
  - 바로 전날, 지난주 같은 요일과 시각 조합이 똑같으면 다시 뽑습니다.
  - 새벽 작업이 06:20을 넘겨 끝나면 '지금 + 20분' 뒤 슬롯만 씁니다. 다 지난 슬롯의 글은 다음 날로 넘깁니다.
  - 민국이 늦게 일어나 출근 시각이 이미 지난 뒤 단축어를 누르면, 휴대폰 쪽(naver_paste.js v40)이
    그 글을 '지금 + 20~40분'으로 미뤄 예약합니다(버리지 않음).

실행 방법:
  # 앞으로 14일 미리보기(대기열은 건드리지 않음)
  python3 tools/publish_time.py --preview 14
  # 새벽 작업: 오늘(KST) 글 폴더를 대기열에 넣기
  python3 tools/publish_time.py --folders 261214-aaa 261214-bbb 261214-ccc 261214-ddd
  # 시각을 다시 정하고 싶은 날: 오늘 날짜 폴더의 서울 줄을 '9시 + 20분' 뒤 슬롯으로 다시 배정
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

# 시간대 슬롯(민국 확정 2026-12-13: 사람들이 글을 그나마 읽는 출근·퇴근 시간이 핵심)
#   슬롯끼리는 끝~다음 시작이 100분 이상 떨어지게 잡음 → 어느 조합이든 최소 100분 간격이 자동으로 지켜짐
SLOTS = {
    "출근": (7 * 60, 8 * 60 + 50),          # 07:00~08:50
    "점심": (11 * 60 + 30, 12 * 60 + 50),   # 11:30~12:50
    "오후": (14 * 60 + 30, 16 * 60),        # 14:30~16:00 (5편 이상일 때만)
    "퇴근": (17 * 60 + 40, 19 * 60 + 20),   # 17:40~19:20
    "밤":   (21 * 60, 22 * 60 + 30),        # 21:00~22:30
}
ORDER = ["출근", "점심", "오후", "퇴근", "밤"]
PICK = {  # 편수별 슬롯(출근·퇴근은 늘 넣음)
    1: ["출근"], 2: ["출근", "퇴근"], 3: ["출근", "퇴근", "밤"],
    4: ["출근", "점심", "퇴근", "밤"], 5: ORDER,
}
DAY_END = 22 * 60 + 30     # 22:30까지만
MIN_LEAD = 20              # --start 뒤 최소 20분(네이버 예약은 누른 시각 + 15분 넘게 뒤)
GAP_FLOOR = 100            # 같은 날 글 사이 최소 100분(6편 날 민국 확정)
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


def slots_for(n, r):
    """편수 → [(슬롯 이름, 시작, 끝)] 시간순. 6편 이상은 출근·퇴근 중 하나에 2편(100분 이상 띄움)."""
    names = PICK.get(min(n, 5), ORDER)
    out = [(k, *SLOTS[k]) for k in names]
    if n >= 6:
        # 6편 이상: 날마다 출근 또는 퇴근에 한 편 더(같은 시간대 두 편은 100분 이상 띄움)
        if r.random() < 0.5:
            out = [x for x in out if x[0] != "출근"] + [("출근1", 6 * 60 + 20, 6 * 60 + 50), ("출근2", 8 * 60, 8 * 60 + 50)]
        else:
            out = [x for x in out if x[0] not in ("퇴근", "밤")] + [
                ("퇴근1", 17 * 60 + 30, 18 * 60), ("퇴근2", 19 * 60 + 10, 19 * 60 + 40), ("밤", 21 * 60 + 20, DAY_END)]
    out.sort(key=lambda x: x[1])
    return out


def plan_once(day, n, start=None, salt=0):
    """하루 배정 한 번. 반환: [(날짜, 분)] n개, 실패하면 None."""
    r = rng_for(day, n, start, salt)
    idx = (day - EPOCH).days % CYCLE
    kind = "all00" if idx in ALL00_DAYS else ("first00" if r.random() < 0.33 else "mix")
    lo = None if start is None else ceil10(start + MIN_LEAD)
    if lo is None:
        sl = slots_for(n, r)
    else:
        # 시작 시각을 준 날: 아직 안 지난 슬롯 중 고름(출근·퇴근·밤·점심·오후 순으로 우선)
        live = [k for k in ORDER if SLOTS[k][1] >= lo]
        pref = [k for k in ["출근", "퇴근", "밤", "점심", "오후"] if k in live][:n]
        sl = sorted([(k, *SLOTS[k]) for k in pref], key=lambda x: x[1])

    out, carry = [], 0
    for i, (name, a, b) in enumerate(sl):
        if lo is not None:
            a = max(a, lo)
        if out:
            a = max(a, out[-1] + GAP_FLOOR)
        a, b = ceil10(a), min(b, DAY_END)
        if a > b:  # 이미 지난 슬롯 → 다음 날로
            carry += 1
            continue
        if kind == "all00" or (kind == "first00" and not out):
            hours = [h for h in range(a, b + 1, 10) if h % 60 == 0]
            t = r.choice(hours) if hours else r.randrange(a, b + 1, 10)
        else:
            cand = list(range(a, b + 1, 10))
            # 정각이 조금 더 잘 나오게(정각 칸 가중치 1.3배)
            t = r.choices(cand, weights=[1.3 if c % 60 == 0 else 1 for c in cand])[0]
        out.append(t)

    if kind != "all00" and len(out) > 1 and len({t % 60 for t in out}) == 1:
        return None  # 전부 정각인 날이 아닌데 우연히 분이 다 같으면 다시 뽑음
    plan = [(day, t) for t in out]
    carry += n - len(out) - carry  # 시작 시각 뒤 슬롯이 모자라 못 넣은 편
    if carry:  # 남은 편은 다음 날 출근 슬롯부터
        nxt = None
        for k in range(20):
            nxt = plan_once(day + dt.timedelta(days=1), carry, None, salt + 7 + k)
            if nxt:
                break
        if not nxt:
            return None
        plan += nxt
    return plan


def plan_day(day, n, start=None):
    """중복 피하기까지 한 최종 배정."""
    combo = lambda p: tuple(t for _, t in p)
    def base(d):  # 중복 비교용(그날 기본 배정)
        for salt in range(20):
            q = plan_once(d, n, None, salt)
            if q:
                return combo(q)
    avoid = {base(day - dt.timedelta(days=k)) for k in (1, 7)}
    last = None
    for salt in range(40):
        p = plan_once(day, n, start, salt)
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
    ap.add_argument("--start", help="이 시각 + 20분 뒤 슬롯만 씀, HH:MM 또는 now (기본: 슬롯 그대로)")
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
        print(f"날짜\t요일\t{a.n}편 시각 (시작 {fmt(start) if start is not None else '슬롯 그대로'})")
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

    if day == now.date() and start is None and now.hour * 60 + now.minute + MIN_LEAD > SLOTS["출근"][0] - 40:
        # 새벽 작업이 06:20을 넘겨 끝난 날: 지금 + 20분 뒤 슬롯만 씀(첫 편이 이미 지난 시각이 되지 않게)
        start = now.hour * 60 + now.minute
    plan = plan_day(day, len(folders), start)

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
