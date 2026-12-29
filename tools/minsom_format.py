#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""민솜 서식 변환 스크립트

원고(순수 텍스트) + 지시 파일(형광펜·사진 위치)을 받아
민솜 모바일 자동서식 틀(v2, 2026-11-15)로 한 줄짜리 HTML을 만든다.

v3 원고 순서(2026-12-07 민국, 옛 형식 복귀): 제목 → '본문 3줄 요약'(1. 2. 3.) → 서문 → 소제목 5~7개('1. …') → 투자 유의사항 → 태그
 - 요약 줄 이름은 SUMMARY_LABELS 중 하나. 서문 뒤에 요약이 있는 옛 원고도 읽는다.
 - 화면 순서: '본문 3줄 요약'(가운데) → 상자(4px 진한 테두리) → '목 차'(가운데 16px) + 목차 줄(11px, 소제목으로 자동 생성) → hr → 서문 → 소제목. 만들 때마다 layout_check가 확인.
 - 원고에 쓴 목차는 읽고 버린다(도구가 다시 만듦).
 - 본문 16px(2026-11-15 19px→16px 되돌림), 소제목 24px.
 - 표: 원고에서 '|'로 시작하는 줄을 연달아 쓰면 표 1개가 된다(첫 줄이 머리줄, 연두 #e5f8cd).
       열 3개 이하·칸당 8자 이내(4열이면 5자) — 넘으면 '확인 필요' 알림. '| --- |' 구분줄은 버린다.
       | 구분 | 분양가 | 주변 시세 |
       | 84 타입 | 6억 | 8억 |
 - 썸네일 00.jpg도 서식 페이지 본문에 넣는다(rules/image.md 4-2, 2026-11-17 확정): 서문 2문단 이상이면 '0-1', 1문단이면 '0-0'.
   단, 재개발·재건축 글의 조감도 썸네일은 본문에 넣지 않는다(지시 파일에 00.jpg 줄을 쓰지 않음, 따로 납품).

서울 블로그 원고(2026-11-17, rules/seoul.md 6-4): '본문 3줄 요약' 대신 '한눈에 보기' 줄 + 아래 5줄("항목: 내용"),
'투자 유의사항' 대신 '확인 기준·유의사항'. 상자는 민솜과 같은 초록 상자에 번호 없이 5줄(2026-11-17). 원고에 '한눈에 보기' 줄이 있으면 자동으로 서울 모드가 된다(옵션 없음).

리뉴얼 버전(2026-12-28 민국 확정, rules/renewal.md): 원고 둘째 줄에 '형식: 리뉴얼'이 있을 때만. '형식: 기존'이거나 줄이 없으면 기존 양식 그대로.
 - 민솜 요약 3줄은 '단계: 머리말 | 설명 두세 문장', '영향: …', '변수: …' → 얇은 표. 서울 '한눈에 보기'는 5~6줄 → 얇은 표(보통 굵기).
 - 목차·소제목 번호·초록 상자 없음, 소제목 20px, 출처 10px 왼쪽 정렬, 요약 문장에도 형광펜을 칠할 수 있음.
 - 표 모양 '먹선'(2026-12-29 민국 확정): 위 굵은 검은 선·가는 회색 선, 음영 없음. 본문 표는 노랑 1곳(`표노:`), 서울 '한눈에 보기'는
   노랑·초록·파랑 한 곳씩(`한노:` `한초:` `한파:`). 칸 폭은 글자 수로 잡고 띄어쓰기에서만 줄을 나눈다(네이버는 한글을 단어 중간에서 끊음).
 - 지시 파일 '붉: 글자 조각' = 그 문장을 붉은 글자로(형광펜 아님. 그 문단에 형광펜은 따로 있어야 함).

실행:
    python3 tools/minsom_format.py 원고.txt 지시.txt -o index.html
    python3 tools/minsom_format.py 원고.txt -o index.html      # 형광펜·사진 없이 서식만

지시 파일 형식 (한 줄에 하나, 순서 무관, '#'으로 시작하면 주석):
    제목: 수서광주선 서식                 <- 쓰지 않음(2026-12-11부터 탭 제목 = 원고 1행). 있어도 무시
    폴더: 261114-suseo-gwangju            <- blog-images 저장소 안 사진 폴더
    빨: 수서광주선에 필요한 속도는        <- 그 글자가 들어간 '문장 전체'를 빨강으로
    노: 청량리로 모이던 열차의            <- 노랑
    초: 동쪽은 여주~원주                  <- 초록
    파: 정거장이 세 곳뿐인                <- 파랑
    사진: 01.jpg | 청량리로 모이던 열차의 <- 그 글자가 들어간 문단 '뒤'에 사진
    사진: 02.jpg | 3-2                    <- 소제목 3의 2번째 문단 뒤 (0-1 = 서문 1번째 문단)
    사진: 00.jpg | 0-0                    <- 'N-0' = 그 소제목 첫 문단 바로 위(서문이 1문단일 때 썸네일 자리)
    사진: 01.jpg | 1-2 | 출처: 화성시 철도사업 추진현황(2026.11.)  <- 세 번째 칸 = 사진 아래 회색 출처 한 줄(2026-12-11, 없으면 '확인 필요')
    한노: 11월 30일 착공식                <- 리뉴얼 서울 '한눈에 보기' 내용 속 그 말만 노랑(지금 상황). 한초 = 초록(완공·입주 때), 한파 = 파랑(함께 알 것)
    표노: 59㎡ | -36                      <- 리뉴얼 본문 표에서 첫 칸이 '59㎡'인 줄의 '-36'만 노랑. 같은 줄이 여러 표에 있으면 '표노: 2 | 59㎡ | -36'(2번째 표)
    링크: 1-2 | ① 과천 경마장 | https://m.blog.naver.com/minsoaa/글번호  <- 소제목 1의 2번째 문단(표 포함) 바로 아래에 글 이름 링크 한 줄(2026-12-24, 여러 줄 가능)
    ※ 마지막 문단 뒤에는 사진을 둘 수 없다(오류로 멈춤, 2026-11-17). 문단과 문단 사이에만 둔다.

글자 조각은 원고에서 딱 한 곳에만 있어야 한다(없거나 여러 곳이면 오류로 멈춤).
"""
import argparse
import html
import itertools
import re
import sys

REPO_RAW = "https://raw.githubusercontent.com/min123172317-max/blog-images/main"

COLORS = {
    "빨": "#ffcdc0", "빨강": "#ffcdc0",
    "노": "#fff8b2", "노랑": "#fff8b2",
    "초": "#c2f4db", "초록": "#c2f4db",
    "파": "#b0f1ff", "파랑": "#b0f1ff",
}
RED_TEXT = "붉은글자"
# 리뉴얼의 형광펜은 민국이 본 견본 페이지의 연한 색
V2_COLORS = {"#fff8b2": "#fff3a0", "#c2f4db": "#dcf5c4", "#b0f1ff": "#d3e9ff"}
V2_LINE = re.compile(r"^(단계|영향|변수)\s*[:：]\s*([^|]{1,20}?)\s*\|\s*(.+)$")
COLOR_NAME = {"#ffcdc0": "빨강", "#fff8b2": "노랑", "#c2f4db": "초록", "#b0f1ff": "파랑"}

# 단축어 '리치 텍스트를 URL로 변환할 수 없음' 오류를 막기 위해 코드 표기로 바꾸는 영문 약어
ENTITY_WORDS = ["AMAT"]

BL = '<p style="margin:0;"><br></p>'
HR = '<hr style="border:0;border-top:1px solid #aaa;margin:30px 0;">'
CENTER_TITLE = '<p style="text-align:center;font-size:19px;font-weight:700;margin:0;">%s</p>'
# 2026-12-07 민국(오후 확정, 오전 '상자 안 왼쪽' 결정을 대신함): 상자 위 '본문 3줄 요약' 제목 가운데 정렬,
# 상자 테두리 진하게(4px 검정), 목차 제목 '목 차'(가운데·16px·굵게), 목차 줄은 11px. rules/format.md 5-4.
# 원고의 요약 줄은 아래 이름 중 하나면 됨(화면에는 항상 '본문 3줄 요약'). 기본 이름은 rules/write.md 3-5.
SUMMARY_LABELS = ["바쁜 분은 이 3줄만", "먼저 결론부터", "핵심만 먼저", "본문 3줄 요약"]
BOX_OPEN = '<div style="background:#e5f8cd;border:4px solid #000;padding:18px 20px;">'
SUMMARY_TITLE = "본문 3줄 요약"
TOC_TITLE = '<p style="text-align:center;font-size:16px;font-weight:700;margin:0;">목 차</p>'
TOC_LINE = '<p style="font-size:11px;margin:0;">%s</p>'
BOX_LABEL = '<p style="margin:0 0 8px 0;font-size:18px;font-weight:700;">%s</p>'
SCRIPT = ('<script>function selectArticle(){var el=document.getElementById("article");'
          'var r=document.createRange();r.selectNodeContents(el);var s=window.getSelection();'
          's.removeAllRanges();s.addRange(r);}</script>')

SENT_SPLIT = re.compile(r'(?<=[가-힣\)\]"”’\'][.?!])\s+')
NUM_LINE = re.compile(r'^(\d+)\.\s+(.+)$')
TABLE_MARK = "\x00TABLE\x00"
# 2026-12-03 특집 허브글(rules/format.md 5-10): '■ ' 줄 = 굵은 묶음 제목, '포인트 N.' 줄 = 포인트 제목, 주소 줄 = 링크
HUB_HEAD = re.compile(r"^■\s*(.+)$")
HUB_POINT = re.compile(r"^(\S*\s*)?(포인트|발견|관점|분석|시선)\s*(\d+)\s*[.:|]\s*(.+)$")   # 머리말 낱말은 민국이 고른 것 1개만 씀
URL_LINE = re.compile(r"^https?://\S+$")
POINT_BG = "#ffd8a8"
# 2026-12-20 민국: 연말결산 기획 노트 머리줄 = 19px 굵게 + [민솜 연말결산 YYYY] 글자만 주황 형광펜(발견 N과 같은 모양, rules/yearend.md Y-2)
VERDICT_LABEL = re.compile(r"(단계|영향|변수):( [^.\s]{1,6})?")   # 판정 3줄 머리 항목만 칠할 때(2026-12-20)
YE_NOTE = re.compile(r"^(\[민솜 [^\]]+\])\s*(기획 노트)$")


def die(msg):
    sys.exit("오류: " + msg)


def esc(text):
    out = html.escape(text, quote=False)
    for w in ENTITY_WORDS:
        out = out.replace(w, "".join("&#%d;" % ord(c) for c in w))
    # 2026-12-03 특집 허브: 이모지(📍 등)는 단축어 변환 오류를 피하려고 코드 표기
    return "".join("&#%d;" % ord(c) if ord(c) > 0xFFFF or 0x2600 <= ord(c) <= 0x27BF else c for c in out)


def clean(line):
    line = line.strip()
    line = re.sub(r'^\*\*(.+)\*\*$', r'\1', line)   # **굵게** 표시 제거
    return line.strip()


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


def parse_manuscript(text):
    lines = [clean(l) for l in text.replace("\r", "").split("\n")]
    lines = [l for l in lines if l and not re.fullmatch(r'[-=*_]{3,}', l)]

    m = re.fullmatch(r"형식\s*[:：]\s*(리뉴얼|기존)", lines[1]) if len(lines) > 1 else None
    form = m.group(1) if m else ""
    v2 = form == "리뉴얼"
    if m:
        del lines[1]
    seoul = any(l.replace(" ", "").startswith("한눈에보기") for l in lines)
    hub = any(HUB_HEAD.match(l) for l in lines)
    head, notice_label = ("한눈에 보기", "확인 기준·유의사항") if seoul else ("본문 3줄 요약", "투자 유의사항")
    heads = [head] if seoul else SUMMARY_LABELS   # 2026-12-07 민국: 요약 제목을 다른 말로 바꿔도 읽음
    try:
        si = next(k for k, l in enumerate(lines)
                  if any(l.replace(" ", "").startswith(h.replace(" ", "")) for h in heads) and len(l) < 25)
    except StopIteration:
        die("'%s' 줄을 찾지 못했습니다." % " / ".join(heads))
    label = head if seoul else lines[si].rstrip(" :：")
    title = lines[0] if si > 0 else ""
    intro = list(lines[1:si])            # v2: 제목과 요약(카드) 사이가 서문
    i = si + 1

    summary = []
    if seoul:                             # 서울: '항목: 내용' 5줄 (번호가 붙어 있으면 떼고 읽음)
        while i < len(lines) and len(summary) < 5:
            l = NUM_LINE.match(lines[i]).group(2) if NUM_LINE.match(lines[i]) else lines[i]
            if not re.match(r"^[^:：]{1,12}[:：]", l):
                die("한눈에 보기는 '항목: 내용' 5줄이어야 합니다: " + lines[i][:30])
            summary.append(l)
            i += 1
        if len(summary) != 5:
            die("한눈에 보기가 5줄이 아닙니다.")
        if v2 and i < len(lines) and re.match(r"^[^:：|]{1,12}[:：] ", lines[i]):   # 리뉴얼은 6줄까지
            summary.append(lines[i])
            i += 1
    elif v2:
        for want in ("단계", "영향", "변수"):
            m = V2_LINE.match(lines[i]) if i < len(lines) else None
            if not m or m.group(1) != want:
                die("리뉴얼의 요약은 '%s: 머리말 | 설명' 줄이어야 합니다: %s" % (want, lines[i][:30] if i < len(lines) else "없음"))
            summary.append(lines[i])
            i += 1
    else:
        while i < len(lines) and len(summary) < 3:
            m = NUM_LINE.match(lines[i])
            if not m and lines[i].startswith("단계"):
                die("원고 둘째 줄에 '형식: 리뉴얼'이 빠졌습니다(rules/renewal.md).")
            if not m:
                die("본문 3줄 요약은 '1. 2. 3.' 번호가 붙은 세 문장이어야 합니다: " + lines[i][:30])
            summary.append(m.group(2))
            i += 1
        if len(summary) != 3:
            die("본문 3줄 요약이 3줄이 아닙니다.")

    toc_set = set()
    if i < len(lines) and lines[i].replace(" ", "").startswith("목차"):
        i += 1                            # 옛 원고의 목차는 읽고 버린다
        n = 0
        while i < len(lines):
            m = NUM_LINE.match(lines[i])
            if not m or int(m.group(1)) != n + 1:
                break
            toc_set.add(norm(lines[i]))
            n += 1
            i += 1

    sections, notice, tags = [], [], []
    cur = intro
    mode = "body"
    while i < len(lines):
        l = lines[i]
        i += 1
        if l.startswith("#") and not l.startswith("# "):
            tags.append(l)
            continue
        if l.replace(" ", "") in ("네이버태그", "태그"):
            continue
        if mode == "notice" and re.match(r'^(공식 원문 대조|정정 사항|수정할 부분|연관 키워드)', l):
            break                                   # 원고 뒤에 붙은 납품 메모는 버림
        if l.startswith(notice_label) or (seoul and l.startswith("확인 기준")):
            mode = "notice"
            rest = re.sub(r"^확인 기준(·유의사항)?|^투자 유의사항", "", l).lstrip(" :：")
            if rest:
                notice.append(rest)
            continue
        if mode == "notice":
            notice.append(l)
            continue
        if l.startswith("|"):                       # 표 줄
            if cur and cur[-1].startswith(TABLE_MARK):
                cur[-1] += "\n" + l
            else:
                cur.append(TABLE_MARK + l)
            continue
        if hub and HUB_HEAD.match(l):              # 특집 허브: 묶음 제목은 번호 없는 소제목으로
            sections.append({"title": HUB_HEAD.match(l).group(1).strip(), "paras": [], "hub": True})
            cur = sections[-1]["paras"]
            continue
        m = NUM_LINE.match(l)
        if m and (norm(l) in toc_set or
                  (int(m.group(1)) == len(sections) + 1 and len(l) < 70 and not l.endswith("."))):
            sections.append({"title": l, "paras": []})
            cur = sections[-1]["paras"]
            continue
        cur.append(l)

    if not sections:
        die("소제목('1. …')을 찾지 못했습니다.")
    if not notice:
        die("'%s'을 찾지 못했습니다." % notice_label)
    return {"v2": v2, "form": form, "seoul": seoul, "hub": hub, "notice_label": notice_label, "title": title, "summary": summary, "intro": intro,
            "label": label,
            "sections": sections, "notice": " ".join(notice), "tags": " ".join(tags)}


def table_rows(raw):
    rows = [[c.strip() for c in r.strip().strip("|").split("|")] for r in raw.split("\n")]
    # 마크다운 구분줄(| --- | --- |)은 버린다
    return [r for r in rows if not all(re.fullmatch(r":?-{2,}:?", c) for c in r if c)]


def render_table(raw):
    rows = table_rows(raw)
    out = ['<table style="border-collapse:collapse;width:100%;font-size:15px;line-height:1.5;">']
    for k, cells in enumerate(rows):
        style = "border:1px solid #999;padding:6px 8px;text-align:center;"
        if k == 0:
            style += "font-weight:700;background:#e5f8cd;"
        out.append("<tr>" + "".join('<td style="%s">%s</td>' % (style, esc(c)) for c in cells) + "</tr>")
    out.append("</table>")
    return "".join(out)


# ---- 먹선 표(2026-12-29 민국 확정) ----
# 네이버 휴대폰은 칸 여백을 10px로 고정하고 글자를 키워 보여 준다(15→16px, 16→17px). 폭 360px 휴대폰의 표 폭은 320px.
INK_W, SHOWN = 320, {15: 16, 16: 17}
INK_LINE = "2px solid #111"
GLANCE_KEYS = {"한노": "#fff8b2", "한초": "#c2f4db", "한파": "#b0f1ff"}
LABEL_MAX = 5.0        # '한눈에 보기' 항목 한 줄의 최대 폭(한글 5글자)


def em(t):
    """글자 폭을 한글 한 글자 = 1로 잰 값(조금 넉넉하게)"""
    return sum(1.0 if ord(c) > 0x2E80 else 0.32 if c in " .,:·" else 0.62 for c in t)


def cell_need(t, fs):
    return em(t) * SHOWN[fs] + 23


def cell_lines(t, limit):
    """띄어쓰기, 여는 괄호 앞, 한글 사이 가운뎃점 뒤에서만 줄을 나눈다. limit = 한 줄 폭(em)"""
    out = []
    for w in re.findall(r"\([^)]*\)\S*\s*|(?:(?<=[가-힣])·(?=[가-힣])|[^\s(·]|·)+?(?:(?<=[가-힣]·)(?=[가-힣])|\s+|(?=\()|$)|\S+\s*", t):
        if out and em((out[-1] + w).rstrip()) <= limit:
            out[-1] += w
        else:
            out.append(w)
    return [x.strip() for x in out if x.strip()] or [""]


def long_labels(summary):
    """'한눈에 보기' 항목 중 한 줄에 안 들어가는 것 [(항목, 나눈 줄)]. 2026-12-29 민국: 줄바꿈은 웬만하면 없게"""
    labels = [re.split(r"[:：]", x, maxsplit=1)[0].strip() for x in summary]
    return [(a, cell_lines(a, LABEL_MAX)) for a in labels if em(a) > LABEL_MAX]


def col_widths(rows, fs=15):
    """열 폭(px 목록, 다 들어가는지). 단어가 갈라지지 않으면서 줄 수가 가장 적은 조합을 고른다"""
    cand = []
    for k in range(len(rows[0])):
        c = {}
        for w in range(48, INK_W, 4):
            ls = [cell_lines(r[k], (w - 23) / SHOWN[fs]) for r in rows]
            if all(cell_need(x, fs) <= w for l in ls for x in l):
                c.setdefault(sum(len(l) for l in ls), w)
        cand.append(list(c.items()) or [(99, INK_W)])
    ok = [c for c in itertools.product(*cand) if sum(w for _, w in c) <= INK_W]
    if not ok:
        return [INK_W / len(cand)] * len(cand), False
    best = min(ok, key=lambda c: (sum(n for n, _ in c), sum(w for _, w in c)))
    extra = (INK_W - sum(w for _, w in best)) / len(best)
    return [w + extra for _, w in best], True


def ink_cell(text, px, fs, style, marked=()):
    """먹선 표 칸 하나. marked = [(문구, 색)]: 문구만 형광펜, 줄이 나뉜 곳을 걸치면 줄마다 칠한다"""
    t = "<br>".join(esc(x) for x in cell_lines(text, (px - 23) / SHOWN[fs]))
    for phrase, color in marked:
        pat = "".join(r"(?: |<br>)" if c == " " else "(?:<br>)?" + re.escape(esc(c)) for c in phrase)
        t = re.sub(pat, lambda m: "<br>".join('<mark style="background:%s;font-weight:700;">%s</mark>' % (V2_COLORS.get(color, color), x) if x else ""
                                              for x in m.group(0).split("<br>")), t, count=1)
    return ('<td style="border:0;%spadding:10px;vertical-align:middle;font-size:%dpx;width:%.1f%%;">%s</td>'
            % (style, fs, px / INK_W * 100, t))


def ink_table(rows, widths, marks, head):
    """marks = {(줄, 칸): [(문구, 색)]}. head=False면 '한눈에 보기'(머리줄 없음, 왼쪽 항목은 회색)"""
    body = rows[1:] if head else rows
    num = re.compile(r"(?=.*\d)[-+−\d.,%억만원채대명년월점배 ]+")
    right = [head and k > 0 and all(num.fullmatch(r[k]) for r in body) for k in range(len(rows[0]))]
    out = []
    for i, r in enumerate(rows):
        line = INK_LINE if i == 0 else "1px solid #111" if head and i == 1 else "1px solid #d5dbd8"
        tds = []
        for k, c in enumerate(r):
            st = "border-top:%s;" % line + ("border-bottom:1px solid #111;" if i == len(rows) - 1 else "")
            st += "text-align:%s;" % ("right" if right[k] else "left")
            if head and (i == 0 or k == 0):
                st += "font-weight:700;"
            if not head and k == 0:
                st += "color:#5c6661;"
            tds.append(ink_cell(c, widths[k], 15 if head or k == 0 else 16, st, marks.get((i, k), ())))
        out.append("<tr>%s</tr>" % "".join(tds))
    return '<table style="border-collapse:collapse;width:100%;line-height:1.6;">' + "".join(out) + "</table>"


def glance_table(summary, marks):
    """서울 '한눈에 보기'. marks = [(문구, 색)]"""
    rows = [[x.strip() for x in re.split(r"[:：]", s, maxsplit=1)] for s in summary]
    w = max(cell_need(x, 15) for a, _ in rows for x in cell_lines(a, LABEL_MAX))
    w = min(max(w, INK_W * 0.24), INK_W * 0.42)
    at = {}
    for phrase, color in marks:
        hit = [i for i, (_, b) in enumerate(rows) if phrase in b]
        if len(hit) != 1:
            die("'한눈에 보기' 내용에서 한 곳으로 찾지 못함(항목 이름 말고 내용 속 글자): " + phrase)
        at.setdefault((hit[0], 1), []).append((phrase, color))
    return ink_table(rows, [w, INK_W - w], at, False)


def table_marks(raws, spec):
    """'표노:' 지시를 표마다 나눈다 → {표 순서(0부터): {(줄, 칸): [(문구, 색)]}}"""
    out = {}
    for val in spec["tmarks"]:
        ps = [v.strip() for v in val.split("|")]
        only = int(ps.pop(0)) - 1 if len(ps) == 3 and ps[0].isdigit() else None
        if len(ps) != 2 or not all(ps):
            die("'표노: 줄 이름 | 칠할 말' 형식이어야 합니다: " + val)
        hit = [(n, i, k) for n, raw in enumerate(raws) if only in (None, n) for i, r in enumerate(table_rows(raw))
               if i and r[0] == ps[0] for k, c in enumerate(r) if (k or len(r) == 1) and ps[1] in c]
        if len(hit) != 1:
            die("본문 표에서 %s: '표노: %s'%s" % ("찾지 못함" if not hit else "%d곳에 있음" % len(hit), val,
                                               "" if not hit else " → 앞에 표 순서를 적기(예: 표노: 2 | %s)" % " | ".join(ps)))
        n, i, k = hit[0]
        out.setdefault(n, {}).setdefault((i, k), []).append((ps[1], "#fff8b2"))
    return out


def ink_problems(ms, spec):
    """먹선 표에서 지켜야 할 것 중 빠진 것(서식 도구는 알리고 gate.py는 멈춘다)"""
    if not ms.get("v2"):
        return []
    bad = []
    if ms["seoul"]:
        for key, why in (("한노", "지금 상황"), ("한초", "완공·입주·개통 때"), ("한파", "함께 알 것")):
            n = sum(1 for k, _ in spec["gmarks"] if k == key)
            if n != 1:
                bad.append("'한눈에 보기' 형광펜 '%s:'(%s) %d개 (1개여야 함)" % (key, why, n))
        long_ = long_labels(ms["summary"])
        for a, ls in long_:
            if any(em(x) > LABEL_MAX for x in ls) or len(ls) > 2:
                bad.append("'한눈에 보기' 항목 '%s'이 너무 김: 5글자 안으로 줄일 것" % a)
        if len(long_) > 1:
            bad.append("'한눈에 보기'에서 두 줄이 되는 항목이 %d개(%s): 5글자 안으로 줄일 것(꼭 필요할 때 1개까지)"
                       % (len(long_), ", ".join(a for a, _ in long_)))
    raws = [x[len(TABLE_MARK):] for sec in [ms["intro"]] + [y["paras"] for y in ms["sections"]] for x in sec if x.startswith(TABLE_MARK)]
    tm = table_marks(raws, spec)
    for n, raw in enumerate(raws):
        rows = table_rows(raw)
        if len({len(r) for r in rows}) != 1:
            bad.append("%d번째 표: 줄마다 칸 수가 다름" % (n + 1))
        elif not col_widths(rows)[1]:
            bad.append("%d번째 표(%s): 휴대폰 폭에 안 들어가는 말이 있음, 칸 글자를 줄일 것" % (n + 1, rows[0][0]))
        cnt = sum(len(v) for v in tm.get(n, {}).values())
        if cnt != 1:
            bad.append("%d번째 표(%s): 노랑 '표노:' %d개 (1개여야 함)" % (n + 1, rows[0][0], cnt))
    return bad


def parse_spec(text):
    spec = {"title": "", "folder": "", "marks": [], "photos": [], "links": [], "gmarks": [], "tmarks": []}
    for n, raw in enumerate(text.replace("\r", "").split("\n"), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if ":" not in line:
            die("지시 파일 %d번째 줄에 ':'가 없습니다: %s" % (n, line[:30]))
        key, val = line.split(":", 1)
        key, val = key.strip(), val.strip()
        if key == "제목":
            spec["title"] = val
        elif key == "폴더":
            spec["folder"] = val.strip("/")
        elif key in ("붉", "붉은글자"):
            spec["marks"].append((RED_TEXT, val))
        elif key in GLANCE_KEYS:
            spec["gmarks"].append((key, val))
        elif key == "표노":
            spec["tmarks"].append(val)
        elif key in COLORS:
            spec["marks"].append((COLORS[key], val))
        elif key == "사진":
            if "|" not in val:
                die("지시 파일 %d번째 줄: '사진: 파일명 | 위치' 형식이어야 합니다." % n)
            # 2026-12-11: 세 번째 칸 '출처: 기관 자료명(연.월.)'은 사진 바로 아래 회색 작은 글씨 한 줄(단축어 발행에도 그대로 들어감)
            parts_ = [v.strip() for v in val.split("|", 2)]
            fname, where = parts_[0], parts_[1]
            src = parts_[2] if len(parts_) > 2 else ""
            if src and not src.startswith("출처"):
                src = "출처: " + src
            spec["photos"].append((fname, where, src))
        elif key == "링크":   # 2026-12-24 연말결산 허브: 글 이름에 주소를 건 줄(주소 글자는 화면에 안 보임)
            parts_ = [v.strip() for v in val.split("|")]
            if len(parts_) != 3 or not re.fullmatch(r"\d+-\d+", parts_[0]) or not URL_LINE.match(parts_[2]):
                die("지시 파일 %d번째 줄: '링크: N-M | 글 이름 | https://주소' 형식이어야 합니다." % n)
            spec["links"].append(tuple(parts_))
        else:
            die("지시 파일 %d번째 줄: 모르는 항목 '%s'" % (n, key))
    return spec


READ_MORE = "함께 읽으면 좋은 글입니다."


def unmarked_paras(ms, spec):
    """형광펜이 하나도 없는 본문 문단 목록 [(위치, 첫 글자들)]. 2026-12-25 민국: "문단마다 최소 한 개는 무조건".
    글이 아닌 줄(표, 허브 포인트 제목·링크, 기획 노트 머리줄, '함께 읽으면' 줄)은 세지 않는다."""
    snips = [t for c, t in spec["marks"] if c != RED_TEXT]   # 붉은 글자는 형광펜이 아님
    miss = []
    for b, paras in enumerate([ms["intro"]] + [x["paras"] for x in ms["sections"]]):
        n = 0
        for t in paras:
            if t.replace(" ", "") == READ_MORE.replace(" ", ""):
                continue
            n += 1   # 사진 위치(N-M)와 같은 번호: 표도 한 자리
            if t.startswith(TABLE_MARK) or HUB_POINT.match(t) or YE_NOTE.match(t) or URL_LINE.match(t):
                continue
            if not any(t.startswith(q) if VERDICT_LABEL.fullmatch(q) else q in t for q in snips):
                miss.append(("%d-%d" % (b, n), t[:30]))
    return miss


def paint(text, colored):
    """리뉴얼: 문장마다 형광펜 또는 붉은 글자. colored = {문장번호: 색}"""
    out = []
    for k, s in enumerate(SENT_SPLIT.split(text)):
        c = colored.get(k)
        if c == RED_TEXT:
            out.append('<span style="color:#d3222a;font-weight:700;">%s</span>' % esc(s))
        elif c:
            out.append('<mark style="background:%s;font-weight:700;">%s</mark>' % (V2_COLORS.get(c, c), esc(s)))
        else:
            out.append(esc(s))
    return " ".join(out)


def thin_table(rows, width=22):
    """리뉴얼 요약 표: 왼쪽 회색 항목, 오른쪽 보통 굵기 내용, 가로줄만. rows = [(항목, 내용 html)]"""
    td = '<td style="border:0;border-top:1px solid #d5dbd8;padding:12px 6px;text-align:left;vertical-align:top;%s">%s</td>'
    return ('<table style="border-collapse:collapse;width:100%;font-size:16px;line-height:1.7;">'
            + "".join("<tr>" + td % ("color:#6a736f;width:%d%%;" % width, esc(a)) + td % ("", b) + "</tr>" for a, b in rows)
            + "</table>")


def build(ms, spec):
    v2 = ms.get("v2")
    if not v2 and any(c == RED_TEXT for c, _ in spec["marks"]):
        die("'붉:'은 원고 둘째 줄에 '형식: 리뉴얼'이 있을 때만 씁니다.")
    if spec["gmarks"] and not (v2 and ms["seoul"]) or spec["tmarks"] and not v2:
        die("'한노:·한초:·한파:'는 리뉴얼 서울 글에서만, '표노:'는 리뉴얼 글에서만 씁니다.")
    # '함께 읽으면 좋은 글입니다.' 줄은 원고에 있든 없든 본문 맨 끝에 한 번만, 굵게+밑줄로 넣는다(2026-11-15)
    for sec in ms["sections"]:
        sec["paras"] = [t for t in sec["paras"] if t.replace(" ", "") != READ_MORE.replace(" ", "")]
    # blocks[k] = 서문(k=0) 또는 소제목 k의 문단 목록
    blocks = [ms["intro"]] + [s["paras"] for s in ms["sections"]]
    tables = [(b, p) for b, paras in enumerate(blocks) for p, t in enumerate(paras) if t.startswith(TABLE_MARK)]
    tmarks = table_marks([blocks[b][p][len(TABLE_MARK):] for b, p in tables], spec) if v2 else {}
    marks = {}    # (블록, 문단) -> [(문장번호, 색)]
    photos = {}   # (블록, 문단) -> [주소]
    warns = []

    def find_para(snip):
        hits = [(b, p) for b, paras in enumerate(blocks)
                for p, t in enumerate(paras) if not t.startswith(TABLE_MARK) and snip in t]
        if not hits:
            die("원고에서 찾을 수 없는 글자 조각: " + snip)
        if len(hits) > 1:
            die("여러 문단에 있는 글자 조각(더 길게 적어 주세요): " + snip)
        return hits[0]

    # 2026-12-20 민국: 서문 판정 3줄은 머리 항목('단계: 추진'·'영향:'·'변수:')만 형광펜(문장 전체 아님, rules/yearend.md Y-2)
    label_marks = {}
    sum_text = [V2_LINE.match(s).group(3) for s in ms["summary"]] if v2 and not ms["seoul"] else []
    sum_marks = {}   # 요약 줄 번호 -> {문장번호: 색}
    for color, snip in spec["marks"]:
        hit = [(q, k) for q, t in enumerate(sum_text) for k, s in enumerate(SENT_SPLIT.split(t)) if snip in s]
        if hit:
            if len(hit) > 1 or any(snip in t for paras in blocks for t in paras):
                die("여러 곳에 있는 글자 조각(더 길게 적어 주세요): " + snip)
            sum_marks.setdefault(hit[0][0], {})[hit[0][1]] = color
            continue
        if VERDICT_LABEL.fullmatch(snip):
            hits = [(bb, pp) for bb, paras in enumerate(blocks) for pp, t in enumerate(paras)
                    if not t.startswith(TABLE_MARK) and t.startswith(snip)]
            if len(hits) != 1:
                die("판정 머리 항목을 한 줄로 찾지 못함: " + snip)
            label_marks[hits[0]] = (color, snip)
            continue
        b, p = find_para(snip)
        sents = SENT_SPLIT.split(blocks[b][p])
        idx = [k for k, s in enumerate(sents) if snip in s]
        if len(idx) != 1:
            die("한 문장으로 좁혀지지 않는 글자 조각(문장 안쪽 글자로 적어 주세요): " + snip)
        marks.setdefault((b, p), []).append((idx[0], color))

    for fname, where, src in spec["photos"]:
        m = re.fullmatch(r'(\d+)-(\d+)', where)
        if m:
            b, p = int(m.group(1)), int(m.group(2)) - 1   # 'N-0' = 그 소제목(0=서문) 첫 문단 바로 위(p=-1)
            if b >= len(blocks) or p < -1 or p >= len(blocks[b]):
                die("사진 위치가 원고 범위를 벗어납니다: " + where)
        else:
            b, p = find_para(where)
        # 리뉴얼 서울 글의 서문 끝은 바로 아래 '한눈에 보기' 표가 이어져서 괜찮음
        if p != -1 and p == len(blocks[b]) - 1 and not (v2 and ms["seoul"] and b == 0):   # 2026-11-17 민국 피드백: 마지막 문단 밑 사진은 연속성이 깨짐
            die("사진은 소제목(서문 포함)의 마지막 문단 밑에 둘 수 없습니다(문단과 문단 사이에 두세요): %s | %s"
                % (fname, where))
        if re.match(r'^https?://', fname):
            url = fname
        else:
            if not spec["folder"]:
                die("사진을 쓰려면 지시 파일에 '폴더:' 줄이 필요합니다.")
            url = "%s/%s/%s" % (REPO_RAW, spec["folder"], fname)
        photos.setdefault((b, p), []).append((url, src))
        if not src:
            warns.append("사진 출처 없음: %s (지시 파일 '사진: 파일 | 위치 | 출처: 기관 자료명(연.월.)', rules/image.md 서식)" % fname)

    links = {}    # (블록, 문단) -> [(글 이름, 주소)]
    for where, name_, url_ in spec["links"]:
        b, p = (int(v) for v in where.split("-"))
        p -= 1
        if b >= len(blocks) or p < 0 or p >= len(blocks[b]):
            die("링크 위치가 원고 범위를 벗어납니다: " + where)
        links.setdefault((b, p), []).append((name_, url_))

    def link_html(key_):
        return "".join('<p style="margin:0;font-size:14px;"><a href="%s">%s</a></p>' % (html.escape(u), esc(n_))
                       for n_, u in links.get(key_, []))

    def img_html(item):
        url, src = item
        out_ = '<p style="margin:0;text-align:center;"><img src="%s" alt="" style="max-width:100%%;height:auto;"></p>' % url
        if src:
            out_ += ('<p style="margin:0;text-align:left;font-size:10px;color:#767d7a;">%s</p>' if v2 else
                     '<p style="margin:0;text-align:center;font-size:13px;color:#888;">%s</p>') % esc(src)
        return out_

    def render_block(b):
        out = [img_html(u) for u in photos.get((b, -1), [])]
        for p, text in enumerate(blocks[b]):
            if text.startswith(TABLE_MARK):
                raw = text[len(TABLE_MARK):]
                rows_ = table_rows(raw)
                if v2 and len({len(r_) for r_ in rows_}) == 1:
                    out.append(ink_table(rows_, col_widths(rows_)[0], tmarks.get(tables.index((b, p)), {}), True))
                else:
                    out.append(render_table(raw))
                if (b, p) in links:
                    out.append(link_html((b, p)))
                # 2026-11-25: 표 뒤로 지정된 사진이 조용히 사라지던 오류 수정(표도 문단 번호를 차지함)
                for item in photos.get((b, p), []):
                    out.append(img_html(item))
                continue
            if ms["hub"] and HUB_POINT.match(text):
                mm = HUB_POINT.match(text)
                # 2026-12-03 민국: 형광펜은 'ㅇㅇ N' 글자에만(이모지는 형광펜 밖)
                emo = (mm.group(1) or "").strip()
                out.append('<p style="margin:0;font-size:19px;font-weight:700;">%s<mark style="background:%s;'
                           'font-weight:700;">%s %s</mark> %s</p>' % (esc(emo) + " " if emo else "", POINT_BG,
                                                                     esc(mm.group(2)), mm.group(3), esc(mm.group(4))))
                continue
            if YE_NOTE.match(text):
                mm = YE_NOTE.match(text)
                out.append('<p style="margin:0;font-size:19px;font-weight:700;"><mark style="background:%s;'
                           'font-weight:700;">%s</mark> %s</p>' % (POINT_BG, esc(mm.group(1)), esc(mm.group(2))))
                continue
            if ms["hub"] and URL_LINE.match(text):
                out.append('<p style="margin:0;"><a href="%s">%s</a></p>' % (html.escape(text), esc(text)))
                continue
            if (b, p) in label_marks:
                lc, ls = label_marks[(b, p)]
                out.append('<p style="margin:0;"><mark style="background:%s;font-weight:700;">%s</mark>%s</p>'
                           % (lc, esc(ls), esc(text[len(ls):])))
                for item in photos.get((b, p), []):
                    out.append(img_html(item))
                continue
            sents = SENT_SPLIT.split(text)
            colored = dict(marks.get((b, p), []))
            if v2:
                out.append('<p style="margin:0;">%s</p>' % paint(text, colored))
                if (b, p) in links:
                    out.append(link_html((b, p)))
                for item in photos.get((b, p), []):
                    out.append(img_html(item))
                continue
            parts = [('<mark style="background:%s;font-weight:700;">%s</mark>' % (colored[k], esc(s)))
                     if k in colored else esc(s) for k, s in enumerate(sents)]
            out.append('<p style="margin:0;">%s</p>' % " ".join(parts))
            if (b, p) in links:
                out.append(link_html((b, p)))
            for item in photos.get((b, p), []):
                out.append(img_html(item))
        return BL.join(out)

    # ---- 규칙 점검(멈추지 않고 알림만. 빈 문단은 gate.py가 멈춤) ----
    if spec["marks"]:
        for where, head in unmarked_paras(ms, spec):
            warns.append("형광펜 없는 문단 %s: %s…" % (where, head))
    if v2:
        warns += ink_problems(ms, spec)
        nred = sum(1 for c, _ in spec["marks"] if c == RED_TEXT)
        if not 2 <= nred <= 5:
            warns.append("붉은 글자 %d곳 (서문 1곳과 가장 중요한 곳, 2~5곳)" % nred)
        if any(c == "#ffcdc0" for c, _ in spec["marks"]):
            warns.append("리뉴얼은 빨강 형광펜 대신 '붉:'(붉은 글자)을 씀")
        for q in range(len(sum_text)):
            if q not in sum_marks:
                warns.append("요약 %d번째 줄에 형광펜이 없음" % (q + 1))
    for b in range(len(blocks) if not v2 else 0):
        name = "서문" if b == 0 else "소제목 %d" % b
        cols = [c for (bb, p), lst in marks.items() if bb == b for _, c in lst]
        red = cols.count("#ffcdc0")
        sub = cols.count("#c2f4db") + cols.count("#b0f1ff")
        nphoto = sum(len(v) for (bb, p), v in photos.items() if bb == b)
        if spec["marks"] and not (b > 0 and ms["sections"][b - 1].get("hub")):   # 허브 묶음은 포인트마다 빨강 허용
            if b == 0 and red != 1:
                warns.append("%s: 빨강 %d개 (1개여야 함)" % (name, red))
            if b > 0 and not 1 <= red <= 2:
                warns.append("%s: 빨강 %d개 (1~2개여야 함)" % (name, red))
            if sub > 2:
                warns.append("%s: 초록+파랑 %d개 (최대 2개, 나열 문장 초록은 예외)" % (name, sub))
        if spec["photos"] and b > 0 and not ms["sections"][b - 1].get("hub") and nphoto > 2:
            warns.append("%s: 사진 %d장 (2장까지)" % (name, nphoto))
        for p in range(len(blocks[b])):
            pc = [c for _, c in marks.get((b, p), [])]
            if "#ffcdc0" in pc and "#fff8b2" in pc:
                warns.append("%s %d번째 문단: 빨강과 노랑이 함께 있음" % (name, p + 1))
            if pc.count("#fff8b2") > 1:
                warns.append("%s %d번째 문단: 노랑 2개 이상" % (name, p + 1))
            for c in ("#ffcdc0", "#b0f1ff"):
                if pc.count(c) > 1:
                    warns.append("%s %d번째 문단: %s 2개 이상" % (name, p + 1, COLOR_NAME[c]))
            if len(set(pc)) >= 3:
                warns.append("%s %d번째 문단: 색이 3가지 이상 겹침" % (name, p + 1))

    # 2026-12-11 민국: 탭 제목 = 원고 1행(발행 제목). 단축어 발행 도구(naver_paste.js)가 이 제목으로 목록을 띄우고 블로그 글과 대조함.
    # ms-blog 표식 = 어느 블로그 글인지(seoul/minsom). 도구가 서울 화면이면 서울 글만, 민솜 화면이면 민솜 글만 띄움.
    page_title = ms["title"] or spec["title"] or "민솜 서식"
    if spec["photos"] and not any(f.split("/")[-1].lower().startswith("00.") for f, _w, _s in spec["photos"]):
        warns.append("썸네일 00.jpg가 본문에 없음: 대표 사진이 첫 사진으로 잡힘(rules/image.md 서식)")
    h = ['<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">'
         '<meta name="viewport" content="width=device-width,initial-scale=1">'
         '<meta name="ms-blog" content="%s">' % ("seoul" if ms["seoul"] else "minsom") +
         '<title>%s</title></head>' % esc(page_title),
         '<body style="font-family:\'Nanum Gothic\',\'나눔고딕\',sans-serif;padding:22px;'
         'font-size:16px;line-height:1.9;color:#111;margin:0;">',
         '<button onclick="selectArticle()" style="font-size:18px;padding:10px 18px;'
         'margin-bottom:18px;">원고 전체 선택</button>',
         '<div id="article">']
    if v2:   # 2026-12-28 민국 확정: 민솜 = 요약 표 → 서문, 서울 = 서문 → 한눈에 보기 표
        head = '<p style="font-size:18px;font-weight:700;margin:0;">%s</p>'
        if ms["seoul"]:
            h += [render_block(0), BL, head % "한눈에 보기",
                  glance_table(ms["summary"], [(t_, GLANCE_KEYS[k_]) for k_, t_ in spec["gmarks"]])]
        else:
            rows = [V2_LINE.match(s_) for s_ in ms["summary"]]
            h += [head % SUMMARY_TITLE,
                  thin_table([(m_.group(1), "<b>%s</b><br>%s" % (esc(m_.group(2)), paint(m_.group(3), sum_marks.get(q, {}))))
                              for q, m_ in enumerate(rows)]), BL, render_block(0)]
    elif ms["seoul"]:   # 서울(2026-11-17 민국 확정): 서문 → 초록 상자, 번호 없이 '항목: 내용' 5줄. 제목은 상자 안(2026-12-07)
        if ms["intro"]:
            h += [render_block(0), HR]
        h += [BOX_OPEN, BOX_LABEL % "한눈에 보기"]
        h += ['<p style="margin:0;font-weight:700;">%s</p>' % esc(s_) for s_ in ms["summary"]]
        h += ['</div>']
    else:   # 2026-12-07 민국: 옛 형식(7~11월 터진 글) — 가운데 '본문 3줄 요약' 제목 → 진한 테두리 상자 → '목 차'(16px) + 줄(11px) → 서문
        h += [CENTER_TITLE % SUMMARY_TITLE, BL, BOX_OPEN, '<ol style="margin:0;padding-left:22px;">']
        h += ['<li style="font-weight:700;">%s</li>' % esc(s) for s in ms["summary"]]
        h += ['</ol></div>', BL]
        if not ms["hub"]:
            h += [TOC_TITLE]
            h += [TOC_LINE % esc(sec["title"]) for sec in ms["sections"]]
        if ms["intro"]:
            h += [HR, render_block(0)]
    for k, sec in enumerate(ms["sections"], 1):
        h += [HR, ('<p style="font-size:20px;font-weight:700;margin:0;">%s</p>' % esc(NUM_LINE.sub(r"\2", sec["title"])) if v2 else
                   '<p style="font-size:24px;font-weight:700;margin:0;">%s</p>' % esc(sec["title"])),
              BL, render_block(k)]
    if not ms["hub"]:   # 특집 허브글은 링크가 많아 '함께 읽으면 좋은 글' 줄을 넣지 않음(2026-12-03 민국)
        h += [BL, '<p style="margin:0;"><b><u>%s</u></b></p>' % esc(READ_MORE)]
    h += [HR, '<p style="font-size:11px;font-weight:700;margin:0;">%s</p>' % esc(ms["notice_label"]),
          '<p style="font-size:11px;margin:0;">%s</p>' % esc(ms["notice"])]
    if ms["tags"]:
        h += [BL, '<p style="font-size:13px;line-height:1.8;margin:0;">%s</p>' % esc(ms["tags"])]
    h += ['</div>', SCRIPT, '</body></html>']
    return "".join(h), warns


# 2026-11-25 주간 최적화: 글쓰기 세부 규칙을 기계 점검으로 옮김(rules/write.md '자동 점검' 표).
BANNED = ["SRT", "결절점", "앞으로의 전망", "여러분은 어떻게", "정리하며"]
# AI 티 나는 상투 표현(2026-11-25 민국 지적: "글이 너무 AI가 쓴 것 같다"). 2곳 이상이면 알림.
AI_PHRASES = ["셈입니다", "라는 점입니다", "주목할 ", "눈여겨볼", "살펴보겠습니다", "짚어봤습니다", "짚어보겠습니다",
              "알아보겠습니다", "의미합니다", "다시 말해", "한마디로", "무엇보다", "이처럼", "그렇다면",
              "열쇠", "신호탄", "숨은 승자", "판도", "의 무게", "그림이 달라", "시계가", "답은 ", "핵심은 "]
# 독자 행동 지시(2026-12-02 민국: "주민은 이걸 확인해야 한다, 이 노선을 봐야 한다, 지켜봐야 한다 절대 쓰지 마. 그건 내가 찾아서 독자에게 줘야지").
# 1곳이라도 알림. 확인·관찰을 독자에게 넘기지 말고 직접 찾아 분석한 결론을 씀(rules/write.md 3-6 ④).
READER_ORDER = re.compile(r"확인해야|확인할 것|확인하면|지켜봐야|지켜볼|봐야 할|봐야 합니다|첫 신호|첫 확정 신호|매물 광고|근거가 없는 문구|살펴봐야|따져봐야|챙겨야")
# 2026-12-07 민국 "AI 느낌이 안 나야 한다"(rules/human.md 2). 한 번만 나와도 알림.
AI_WORDS3 = ["다양한", "중요한 역할", "기대를 모으", "관심이 쏠리", "귀추가", "본격화", "가속화", "청사진", "탄력을 받",
             "날개를 달", "시너지", "윈윈", "결론적으로", "종합하면", "요약하면", "새로운 국면", "변곡점", "게임 체인저",
             "청신호", "빨간불", "기대감이 커", "눈길을 끈", "이목이 집중", "향후 귀추", "더욱 주목", "한층 더", "획기적",
             "패러다임", "랜드마크로 거듭", "미래 가치", "가치가 재조명", "핵심 축", "중심축", "허브로 도약", "도약할 전망",
             "천장", "그릇", "빈 날짜", "가림막",   # 2026-12-19 주간: 비유 낱말(민국 지적 2회)
             "듣기 싫은 사실"]   # 2026-12-20: 규칙 문구(complex_series 2-5)를 원고에 그대로 옮긴 틀 문장(피클 2편 반복)
# (정규식, 글당 한도, 설명)
AI_COUNTS = [(r"뿐만 아니라", 1, "'~뿐만 아니라'"),
             (r"에 있어(서)? ", 0, "'~에 있어(서)' 번역투"),
             (r"[을를] 통해", 3, "'~를 통해'"),
             (r"할 수 있습니다", 3, "'~할 수 있습니다'"),
             (r"(?:^|[.!]\s)(또한|아울러|한편|특히|이는|이에) ", 3, "'또한·아울러·한편·특히·이는'으로 여는 문장"),
             (r"(전망입니다|보입니다|관건입니다|중요합니다|것입니다)\.", 3, "'~전망·보입니다·관건·중요합니다'로 닫는 문장"),
             (r"[가-힣A-Za-z0-9]+, [가-힣A-Za-z0-9]+, [가-힣A-Za-z0-9]+(?:까지| 등|[와과이가을를은는의에])", 3, "셋 나열('A, B, C')")]
# 2026-12-16 민국 "사람이 안 쓰는 추상 판정 표현을 고칠 것"(human.md 2-11). 12월 원고 104편 실측: '갈립니다' 58편(92회)·'계산입니다' 31편·'구조입니다' 22편·'순서입니다' 20편.
ABSTRACT_JUDGE = re.compile(r"갈립니다|갈린다|갈림길|계산입니다|계산이 나옵니다|구조입니다|구조라서|순서입니다|몫입니다|뜻입니다|차이입니다|숙제|그림입니다|지점입니다|대목입니다|이야기입니다|신호입니다|무게중심|지형이 바뀝")
READER_TOWNS = "동탄|화성|병점|봉담|향남|수원|영통|광교|매교|용인|기흥|수지|처인|남사|성남|분당|판교|야탑|위례|평택|지제|고덕|오산"


def _all_text(ms):
    return "\n".join("\n".join(x for x in sec["paras"] if not x.startswith(TABLE_MARK)) for sec in ms["sections"])


def series_six(ms):
    """2026-12-07 주간: 관문 파일에 6번 줄이 있으면 민국이 지시한 소제목 6개 특집(정보 1·2·3 + 인사이트 4·5·6)으로 본다."""
    import os
    gp = os.path.join(os.path.dirname(os.path.abspath(ms.get("path", ""))), "인사이트관문.txt")
    if not os.path.exists(gp):
        return False
    return any(l.split("|")[0].strip() == "6" for l in open(gp, encoding="utf-8"))


MID = False    # 2026-12-20 민국: 피클 '검색형 중간 글'(--mid) = 소제목 5개, 3,000~4,000자(rules/pickle_write.md 5-5)
# 2026-12-20 도구 보강(피클 연습 글 점검): '~다.' 평서체 문장, 서문 끝 안내 문장은 도구가 못 잡았음
PLAIN_END = re.compile(r"(?<![니])다\.?$")
INTRO_GUIDE = re.compile(r"(맞춰|짚어|살펴|따져|정리해|알아)(봤|보았|봅)습니다|공식 문서로 .{0,10}(정리|확인)")
NEWS = False   # 2026-12-19 민국: 소식글(--news) = 소제목 3~4개, 1,800~2,500자, 인사이트는 마지막 1개, 각도후보·판정 3줄 생략(write.md 3-4-1)
VERDICT_LINE = re.compile(r"^(단계|영향|변수|판정|맞는 가족|피할 가족)\s*:")


def insight_nums(gp, nsec):
    """2026-12-07 민국: 소제목 5~7개. 인사이트 = 마지막 3개(필수) + 관문 파일에 줄을 쓴 3번 이후 번호.
    5개 → 3·4·5, 6개 → 4·5·6(+3), 7개 → 5·6·7(+3·4)."""
    import os
    if NEWS:
        return (str(max(1, nsec)),)
    nsec = max(5, min(7, nsec))
    must = [str(n) for n in range(nsec - 2, nsec + 1)]
    extra = []
    if os.path.exists(gp):
        for l in open(gp, encoding="utf-8"):
            k = l.split("|")[0].strip()
            if k.isdigit() and 3 <= int(k) < nsec - 2 and k not in extra:
                extra.append(k)
    return tuple(sorted(extra + must, key=int))


def gate_check(manuscript_path, ms):
    """2026-11-26 민국 확정 최상위 규칙(rules/write.md 0-1): 3·4·5번 소제목 인사이트 관문.
    원고와 같은 폴더의 '인사이트관문.txt'를 읽어 3·4·5번이 모두 채워졌는지 기계 점검한다.
    줄 양식: 번호|발견(어느 자료 어디)|새 문장|근거1;근거2|독자 영향(어느 동네·무엇·언제)|기사·문서에 이미 있는 문장인가(아니오)"""
    import os
    warns = []
    gp = os.path.join(os.path.dirname(os.path.abspath(manuscript_path)), "인사이트관문.txt")
    if not os.path.exists(gp):
        return ["인사이트관문.txt 없음 — 3·4·5번 인사이트 관문을 통과하기 전에는 원고를 보여주지 않음(write.md 0-1)"]
    # 2026-12-07 민국: 독창 각도 절차(rules/angle.md 2 ⑤)·소재 시험(rules/human.md 3)
    ap_ = os.path.join(os.path.dirname(os.path.abspath(manuscript_path)), "각도후보.txt")
    if NEWS:
        pass
    elif not os.path.exists(ap_):
        warns.append("각도후보.txt 없음 — 흔한 각도 목록·렌즈 L1~L9 후보 9개·시험표를 먼저(angle.md 2)")
    else:
        al = [l.strip() for l in open(ap_, encoding="utf-8") if l.strip()]
        cand = [l for l in al if re.match(r"^L\d", l)]
        if not any(l.startswith("흔한 각도") for l in al):
            warns.append("각도후보.txt에 '흔한 각도:' 줄 없음(angle.md 2 ①)")
        if len(cand) < 9:
            warns.append("각도후보.txt 후보 %d개 (렌즈 L1~L9로 9개 이상, angle.md 2 ②)" % len(cand))
        if not any(l.startswith("결정") for l in al):
            warns.append("각도후보.txt에 '결정: …' 줄 없음 — 독자가 이번 주에 내릴 결정 1가지(human.md 3)")
    NS = insight_nums(gp, len(ms["sections"]))   # 2026-12-07: 마지막 3개 필수 + 관문 파일에 적은 3번 이후
    rows = {}
    for line in open(gp, encoding="utf-8"):
        f = [x.strip() for x in line.strip().split("|")]
        if len(f) >= 6 and f[0] in NS:
            rows[f[0]] = f
    for n in NS:
        f = rows.get(n)
        if not f:
            warns.append("인사이트 관문 %s번 줄 없음 (write.md 0-1)" % n)
            continue
        # 2026-11-28 민국(write.md 0-0): 8칸 양식 = 번호|독자 피부 질문|현실 주장|발견|새 문장|근거|독자 영향|아니오
        if len(f) < 8:
            warns.append("인사이트 관문 %s번 옛 6칸 양식 — '독자 피부 질문|현실 주장' 두 칸을 앞에 넣어 8칸으로(write.md 0-0)" % n)
            f = f + [""] * (8 - len(f))
        else:
            q, claim = f[1], f[2]
            if not re.search(r"(내 |내가|우리|얼마|어디|언제|어떻게|무엇|몇 )", q):
                warns.append("인사이트 관문 %s번 독자 피부 질문이 독자 말투가 아님(내·우리·얼마·어디·언제) — write.md 0-0" % n)
            if not claim or claim == f[4]:
                warns.append("인사이트 관문 %s번 현실 주장 칸이 비었거나 새 문장과 같음 — write.md 0-0" % n)
            elif re.search(r"(흡수|충분|여유가 생|이주하면 된|정부 계산상|공급될 예정)", claim):
                warns.append("인사이트 관문 %s번 현실 주장이 교과서형(흡수·충분·여유·정부 계산 그대로) — 현실 지표로 검증한 주장으로(write.md 0-0)" % n)
            f = [f[0]] + f[3:]   # 아래 기존 점검은 발견|새 문장|근거|독자 영향|아니오 순서
        if not all(f[1:5]):
            warns.append("인사이트 관문 %s번 빈칸 있음 — 발견·새 문장·근거·독자 영향 모두 필요" % n)
        if len([x for x in f[3].split(";") if x.strip()]) < 2:
            warns.append("인사이트 관문 %s번 근거 자료 2개 미만 (정보 전달로 간주)" % n)
        if not f[5].startswith("아니오"):
            warns.append("인사이트 관문 %s번 '이미 있는 문장' — 문서·기사 내용을 옮긴 정보 전달임" % n)
    if len(ms["sections"]) >= 5:
        # 2026-11-28 민국(write.md 0-0): 인사이트 소제목의 교과서 표현 점검
        tb = r"(자연스럽게 흡수|흡수할 여력|흡수된다|흡수됩니다|공급이 충분|여유가 생깁|이주하면 됩니다|받아줄 그릇|정부 계산상)"
        for n in [int(x) for x in NS]:
            body = " ".join(ms["sections"][n - 1].get("paras", [])) if isinstance(ms["sections"][n - 1].get("paras"), list) else str(ms["sections"][n - 1])
            hits = sorted(set(re.findall(tb, body)))
            if hits:
                warns.append("%d번 인사이트 소제목에 교과서 표현 %s — 정부 계산을 현실 지표(전세 매물·전월세 가격·통근·학군)로 검증한 주장인지 확인(write.md 0-0)" % (n, ",".join(hits)))
        for n in ((3,) if "3" in NS else ()):   # 3번을 인사이트로 쓸 때만 정보형 이름 점검
            if n == 3 and re.search(r"(시점|일정|노선도|정거장|위치|개통|완공 순서|출근 경로)$", ms["sections"][2]["title"]):
                warns.append("3번 소제목 이름이 정보형(시점·일정·노선도 등) — 인사이트 소제목인지 다시 확인")
    return warns


def gate_summary(manuscript_path, nsec=5):
    """2026-11-26 민국: 점검 결과에 '인사이트를 썼는지 안 썼는지'를 소제목별로 꼭 보여 준다.
    인사이트관문.txt 기준으로 3·4·5번 각각 '있음'(새 문장 앞부분) 또는 '없음'(이유)을 한 줄로 만든다."""
    import os
    gp = os.path.join(os.path.dirname(os.path.abspath(manuscript_path)), "인사이트관문.txt")
    if not os.path.exists(gp):
        return "인사이트 판정: 3·4·5번 모두 없음(인사이트관문.txt 없음)"
    NS = insight_nums(gp, nsec)
    rows = {}
    for line in open(gp, encoding="utf-8"):
        f = [x.strip() for x in line.strip().split("|")]
        if len(f) >= 6 and f[0] in NS:
            rows[f[0]] = f
    out = []
    for n in NS:
        f = rows.get(n)
        if not f:
            out.append("%s번 없음(관문 줄 없음)" % n)
        elif len(f) < 8:
            out.append("%s번 없음(독자 피부 질문·현실 주장 칸 없음, 0-0)" % n)
            continue
        elif not all(f[1:8]):
            out.append("%s번 없음(빈칸)" % n)
        elif len([x for x in f[5].split(";") if x.strip()]) < 2:
            out.append("%s번 없음(근거 1개)" % n)
        elif not f[7].startswith("아니오"):
            out.append("%s번 없음(이미 있는 문장)" % n)
        else:
            out.append("%s번 있음(질문: %s / 주장: %s)" % (n, f[1][:18], f[2][:20]))
    return "인사이트 판정: " + " / ".join(out)


# 2026-12-07 민국: "3줄 요약이 읽으나 마나, 뻔한 얘기 하지 마라" → rules/write.md 3-5-1
SUMMARY_VAGUE = re.compile(r"달려 있|관건|중요합니다|필요합니다|현실적입니다|지켜봐|지켜볼|주목|기대|전망|가능성|여부는|변수|과제|숙제|아직 .{0,20}전입니다")
SUMMARY_NEWS = re.compile(r"(했|됐|빠졌|내놨|놨|냈|요청했|밝혔|들어갔|발표했|반영됐|착공했)습니다\.?$")


SUB_TAG = re.compile(r"(경과|과정|일정|현황|개요|배경|정리|소개|의미|전망|단계|살펴보기|알아보기|무엇인가|무엇이 .{0,10}나|어떤 .{0,10}인가)$")


def summary_check(ms):
    out = []
    for n, l in enumerate(ms["summary"], 1):
        m = SUMMARY_VAGUE.search(l)
        if m:
            out.append("요약 %d번 뻔한 맺음말 '%s' — 이 글에서만 나오는 주장으로(write.md 3-5-1)" % (n, m.group(0)))
        if SUMMARY_NEWS.search(l):
            out.append("요약 %d번이 기사 사실 문장('…%s') — 관문 '현실 주장'에서 가져온 주장으로(write.md 3-5-1)" % (n, l[-8:]))
    return out


def review(ms, paras_all, wide=False):
    """원고 점검. (경고 목록, 분량) 반환. 원고는 고치지 않는다."""
    warns = []
    body = "\n".join([ms["title"]] + ms["summary"] + [s["title"] for s in ms["sections"]] +
                     [x.replace(TABLE_MARK, "") for x in paras_all] +
                     ([ms["notice"]] if ms["seoul"] else []))   # 2026-11-19: 민솜 분량에서 투자 유의사항 제외
    text_only = "\n".join([ms["title"]] + ms["summary"] + [x for x in paras_all if not x.startswith(TABLE_MARK)])
    # ---- 제목 ---- (2026-12-02 민국: 제목 규칙 폐지·자율, write.md 3-1. 길이·숫자·동네 이름 점검 없음)
    if wide:
        # 2026-11-26 민국: 넓히기·특집 글은 새 독자 유입용이라 동탄을 끌어오지 않는다(write.md 0-2)
        if re.search("동탄", "\n".join(ms["summary"] + paras_all)):
            warns.append("--wide(넓히기) 글에 '동탄'이 있음 — 그 지역 자체 인사이트로만 씀(write.md 0-2)")
    # ---- 금지 표기 ----
    for w in BANNED:
        n = body.count(w)
        if n:
            warns.append("금지 표기 '%s' %d곳%s" % (w, n, " — 고속열차는 KTX로" if w == "SRT" else ""))
    fp = re.findall(r"(?<![가-힣])(저는|제가|필자는)|(라고 봅니다|라고 생각합니다)", body)
    fp = [a or b for a, b in fp]
    if fp:   # 2026-11-17 민국 확정: 1인칭·'~라고 봅니다' 금지
        warns.append("1인칭 표현 %d곳 (%s) — 단정형 결론으로 바꿔야 함" % (len(fp), ", ".join(sorted(set(fp)))))
    # ---- AI 티 ----
    hits = [(w, text_only.count(w)) for w in AI_PHRASES if text_only.count(w)]
    if sum(n for _, n in hits) >= 2:
        warns.append("AI 티 표현 %d곳 (%s) — 사실 문장으로 바꿈" % (sum(n for _, n in hits), ", ".join("%s×%d" % h for h in hits)))
    ro = READER_ORDER.findall(text_only)
    if ro:   # 2026-12-02 민국: 독자에게 확인·관찰을 지시하는 문장 금지
        warns.append("독자 행동 지시 %d곳 (%s) — 독자에게 확인·관찰을 넘기지 말고 직접 분석한 결론으로(write.md 3-6 ④)" % (len(ro), ", ".join(sorted(set(ro)))))
    # ---- 빈 문장(2026-11-27 민국: "없으면 굳이 말을 안 해도 되는 거야") — 1곳이라도 알림 ----
    empty = []
    for s in SENT_SPLIT.split(" ".join(x for x in paras_all if not x.startswith(TABLE_MARK))):
        s = s.strip()
        if not s:
            continue
        official = re.search(r"(밝혔|해명|답했|답변|설명했|공고했)", s)   # 기관이 공식으로 밝힌 '미정'은 사실이라 제외
        if not official and (re.search(r"(자료|문서|계획|발표)(에|에는|에도) (없|나오지 않|담기지 않|적혀 있지 않)", s)
                or re.search(r"아직 (공개|확정|발표|결정|정해지)(되지|지) 않았", s)
                or re.search(r"확정 전입니다|알려지지 않았습니다|확인되지 않았습니다", s)):
            empty.append(("정보 부재 고지", s))
        elif (re.search(r"만으로는? .{0,20}(수 없습니다|어렵습니다|이릅니다)", s)
                or re.search(r"(판단|단정|결론)(은|을|하기|할 수).{0,25}(수 없습니다|어렵습니다|이릅니다)", s)
                or "지켜봐야" in s):
            empty.append(("판단 보류", s))
        elif (re.search(r"1차(로|적으로).{0,30}최종", s)
                or re.search(r"각각 .{0,40}(확인해야|정해집니다|갈립니다)", s)):
            empty.append(("정리형 대구", s))
    if empty:
        warns.append("빈 문장 %d곳 (지워도 사실이 줄지 않는 문장은 뺌, write.md 3-6): %s" % (
            len(empty), " / ".join("[%s] %s…" % (k, s[:30]) for k, s in empty[:3])))
    plain = [x.strip() for x in ms["summary"] + [y for p in paras_all if not p.startswith(TABLE_MARK) for y in SENT_SPLIT.split(p)]
             if x.strip() and PLAIN_END.search(x.strip()) and not VERDICT_LINE.match(x.strip())]
    if plain:   # 2026-12-20: 민솜·서울 모두 '~입니다'체(human.md 2-12). '~다.' 평서체가 섞이면 알림
        warns.append("'~다.' 평서체 문장 %d개 ('~입니다'체로) 예: %s…" % (len(plain), plain[0][:25]))
    guide = [x for x in ms["intro"] if INTRO_GUIDE.search(x)]
    if guide:   # write.md 3-4: 서문 끝 안내 문장("공식 문서로 짚어봤습니다") 금지
        warns.append("서문 안내 문장 %d곳 (write.md 3-4) 예: %s…" % (len(guide), INTRO_GUIDE.search(guide[0]).group(0)))
    na = len(re.findall(r"이 아니라|가 아니라", text_only))
    if na > 2:
        warns.append("'A가 아니라 B' 문형 %d곳 (글당 2곳 이내)" % na)
    sents = [x for p in paras_all if not p.startswith(TABLE_MARK) for x in SENT_SPLIT.split(p) if x.strip()]
    longs = [x for x in sents if len(x) > 80]
    if longs:
        warns.append("80자 넘는 문장 %d개 (한 문장에 한 내용) 예: %s…" % (len(longs), longs[0][:25]))
    rq = [x for x in sents if x.rstrip().endswith("?")]
    if rq:
        warns.append("본문 물음표 문장 %d개 (본문은 평서문, 질문은 소제목에만)" % len(rq))
    # ---- 구조 ----
    if ms["seoul"] and not NEWS:   # 서울 규격: 소제목 5~6개, 3,500~5,500자 (rules/seoul.md 6-4). 2026-12-19: 서울 소식글은 아래 NEWS 규격(relay.md R-3)
        if not 5 <= len(ms["sections"]) <= 6:
            warns.append("소제목 %d개 (서울 글은 5~6개)" % len(ms["sections"]))
        if not 3500 <= len(body) <= 5500:
            warns.append("분량 약 %d자 (서울 글은 3,500~5,500자)" % len(body))
    elif NEWS:   # 2026-12-19 민국: 소식글 2편은 글자 수 차등(write.md 3-4-1)
        if not 3 <= len(ms["sections"]) <= 4:
            warns.append("소제목 %d개 (소식글은 3~4개: 정보 2~3 + 마지막 인사이트 1)" % len(ms["sections"]))
        if not 1800 <= len(body) <= 2500:
            warns.append("분량 약 %d자 (소식글은 1,800~2,500자)" % len(body))
    else:
        # 2026-12-19 민국: 긴 글은 서문에 '민솜 판정 3줄'(write.md 3-4-2)
        if not ms["hub"] and sum(1 for x in ms["intro"] if VERDICT_LINE.match(x.strip())) < 3:
            warns.append("서문 판정 3줄 없음 — 서문 끝에 '단계:'·'영향:'·'변수:'(단지 시리즈는 '판정:'·'맞는 가족:'·'피할 가족:') 세 줄(write.md 3-4-2)")
        nsec = len(ms["sections"])   # 2026-12-07 민국: 소제목 5~7개(옛 형식), 앞 2~4개 정보 + 마지막 3개 이상 인사이트
        if not 5 <= nsec <= 7:
            warns.append("소제목 %d개 (5~7개: 앞 정보 2~4개 + 마지막 인사이트 3개 이상)" % nsec)
        lo, hi = (4000, 5000) if nsec <= 5 else (5000, 6500)
        if MID:
            lo, hi = 3000, 4000
        if len(body) > hi or len(body) < lo:
            warns.append("분량 약 %d자 (%s)" % (len(body), "검색형 중간 글은 3,000~4,000자(--mid)" if MID else "소제목 5개 4,000~5,000자, 6~7개 5,000~6,500자"))
    # 2026-11-25 민국 긴급 수정: 소제목은 명사형·'~한 이유'로 끝냄. '~나요'·'~까요' 같은 '~요' 질문 어미 금지.
    # 2026-12-19 주간: 명사 '수요·필요·중요·주요·개요'로 끝나는 소제목은 '~요' 어미가 아님(도구 오탐 수정)
    yo = [s["title"] for s in ms["sections"]
          if re.sub(r"[?？\s]+$", "", s["title"]).endswith("요")
          and not re.sub(r"[?？\s]+$", "", s["title"]).endswith(("수요", "필요", "중요", "주요", "개요"))]
    if yo:
        warns.append("소제목 '~요' 어미 %d개 (명사형이나 '~한 이유'로 끝냄) 예: %s" % (len(yo), yo[0][:25]))
    # 2026-12-07 민국: "소제목이 성의 없다, 목차만 보고 읽을지 정하게 키워드·후킹이 보여야" → rules/write.md 3-4 '소제목 이름 = 작은 제목'
    if not ms["hub"]:
        for sec in ms["sections"]:
            t = re.sub(r"^\d+\.\s*", "", sec["title"]).rstrip(" ?？")
            m = SUB_TAG.search(t)
            if m:
                warns.append("소제목 꼬리표 '%s' — 이 소제목에서 찾은 것을 이름에(write.md 3-4): %s" % (m.group(0).strip(), t[:25]))
            if not 18 <= len(t) <= 38:
                warns.append("소제목 %d자 (18~38자): %s" % (len(t), t[:25]))
        if sum(1 for sec in ms["sections"] if re.search(r"\d", re.sub(r"^\d+\.\s*", "", sec["title"]))) < 2:
            warns.append("숫자가 들어간 소제목 2개 미만 — 목차에서 발견이 보이게(write.md 3-4)")
    sizes = []
    for sec in ms["sections"]:
        n = len(sec["title"]) + sum(len(x.replace(TABLE_MARK, "")) for x in sec["paras"])
        sizes.append(n)
        if n > 1100:   # 2026-11-24: 소제목 800~1,000자, 최대 1,100자
            warns.append("소제목 '%s' %d자 (최대 1,100자, 넘으면 둘로 나눔)" % (sec["title"][:15], n))
    if len(sizes) > 1 and min(sizes) and max(sizes) > min(sizes) * 1.5:
        warns.append("소제목 길이 차이 큼: 가장 긴 것 %d자 / 가장 짧은 것 %d자 (1.5배 이내)" % (max(sizes), min(sizes)))
    if ms["sections"]:
        last = [x for x in ms["sections"][-1]["paras"] if not x.startswith(TABLE_MARK)]
        if last and last[-1].rstrip().endswith("?"):
            warns.append("마지막 문장이 의문문 — 단정형 결론 + 이유로 끝냄")
    arts = set(re.findall(r"제\d+조(?:의\d+)?", text_only))
    if len(arts) > 1:
        warns.append("법 조문 번호 %d종 (%s) — 글당 1개" % (len(arts), ", ".join(sorted(arts))))
    if not ms["seoul"]:   # 2026-11-25 민국 긴급: 투자 유의사항은 300자 이내(분량에는 포함하지 않음)
        nl = len(ms["notice"].strip())
        if nl > 300:
            warns.append("투자 유의사항 %d자 (300자 이내로 줄여야 함)" % nl)
    ntab = sum(1 for x in paras_all if x.startswith(TABLE_MARK))
    # 2026-12-11 민국: 정비사업 '내 돈 3구간' 글은 표 2~3개(서울 rules/seoul.md 6-5, 민솜 재개발 write.md 3-8-1 '가정 계산')
    tmax = 3 if (ms["seoul"] or "가정 계산" in text_only) else 1
    if ntab > tmax:
        warns.append("표 %d개 (글당 최대 %d개)" % (ntab, tmax))
    for x in paras_all:
        if not x.startswith(TABLE_MARK):
            continue
        rows = table_rows(x[len(TABLE_MARK):])
        ncol = max(len(r) for r in rows)
        limit = 8 if ncol <= 3 else 5
        if ncol > 4:
            warns.append("표 열 %d개 (최대 3개, 부득이하면 4개)" % ncol)
        for r in rows:
            for c in r:
                if len(c) > limit:
                    warns.append("표 칸 '%s' %d자 (열 %d개면 칸당 %d자 이내, 휴대폰 좌우 스와이프 방지)" % (c, len(c), ncol, limit))
    # 2026-11-24 민국 확정: "거의 모든 문장마다 줄바꿈한 느낌" → 소제목 문단은 3~4문장, 소제목당 3~5문단.
    # 짧은 꼬리 문단(1~2문장)은 형광펜을 칠하기 애매하므로 앞 문단에 합칩니다.
    def nsent(x):
        return len([s for s in SENT_SPLIT.split(x) if s.strip()])
    shortp, longp, badsec = 0, 0, []
    for sec in ms["sections"]:
        ps = [x for x in sec["paras"] if not x.startswith(TABLE_MARK) and x.replace(" ", "") != READ_MORE.replace(" ", "")]  # 2026-11-25: 맨 끝 '함께 읽으면' 줄은 문단 수·짧은 문단 점검에서 뺀다(서식 단계에서 자동 삽입되는 줄)
        # 2026-12-16 도구 오류 수정(human.md 2-10과 충돌): 한 문장 문단과 5~6문장 문단은 허용, 2문장 문단·7문장 이상만 알림
        shortp += sum(1 for x in ps if nsent(x) == 2)
        longp += sum(1 for x in ps if nsent(x) > 6)
        if not 3 <= len(ps) <= 6:
            badsec.append("%s %d문단" % (sec["title"][:10], len(ps)))
    # 2026-12-07 주간(write.md 3-4): 문단 200자 이내
    longc = [x for sec in ms["sections"] for x in sec["paras"]
             if not x.startswith(TABLE_MARK) and len(x) > (320 if nsent(x) >= 5 else 200)]  # 2026-12-16: 5~6문장 문단(human.md 2-10)은 320자까지
    if longc:
        warns.append("200자 넘는 문단 %d개 — 둘로 나누거나 줄임(write.md 3-4) 예: %s…" % (len(longc), longc[0][:20]))
    # 2026-12-07 주간(write.md 3-6): 회의록 발언은 기관 이름이 주어, 직함 줄임말 금지
    tt = re.findall(r"(?:^|[\s(])((?:같은 )?(?:과장|국장|위원장|팀장|실장)(?:은|이) )", _all_text(ms))
    if tt:
        warns.append("직함 줄임말 %d곳(%s) — 발언 주체는 '화성시는'처럼 기관 이름으로(write.md 3-6)" % (len(tt), tt[0].strip()))
    if shortp:
        warns.append("소제목 안 2문장 문단 %d개 (한 문장 문단 또는 3~6문장으로, human.md 2-10)" % shortp)
    # 2026-11-25 민국: "영향이 작다"로 끝내지 말고 영향이 큰 곳을 소개(write.md 3-8 독자 영향 시험)
    _body = "\n".join("\n".join(sec["paras"]) for sec in ms["sections"])
    if re.search(r"영향(은|이)\s*(작|크지 않|미미)", _body):
        warns.append("'영향이 작다' 표현 — 영향이 큰 동네·사업장을 근거와 함께 소개하는 문장으로 바꿈(write.md 3-8)")
    if longp:
        warns.append("문장이 7개 이상인 문단 %d개 (문단은 1~6문장, human.md 2-10)" % longp)
    if badsec:
        warns.append("소제목 문단 수가 3~6개 밖: %s" % ", ".join(badsec))
    # ---- AI 티 2단계(2026-11-24 분석): 같은 어미 반복·명사형 종결·출처 머리말 반복·같은 숫자 반복 ----
    run, runs = 0, 0
    for s in sents:
        if s.rstrip().endswith("입니다."):
            run += 1
            if run == 4:
                runs += 1
        else:
            run = 0
    if runs:
        warns.append("'~입니다.'로 끝나는 문장 4개 연속 %d곳 (어미를 섞음: ~합니다·~됩니다·~있습니다·~났습니다)" % runs)
    nom = re.findall(r"(구조|규모|상태|단계|상황|모습|흐름|구간|수준)입니다", text_only)
    if len(nom) > 2:
        warns.append("명사형 종결('~구조/규모/상태/단계입니다') %d곳 (글당 2곳 이내, 동사로 끝냄)" % len(nom))
    for sec in ms["sections"]:
        st = " ".join(x for x in sec["paras"] if not x.startswith(TABLE_MARK))
        n = len(re.findall(r"\d{4}년 \d{1,2}월(?: \d{1,2}일)? ?(?:보도자료|발표|계획|자료)", st))
        if n > 1:
            warns.append("소제목 '%s' 출처 머리말(기관·날짜·발표) %d번 (소제목당 1번, 나머지는 생략)" % (sec["title"][:10], n))
    sec_text = " ".join(x for s in ms["sections"] for x in s["paras"] if not x.startswith(TABLE_MARK))
    nums = re.findall(r"\d[\d,.]*(?:분|%|억 원|만 명|천 명|km|만 대)", sec_text)   # 연도는 일정 글에서 반복이 자연스러워 제외
    rep = sorted({(n, nums.count(n)) for n in nums if nums.count(n) >= 4}, key=lambda z: -z[1])
    if rep:
        warns.append("같은 숫자 4번 이상 반복: %s (핵심 숫자는 2~3번, 소제목 결론끼리 겹치지 않게)" % ", ".join("%s×%d" % r for r in rep[:4]))
    # 2026-12-07 민국(human.md 2-8): 제목 낱말이 소제목 3개 이상에 반복되면 검색용 기계 글로 보임
    if not ms["hub"] and ms["title"]:
        GEN = {"이유", "시기", "개통", "노선", "정리", "총정리", "연장", "사업", "계획", "발표", "확정", "진짜", "정작"}
        toks = {re.sub(r"[^0-9A-Za-z가-힣·-]", "", t) for t in ms["title"].split()}
        toks = {re.sub(r"(은|는|이|가|을|를|의|에|도|만|까지|부터|으로|로)$", "", t) for t in toks}
        rept = [t for t in toks if len(t) >= 2 and t not in GEN
                and sum(1 for sec in ms["sections"] if t in sec["title"]) >= 3]
        if rept:
            warns.append("제목 낱말이 소제목 3개 이상에 반복: %s — 연관어는 소제목 1~2개에만(human.md 2-8)" % ", ".join(sorted(rept)))
    # ---- AI 티 3단계(2026-12-07 민국 "글·제목·내용·사진 절반이 AI 느낌", rules/human.md) ----
    w3 = [w for w in AI_WORDS3 if w in text_only]
    if w3:
        warns.append("AI 상투어 %d종(%s) — 구체적인 사실·장소·숫자로 바꿈(human.md 2)" % (len(w3), ",".join(w3[:5])))
    for pat, lim, why in AI_COUNTS:
        n = len(re.findall(pat, text_only))
        if n > lim:
            warns.append("%s %d곳 (글당 %d곳 이내, human.md 2)" % (why, n, lim))
    lens = [len(x) for x in sents if len(x) > 5]
    if len(lens) >= 20:
        mean = sum(lens) / len(lens)
        cv = (sum((x - mean) ** 2 for x in lens) / len(lens)) ** 0.5 / mean
        short = sum(1 for x in lens if x <= 25) / len(lens)
        # 2026-12-07 실측: 7~11월 터진 글 변동 0.44~0.50·25자 이하 14~22% / 11-16 이후 글 0.24~0.34·11% 이하
        if cv < 0.40 or short < 0.15:
            warns.append("문장 리듬이 고름(길이 변동 %.2f, 25자 이하 짧은 문장 %.0f%%) — 옛 터진 글 기준 0.40 이상·15%% 이상(human.md 2-1)" % (cv, short * 100))
    aj = ABSTRACT_JUDGE.findall(text_only)
    if len(aj) > 2:
        warns.append("추상 판정 표현 %d곳(%s) — 글당 2곳 이내. '무엇이 몇 분·몇 원·몇 년 차이 나는지' 사실 문장으로 바꿈(human.md 2-11)" % (len(aj), ",".join(sorted(set(aj))[:5])))
    # 2026-12-16 문단 리듬(human.md 2-10): 12월 원고 2,886문단이 문단당 3.5문장 ± 0.6으로 거의 같았음
    pcounts = []
    for sec in ms["sections"]:
        for x in sec["paras"]:
            if x.startswith(TABLE_MARK) or len(x) < 40:
                continue
            pcounts.append(len([t for t in re.split(r"(?<=[다요])\.\s*", x) if t.strip()]))
    if len(pcounts) >= 10:
        pm = sum(pcounts) / len(pcounts)
        psd = (sum((c - pm) ** 2 for c in pcounts) / len(pcounts)) ** 0.5
        if psd < 0.9:
            warns.append("문단 길이가 고름(문단당 %.1f문장 ± %.1f) — 한 문장 문단과 5문장 넘는 문단을 섞음(human.md 2-10)" % (pm, psd))
    if not ms["tags"]:
        warns.append("태그 줄이 없습니다.")
    return warns, len(body)


def layout_check(page, ms):
    """2026-12-07 민국: 요약 제목 가운데·상자 진한 테두리·'목 차' 16px·목차 줄 11px이 실제 HTML에 들어갔는지 확인.
    하나라도 빠지면 멈춤(납품 금지)."""
    if ms.get("v2"):
        need = [("요약 표", '<p style="font-size:18px;font-weight:700;margin:0;">%s</p>' % ("한눈에 보기" if ms["seoul"] else SUMMARY_TITLE)),
                ("먹선 표", "border-top:%s;" % INK_LINE) if ms["seoul"] else ("얇은 표", "color:#6a736f;width:22%;")]
    elif ms["seoul"]:
        need = [("상자 진한 테두리(4px 검정)", BOX_OPEN)]
    else:
        need = [("'본문 3줄 요약' 제목 가운데 정렬", CENTER_TITLE % SUMMARY_TITLE),
                ("상자 진한 테두리(4px 검정)", BOX_OPEN)]
        if not ms["hub"]:
            need += [("'목 차' 제목(가운데·16px·굵게)", TOC_TITLE)]
            need += [("목차 줄 11px: " + sec["title"][:15], TOC_LINE % esc(sec["title"])) for sec in ms["sections"]]
    miss = [name for name, snip in need if snip not in page]
    if miss:
        die("서식 점검 실패 - " + " / ".join(miss))
    print("서식 점검 통과: " + " / ".join(name.split(":")[0] for name, _ in need[:4]))


def main():
    ap = argparse.ArgumentParser(description="민솜 서식 변환")
    ap.add_argument("manuscript")
    ap.add_argument("spec", nargs="?")
    ap.add_argument("-o", "--out", default="index.html")
    ap.add_argument("--check", action="store_true", help="서식 페이지를 만들지 않고 원고 점검만")
    ap.add_argument("--old-check", action="store_true", help="옛 v3 문체·구조 점검도 함께(2026-12-24 v4부터 기본으로는 하지 않음, 점검은 tools/gate.py)")
    ap.add_argument("--wide", action="store_true", help="넓히기·특집 글: 제목 동탄 필수 검사 대신 동탄 사용 금지 검사(write.md 0-2)")
    ap.add_argument("--mid", action="store_true", help="피클 검색형 중간 글: 소제목 5개·3,000~4,000자(rules/pickle_write.md 5-5)")
    ap.add_argument("--news", action="store_true", help="소식글(하루 2편): 소제목 3~4개·1,800~2,500자·인사이트 마지막 1개(write.md 3-4-1)")
    a = ap.parse_args()
    global NEWS, MID
    NEWS = a.news
    MID = a.mid

    try:
        ms = parse_manuscript(open(a.manuscript, encoding="utf-8").read())
        ms["path"] = a.manuscript   # 2026-12-07: series_six가 관문 파일 위치를 찾음
        spec = parse_spec(open(a.spec, encoding="utf-8").read() if a.spec and not a.check else "")
    except OSError as e:
        die("파일을 열 수 없습니다: %s" % e)

    paras_all = [x for x in ms["intro"] + [y for s in ms["sections"] for y in s["paras"]]]
    warns = []
    if not a.check:
        page, warns = build(ms, spec)
        layout_check(page, ms)
        with open(a.out, "w", encoding="utf-8") as f:
            f.write(page)
    more, nbody = review(ms, paras_all, a.wide)
    if a.old_check:
        warns += more
        if not ms["hub"]:
            warns += summary_check(ms)
    if ms["hub"]:   # 특집 허브글: 구조·분량·관문 점검은 빼고 표기·문장 점검만(rules/format.md 5-10)
        warns = [w for w in warns if not re.search(r"소제목|분량|문단|인사이트|관문|요약", w)]
    elif a.check and a.old_check:   # 민솜·서울 모두 적용(2026-11-26 민국 "앞으로도")
        warns += gate_check(a.manuscript, ms)
    if a.check:
        print("점검: 소제목 %d개 / 원고 분량 약 %d자(태그·유의사항 제외)" % (len(ms["sections"]), nbody))
        if ms["hub"]:
            print("특집 허브글 모드: 묶음 제목·포인트·링크 서식 적용(구조·관문 점검 생략)")
        elif a.old_check:
            print(gate_summary(a.manuscript, len(ms["sections"])))   # 2026-11-26 민국: 인사이트 유무를 항상 표시
        if not warns:
            print("통과 - 확인 필요 없음")
    else:
        print("완료: %s (%d자)" % (a.out, len(page)))
        print("소제목 %d개 / 형광펜 %d개 / 사진 %d장 / 원고 분량 약 %d자(태그 제외)"
              % (len(ms["sections"]), len(spec["marks"]), len(spec["photos"]), nbody))
    for w in warns:
        print("확인 필요 - " + w)


if __name__ == "__main__":
    main()
