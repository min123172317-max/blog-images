#!/usr/bin/env python3
"""발행한 지 일주일 지난 글 폴더의 사진(jpg)을 같은 이름으로 줄입니다(2026-12-30 민국 확정).

네이버 글이 이 사진 주소를 그대로 불러오므로 이름을 바꾸거나 지우지 않습니다. 원본은 git 기록에 남습니다.
한 번 줄인 사진에는 표시(JPEG 설명 칸)를 남겨 다시 줄이지 않습니다. 연말결산 글(-ye01 등)은 뺍니다.
쓰기: python3 tools/shrink_photos.py          → 줄일 양만 봄
      python3 tools/shrink_photos.py --write  → 실제로 줄임
"""
import datetime as dt, glob, io, os, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
MARK, W, Q = b"shrunk-1", 860, 72

def go(f):
    raw = open(f, "rb").read()
    im = Image.open(io.BytesIO(raw))
    if im.format != "JPEG" or im.info.get("comment") == MARK:
        return f, len(raw), None
    w, h = im.size
    cap = W if w <= 1200 else 1080  # 넓은 지도·표는 글자가 작아 덜 줄임
    icc = im.info.get("icc_profile")
    from PIL import ImageOps
    x = ImageOps.exif_transpose(im).convert("RGB")
    if x.width > cap:
        x = x.resize((cap, round(x.height * cap / x.width)), Image.LANCZOS)
    b = io.BytesIO()
    x.save(b, "JPEG", quality=Q, optimize=True, progressive=True, comment=MARK, **({"icc_profile": icc} if icc else {}))
    n = b.getvalue()
    return f, len(raw), n if len(n) < len(raw) * 0.9 else None

def main():
    kst = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date()
    last = (kst - dt.timedelta(days=7)).strftime("%y%m%d")
    F = [f for f in sorted(glob.glob("[0-9]*-*/*.jpg")) if re.match(r"\d{6}-", f) and f[:6] <= last and not re.match(r"\d{6}-ye\d", f)]
    write = "--write" in sys.argv; a = b = n = 0
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as e:
        for f, old, new in e.map(go, F, chunksize=8):
            a += old; b += len(new) if new else old; n += bool(new)
            if write and new:
                with open(f, "wb") as o: o.write(new)
    print(f"{last}까지 사진 {len(F)}장 가운데 {n}장: {a/1e6:.0f}MB -> {b/1e6:.0f}MB" + ("" if write else " (아직 안 줄임)"))
if __name__ == "__main__": main()
