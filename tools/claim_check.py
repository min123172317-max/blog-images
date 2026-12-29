#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""근거보다 센 말이 되기 쉬운 문장을 골라 준다(2026-12-29 민국 확정). 고치지도 막지도 않는다.

    python3 tools/claim_check.py 글폴더/원고.txt                 # 첫 검토 전: 센 말이 든 문장
    python3 tools/claim_check.py --diff 검토받은원고.txt 원고.txt   # 다시 검토할 때: 바뀐 문장과, 바뀐 숫자가 나오는 다른 문장

12-29 글 23편 가운데 22편이 첫 검토에서 걸렸고, 대부분 숫자가 아니라 말이 센 것이었다.
여기 나온 문장이 모두 틀린 것은 아니고, 안 나왔다고 안전한 것도 아니다(12-29에 걸린 문장 20개로 시험해 일부는 못 잡음). 근거.txt에서 그만큼 말할 수 있는지 보고, 아니면 범위를 좁힌다("제가 연 6건에는").
"""
import re, sys

STRONG = [
    ("전체", r"모두|모든 |전부|아무도|하나도|한 번도|어디에도|처음부터|유일|(?<![가-힣])늘 |항상|언제나"),
    ("없음", r"(?<!수 )(?<!수는 )(?<!밖에 )(?<![가-힣])없(어요|었어요|습니다|다는|는 거)|뿐이|(게|것이|건) 아니에요|그대로 (남|있|가)"),
    ("한도", r"늦어도|빨라야|빨라도|길어야|길면|순조로워도|무조건|반드시|틀림없|확실"),
    ("전망", r"속도면|속도라면|대로면|대로라면|(이어지|풀리|열리|되|끝나)면 .{0,30}(돼요|이에요|예요|빨라져요|늘어요)"),
    ("원인", r"때문이|때문에|덕분에|셈이에요|셈이죠|이유 하나|이유가 보여"),
]
HEDGE = r"추정|제 계산|것 같|걸로 보여|것으로 보여|못 찾|찾지 못|확인하지 못|몰라요"


def sentences(path):
    out = []
    for l in open(path, encoding="utf-8").read().splitlines():
        l = l.strip()
        if l and not re.match(r"#|형식:|본문 3줄 요약$|한눈에 보기$", l):
            out += [s.strip() for s in re.split(r"(?<=[가-힣][.?!])\s+", l) if s.strip()]
    return out


def numbers(s):
    return set(re.findall(r"\d+(?:[.,]\d+)*\s?(?:[A-Za-z㎡%]+|[가-힣])?", s))  # 단위까지: 9km와 9월을 가른다


def diff(old, new):
    a, b = sentences(old), sentences(new)
    changed = [s for s in b if s not in set(a)]
    gone = [s for s in a if s not in set(b)]
    moved = set().union(*map(numbers, changed)) ^ set().union(*map(numbers, gone)) if changed or gone else set()
    near = [s for s in b if s not in changed and numbers(s) & moved]
    for head, items in (("바뀌거나 새로 쓴 문장", changed), ("빠진 문장(빠진 조건이 없는지)", gone), ("바뀐 숫자가 또 나오는 문장", near)):
        print("== %s: %d개" % (head, len(items)))
        for s in items:
            print("  - " + s)


def main():
    if len(sys.argv) == 4 and sys.argv[1] == "--diff":
        return diff(sys.argv[2], sys.argv[3])
    if len(sys.argv) != 2 or sys.argv[1].startswith("-"):
        sys.exit("사용법: python3 tools/claim_check.py 원고.txt  |  --diff 검토받은원고.txt 원고.txt")
    n = 0
    for s in sentences(sys.argv[1]):
        kinds = [k for k, p in STRONG if re.search(p, s)]
        if kinds and not re.search(HEDGE, s):
            n += 1
            print("[%s] %s" % ("·".join(kinds), s))
    print("센 말이 든 문장 %d개: 근거.txt가 그만큼 말하는지 하나씩 볼 것" % n)


if __name__ == "__main__":
    main()
