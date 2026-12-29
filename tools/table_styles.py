#!/usr/bin/env python3
"""한눈에 보기·본문 표 시안 10개(2026-12-29). 민국이 고르면 그 번호를 minsom_format.py에 옮긴다.
네이버가 붙여넣기 뒤에도 남기는 것만 쓴다: 칸 배경색, 칸별 테두리, 칸 폭(%), 글자 크기·색·굵기·정렬, colspan.
네이버가 버리는 것: 칸 안쪽 여백(늘 10px), 줄 간격, 둥근 모서리, 그림자.
사용: python3 -I tools/table_styles.py 나올파일.html"""
import html
import itertools
import re
import sys

# 원고 글자 크기 -> 휴대폰 네이버가 실제로 보여 주는 크기(se.viewer.css 1.81.0에서 확인)
SHOWN = {11: 13, 13: 15, 15: 16, 16: 17, 19: 20}
TABLE_W = 320          # 폭 360px 휴대폰에서 표 폭
INK, GRAY, LINE = "#111111", "#5c6661", "#d5dbd8"


def em(t):
    return sum(1.0 if ord(c) > 0x2E80 else 0.32 if c in " .,:·" else 0.62 for c in t)


def need(t, fs):
    """글자가 한 줄에 들어가는 데 필요한 칸 폭(px)"""
    return em(t) * SHOWN[fs] + 23


def label_width(labels, fs):
    """한눈에 보기 왼쪽 칸 폭(%). 가장 긴 항목이 한 줄에 들어가게. 40%를 넘으면 None(위아래로 쌓기)"""
    w = max(need(x, fs) for x in labels) / TABLE_W * 100
    return None if w > 40 else max(24, int(w + 0.99))


def lines(t, fs, px):
    """칸 폭 px에 맞춰 띄어쓰기나 여는 괄호 앞에서만 줄을 나눈다(네이버는 한글을 단어 중간에서 끊는다)"""
    out = []
    for p in re.findall(r"\(?[^\s(]+\s*|\([^)]*\)\S*\s*|\s+", t):
        if out and need((out[-1] + p).rstrip(), fs) <= px:
            out[-1] += p
        else:
            out.append(p)
    return [x.strip() for x in out]


def col_widths(rows, fs):
    """열 폭(px, 합 320): 단어가 갈라지지 않으면서 줄 수가 가장 적은 조합"""
    cand = []
    for k in range(len(rows[0])):
        c = {}
        for w in range(50, TABLE_W, 3):
            ls = [lines(r[k], fs, w) for r in rows]
            if all(need(x, fs) <= w for l in ls for x in l):
                c.setdefault(sum(len(l) for l in ls), w)     # 같은 줄 수면 가장 좁은 폭
        cand.append(list(c.items()) or [(99, TABLE_W // len(rows[0]))])
    ok = [c for c in itertools.product(*cand) if sum(w for _, w in c) <= TABLE_W]
    if not ok:
        return [TABLE_W / len(cand)] * len(cand)
    best = min(ok, key=lambda c: (sum(n for n, _ in c), sum(w for _, w in c)))
    extra = (TABLE_W - sum(w for _, w in best)) / len(best)
    return [w + extra for _, w in best]


def is_num(t):
    return bool(t) and sum(c.isdigit() for c in t) >= 1 and all(c in "0123456789+-−.,%억만원채대분년월 " for c in t)


def td(inner, w=None, bg=None, al="left", span=1, **b):
    s = "border:0;" + "".join("border-%s:%s;" % ({"t": "top", "b": "bottom", "l": "left", "r": "right"}[k], v)
                              for k, v in b.items() if v)
    s += "text-align:%s;vertical-align:middle;padding:10px;" % al
    if w:
        s += "width:%s%%;" % w
    if bg:
        s += "background-color:%s;" % bg
    return '<td%s style="%s">%s</td>' % (' colspan="%d"' % span if span > 1 else "", s, inner)


def tx(t, fs=16, color=INK, bold=False, px=None):
    """px를 주면 그 폭에 맞춰 띄어쓰기에서 줄을 나눈다"""
    t = "<br>".join(html.escape(x) for x in lines(t, fs, px)) if px else html.escape(t)
    return '<span style="font-size:%dpx;color:%s;">%s</span>' % (fs, color, "<b>%s</b>" % t if bold else t)


def wrap(trs):
    return '<table style="border-collapse:collapse;width:100%;">' + "".join("<tr>%s</tr>" % t for t in trs) + "</table>"


# 시안마다: glance=side(옆으로)/stack(위아래), 나머지는 색과 선
STYLES = {
    1: dict(glance="side", top="2px solid #111111", bot="1px solid #111111", line=LINE, hc=INK, lc=GRAY),
    2: dict(glance="stack", line=LINE, hc=GRAY, lc=GRAY, vb=True, top="1px solid " + LINE, bot="1px solid " + LINE),
    3: dict(glance="side", hbg="#f1f3f2", lbg="#f1f3f2", line="#dfe4e1", hc=INK, lc=INK, lb=True,
            top="1px solid #b9c1bd", bot="1px solid #b9c1bd"),
    4: dict(glance="side", hbg="#26302c", hc="#ffffff", line=LINE, lc=INK, lb=True, top="2px solid #26302c",
            bot="2px solid #26302c"),
    5: dict(glance="stack", hbg="#f3ece0", hc="#6b4a26", lc="#8a5a22", lb=True, line="#e4d8c5",
            top="1px solid #cdb893", bot="1px solid #cdb893"),
    6: dict(glance="side", hc="#17694a", lc="#17694a", lb=True, line=LINE, top="2px solid #17694a",
            bot="1px solid #17694a", hline="1px solid #17694a"),
    7: dict(glance="side", zebra="#f3f5f4", hc=GRAY, lc=GRAY, line=None, hline="1px solid #111111"),
    8: dict(glance="side", ans="#eaf1f8", ansc="#123f6d", hc=GRAY, lc=GRAY, line=LINE, top="1px solid #8fa3b5",
            bot="1px solid #8fa3b5"),
    9: dict(glance="stack", tile="#f2f4f3", hc=GRAY, lc=GRAY, vb=True, line=None),
    10: dict(glance="stack", card="#e8eeeb", hc=INK, lc=INK, lb=True, line=None),
}


def glance(n, rows):
    s = STYLES[n]
    fs = 15
    w = label_width([a for a, _ in rows], fs) if s["glance"] == "side" else None
    out, last = [], len(rows) - 1
    for i, (a, b) in enumerate(rows):
        ln = "1px solid " + s["line"] if s.get("line") else None
        t = s.get("top") if i == 0 else ln
        bt = s.get("bot") if i == last else None
        if n == 10:
            out.append(td(tx(a, 15, s["lc"], True), bg=s["card"]))
            out.append(td(tx(b, 16, px=TABLE_W)))
        elif w:
            z = s["zebra"] if s.get("zebra") and i % 2 == 0 else None
            out.append(td(tx(a, fs, s["lc"], s.get("lb", False)), w, s.get("lbg") or z, t=t, b=bt)
                       + td(tx(b, 16, s.get("ansc", INK), px=TABLE_W * (100 - w) / 100), 100 - w, s.get("ans") or z, t=t, b=bt))
        else:
            if s.get("tile"):
                t, bt = ("6px solid #ffffff" if i else None), None
            out.append(td(tx(a, 13, s["lc"], s.get("lb", False)) + "<br>" + tx(b, 16, INK, s.get("vb", False), TABLE_W),
                          bg=s.get("tile"), t=t, b=bt))
    return wrap(out)


def table(n, rows):
    s, head, body = STYLES[n], rows[0], rows[1:]
    nc = len(head)
    if n == 10:    # 한 줄을 한 묶음으로: 첫 칸이 띠 제목, 나머지는 '작은 이름 + 값'
        out = []
        for r in body:
            out.append(td(tx(r[0], 15, INK, True), bg=s["card"], span=nc - 1))
            out.append("".join(td(tx(head[k], 13, GRAY) + "<br>" + tx(r[k], 16, INK, True, TABLE_W / (nc - 1)), round(100 / (nc - 1), 1))
                               for k in range(1, nc)))
        return wrap(out)
    al = ["left"] + ["right" if all(is_num(r[k]) for r in body) else "left" for k in range(1, nc)]
    ws, out = col_widths(rows, 15), []
    for i, r in enumerate(rows):
        h, end = i == 0, i == len(rows) - 1
        ln = "1px solid " + s["line"] if s.get("line") else None
        t = s.get("top") if h else (s.get("hline") if i == 1 and s.get("hline") else ln)
        if s.get("tile") and not h:
            t = "4px solid #ffffff"
        cells = []
        for k, c in enumerate(r):
            ans = s.get("ans") and k == nc - 1
            bg = s.get("hbg") if h else (s.get("zebra") if i % 2 == 0 else None)
            if s.get("tile") and not h:
                bg = s["tile"]
            if ans:
                bg = s["ans"]
            col = s["hc"] if h else INK
            if ans:
                col = s["ansc"]
            bold = (h and s["hc"] != GRAY) or (not h and (k == 0 or k == nc - 1)) or bool(ans)
            cells.append(td(tx(c, 15 if not h or s["hc"] != GRAY else 13, col, bold, ws[k]), round(ws[k] / TABLE_W * 100, 1), bg, al[k],
                            t=t, b=s.get("bot") if end else None))
        out.append("".join(cells))
    return wrap(out)


YEL, RED = "#fff3a0", "#d3222a"
INK_POINTS = {1: "형광펜 답", 2: "노란 세로선", 3: "형광펜 머리말", 4: "노란 줄", 5: "붉은 답"}


def mark(cell, color=YEL):
    """글자에만 형광펜(요약 표와 같은 방식: span 배경색)"""
    return cell.replace('<span style="', '<span style="background-color:%s;' % color, 1)


def mark_part(cell, phrase, color):
    """칸 글자 중 phrase만 형광펜. 줄이 나뉜 곳(<br>)을 걸치면 줄마다 따로 칠한다"""
    pat = "".join("(?: |<br>)" if c == " " else ("(?:<br>)?" if c == "(" else "") + re.escape(html.escape(c)) for c in phrase)
    new, cnt = re.subn(pat, lambda m: "<br>".join('<span style="background-color:%s;"><b>%s</b></span>' % (color, x)
                                                  for x in m.group(0).split("<br>")), cell, count=1)
    if not cnt:
        raise ValueError("형광펜 문구를 칸에서 못 찾음: " + phrase)
    return new


def ink_final(rows, marks, head=True):
    """먹선 1번 확정 후보(2026-12-29 민국): 본문 표는 노랑 1곳, 한눈에 보기는 노랑·초록·파랑 2~3곳.
    marks = [(줄, 칸, 문구, 색)]"""
    return ink(1, rows, (-1, -1), head, marks=marks)


def ink(n, rows, key, head=True, color=YEL, marks=()):
    """먹선 바탕 + 포인트 색 1가지(2026-12-29 민국이 먹선을 고른 뒤 2차 시안).
    head=False면 한눈에 보기. key=(줄, 칸): 그 표에서 답이 되는 칸 하나"""
    nc, fs = len(rows[0]), 15
    body = rows[1:] if head else rows
    if head:
        ws = col_widths(rows, fs)
    else:
        w = label_width([r[0] for r in rows], fs) * TABLE_W / 100
        ws = [w, TABLE_W - w]
    al = ["left"] + ["right" if head and all(is_num(r[k]) for r in body) else "left" for k in range(1, nc)]
    out = []
    for i, r in enumerate(rows):
        h, cells = head and i == 0, []
        for k, c in enumerate(r):
            hit = (i, k) == key
            size = 16 if not head and k else fs
            bold = h or hit or (head and k == 0) or (n == 4 and i == key[0]) or (n == 3 and not head and k == 0)
            col = GRAY if not head and k == 0 and n != 3 and not (n == 4 and i == key[0]) else INK
            if n == 5 and hit:
                col = RED
            x = tx(c, size, col, bold, ws[k])
            if (n == 1 and hit) or (n == 3 and (h or (not head and k == 0))):
                x = mark(x, color)
            for a, b, phrase, c2 in marks:
                if (a, b) == (i, k):
                    x = mark_part(x, phrase, c2)
            cells.append(td(x, round(ws[k] / TABLE_W * 100, 1), "#fff9d1" if n == 4 and i == key[0] else None, al[k],
                            t="2px solid #111111" if i == 0 else "1px solid #111111" if head and i == 1 else "1px solid " + LINE,
                            b="1px solid #111111" if i == len(rows) - 1 else None,
                            r="3px solid #ffe04a" if n == 2 and k == 0 else None))
        out.append("".join(cells))
    return wrap(out)


if __name__ == "__main__":
    import json
    data = json.load(sys.stdin)
    if "keys" in data:    # 먹선 2차 시안
        g, ts, ks = data["glance"], data["tables"], data["keys"]
        cs = [YEL, YEL, "#dcf5c4"]    # 형광펜은 본문처럼 노랑·초록을 번갈아
        print(json.dumps({n: [ink(n, g, tuple(ks[0]), False)] + [ink(n, t, tuple(ks[j + 1]), True, cs[j + 1] if n == 1 else YEL)
                                                                for j, t in enumerate(ts)] for n in INK_POINTS}, ensure_ascii=False))
        sys.exit()
    print(json.dumps({n: [glance(n, data["glance"])] + [table(n, t) for t in data["tables"]] for n in STYLES}, ensure_ascii=False))
