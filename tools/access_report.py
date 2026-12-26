#!/usr/bin/env python3
"""막힌 사이트 열어 보기 시험 집계 (2026-12-26). 뮤즈·피클이 data/access/muse.tsv·pickle.tsv에 쌓은 결과를 목록.tsv 번호와 맞춘다.

  python3 -I tools/access_report.py          빠진 번호, 안정·불안정·막힘 수
  python3 -I tools/access_report.py --save   data/access/결과.md로 남김(안정된 곳 = 고정 출처)

결과 줄: 시각 / 번호 / 결과(열림·부분·막힘) / 연 방법 / 최신 글 제목 / 날짜 / 첨부(열림·막힘·없음) / 오류 문구
'열림'은 최신 글 제목과 날짜를 적은 것만 센다(첫 화면만 뜬 것은 부분). 5번 이상 열어 4번 넘게(80%) 열리면 안정.
"""
import csv, os, sys

D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "access")
COLS = ["시각", "번호", "결과", "연 방법", "최신 글 제목", "날짜", "첨부", "오류 문구"]


def rows(name):
    p = os.path.join(D, name)
    if not os.path.exists(p):
        return []
    with open(p, encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE))


def main():
    sites = rows("목록.tsv")
    out = ["# 막힌 사이트 열어 보기 결과 (tools/access_report.py가 만듦, 손으로 고치지 않음)", ""]
    best = {}
    for who, f in (("뮤즈", "muse.tsv"), ("피클", "pickle.tsv")):
        got, bad = {}, 0
        for r in rows(f):
            ok = r.get("결과") == "열림" and (r.get("최신 글 제목") or "").strip() and (r.get("날짜") or "").strip()
            bad += r.get("결과") == "열림" and not ok
            got.setdefault((r.get("번호") or "").strip(), []).append((bool(ok), r))
        left = [s["번호"] for s in sites if s["번호"] not in got]
        out.append("- %s: %d곳 중 %d곳 열어 봄, 남은 번호: %s%s" % (who, len(sites), len(sites) - len(left), ", ".join(left[:40]) or "없음",
                   " …외 %d곳" % (len(left) - 40) if len(left) > 40 else ""))
        if bad:
            out.append("  - 제목·날짜 없이 '열림'이라고 적어 부분으로 센 줄: %d개" % bad)
        for num, tries in got.items():
            n, k = len(tries), sum(t[0] for t in tries)
            state = "안정" if n >= 5 and k * 5 >= n * 4 else "시험 중" if k else "막힘"
            how = next((t[1].get("연 방법") for t in reversed(tries) if t[0]), "")
            best.setdefault(num, []).append((state, who, k, n, how))
    for state in ("안정", "시험 중", "막힘"):
        out += ["", "## " + state]
        for s in sites:
            b = best.get(s["번호"], [])
            top = next((x for x in ("안정", "시험 중", "막힘") if any(y[0] == x for y in b)), None)
            if top == state:
                out.append("- %s %s | %s | %s" % (s["번호"], s["이름"], s["주소"],
                           ", ".join("%s %d/%d%s" % (w, k, n, "(%s)" % h if h else "") for _, w, k, n, h in b)))
    text = "\n".join(out) + "\n"
    print(text)
    if "--save" in sys.argv:
        with open(os.path.join(D, "결과.md"), "w", encoding="utf8") as f:
            f.write(text)


if __name__ == "__main__":
    main()
