#!/usr/bin/env python3
"""시안 40장(make.js --all 임시폴더)으로 보여 줄 그림을 만든다: python3 -I sheet.py 임시폴더 나갈폴더
01.jpg~10.jpg(동탄 크게), 01-4.jpg~(4편에 넣은 모습), 한장.jpg(10개 모음)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]
RG = ['all', 'dongtan', 'suwon', 'ggsouth']
op = lambda n, r: Image.open('%s/%02d-%s.jpg' % (src, n, r))
C, G, T = 520, 24, 76
A = Image.new('RGB', (2 * C + 3 * G, 5 * (C + T) + G), '#fff'); d = ImageDraw.Draw(A)
f = ImageFont.load_default(size=60)
for n in range(1, 11):
    b = op(n, 'dongtan'); b.save('%s/%02d.jpg' % (out, n), quality=86, optimize=True)
    s = Image.new('RGB', (4 * 400 + 3 * 16, 400), '#fff')
    for i, r in enumerate(RG): s.paste(op(n, r).resize((400, 400), Image.LANCZOS), (i * 416, 0))
    s.save('%s/%02d-4.jpg' % (out, n), quality=84, optimize=True)
    x, y = G + (n - 1) % 2 * (C + G), (n - 1) // 2 * (C + T)
    d.text((x + C // 2, y + T // 2 + 4), str(n), font=f, fill='#111', anchor='mm', stroke_width=2, stroke_fill='#111')
    A.paste(b.resize((C, C), Image.LANCZOS), (x, y + T))
A.save(out + '/한장.jpg', quality=88, optimize=True)
