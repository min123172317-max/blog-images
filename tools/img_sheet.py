#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""사진 확인판 만들기 (2026-12-11, rules/image.md 4-8 ⑤)

글 폴더의 사진을 본문 순서대로 번호·소제목과 함께 한 장(세로로 긴 JPEG)에 모읍니다.
민국이 휴대폰 채팅에서 이 한 장만 보고 "3번 바꿔줘"라고 고르게 하려는 것입니다(서식 페이지 대신).

실행(저장소 맨 위에서):
    python3 -I tools/img_sheet.py 261211-폴더이름        # → 261211-폴더이름/_확인판.jpg
지시.txt의 '사진:' 줄 순서·위치로 번호와 소제목을 붙입니다. 지시.txt가 없으면 파일 이름 순서입니다.
_확인판.jpg는 확인용이라 본문(index.html)에는 들어가지 않습니다.
"""
import os
import re
import sys

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit("Pillow가 없습니다: pip install pillow 후 다시 실행")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import minsom_format as mf  # 같은 폴더의 서식 도구로 원고를 읽음

W = 1080          # 확인판 폭
THUMB_W = 1000    # 사진 폭(작은 원본은 키우지 않음)
FONT_PATHS = ["/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf",
              "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
              "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
              "/usr/share/fonts/noto-cjk/NotoSansCJK-Bold.ttc",
              "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"]


def font(size):
    for p in FONT_PATHS:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    try:  # 위 경로에 없으면 한글 글꼴을 fc-list로 찾음
        import subprocess
        out = subprocess.run(["fc-list", ":lang=ko", "file"], capture_output=True, text=True, timeout=10).stdout
        for line in out.splitlines():
            f = line.split(":")[0].strip()
            if f.endswith((".ttf", ".ttc", ".otf")):
                return ImageFont.truetype(f, size)
    except Exception:
        pass
    return ImageFont.load_default()


def where_label(ms, where):
    """사진 위치 → '서문' 또는 '소제목 N. 이름'"""
    blocks = [ms["intro"]] + [s["paras"] for s in ms["sections"]]
    m = re.fullmatch(r"(\d+)-(\d+)", where)
    if m:
        b = int(m.group(1))
    else:
        hits = [k for k, paras in enumerate(blocks) if any(where in t for t in paras)]
        b = hits[0] if hits else -1
    if b == 0:
        return "서문"
    if 0 < b <= len(ms["sections"]):
        return ms["sections"][b - 1]["title"][:30]
    return "(위치 못 찾음)"


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    folder = sys.argv[1].strip("/")
    if not os.path.isdir(folder):
        sys.exit("폴더가 없습니다: " + folder)
    items = []  # (번호 글자, 파일, 설명)
    spec_p, ms_p = os.path.join(folder, "지시.txt"), os.path.join(folder, "원고.txt")
    if os.path.exists(spec_p) and os.path.exists(ms_p):
        spec = mf.parse_spec(open(spec_p, encoding="utf-8").read())
        ms = mf.parse_manuscript(open(ms_p, encoding="utf-8").read())
        n = 0
        for f, where, src in spec["photos"]:
            name = f.split("/")[-1]
            if name.startswith("00."):
                no = "0 썸네일"
            else:
                n += 1
                no = str(n)
            items.append((no, os.path.join(folder, name), where_label(ms, where) + ("  |  " + src if src else "")))
    else:
        fs = sorted(x for x in os.listdir(folder) if re.fullmatch(r"\d{2}[a-z]?\.jpg", x))
        items = [("0 썸네일" if x.startswith("00.") else str(k), os.path.join(folder, x), x) for k, x in enumerate(fs)]
    if not items:
        sys.exit("사진이 없습니다: " + folder)

    f_no, f_tx = font(44), font(26)
    tiles = []
    for no, path, desc in items:
        if not os.path.exists(path):
            print("확인 필요 - 파일 없음: " + path)
            continue
        im = Image.open(path)
        if im.mode in ("RGBA", "LA", "P"):  # 투명 PNG는 흰 배경에 합성
            im = im.convert("RGBA")
            bg = Image.new("RGB", im.size, "white")
            bg.paste(im, mask=im.split()[-1])
            im = bg
        im = im.convert("RGB")
        if im.width > THUMB_W:
            im = im.resize((THUMB_W, int(im.height * THUMB_W / im.width)))
        head = 70
        t = Image.new("RGB", (W, head + im.height + 30), "white")
        d = ImageDraw.Draw(t)
        d.rectangle([0, 0, W, head - 8], fill="#222")
        d.text((20, 8), no, font=f_no, fill="#ffd400")
        d.text((40 + d.textlength(no, font=f_no), 22), desc[:46], font=f_tx, fill="white")
        t.paste(im, ((W - im.width) // 2, head))
        tiles.append(t)
    H = sum(t.height for t in tiles)
    sheet = Image.new("RGB", (W, H), "white")
    y = 0
    for t in tiles:
        sheet.paste(t, (0, y))
        y += t.height
    out = os.path.join(folder, "_확인판.jpg")
    sheet.save(out, "JPEG", quality=70)
    print("완료: %s (사진 %d장, %dx%d)" % (out, len(tiles), W, H))


if __name__ == "__main__":
    main()
