#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""AI 티로 읽히는 버릇을 세어 리뉴얼 견본과 견준다(오픈소스 im-not-ai의 신호, MIT). 고치지도 막지도 않는다.

    python3 tools/ai_tell.py 글폴더/원고.txt

- 견본보다 많은 항목만 줄을 보여 준다. 고칠지는 글쓴이가 판단한다.
- 사실·숫자·날짜·이름은 이 결과 때문에 바꾸지 않는다.
- im-not-ai의 '100자 넘는 문장 늘리기'는 휴대폰에서 읽기 어려워져 넣지 않았다.
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIG = [
    ("대구(A가 아니라 B)", r"(이|가|은|는|것이|게) 아니라|아니라,|(인가|일까),? .{1,20}(인가|일까)"),
    ("연결어미 뒤 쉼표", r"[가-힣](고|며|지만|면서|아서|어서|는데),"),
    ("'~적' 겹침", r"[가-힣]{1,4}적(인|으로)? [가-힣]"),
]


def sents(t):
    out = []
    for l in t.splitlines():
        l = l.strip()
        if re.search(r"[.?!]$", l) and not re.match(r"^(출처|자료|\||#|http)", l):
            out += [s.strip() for s in re.split(r"(?<=[가-힣][.?!])\s+", l) if s.strip()]
    return out


def measure(path):
    s = sents(open(path, encoding="utf-8").read())
    n = max(1, sum(map(len, s)))
    hit = {k: [x for x in s if re.search(p, x)] for k, p in SIG}
    r = {k: 1000 * sum(len(re.findall(p, x)) for x in s) / n for k, p in SIG}
    best, run = [], []
    for x in s:  # 같은 세 글자로 끝나는 문장이 이어진 가장 긴 구간
        e = re.sub(r"[^가-힣]", "", x)[-3:]
        run = run + [x] if run and re.sub(r"[^가-힣]", "", run[-1])[-3:] == e else [x]
        best = max(best, run, key=len)
    k = "같은 끝맺음 연속"
    hit[k], r[k] = best, float(len(best))
    return r, hit, len(s)


def main():
    if len(sys.argv) != 2:
        sys.exit("사용법: python3 tools/ai_tell.py 글폴더/원고.txt")
    base = [measure(p)[0] for p in sorted(glob.glob(os.path.join(ROOT, "examples", "리뉴얼*.원고.txt")))]
    r, hit, n = measure(sys.argv[1])
    if n < 5:
        sys.exit("문장을 %d개밖에 못 읽었습니다. 원고.txt가 맞는지 보세요." % n)
    over = 0
    for k in r:
        top = max(b[k] for b in base)
        f = r[k] > top * 1.1  # 견본과 비슷하면 넘어감
        over += f
        print("%s %s: %.1f (견본 최고 %.1f)" % ("▲" if f else " ", k, r[k], top))
        if f:
            for x in hit[k][:4]:
                print("     - " + x[:70])
    print("견본보다 많은 버릇 %d가지. 참고용이며 통과·멈춤과 관계없습니다." % over)


if __name__ == "__main__":
    main()
