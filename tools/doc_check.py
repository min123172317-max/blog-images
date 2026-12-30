#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""공식 문서를 정말 열어 읽었는지 원문과 맞대어 본다(2026-12-31 민국 요청).

    python3 -I tools/doc_check.py --skim 문서.pdf --words 유통3,장지동   # 읽기 전: 쪽별 첫 줄, 찾는 말이 나온 쪽, 놓치기 쉬운 조건 줄
    python3 -I tools/doc_check.py --new 글폴더                          # 문서확인.txt 빈 틀
    python3 -I tools/doc_check.py 글폴더                                # 옮긴 문장이 그 쪽에 정말 있는지 대조하고 도장(대조:)을 찍음

문서확인.txt에 원문을 글자 그대로 옮겨 적으면, 도구가 문서 파일을 열어 그 쪽에 그 문장이 있는지 찾는다.
검색 요약이나 기사만 보고는 통과할 수 없다. 도장 뒤에 내용을 고치면 gate.py가 멈추므로 다시 돌린다.
문서 파일은 저장소에 올리지 않는다(크기). 대조는 문서를 받아 둔 방에서 한다. 양식은 rules/research.md '문서 확인'.
"""
import argparse, datetime, hashlib, html, os, re, subprocess, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = "문서확인.txt"
LONG = 20      # 이보다 긴 문서를 일부만 읽었으면 '찾은말'이 있어야 함
MANY = 40      # 찾은말이 이보다 많은 쪽에 나오면 모두 읽으라고 하지 않음
COND = r"다만|(?<![가-힣])단[,:]? |단서|제외|한하여|한정|부칙|경과조치|변경될 수|바뀔 수|추후|미정|조건|협의|않을 수|아니하|기준일"
ATTACH = r"붙임|별첨|별표|첨부|참고자료"
TEMPLATE = """문서: 이름(기관, 날짜) | 주소
파일: /tmp/문서.pdf
읽은쪽: 전체
찾은말:
원문: 1쪽 | 글의 핵심 숫자·결론이 적힌 문장을 글자 그대로
조건: 1쪽 | '다만·제외·예정·부칙·각주'처럼 답을 좁히는 문장을 글자 그대로
붙임: 봄 | 무엇을 봤는지

새로: 1쪽 | 원문 그대로 | 그래서 알게 된 것 한 문장 | 소제목 4
새로: 1쪽 | 원문 그대로 | 그래서 알게 된 것 한 문장 | 소제목 5
견줌: 지난 문서 이름, 쪽 | 무엇이 달라졌나
"""


def norm(s):
    s = unicodedata.normalize("NFKC", s)
    s = re.sub(r"(?<=\d)\s*\.\s*(?=\d)", ".", re.sub(r"(?<=\d),(?=\d)", "", s))
    return re.sub(r"[^가-힣一-鿿A-Za-z0-9.%]|(?<!\d)\.|\.(?!\d)", "", s).lower()


def load(path):
    """쪽마다 글자 목록들(뽑는 방식별)과, 쪽 구분이 있는 문서인지."""
    pages, paged = extract(path)
    if not paged and len(norm(pages[0][0])) < 100:
        raise ValueError("문서가 비었거나 오류 화면임(다시 받을 것): " + path)
    return pages, paged


def extract(path):
    ext = os.path.splitext(path)[1].lower()
    if open(path, "rb").read(5) == b"%PDF-":
        ways = []
        for opt in ([], ["-layout"]):
            r = subprocess.run(["pdftotext", "-enc", "UTF-8"] + opt + [path, "-"], capture_output=True, timeout=300)
            if r.returncode:
                raise ValueError("PDF를 읽지 못함: " + r.stderr.decode("utf-8", "ignore")[:120])
            ways.append(r.stdout.decode("utf-8", "ignore").split("\f")[:-1])
        return [list(x) for x in zip(*ways)], True
    if ext in (".hwp", ".hwpx"):
        r = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools", "doc_text.py"), path], capture_output=True, text=True, timeout=400)
        if r.returncode:
            raise ValueError("한글 문서를 읽지 못함: " + (r.stderr or r.stdout)[-120:])
        return [[r.stdout]], False
    raw = open(path, "rb").read()
    try:
        t = raw.decode("utf-8")
    except UnicodeDecodeError:
        t = raw.decode("cp949", "ignore")
    if ext in (".html", ".htm", ".jsp", ".do") or re.search(r"<(html|body|div)\b", t[:3000], re.I):
        t = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", t)))
    return [[t]], False


def page_set(s, n):
    """'전체' 또는 '1-7, 36' → 쪽 번호 모음. 못 읽으면 None."""
    if s.strip().startswith("전체"):
        return set(range(1, n + 1))
    out = set()
    for a, b in re.findall(r"(\d+)(?:\s*[-~]\s*(\d+))?", s):
        out |= set(range(int(a), int(b or a) + 1))
    return out or None


def parse(text):
    docs, rest, cur = [], {"새로": [], "견줌": [], "못 엶": [], "예외": []}, None
    for l in text.splitlines():
        m = re.match(r"(문서|파일|읽은쪽|찾은말|원문|조건|붙임|새로|견줌|못 엶|예외):\s*(.*)$", l.strip())
        if not m:
            continue
        k, v = m.group(1), m.group(2).strip()
        if k == "문서":
            cur = {"문서": v, "원문": [], "조건": [], "새로": []}
            docs.append(cur)
        elif k == "새로" and cur is not None:
            cur["새로"].append(v)
            rest["새로"].append(v)
        elif k in rest:
            rest[k].append(v)
        elif cur is not None:
            cur[k] = cur[k] + [v] if k in ("원문", "조건") else v
    return docs, rest


def stamp(text):
    keep = [l.strip() for l in text.splitlines() if l.strip() and not re.match(r"(대조|파일):", l.strip())]
    return hashlib.sha1("\n".join(keep).encode("utf-8")).hexdigest()[:16]


def cells(v):
    return [c.strip() for c in v.split("|")]


def look(doc, i):
    """문서 하나를 대조한다. (문제, 참고, 도장 줄, 일치한 줄 수)"""
    bad, info, tag = [], [], "문서 %d" % i
    if not doc["원문"]:
        bad.append(tag + ": '원문:' 줄이 없음")
    if not doc["조건"]:
        bad.append(tag + ": '조건:' 줄이 없음(답을 좁히는 문장. 정말 없으면 '조건: 없음 | 어디까지 봤는지')")
    if not doc.get("붙임"):
        bad.append(tag + ": '붙임:' 줄이 없음(봄 / 없음 / 못 엶과 이유)")
    path = os.path.expanduser(doc.get("파일", ""))
    if not path or path.startswith("없음"):
        info.append(tag + ": 파일이 없어 대조하지 못함. 사실 담당이 주소를 직접 열어 볼 것")
        return bad, info, "대조: [%d] 파일 없음, 대조 못 함" % i, 0
    if not os.path.isfile(path):
        return bad + [tag + ": 파일이 없음 " + path], info, "", 0
    try:
        pages, paged = load(path)
    except (ValueError, subprocess.TimeoutExpired) as e:
        return bad + [tag + ": " + str(e)], info, "", 0
    n, flat = len(pages), [[norm(w) for w in p] for p in pages]
    read = page_set(doc.get("읽은쪽", ""), n) if paged else {1}
    if read is None:
        return bad + [tag + ": '읽은쪽:'이 비어 있음(전체 또는 1-7, 36)"], info, "", 0
    if max(read) > n:
        bad.append(tag + ": 이 문서는 모두 %d쪽인데 읽은쪽에 %d쪽이 있음" % (n, max(read)))
    words = [w.strip() for w in doc.get("찾은말", "").split(",") if w.strip()]
    if paged and n > LONG and len(read) < n and not words:
        bad.append(tag + ": %d쪽 가운데 일부만 읽었으면 '찾은말:'을 적을 것(그 말이 나온 쪽을 빠뜨렸는지 봄)" % n)
    for w in words if paged else []:
        hit = [k + 1 for k, p in enumerate(flat) if any(norm(w) in q for q in p)]
        miss = [k for k in hit if k not in read]
        if not hit:
            info.append(tag + ": '%s'이(가) 문서에 한 번도 안 나옴(그림 쪽일 수 있음)" % w)
        elif miss:
            (info if len(hit) > MANY else bad).append(tag + ": '%s'이(가) 나오는 %s쪽을 안 읽음" % (w, ", ".join(map(str, miss[:12])) + (" 등 %d개" % len(miss) if len(miss) > 12 else "")))
    ok = eye = 0
    for kind in ("원문", "조건", "새로"):
        for v in doc[kind]:
            c = cells(v)
            if kind == "조건" and c[0].startswith("없음"):
                if len(c) < 2 or not c[1]:
                    bad.append(tag + ": '조건: 없음'이면 어디까지 봤는지 적을 것")
                found = [(k, l.strip()) for k in sorted(read) if k <= n for l in pages[k - 1][0].splitlines() if re.search(COND, l) and len(l.strip()) > 8]
                if found:
                    info.append(tag + ": 조건이 없다고 했지만 이런 줄이 있음 → " + " / ".join("%d쪽 %s" % (k, l[:50]) for k, l in found[:3]))
                continue
            m = re.match(r"(?:PDF\s*)?(\d+)\s*쪽", c[0])
            if len(c) < 2 or (paged and not m):
                bad.append(tag + ": '%s: 쪽 | 원문 그대로' 꼴이 아님: %s" % (kind, v[:40]))
                continue
            q, k = norm(c[1].strip("\"'“”‘’")), int(m.group(1)) if paged else 1
            if len(q) < 8:
                bad.append(tag + ": 옮긴 문장이 너무 짧음(8자 이상): " + c[1])
            elif k < 1 or k > n:
                bad.append(tag + ": %d쪽이 없음(모두 %d쪽)" % (k, n))
            elif k not in read:
                bad.append(tag + ": %d쪽에서 옮겼는데 읽은쪽에 없음" % k)
            elif any(q in p for p in flat[k - 1]):
                ok += 1
            elif max(len(p) for p in flat[k - 1]) < 30:
                eye += 1
                info.append(tag + ": %d쪽은 글자를 뽑을 수 없는 그림 쪽. 사실 담당이 눈으로 볼 것: %s" % (k, c[1][:40]))
            else:
                at = [j + 1 for j, p in enumerate(flat) if any(q in x for x in p)]
                bad.append(tag + ": %s에 이 문장이 없음%s: %s" % ("%d쪽" % k if paged else "문서", "(%d쪽에 있음)" % at[0] if at else "", c[1][:60]))
    sha = hashlib.sha1(open(path, "rb").read()).hexdigest()[:10]
    line = "대조: [%d] %s, 원문과 같은 문장 %d줄%s, 파일 %s" % (i, "모두 %d쪽 가운데 %d쪽 읽음" % (n, len(read)) if paged else "쪽 구분 없는 문서", ok, ", 눈으로 볼 그림 쪽 %d줄" % eye if eye else "", sha)
    return bad, info, line, ok


def shape(text, insight):
    """파일을 열지 않고도 볼 수 있는 문제. insight = 물음 지도의 인사이트 소제목 번호"""
    docs, rest = parse(text)
    if any(x and not x.startswith("(") for x in rest["예외"]):
        return []
    bad = []
    if not docs:
        bad.append("'문서:'가 하나도 없음(공식 문서가 정말 없는 글이면 '예외: 이유')")
    at = set()
    for v in rest["새로"]:
        c = cells(v)
        if len(c) < 4 or not c[2] or c[2].startswith("그래서 알게 된 것"):
            bad.append("'새로: 쪽 | 원문 | 알게 된 것 | 소제목 N' 꼴이 아님: " + v[:40])
        else:
            at |= {int(x) for x in re.findall(r"\d+", c[3])}
    if len(rest["새로"]) < 2:
        bad.append("'새로:'가 %d줄(2줄 이상): 문서에서 직접 찾은 것이 모자람" % len(rest["새로"]))
    for x in sorted(set(insight) - at):
        bad.append("인사이트 소제목 %d의 근거가 된 문서 쪽이 '새로:'에 없음" % x)
    if not any(len(cells(v)) > 1 and cells(v)[1] for v in rest["견줌"]):
        bad.append("'견줌:' 줄이 없음(지난 계획·고시와 달라진 것. 첫 문서면 '견줌: 없음 | 이유')")
    return bad


def file_problems(text, title, insight):
    """gate.py가 부른다. (멈춤, 참고)"""
    docs, rest = parse(text)
    excuse = [x for x in rest["예외"] if x and not x.startswith("(")]
    claim = re.search(r"(문서|고시문?|공고|공시|지침서|예산서|계획서?|보고서|회의록|통계|자료|서류|장부|표)\S{0,3}\s?(직접 |다시 )?(확인|펴|열어|세어|뜯어|읽어)", title)
    mark = re.search(r"^대조: 통과 \| 원문 (\d+)줄 \| .*\| (\w+)$", text, re.M)
    if excuse:
        return (["제목이 문서를 확인했다고 하는데 문서확인.txt는 '예외'임: 제목을 고칠 것"] if claim else []), ["공식 문서 없이 쓴 글: " + excuse[0]]
    bad = shape(text, insight)
    if not mark:
        bad.append("문서확인.txt에 대조 도장이 없음: python3 -I tools/doc_check.py 글폴더")
    elif mark.group(2) != stamp(text):
        bad.append("문서확인.txt를 대조한 뒤에 고침: doc_check.py를 다시 돌릴 것")
    info = ["문서 " + l[4:] for l in text.splitlines() if re.match(r"대조: \[\d+\] .*(대조 못 함|눈으로)", l)]
    info += ["못 연 문서: " + v for v in rest["못 엶"]]
    return bad, info


def skim(path, words):
    pages, paged = load(path)
    print("모두 %d쪽" % len(pages) if paged else "쪽 구분 없는 문서(%d자)" % len(pages[0][0]))
    blank = [k + 1 for k, p in enumerate(pages) if len(norm(p[0])) < 30]
    if paged:
        print("\n== 쪽마다 첫 줄")
        for k, p in enumerate(pages, 1):
            first = next((l.strip() for l in p[0].splitlines() if len(norm(l)) > 3), "(글자 없음: 그림 쪽)")
            print("%d쪽 숫자 %d개 | %s" % (k, len(re.findall(r"\d[\d,.]*", p[0])), first[:60]))
    for w in words:
        hit = [(k, l.strip()) for k, p in enumerate(pages, 1) for l in p[0].splitlines() if norm(w) and norm(w) in norm(l)]
        print("\n== '%s' %d줄 (%s쪽)" % (w, len(hit), ", ".join(map(str, sorted({k for k, _ in hit})))))
        for k, l in hit[:25]:
            print("%d쪽 | %s" % (k, l[:110]))
    for head, pat, top in (("놓치기 쉬운 조건·예외", COND, 45), ("따로 열어야 할 붙임·별표", ATTACH, 15)):
        hit = [(k, l.strip()) for k, p in enumerate(pages, 1) for l in p[0].splitlines() if re.search(pat, l) and len(l.strip()) > 6]
        total, per = len(hit), {}
        if total > top:  # 긴 문서는 한 쪽에서 2줄씩만 보여 앞쪽에 몰리지 않게
            hit = [x for x in hit if per.setdefault(x[0], []).append(1) or len(per[x[0]]) <= 2]
        print("\n== %s %d줄%s" % (head, total, "(쪽마다 2줄씩 앞 %d줄만)" % min(top, len(hit)) if total > top else ""))
        for k, l in hit[:top]:
            print("%d쪽 | %s" % (k, l[:110]))
    if paged and blank:
        print("\n== 글자를 못 뽑은 쪽(그림으로 열어 볼 것): " + ", ".join(map(str, blank[:40])))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("target")
    p.add_argument("--skim", action="store_true")
    p.add_argument("--words", default="")
    p.add_argument("--new", action="store_true")
    a = p.parse_args()
    if a.skim:
        try:
            return skim(a.target, [w.strip() for w in a.words.split(",") if w.strip()])
        except (ValueError, OSError) as e:
            sys.exit(str(e))
    d = a.target if os.path.isdir(a.target) else os.path.join(ROOT, a.target)
    f = os.path.join(d, NAME)
    if a.new:
        if os.path.exists(f):
            sys.exit("이미 있습니다: " + f)
        os.makedirs(d, exist_ok=True)
        open(f, "w", encoding="utf-8").write(TEMPLATE)
        return print("만들었습니다: " + f)
    if not os.path.exists(f):
        sys.exit("멈춤: %s 없음(--new로 빈 틀을 만듦)" % f)
    text = "\n".join(l for l in open(f, encoding="utf-8").read().splitlines() if not l.startswith("대조:")).rstrip() + "\n"
    docs, rest = parse(text)
    if any(x and not x.startswith("(") for x in rest["예외"]):
        return print("예외로 적힌 글: 대조하지 않음(" + rest["예외"][0] + ")")
    bad, info, lines, total = [], [], [], 0
    for i, doc in enumerate(docs, 1):
        b, n, line, ok = look(doc, i)
        bad += b
        info += n
        total += ok
        lines.append(line)
        if line:
            print(line[4:] + " · " + doc["문서"][:60])
    bad += shape(text, [])
    if docs and not total and not bad:
        bad.append("원문과 맞춰 본 문장이 하나도 없음: 문서 파일을 받아 '파일:'에 적을 것(끝내 못 받으면 '예외: 이유')")
    if not bad:
        lines.append("대조: 통과 | 원문 %d줄 | %s | %s" % (total, datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime("%Y-%m-%d %H:%M"), stamp(text)))
        text += "\n" + "\n".join(lines) + "\n"
    open(f, "w", encoding="utf-8").write(text)
    for x in info:
        print("참고 - " + x)
    for x in bad:
        print("멈춤 - " + x)
    if bad:
        sys.exit("멈춤 %d건: 도장을 찍지 않음" % len(bad))
    print("대조 통과: 원문과 같은 문장 %d줄" % total)


if __name__ == "__main__":
    main()
