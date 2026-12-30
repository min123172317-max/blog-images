#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""공식 문서 쪽에서 문장을 찾아 형광펜을 칠한다(2026-12-31 민국 요청).

    python3 -I tools/doc_mark.py 문서.pdf 쪽 01.jpg --mark "칠할 문장을 원문 그대로" --mark "초:둘째 문장"
    옵션: --style 반듯|손|아래    --red "붉은 밑줄 칠 말"    --bar(옆 여백 막대)    --dim(나머지 흐리게)
          --zoom(칠한 곳을 아래에 크게)    --box x0,y0,x1,y1(글자가 없는 스캔 문서: 쪽 크기에 대한 0~1 비율)

문장은 띄어쓰기와 줄바꿈이 달라도 찾는다. 그 쪽에 없거나 두 군데 이상이면 멈추므로, 없는 문장은 칠할 수 없다.
색은 글자 밑으로 깔린다(곱하기). 원문 글자는 바꾸지 않는다. 색 머리말은 노: 초: 파:, 없으면 노랑.
"""
import argparse, os, random, subprocess, sys, tempfile, unicodedata
import pdfplumber
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

DPI = 250
COLOR = {"노": (255, 236, 64), "초": (178, 240, 150), "파": (170, 218, 255)}


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKC", s) if not c.isspace())


def find(page, text):
    """문장이 놓인 줄마다 (x0, 위, x1, 아래). 쪽 안에서 딱 한 번 나와야 한다."""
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
    lines = []
    for c in hits[0]:
        b = [c["x0"], c["top"], c["x1"], c["bottom"]]
        l = lines[-1] if lines else None
        if l and min(l[3], b[3]) - max(l[1], b[1]) > .5 * min(l[3] - l[1], b[3] - b[1]) and b[0] >= l[0]:
            l[:] = [min(l[0], b[0]), min(l[1], b[1]), max(l[2], b[2]), max(l[3], b[3])]
        else:
            lines.append(b)
    return lines


def stroke(d, b, col, style, rnd):
    x0, y0, x1, y1 = b
    h = y1 - y0
    if style == "아래":
        y0 += h * .52; y1 += h * .06
    else:
        y0 -= h * .06; y1 += h * .08
    x0 -= h * .12; x1 += h * .12
    if style != "손":
        return d.rectangle([x0, y0, x1, y1], fill=col)
    n = max(4, int((x1 - x0) / (h * 2)))
    tilt = rnd.uniform(-.06, .06) * h
    j = lambda k: rnd.uniform(-k, k) * h
    top = [(x0 + (x1 - x0) * i / n + (j(.12) if i in (0, n) else 0), y0 + tilt * i / n + j(.05)) for i in range(n + 1)]
    bot = [(x0 + (x1 - x0) * i / n + (j(.12) if i in (0, n) else 0), y1 + tilt * i / n + j(.05)) for i in range(n + 1)]
    d.polygon(top + bot[::-1], fill=col)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("pdf"); a.add_argument("page", type=int); a.add_argument("out")
    a.add_argument("--mark", action="append", default=[]); a.add_argument("--red", action="append", default=[])
    a.add_argument("--box", action="append", default=[])
    a.add_argument("--style", choices=["반듯", "손", "아래"], default="반듯")
    a.add_argument("--bar", action="store_true"); a.add_argument("--dim", action="store_true"); a.add_argument("--zoom", action="store_true")
    o = a.parse_args()
    if not (o.mark or o.box):
        sys.exit("--mark 나 --box 가 하나는 있어야 함")
    rnd = random.Random(o.pdf + str(o.page))
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["pdftoppm", "-r", str(DPI), "-f", str(o.page), "-l", str(o.page), "-singlefile", "-png", o.pdf, t + "/p"], check=True)
        im = Image.open(t + "/p.png").convert("RGB")
        with pdfplumber.open(o.pdf) as pdf:
            pg = pdf.pages[o.page - 1]
            s = im.width / float(pg.width)
            ox, oy = pg.bbox[0], pg.bbox[1]
            px = lambda b: [(b[0] - ox) * s, (b[1] - oy) * s, (b[2] - ox) * s, (b[3] - oy) * s]
            marks = []
            for m in o.mark:
                k, body = (m[0], m[2:]) if m[1:2] == ":" and m[0] in COLOR else ("노", m)
                marks += [(COLOR[k], px(b)) for b in find(pg, body)]
            for b in o.box:
                x = [float(v) for v in b.split(",")]
                marks.append((COLOR["노"], [x[0] * im.width, x[1] * im.height, x[2] * im.width, x[3] * im.height]))
            reds = [px(b) for r in o.red for b in find(pg, r)]
        ink = Image.new("RGB", im.size, "white")
        d = ImageDraw.Draw(ink)
        for col, b in marks:
            stroke(d, b, col, o.style, rnd)
        if o.style == "손":
            ink = ink.filter(ImageFilter.GaussianBlur(1.6))
        done = ImageChops.multiply(im, ink)
        if o.dim:
            mask = Image.new("L", im.size, 0); md = ImageDraw.Draw(mask)
            for _, b in marks:
                h = b[3] - b[1]; md.rectangle([b[0] - h * .3, b[1] - h * .2, b[2] + h * .3, b[3] + h * .2], fill=255)
            pale = Image.blend(im, Image.new("RGB", im.size, "white"), .55)
            done = Image.composite(done, pale, mask)
        d = ImageDraw.Draw(done)
        for x0, y0, x1, y1 in reds:
            d.line([x0, y1 + 5, x1, y1 + 5], fill=(214, 32, 32), width=7)
        if o.bar:
            left = min(b[0] for _, b in marks)
            for _, b in marks:
                h = b[3] - b[1]; d.rectangle([left - h * 1.75, b[1] - h * .1, left - h * 1.5, b[3] + h * .1], fill=(214, 32, 32))
        if o.zoom:
            w, pad, cuts = int(im.width * .94), int(im.width * .03), []
            for _, (x0, y0, x1, y1) in marks:  # 칠한 곳마다 앞뒤 한 줄씩 보이게
                h, cw = y1 - y0, max(im.width * .5, (x1 - x0) * 1.08)
                l = int(max(0, min(im.width - cw, (x0 + x1 - cw) / 2)))
                c = done.crop([l, int(max(0, y0 - h * 1.7)), int(min(im.width, l + cw)), int(min(im.height, y1 + h * 1.7))])
                cuts.append(c.resize((w, round(c.height * w / c.width)), Image.LANCZOS))
            both = Image.new("RGB", (im.width, im.height + sum(c.height + pad for c in cuts) + pad), "white")
            both.paste(done, (0, 0)); y = im.height
            for c in cuts:
                both.paste(c, (pad, y)); ImageDraw.Draw(both).rectangle([pad, y, pad + w, y + c.height], outline=(40, 40, 40), width=5)
                y += c.height + pad
            done = both
        done.save(t + "/m.png")
        cap = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cap.py")
        sys.exit(subprocess.run([sys.executable, "-I", cap, t + "/m.png", o.out]).returncode)


if __name__ == "__main__":
    main()
