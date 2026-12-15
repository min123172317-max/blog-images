#!/usr/bin/env python3
"""홈판 체류 추적 (2026-12-15). 피클이 매일 쌓는 data/pickle_topics/feed_log.tsv를 읽어
글마다 '며칠째 떠 있나·하루에 몇 명 늘었나'를 계산하고, 주제키별 포화도를 냅니다.

feed_log.tsv 칸(탭 구분, 첫 줄 머리글):
관측일시  주소  주제키  원제목  게시일  노출칸  노출순서  읽은수
예: 2026-12-16 04:10  https://...  동탄역_환승센터  (원제목)  2026-12-15  머니스토리  4  5069

판정(가장 최근 관측일 기준, 잠정 1,500/700/300 — 2026-12-23 7일 분포로 확정):
  새로뜸 = 오늘 처음 보임
  상승   = 하루 증가 1,500명 이상이고 전날 증가보다 큼  → 바로 쓰기
  지속   = 3일 이상 보였고 하루 증가 700명 이상         → 검색형·정리형으로 쓰기
  보통   = 그 밖
  식음   = 하루 증가 300명 미만                          → 버림
  빠짐   = 직전 관측일에는 있었는데 오늘 없음
사용: python3 tools/feed_track.py [feed_log.tsv 경로] [--all]
"""
import csv, sys
from collections import defaultdict
from datetime import datetime

path = next((a for a in sys.argv[1:] if not a.startswith("--")), "data/pickle_topics/feed_log.tsv")
show_all = "--all" in sys.argv

def num(s):
    s = (s or "").replace(",", "").strip()
    return int(s) if s.isdigit() else None

rows = []
with open(path, encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter="\t"):
        try:
            t = datetime.strptime(r["관측일시"].strip()[:16], "%Y-%m-%d %H:%M")
        except (ValueError, KeyError):
            continue
        rows.append((t, r))
if not rows:
    sys.exit("관측 기록이 없습니다: " + path)

by_url = defaultdict(list)
for t, r in rows:
    by_url[r["주소"].strip() or r["원제목"].strip()].append((t, r))
days = sorted({t.date() for t, _ in rows})
today = days[-1]
prev_day = days[-2] if len(days) > 1 else None

out = []
for url, obs in by_url.items():
    obs.sort(key=lambda x: x[0])
    seen_days = sorted({t.date() for t, _ in obs})
    last_t, last = obs[-1]
    key, title = last.get("주제키", "").strip(), last.get("원제목", "").strip()
    if last_t.date() != today:
        if prev_day and last_t.date() == prev_day:
            out.append((key, title, len(seen_days), num(last.get("읽은수")), None, "빠짐", last.get("노출순서", "")))
        continue
    reads = [(t, num(r.get("읽은수"))) for t, r in obs if num(r.get("읽은수")) is not None]
    gain = prev_gain = None
    if len(reads) >= 2:
        (t1, a), (t2, b) = reads[-2], reads[-1]
        h = (t2 - t1).total_seconds() / 3600
        if h > 0:
            gain = round((b - a) * 24 / h)
    if len(reads) >= 3:
        (t0, a0), (t1, a1) = reads[-3], reads[-2]
        h = (t1 - t0).total_seconds() / 3600
        if h > 0:
            prev_gain = round((a1 - a0) * 24 / h)
    if len(seen_days) == 1:
        state = "새로뜸"
    elif gain is None:
        state = "보통"
    elif gain < 300:
        state = "식음"
    elif gain >= 1500 and (prev_gain is None or gain > prev_gain):
        state = "상승"
    elif len(seen_days) >= 3 and gain >= 700:
        state = "지속"
    else:
        state = "보통"
    out.append((key, title, len(seen_days), reads[-1][1] if reads else None, gain, state, last.get("노출순서", "")))

order = {"상승": 0, "새로뜸": 1, "지속": 2, "보통": 3, "식음": 4, "빠짐": 5}
out.sort(key=lambda x: (order[x[5]], -(x[4] or 0)))
print(f"# 홈판 체류 추적 — 기준일 {today} (관측일 {len(days)}일, 글 {len(by_url)}개)")
print("판정\t떠있는일수\t하루증가\t읽은수\t노출순서\t주제키\t원제목")
for key, title, d, reads, gain, state, pos in out:
    if not show_all and state in ("식음", "빠짐", "보통"):
        continue
    print(f"{state}\t{d}일\t{'' if gain is None else f'{gain:+,}'}\t{'' if reads is None else f'{reads:,}'}\t{pos}\t{key}\t{title[:40]}")

agg = defaultdict(lambda: [0, 0, 0])
for key, title, d, reads, gain, state, pos in out:
    if state == "빠짐" or not key:
        continue
    a = agg[key]; a[0] += 1; a[1] += gain or 0; a[2] = max(a[2], d)
print("\n# 주제키별 포화도 (오늘 떠 있는 글 수: 1~2 빈자리 / 3~4 보통 / 5 이상 포화)")
print("주제키\t글수\t포화도\t하루증가합\t최장일수")
for key, (n, g, d) in sorted(agg.items(), key=lambda x: -x[1][1]):
    sat = "빈자리" if n <= 2 else ("보통" if n <= 4 else "포화")
    print(f"{key}\t{n}\t{sat}\t{g:+,}\t{d}일")
