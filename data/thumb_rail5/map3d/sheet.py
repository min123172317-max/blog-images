#!/usr/bin/env python3
"""make.js --all 임시폴더 결과로 보여 줄 그림을 만든다: python3 -I sheet.py 임시폴더 나갈폴더"""
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]
G = {'m': ['all', 'dongtan', 'suwon', 'ggsouth'], 's': ['seoul', 'gtxd', 'southwest', 'northeast', 'gtxe']}
f = ImageFont.load_default(size=58); C, T, P = 520, 78, 24
A = Image.new('RGB', (2 * C + 3 * P, 5 * (C + T) + P), '#fff'); d = ImageDraw.Draw(A)
for j, (g, hero) in enumerate([('m', 'dongtan'), ('s', 'gtxd')]):
    for n in range(1, 6):
        op = lambda k: Image.open(f'{src}/{g}{n}-{k}.jpg')
        b = op(hero); b.save(f'{out}/{g}{n}.jpg', quality=88, optimize=True)
        ks = G[g]; s = Image.new('RGB', (len(ks) * 416 - 16, 400), '#fff')
        for i, k in enumerate(ks): s.paste(op(k).resize((400, 400), Image.LANCZOS), (i * 416, 0))
        s.save(f'{out}/{g}{n}-all.jpg', quality=85, optimize=True)
        num = n + 5 * j; x, y = P + j * (C + P), (n - 1) * (C + T)
        d.text((x + C // 2, y + T // 2 + 4), str(num), font=f, fill='#111', anchor='mm', stroke_width=2, stroke_fill='#111')
        A.paste(b.resize((C, C), Image.LANCZOS), (x, y + T))
A.save(f'{out}/한장.jpg', quality=88, optimize=True)
