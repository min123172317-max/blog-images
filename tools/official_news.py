#!/usr/bin/env python3
"""공식 보도자료 목록 읽기 (2026-12-26 민국 "여기는 꼭 열고 싶어": 국토부·경기도 뉴스·청와대, 더해서 재정경제부).

  python3 -I tools/official_news.py          최근 3일 제목·날짜·주소
  python3 -I tools/official_news.py --read 주소   목록에 나온 글 하나의 본문을 글자로(국토부는 그냥 curl로는 끊김)
  python3 -I tools/official_news.py --save   data/stock/official.md로 남기고, 열렸는지를 data/access/claude.tsv에 한 줄씩 쌓음

막힘이 아니었던 것(2026-12-26): 국토부는 첫 응답이 쿠키를 주고 같은 주소로 다시 보내므로 쿠키를 받아야 열린다.
경기도 뉴스·국토부는 첫 요청이 자주 끊겨 여러 번 다시 연다. 청와대 새 주소는 /briefings, 기획재정부는 재정경제부(mofe.go.kr)로 바뀌었다.
"""
import argparse, datetime as dt, html, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KST = dt.timezone(dt.timedelta(hours=9))
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
DATE = r"(20\d\d[-.]\d\d[-.]\d\d)"
# 이름, 목록 주소, 행 정규식(주소 조각, 제목, 날짜), 상세 주소 앞부분
SITES = [
    ("국토교통부", "https://www.molit.go.kr/USR/NEWS/m_71/lst.jsp",
     r'<a href="(dtl\.jsp\?[^"]+)"[^>]*>(.*?)</a>.*?class="bd_date">\s*' + DATE, "https://www.molit.go.kr/USR/NEWS/m_71/"),
    ("경기도 뉴스", "https://gnews.gg.go.kr/briefing/brief_gongbo.do",
     r'<a href="(/briefing/brief_gongbo_view\.do[^"]+)" class="txtLink"[^>]*>(.*?)</a>.*?' + DATE, "https://gnews.gg.go.kr"),
    ("청와대", "https://www.president.go.kr/",
     r'<a href="(/briefings/\w+)"[^>]*>(.*?)' + DATE, "https://www.president.go.kr"),
    ("재정경제부", "https://mofe.go.kr/nw/nes/nesdta.do?bbsId=MOSFBBS_000000000028&menuNo=4010100",
     r"fn_egov_select\('(MOSF_\d+)'\);\">(.*?)</a>.*?class=\"date\">" + DATE,
     "https://mofe.go.kr/nw/nes/detailNesDtaView.do?searchBbsId1=MOSFBBS_000000000028&menuNo=4010100&searchNttId1="),
]


def load(url):
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run(["curl", "-sL", "--http1.1", "--retry", "5", "--retry-all-errors", "--max-time", "60",
                            "-c", os.path.join(d, "c"), "-A", UA, url], capture_output=True)
    return r.stdout.decode("utf8", "ignore")


def read(site):
    name, url, row, base = site
    page = load(url)
    out, seen = [], set()
    for link, title, date in re.findall(row, page, re.S):
        title = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", title))).strip()
        link = base + re.sub(r";jsessionid=[^?]*", "", html.unescape(link))
        if title and link not in seen:
            seen.add(link)
            out.append((date.replace(".", "-"), title, link))
    return name, len(page), out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=3)
    ap.add_argument("--save", action="store_true")
    ap.add_argument("--read", metavar="주소")
    a = ap.parse_args()
    if a.read:
        t = re.sub(r"(?s)<(script|style).*?</\1>|<!--.*?-->|<[^>]+>", " ", load(a.read))
        t = re.sub(r"\s*\n\s*", "\n", re.sub(r"[ \t\r]+", " ", html.unescape(t))).strip()
        print(t or sys.exit("못 읽음: " + a.read))
        return
    now = dt.datetime.now(KST)
    since = (now - dt.timedelta(days=a.days)).strftime("%Y-%m-%d")
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(read, SITES))
    lines = ["# 공식 보도자료 (%s 기준, 최근 %d일. 여기 제목은 공식 자료라 글감의 '원문'으로 바로 씁니다)" % (now.strftime("%Y-%m-%d %H:%M"), a.days)]
    for name, size, rows in res:
        lines += ["", "## %s — %s" % (name, "열림" if rows else "못 읽음(받은 글자 %d)" % size)]
        lines += ["- %s | %s | %s" % (d, t[:90], u) for d, t, u in rows if d >= since]
    out = "\n".join(lines) + "\n"
    print(out)
    if a.save:
        open(os.path.join(ROOT, "data", "stock", "official.md"), "w", encoding="utf8").write(out)
        log = os.path.join(ROOT, "data", "access", "claude.tsv")
        os.makedirs(os.path.dirname(log), exist_ok=True)
        new = not os.path.exists(log)
        with open(log, "a", encoding="utf8") as f:
            if new:
                f.write("시각\t이름\t결과\t읽은 글 수\n")
            for name, size, rows in res:
                f.write("%s\t%s\t%s\t%d\n" % (now.strftime("%Y-%m-%d %H:%M"), name, "열림" if rows else "못 읽음", len(rows)))
    if not any(r for _, _, r in res):
        sys.exit("멈춤: 네 곳 모두 못 읽었습니다.")


if __name__ == "__main__":
    main()
