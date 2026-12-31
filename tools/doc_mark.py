#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""공식 문서 쪽에서 문장을 찾아 형광펜을 칠한다(2026-12-31 민국 확정, 쓰는 법은 rules/renewal.md '본문 사진').

    python3 -I tools/doc_mark.py 문서.pdf 쪽 01.jpg --mark "칠할 문장을 원문 그대로"
    한 곳                 → 노랑 하나
    같은 이야기 두세 곳   → 모두 노랑 + 가장 중요한 말 하나에 --red "그 말"
    서로 다른 항목 두세 곳 → --mark "노:…" --mark "초:…" --mark "파:…" (색마다 하나, 붉은 밑줄 없음)
    그 밖: --zoom(작은 표: 칠한 곳을 아래에 크게)  --cut 위,아래(담당자 이름·전화 줄 빼기, 0~1 비율)  --crop x0,y0,x1,y1(한 장에 두 쪽인 문서)
           --box "노:x0,y0,x1,y1"(스캔 문서나 화면 캡처 그림: 0~1 비율, 칠한 뒤 꼭 열어 볼 것)
           --none "이유"(지도·조감도처럼 칠할 문장이 없는 쪽)

문장은 띄어쓰기와 줄바꿈이 달라도 찾는다. 그 쪽에 없거나 두 군데 이상이면 멈추므로, 없는 문장은 칠할 수 없다.
색은 글자 밑으로 깔리고 원문 글자는 바꾸지 않는다. 그림 끝에 남기는 DOCMARK 표시를 gate.py가 본다.
"""
import argparse, json, os, random, subprocess, sys, tempfile, unicodedata
from PIL import Image, ImageChops, ImageDraw, ImageFilter

DPI = 250
KEY = b"DOCMARK:"
COLOR = {"노": (255, 236, 64), "초": (178, 240, 150), "파": (170, 218, 255)}


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKC", s) if not c.isspace())


def find(page, text):
    """문장의 글자들. 쪽 안에서 딱 한 번 나와야 한다."""
    want, hits = norm(text), []
    if len(want) < 2:
        sys.exit("칠할 말이 너무 짧음: " + text)
    orders = [page.chars, [c for w in page.extract_words(return_chars=True, use_text_flow=False) for c in w["chars"]]]
    for chars in orders:
        seq = [(n, c) for c in chars for n in norm(c["text"])]
        whole, at = "".join(n for n, _ in seq), -1
        while (at := whole.find(want, at + 1)) >= 0:
            hits.append([c for _, c in seq[at:at + len(want)]])
        if hits:
            break
    if not hits:
        sys.exit("이 쪽에 없는 문장: " + text)
    if len(hits) > 1:
        sys.exit(f"{len(hits)}군데 나옴. 앞뒤 말을 더 붙일 것: {text}")
    return hits[0]


def inside(chars, text):
    """칠한 글자들 가운데 text에 해당하는 글자들(없으면 빈 목록)."""
    seq = [(n, c) for i, c in enumerate(chars) if not i or c is not chars[i - 1] for n in norm(c["text"])]
    at = "".join(n for n, _ in seq).find(norm(text))
    return [c for _, c in seq[at:at + len(norm(text))]] if at >= 0 else []


def rows(chars):
    """글자들이 놓인 줄마다 (x0, 위, x1, 아래)."""
    lines = []
    for c in chars:
        b = [c["x0"], c["top"], c["x1"], c["bottom"]]
        l = lines[-1] if lines else None
        if l and min(l[3], b[3]) - max(l[1], b[1]) > .5 * min(l[3] - l[1], b[3] - b[1]) and b[0] >= l[0]:
            l[:] = [min(l[0], b[0]), min(l[1], b[1]), max(l[2], b[2]), max(l[3], b[3])]
        else:
            lines.append(b)
    return lines


def stroke(d, b, col, rnd):
    """손으로 그은 듯 끝과 두께가 조금씩 흔들리는 한 줄."""
    x0, y0, x1, y1 = b
    h = y1 - y0
    x0 -= h * .12; x1 += h * .12; y0 -= h * .06; y1 += h * .08
    n = max(4, int((x1 - x0) / (h * 2)))
    tilt = rnd.uniform(-.06, .06) * h
    j = lambda k: rnd.uniform(-k, k) * h
    edge = lambda y: [(x0 + (x1 - x0) * i / n + (j(.12) if i in (0, n) else 0), y + tilt * i / n + j(.05)) for i in range(n + 1)]
    d.polygon(edge(y0) + edge(y1)[::-1], fill=col)


def split(m):
    return (m[0], m[2:].strip()) if m[1:2] == ":" and m[0] in COLOR else ("노", m)


def ratios(v, n):
    x = [float(k) for k in v.split(",")]
    if len(x) != n or min(x) < 0 or max(x) > 1:
        sys.exit("0~1 사이 숫자 %d개여야 함: %s" % (n, v))
    return x


def rule(keys, red):
    """색 쓰는 법(2026-12-31 민국 확정)."""
    kinds = set(keys)
    if len(keys) > 3:
        return "칠한 곳은 세 곳까지"
    if len(kinds) == 1:
        if kinds != {"노"}:
            return "한 가지 색이면 노랑"
        if len(keys) > 1 and not red:
            return "노랑이 두 곳 이상이면 가장 중요한 말 하나에 --red (서로 다른 항목이면 노: 초: 파:로 나눌 것)"
    elif len(kinds) < len(keys):
        return "색을 나눌 때는 색마다 한 곳"
    elif red:
        return "색을 나눈 쪽에는 붉은 밑줄을 넣지 않음"


def main():
    a = argparse.ArgumentParser()
    a.add_argument("doc"); a.add_argument("page", type=int); a.add_argument("out")
    a.add_argument("--mark", action="append", default=[]); a.add_argument("--box", action="append", default=[])
    a.add_argument("--red"); a.add_argument("--none"); a.add_argument("--zoom", action="store_true")
    a.add_argument("--cut", action="append", default=[]); a.add_argument("--crop")
    o = a.parse_args()
    todo = [split(m) for m in o.mark] + [split(m) for m in o.box]
    if bool(todo) == bool(o.none):
        sys.exit("--mark(또는 --box)나 --none 가운데 하나를 쓸 것")
    bad = todo and rule([k for k, _ in todo], o.red)
    if bad:
        sys.exit("멈춤: " + bad)
    rnd = random.Random(os.path.basename(o.doc) + str(o.page))
    with tempfile.TemporaryDirectory() as t:
        is_pdf = open(o.doc, "rb").read(5) == b"%PDF-"
        marks, reds = [], []
        if is_pdf:
            subprocess.run(["pdftoppm", "-r", str(DPI), "-f", str(o.page), "-l", str(o.page), "-singlefile", "-png", o.doc, t + "/p"], check=True)
            im = Image.open(t + "/p.png").convert("RGB")
            import pdfplumber
            with pdfplumber.open(o.doc) as pdf:
                pg = pdf.pages[o.page - 1]
                s, (ox, oy) = im.width / float(pg.width), pg.bbox[:2]
                px = lambda b: [(b[0] - ox) * s, (b[1] - oy) * s, (b[2] - ox) * s, (b[3] - oy) * s]
                for k, body in todo[:len(o.mark)]:
                    chars = find(pg, body)
                    marks += [(COLOR[k], px(b)) for b in rows(chars)]
                    if o.red and not reds:
                        reds = [px(b) for b in rows(inside(chars, o.red))]
        elif o.mark:
            sys.exit("그림 파일은 글자를 찾을 수 없음: --box로 자리를 정할 것")
        else:
            im = Image.open(o.doc).convert("RGB")
        for k, body in todo[len(o.mark):]:
            x = ratios(body, 4)
            marks.append((COLOR[k], [x[0] * im.width, x[1] * im.height, x[2] * im.width, x[3] * im.height]))
        if o.red and not reds:
            sys.exit("붉은 밑줄 칠 말이 칠한 문장 안에 없음: " + o.red)
        if len(marks) > 6:
            sys.exit("멈춤: 모두 %d줄이라 너무 많음. 답이 되는 말만 짧게 고를 것" % len(marks))
        ink = Image.new("RGB", im.size, "white")
        d = ImageDraw.Draw(ink)
        for col, b in marks:
            stroke(d, b, col, rnd)
        done = ImageChops.multiply(im, ink.filter(ImageFilter.GaussianBlur(1.6)))
        d = ImageDraw.Draw(done)
        for x0, y0, x1, y1 in reds:
            d.line([x0, y1 + 5, x1, y1 + 5], fill=(214, 32, 32), width=7)
        w, pad, cuts = int(im.width * .94), int(im.width * .03), []
        if o.zoom:
            for _, (x0, y0, x1, y1) in marks:  # 칠한 곳마다 앞뒤 한 줄씩 보이게
                h, cw = y1 - y0, max(im.width * .5, (x1 - x0) * 1.08)
                l = int(max(0, min(im.width - cw, (x0 + x1 - cw) / 2)))
                c = done.crop([l, int(max(0, y0 - h * 1.7)), int(min(im.width, l + cw)), int(min(im.height, y1 + h * 1.7))])
                cuts.append(c.resize((w, round(c.height * w / c.width)), Image.LANCZOS))
        for v in sorted(o.cut, reverse=True):  # 아래쪽 띠부터 빼야 위쪽 자리가 안 밀린다
            y0, y1 = (int(k * im.height) for k in ratios(v, 2))
            low = done.crop((0, y1, done.width, done.height))
            done.paste(low, (0, y0)); done = done.crop((0, 0, done.width, y0 + low.height))
        if o.crop:
            x = ratios(o.crop, 4)
            done = done.crop((int(x[0] * done.width), int(x[1] * done.height), int(x[2] * done.width), int(x[3] * done.height)))
        if cuts:
            cuts = [c.resize((int(done.width * .94), round(c.height * done.width * .94 / c.width)), Image.LANCZOS) for c in cuts]
            w, pad = cuts[0].width, int(done.width * .03)
            both = Image.new("RGB", (done.width, done.height + sum(c.height + pad for c in cuts) + pad), "white")
            both.paste(done, (0, 0)); y = done.height
            for c in cuts:
                both.paste(c, (pad, y)); ImageDraw.Draw(both).rectangle([pad, y, pad + w, y + c.height], outline=(40, 40, 40), width=5)
                y += c.height + pad
            done = both
        done.save(t + "/m.png")
        cap = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cap.py")
        if subprocess.run([sys.executable, "-I", cap, t + "/m.png", o.out]).returncode:
            sys.exit(1)
    rec = {"none": o.none} if o.none else {"marks": todo, "red": o.red}
    with open(o.out, "ab") as f:
        f.write(KEY + json.dumps(rec, ensure_ascii=False).encode())


def record(path):
    """그림 끝에 남긴 표시. 없으면 None (gate.py가 씀)."""
    raw = open(path, "rb").read()
    at = raw.rfind(KEY)
    return json.loads(raw[at + len(KEY):]) if at >= 0 else None


if __name__ == "__main__":
    main()
