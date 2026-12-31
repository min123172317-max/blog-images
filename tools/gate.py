#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""올리기 전 관문: 꼭 지켜야 하는 것만 코드로 막는다(2026-12-24 v4).

    python3 tools/gate.py 글폴더                 # 사진·서식까지 끝난 글
    python3 tools/gate.py --text drafts/글폴더   # 원고 단계(1·2·6·7번만)
    python3 tools/gate.py --review drafts/글폴더 0 0 3 0   # 사실 검토자가 직접 기록(남은 틀린 문장, 남은 센 문장, 새로 알게 된 것, 놓친 것 수) → 검토.txt

막는 것(하나라도 걸리면 끝 줄 '멈춤', 종료 코드 1):
  1. 뼈대: 제목, 요약(민솜 '본문 3줄 요약' 3줄 / 서울 '한눈에 보기' 5줄, 리뉴얼은 6줄까지), 소제목 2개 이상
  1-1. 12월 28일부터 만든 글은 원고 둘째 줄 '형식: 리뉴얼'(민국이 옛 모양을 시켰을 때만 '형식: 기존', 허브글 제외)
  2. 글쓴이 신상으로 읽힐 표현(직업·사는 곳·현장 방문·매수 시점)
  3. 사진: 지시.txt의 사진마다 출처와 파일이 있음, 폴더의 사진이 모두 쓰임, 00.jpg 있음
  3-0. 민솜 글에 검은 지도 썸네일이 있으면 멈춤(서울 전용)
  3-1. 지도 썸네일(지도.json): 제목 숫자와 구역 이름이 원고에 있음, 00.jpg가 지금 지도.json으로 만든 것임, 출처에 OpenStreetMap
  3-2. 민솜 썸네일(썸네일.json): 그림에 쓴 금액이 원고에 있음, 00.jpg가 지금 설정으로 만든 것임, 출처가 맞음, 서울 글이면 멈춤
  3-3. 문서 사진 형광펜(1월 1일 글부터, 2026-12-31 민국 확정): 출처에 'N쪽'이 있는 본문 사진은 doc_mark.py로 칠한 것, 출처에 '형광펜은 글쓴이 표시'
  4. 사진 겹침: tools/img_dup.py에 '멈춤'이 없음
  5. 서식: index.html이 지금 원고·지시로 만든 것과 같음
  5-1. 형광펜: 서문·소제목의 모든 문단에 1개 이상(표·링크 줄 제외. 2026-12-25 민국 확정, 민국이 직접 말하기 전에는 빼거나 느슨하게 하지 않음)
  5-2. 먹선 표(12월 29일 글부터): 본문 표마다 노랑 1곳, '한눈에 보기' 노랑·초록·파랑 1곳씩, 항목 5글자 안(두 줄 항목은 1개까지), 칸 글자가 휴대폰 폭에 들어감
  6. 근거.txt에 '사실 | 문서 | 쪽·주소' 줄이 3줄 이상
  7. 태그: 있고, 한글·영문·숫자만(네이버가 '-'·'·'를 거부)
  8. 독립 검토: 틀린 문장 0·센 문장 0·새로 알게 된 것 2개 이상, 검토 뒤 원고의 숫자가 안 바뀜(12-28 민국 확정, 12-29에 점수를 목록으로 바꿈. 옛 점수 기록은 총점 10·'사실' 2점으로 봄. 허브글 제외)
  9. 물음 지도(12월 30일 글부터, 2026-12-29 민국 확정): 물음지도.txt에 관련 키워드 10개 이상, 물음마다 답할 곳, 물음 소제목 3개쯤, 인사이트 소제목 1~2개
  10. 문서 확인(1월 1일 글부터, 2026-12-31 민국 요청): 문서확인.txt에 원문과 맞대어 본 도장(tools/doc_check.py), 문서에서 새로 찾은 것 2줄 이상, 인사이트 소제목마다 근거가 된 쪽, 사실 담당이 문서에서 찾은 '놓친 것' 0
문체·길이의 좋고 나쁨은 여기서 보지 않는다(rules/rubric.md로 검토 에이전트가 봄).
"""
import hashlib, json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import minsom_format as mf  # noqa: E402
import ask_map  # noqa: E402
import doc_check  # noqa: E402
import doc_mark  # noqa: E402

PERSONAL = [
    (r"(제가|저는|저희가?|우리 ?가족이?) (사는|살고 있는|거주하는)", "사는 곳"),
    (r"(저희|우리|제) ?(집|아파트|단지|동네) ?(앞|근처|옆|에서|은|는|도)", "사는 곳"),
    (r"(제|저희) (직장|회사|근무지)|제가 (일하는|근무하는|다니는)|현직(에| )|업계에서 일", "직업"),
    (r"직접 (가 ?봤|가 ?보니|다녀왔|찾아가|둘러봤|걸어 ?봤)|임장을? (다녀|가 ?봤)|현장에 (가|나가) ?(봤|보니)", "현장 방문"),
    (r"제가 (매수|분양받|청약|산 |샀|계약)|(매수|입주)했을 때|저도 .{0,10}(매수했|샀습니다|분양받았)", "매수 시점"),
]


def conf_key(conf):
    """map_thumb.js가 그림 끝에 붙이는 표시. 제목·좌표가 바뀌면 달라진다."""
    named = [x for k in ("points", "marks", "zones") for x in conf.get(k, [])]
    pts = [x["at"] for x in named if "at" in x] + [q for x in conf.get("lines", []) + conf.get("zones", []) for q in x["path"]]
    s = "|".join([conf["tag"], conf["title"], conf["sub"], conf.get("note", "")] + [x["name"] for x in named]
                 + [x["status"] for x in conf.get("lines", [])] + ["%.5f,%.5f" % tuple(q) for q in pts])
    return b"MAPKEY:" + hashlib.sha1(s.encode("utf-8")).hexdigest().encode()


def thumb_key(folder):
    """minsom_thumb.js가 그림 끝에 붙이는 표시. 설정이나 실거래 자료가 바뀌면 달라진다."""
    raw = open(os.path.join(folder, "썸네일.json"), "rb").read()
    deals = json.loads(raw).get("deals")
    if deals:
        raw += open(os.path.join(folder, deals), "rb").read()
    return b"MTKEY:" + hashlib.sha1(raw).hexdigest().encode()


def review_keys(text):
    """채점한 원고의 표시: (숫자만, 글자 전체)."""
    h = lambda s: hashlib.sha1(s.encode("utf-8")).hexdigest()[:16]
    return h("|".join(re.findall(r"\d+(?:[.,]\d+)*", text))), h(re.sub(r"\s", "", text))


def write_review(args):
    old = len(args) == 3 and re.fullmatch(r"\d|1[0-2]", args[1]) and re.fullmatch(r"[0-2]", args[2])  # 12-29 전 방식(총점, 사실)
    if not old and not (len(args) in (4, 5) and all(re.fullmatch(r"\d{1,2}", a) for a in args[1:])):
        sys.exit("사용법: python3 tools/gate.py --review 글폴더 남은틀린문장수 남은센문장수 새로알게된것수 놓친것수")
    fdir = args[0] if os.path.isdir(args[0]) else os.path.join(ROOT, args[0])
    nums, whole = review_keys(open(os.path.join(fdir, "원고.txt"), encoding="utf-8").read())
    with open(os.path.join(fdir, "검토.txt"), "w", encoding="utf-8") as f:
        rec = list(zip(("총점", "사실") if old else ("틀린문장", "센문장", "새로알게된것", "놓친것"), args[1:]))
        f.write("".join("%s: %s\n" % r for r in rec) + "숫자표시: %s\n원고표시: %s\n" % (nums, whole))
    print("검토.txt 기록: " + ", ".join("%s %s" % r for r in rec))


def check_review(path, text, docs=False):
    """독립 검토 기록의 문제를 (멈춤, 참고)로 돌려준다."""
    if not os.path.exists(path):
        return ["검토.txt 없음: 새 에이전트의 독립 검토를 받고 --review로 기록할 것(rules/rubric.md)"], []
    rec = dict(re.findall(r"^(\S+):\s*(\S+)", open(path, encoding="utf-8").read(), re.M))
    num = lambda k: int(rec[k]) if rec.get(k, "").isdigit() else -1
    stops, notes = [], []
    if "사실" in rec:  # 12-29 전 방식의 기록
        if num("사실") != 2:
            stops.append("독립 검토 '사실'이 2점이 아님(%s): 고친 뒤 다시 검토" % rec["사실"])
        if num("총점") < 10:
            stops.append("독립 검토 총점이 10점 미만(%s)" % rec.get("총점", "없음"))
    else:
        for k in ("틀린문장", "센문장"):
            if num(k) != 0:
                stops.append("독립 검토에서 남은 %s %s개: 고친 뒤 바뀐 곳을 다시 검토" % (k, rec.get(k, "기록 없음")))
        if num("새로알게된것") < 2:
            stops.append("새로 알게 된 것이 2개 미만(%s): 더 조사" % rec.get("새로알게된것", "기록 없음"))
        if docs and num("놓친것") != 0:
            stops.append("문서에 있는데 글이 놓친 것 %s개: 글에 넣거나, 사실 담당이 문서를 열어 다시 볼 것(rubric.md)" % rec.get("놓친것", "기록 없음"))
    nums, whole = review_keys(text)
    if rec.get("숫자표시") != nums:
        stops.append("검토 뒤 원고의 숫자가 바뀜: 바뀐 곳을 다시 검토받을 것")
    elif rec.get("원고표시") != whole:
        notes.append("검토 뒤 문장이 바뀜: 조건·예외가 달라졌으면 다시 검토")
    return stops, notes


def main():
    if "--review" in sys.argv:
        return write_review([a for a in sys.argv[1:] if a != "--review"])
    args = [a for a in sys.argv[1:] if a != "--text"]
    text_only = "--text" in sys.argv
    if len(args) != 1:
        sys.exit("사용법: python3 tools/gate.py [--text] 글폴더")
    folder = args[0].rstrip("/")
    name = os.path.basename(folder)
    fdir = folder if os.path.isdir(folder) else os.path.join(ROOT, folder)
    stops, notes = [], []
    p = lambda f: os.path.join(fdir, f)

    # 1. 뼈대
    if not os.path.exists(p("원고.txt")):
        sys.exit("멈춤: 원고.txt 없음")
    text = open(p("원고.txt"), encoding="utf-8").read()
    ms = mf.parse_manuscript(text)
    title = text.strip().split("\n")[0].strip()
    if not title:
        stops.append("제목 없음")
    if len(title) > 50:
        notes.append("제목 %d자: 휴대폰 검색 결과에서 잘릴 수 있음" % len(title))
    want = 5 if ms["seoul"] else 3
    # 2026-12-28 민국 확정: 새 글은 모두 리뉴얼 버전. 기존 양식은 민국이 시켰을 때만 '형식: 기존'으로 밝히고 씀
    day = re.match(r"(\d{6})-", name)
    if not ms["form"] and not ms["hub"] and not (day and day.group(1) < "261228"):
        stops.append("원고 둘째 줄에 '형식: 리뉴얼'이 없음(rules/renewal.md)")
    if len(ms.get("summary") or []) != want and not (ms["v2"] and ms["seoul"] and len(ms["summary"]) == 6):
        stops.append("요약이 %d줄이 아님(%d줄)" % (want, len(ms.get("summary") or [])))
    tags = re.findall(r"#(\S+)", ms["tags"] or "")
    if not tags:
        stops.append("태그 줄 없음")
    for t in tags:
        if not re.fullmatch(r"[가-힣A-Za-z0-9]+", t):
            stops.append("태그에 네이버가 거부하는 글자: #" + t)
    if len(ms["sections"]) < 2:
        stops.append("소제목이 2개 미만")

    # 1-2. 리뉴얼 버전에서 민국이 직접 짚은 것
    if ms["v2"]:
        prose = " ".join(x for x in ms["intro"] + [y for s in ms["sections"] for y in s["paras"]] if not x.startswith(mf.TABLE_MARK))
        for m in re.finditer(r"(?<![가-힣])(저라면|나라면|제가 산다면)", prose):
            stops.append("쓰지 않기로 한 말: …%s…" % prose[max(0, m.start() - 10):m.end() + 15])
        ends = re.findall(r"([가-힣]+)[.?!](?=\s|$)", prose)
        hard = sum(1 for e in ends if e.endswith("니다"))
        if ends and hard > len(ends) * 0.1:
            stops.append("해요체가 아님: '-니다'로 끝난 문장 %d/%d개" % (hard, len(ends)))
        if not 1700 <= len(prose) <= 2600:
            notes.append("본문 %d자(띄어쓰기 포함): 2,000자 안팎이 기준" % len(prose))
        if "SRT" in text:
            notes.append("'SRT'가 있음: 2026-09-01 통합으로 지금은 KTX로 부름. 지금 타는 열차를 SRT라고 쓰지 않았는지 확인")

    # 2. 신상
    for pat, kind in PERSONAL:
        for m in re.finditer(pat, text):
            s = text[max(0, m.start() - 15):m.end() + 15].replace("\n", " ")
            stops.append("신상(%s)으로 읽힐 표현: …%s…" % (kind, s))

    jpgs = []
    if not text_only:
        # 3. 사진
        spec_path = p("지시.txt")
        jpgs = sorted(f for f in os.listdir(fdir) if re.match(r"\d+\.(jpg|jpeg|png)$", f))
        used = []
        if os.path.exists(spec_path):
            for line in open(spec_path, encoding="utf-8"):
                if line.startswith("사진:"):
                    cells = [c.strip() for c in line[3:].split("|")]
                    used.append(cells[0])
                    if not os.path.exists(p(cells[0])):
                        stops.append("사진 파일 없음: " + cells[0])
                    if len(cells) < 3 or not cells[2].startswith("출처:") or len(cells[2]) < 8:
                        stops.append("사진 출처 없음: " + cells[0])
                    elif cells[0] != "00.jpg" and os.path.exists(p(cells[0])) and not ms["hub"] and not (day and day.group(1) < "270101"):
                        rec = doc_mark.record(p(cells[0]))  # 3-3. 문서 사진 형광펜
                        if not rec and re.search(r"\d쪽", cells[2]):
                            stops.append("문서 사진에 형광펜이 없음: %s (tools/doc_mark.py, 칠할 문장이 없는 쪽이면 --none)" % cells[0])
                        elif rec and rec.get("none"):
                            notes.append("형광펜 없이 넣은 문서 사진: %s (%s)" % (cells[0], rec["none"]))
                        elif rec and "형광펜은 글쓴이 표시" not in cells[2]:
                            stops.append("출처 끝에 '형광펜은 글쓴이 표시'가 없음: " + cells[0])
        else:
            stops.append("지시.txt 없음")
        for f in jpgs:
            if f not in used:
                stops.append("쓰이지 않은 사진: " + f)
        if not jpgs:
            stops.append("사진 0장")
        elif "00.jpg" not in jpgs:
            stops.append("썸네일 00.jpg 없음")
        if len(jpgs) > 6:
            notes.append("사진 %d장: 글을 이해시키는 것만 남겼는지 확인" % len(jpgs))

        # 3-0. 검은 지도 썸네일은 서울 블로그만(2026-12-31 민국: "이거 내 거 아니야")
        if not ms["seoul"] and (os.path.exists(p("지도.json")) or (os.path.exists(p("00.jpg")) and b"MAPKEY:" in open(p("00.jpg"), "rb").read()[-64:])):
            stops.append("민솜 글에 서울 블로그의 검은 지도 썸네일을 씀: 공식 그림이나 문서 표지로 바꿀 것(아파트 글은 실거래 도표)")

        # 3-1. 지도 썸네일
        if os.path.exists(p("지도.json")):
            conf = json.load(open(p("지도.json"), encoding="utf-8"))
            flat = re.sub(r"[\s,]", "", text)
            shown = " ".join([conf.get(k, "") for k in ("tag", "title", "sub", "note")]
                             + [x.get("name", "") for x in conf.get("points", []) + conf.get("zones", [])])
            for num in re.findall(r"\d+(?:\.\d+)?", shown.replace(",", "")):
                if not re.search(r"(?<![\d.])" + re.escape(num) + r"(?![\d]|\.\d)", flat):
                    stops.append("지도 썸네일의 숫자가 원고에 없음: " + num)
            for z in conf.get("zones", []):
                if re.sub(r"\s", "", z.get("name", "")) not in flat:
                    stops.append("지도 썸네일의 구역 이름이 원고에 없음: " + z.get("name", ""))
            cap = [l for l in open(spec_path, encoding="utf-8") if re.match(r"사진:\s*00\.jpg", l)] if os.path.exists(spec_path) else []
            if cap and "OpenStreetMap" not in cap[0]:
                stops.append("지도 썸네일 출처에 OpenStreetMap이 없음(이용 조건)")
            if os.path.exists(p("00.jpg")) and conf_key(conf) not in open(p("00.jpg"), "rb").read()[-64:]:
                stops.append("00.jpg가 지금 지도.json으로 만든 그림이 아님(map_thumb.js를 다시 돌릴 것)")
        elif ms["seoul"]:
            notes.append("서울 글인데 지도 썸네일이 아님: 고시 도면을 못 구했거나 구역·노선이 없는 글일 때만(image.md)")

        # 3-2. 민솜 썸네일(점도표, 역 옆 단지, 노선)
        has_mt = os.path.exists(p("00.jpg")) and b"MTKEY:" in open(p("00.jpg"), "rb").read()[-64:]
        if ms["seoul"] and (has_mt or os.path.exists(p("썸네일.json"))):
            stops.append("서울 글에 민솜 블로그의 흰 썸네일을 씀: 검은 지도(map_thumb.js)로 바꿀 것")
        elif has_mt and not os.path.exists(p("썸네일.json")):
            stops.append("00.jpg는 minsom_thumb.js로 만든 그림인데 썸네일.json이 없음")
        elif os.path.exists(p("썸네일.json")):
            conf = json.load(open(p("썸네일.json"), encoding="utf-8"))
            flat = re.sub(r"[\s,]", "", text)
            for v in conf.get("shown", []):
                if not re.search(r"(?<![\d억])" + re.escape(re.sub(r"[\s,]", "", v)), flat):
                    stops.append("썸네일의 금액이 원고에 없음: " + v)
            if os.path.exists(p("00.jpg")) and (conf.get("deals") and not os.path.exists(p(conf["deals"])) or thumb_key(p("")) not in open(p("00.jpg"), "rb").read()[-64:]):
                stops.append("00.jpg가 지금 썸네일.json으로 만든 그림이 아님(minsom_thumb.js를 다시 돌릴 것)")
            cap = [l for l in open(spec_path, encoding="utf-8") if re.match(r"사진:\s*00\.jpg", l)] if os.path.exists(spec_path) else []
            need = "실거래" if conf.get("deals") else "OpenStreetMap"
            if cap and need not in cap[0]:
                stops.append("썸네일 출처에 '%s'가 없음" % need)
            if conf.get("kind") == "line":
                notes.append("노선 지도 썸네일: 공식 문서 그림도 문서 표지도 없을 때만 씀(renewal.md '썸네일')")

        # 4. 겹침
        r = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools", "img_dup.py"), name],
                           cwd=ROOT, capture_output=True, text=True)
        out = (r.stdout + r.stderr).strip()
        for line in out.split("\n"):
            if "멈춤" in line:
                stops.append("사진 겹침: " + line.strip())
            elif "확인 필요" in line:
                notes.append("사진: " + line.strip())

        # 5. 서식
        if not os.path.exists(p("index.html")):
            stops.append("index.html 없음")
        elif os.path.exists(spec_path):
            with tempfile.TemporaryDirectory() as td:
                tmp = os.path.join(td, "index.html")
                r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "minsom_format.py"),
                                    p("원고.txt"), spec_path, "-o", tmp], capture_output=True, text=True)
                if r.returncode != 0 or not os.path.exists(tmp):
                    stops.append("서식 도구 오류: " + (r.stdout + r.stderr).strip()[:200])
                elif open(tmp, encoding="utf-8").read() != open(p("index.html"), encoding="utf-8").read():
                    stops.append("index.html이 지금 원고·지시와 다름(서식 도구를 다시 돌릴 것)")

        # 5-1. 형광펜
        if os.path.exists(spec_path):
            for where, head in mf.unmarked_paras(ms, mf.parse_spec(open(spec_path, encoding="utf-8").read())):
                stops.append("형광펜 없는 문단 %s: %s…" % (where, head))

        # 5-2. 먹선 표(2026-12-29 민국 확정)
        if os.path.exists(spec_path) and not (day and day.group(1) < "261229"):
            stops += mf.ink_problems(ms, mf.parse_spec(open(spec_path, encoding="utf-8").read()))

    # 6. 근거
    if not os.path.exists(p("근거.txt")):
        stops.append("근거.txt 없음")
    else:
        n = sum(1 for l in open(p("근거.txt"), encoding="utf-8") if l.count("|") >= 2)
        if n < 3:
            stops.append("근거.txt에 '사실 | 문서 | 쪽·주소' 줄이 3줄 미만(%d줄)" % n)

    # 9. 물음 지도
    if not ms["hub"] and not (day and day.group(1) < "261230"):
        if not os.path.exists(p("물음지도.txt")):
            stops.append("물음지도.txt 없음: python3 -I tools/ask_map.py 이름 별명 --out drafts/글폴더 (rules/renewal.md '물음 지도')")
        else:
            stops += ask_map.map_problems(open(p("물음지도.txt"), encoding="utf-8").read(), len(ms["sections"]))

    # 10. 문서 확인(2026-12-31 민국 요청)
    docs = not ms["hub"] and not (day and day.group(1) < "270101")
    if docs:
        if not os.path.exists(p(doc_check.NAME)):
            stops.append("문서확인.txt 없음: python3 -I tools/doc_check.py --new drafts/글폴더 (rules/research.md '문서 확인')")
        else:
            asks = ask_map.read_map(open(p("물음지도.txt"), encoding="utf-8").read()) if os.path.exists(p("물음지도.txt")) else (0, [], [], "")
            insight = {int(x) for _, at in asks[2] for x in re.findall(r"\d+", at)}
            bad, info = doc_check.file_problems(open(p(doc_check.NAME), encoding="utf-8").read(), title, insight)
            stops += bad
            notes += info

    # 8. 독립 검토
    if not text_only and not ms["hub"] and not (day and day.group(1) < "261228"):
        bad, info = check_review(p("검토.txt"), text, docs)
        if day and day.group(1) == "261228":  # 규칙이 생긴 날 이미 올린 글은 알리기만
            bad, info = [], bad + info
        stops += bad
        notes += info

    body = "".join("".join(s["paras"]) for s in ms["sections"]) + "".join(ms["intro"])
    print("%s: 소제목 %d개, 본문 약 %d자, 사진 %d장" % (name, len(ms["sections"]), len(re.sub(r"\s", "", body)), len(jpgs)))
    for n_ in notes:
        print("참고 - " + n_)
    for s in stops:
        print("멈춤 - " + s)
    if stops:
        print("멈춤 %d건: 고친 뒤 다시 실행" % len(stops))
        sys.exit(1)
    print("관문 통과")


if __name__ == "__main__":
    main()
