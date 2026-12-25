#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""고시 도면(그림)의 정비구역 테두리를 실제 좌표로 옮긴다 (2026-12-25, map_thumb.js의 zones 재료)

순서:
  1. 구역 가운데 좌표를 찾고 바탕 지도를 뽑는다:  node tools/map_thumb.js --ref 위도,경도 15.6 ref.jpg
  2. 고시 도면 그림과 ref.jpg를 열어, 양쪽에 다 보이는 교차로 5곳 이상을 짝짓는다(구역 둘레에 고르게).
  3. 도면의 구역 테두리 꺾이는 점을 차례로 적는다. 구역에서 빠진 땅(존치·학교 등)은 돌아서 적는다.
  4. 아래 입력.json을 쓰고 실행한다. 확인.jpg에서 테두리가 큰길에 맞는지 눈으로 본다.

입력.json:
  {"name":"성수4지구", "src":"성동구 고시 제2026-147호 정비구역 결정도(2026.11.)", "area_m2":89850,
   "ref":"ref.json", "ref_image":"ref.jpg",
   "polygon":[[480,42],[655,98]],                    도면 그림의 픽셀
   "pairs":[[[175,240],[123,275]]]}                  [도면 픽셀, ref.jpg 픽셀]

실행: python3 tools/map_zone.py 입력.json 구역.json 확인.jpg
면적이 고시와 5% 넘게 다르거나 교차로가 평균 20m 넘게 어긋나면 멈춘다. 이때 짝을 다시 찍고,
그래도 안 맞으면 테두리를 그리지 않고 조감도를 썸네일로 쓴다.
"""
import json, math, os, sys
from PIL import Image, ImageDraw


def main():
    if len(sys.argv) != 4:
        sys.exit("실행: python3 tools/map_zone.py 입력.json 구역.json 확인.jpg")
    c = json.load(open(sys.argv[1], encoding="utf-8"))
    here = os.path.dirname(os.path.abspath(sys.argv[1]))
    pairs, poly = c["pairs"], c["polygon"]
    if len(pairs) < 5:
        sys.exit("멈춤: 교차로 짝이 5곳보다 적음")
    ref = json.load(open(os.path.join(here, c["ref"])))
    (w, s), (e, n) = ref["bounds"]
    size = ref["size"]
    mpp = (e - w) * 111320 * math.cos(math.radians((s + n) / 2)) / size
    # 도면 → ref 픽셀 닮음변환(확대·회전·이동)의 최소제곱 해. 복소수 q = a*p + b
    P = [complex(*p) for p, _ in pairs]
    Q = [complex(*q) for _, q in pairs]
    mp, mq = sum(P) / len(P), sum(Q) / len(Q)
    a = sum((q - mq) * (p - mp).conjugate() for p, q in zip(P, Q)) / sum(abs(p - mp) ** 2 for p in P)
    b = mq - a * mp
    err = [abs(a * p + b - q) * mpp for p, q in zip(P, Q)]
    T = [a * complex(*p) + b for p in poly]
    area = abs(sum((T[i - 1].conjugate() * T[i]).imag for i in range(len(T)))) / 2 * mpp ** 2
    diff = area / c["area_m2"] - 1
    print("교차로 어긋남(m): " + " ".join("%.0f" % x for x in err) + " / 평균 %.0f" % (sum(err) / len(err)))
    print("면적 %d㎡, 고시 %d㎡, 차이 %+.1f%%" % (area, c["area_m2"], diff * 100))
    im = Image.open(os.path.join(here, c["ref_image"])).convert("RGB")
    d = ImageDraw.Draw(im)
    d.line([(t.real, t.imag) for t in T + T[:1]], fill=(230, 0, 120), width=5)
    for p, q in zip(P, Q):
        t = a * p + b
        d.ellipse((q.real - 6, q.imag - 6, q.real + 6, q.imag + 6), outline=(0, 90, 255), width=3)
        d.line((q.real, q.imag, t.real, t.imag), fill=(0, 90, 255), width=3)
    im.save(sys.argv[3])
    if abs(diff) > 0.05 or sum(err) / len(err) > 20:
        sys.exit("멈춤: 고시 도면과 맞지 않음. 확인 그림을 보고 짝을 다시 찍을 것")
    path = [[round(n - t.imag / size * (n - s), 6), round(w + t.real / size * (e - w), 6)] for t in T]
    json.dump({"name": c["name"], "src": c["src"], "area_m2": c["area_m2"], "path": path},
              open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
    print("만듦: " + sys.argv[2])


if __name__ == "__main__":
    main()
