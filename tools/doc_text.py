#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한글(HWP·HWPX)·PDF 공문서를 글자와 표로 읽는다(오픈소스 kordoc, MIT).

    python3 -I tools/doc_text.py 문서.hwp                 # 화면에 마크다운으로
    python3 -I tools/doc_text.py 문서.hwp -o /tmp/글.md   # 파일로
    python3 -I tools/doc_text.py 문서.pdf --tables 3-5    # PDF 3~5쪽의 표만(pdfplumber)

- 처음 한 번은 kordoc을 내려받아 10초쯤 걸린다. 판 번호를 고정해 두었고, 설치 때 딸려 도는 스크립트는 막는다.
- PDF 글자만 필요하면 pdftotext -layout이 더 빠르다. 표의 칸이 뒤섞일 때 이 도구를 쓴다.
- 옮긴 숫자는 원문 쪽을 눈으로 한 번 확인하고 근거.txt에 적는다(합친 칸은 밀릴 수 있다).
- 그림을 꺼낼 때는 tools/hwp_images.py를 쓴다.
"""
import argparse, os, shutil, subprocess, sys, tempfile

VER = "4.26.12"
HOME = os.path.join(os.path.expanduser("~"), ".cache", "minsom-kordoc-" + VER)


def kordoc():
    cli = os.path.join(HOME, "node_modules", ".bin", "kordoc")
    if not os.path.exists(cli):
        os.makedirs(HOME, exist_ok=True)
        r = subprocess.run(["npm", "i", "--prefix", HOME, "--ignore-scripts", "--no-fund", "--no-audit", "--silent", "kordoc@" + VER],
                           capture_output=True, text=True, cwd=HOME)
        if r.returncode or not os.path.exists(cli):
            sys.exit("kordoc을 받지 못했습니다: " + (r.stderr or r.stdout)[-300:])
    return cli


def text(src):
    with tempfile.TemporaryDirectory() as d:  # 그림 파일이 문서 옆에 쌓이지 않게 임시 폴더에서
        out = os.path.join(d, "o.md")
        r = subprocess.run([kordoc(), src, "-o", out], capture_output=True, text=True, cwd=d, timeout=300)
        if r.returncode or not os.path.exists(out):
            sys.exit("읽지 못했습니다: " + (r.stderr or r.stdout)[-300:])
        return open(out, encoding="utf-8").read()


def pages(s, n):
    a, _, b = s.partition("-")
    a, b = int(a), int(b or a)
    if a < 1 or a > n or b < a:
        sys.exit("쪽 번호를 확인하세요(모두 %d쪽)" % n)
    return range(a, min(b, n) + 1)


def tables(src, rng):
    try:
        import pdfplumber
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "pdfplumber==0.11.10"], check=False)
        import pdfplumber
    out = []
    with pdfplumber.open(src) as pdf:
        for i in pages(rng, len(pdf.pages)):
            for k, t in enumerate(pdf.pages[i - 1].extract_tables(), 1):
                out.append("## %d쪽 표 %d" % (i, k))
                out += [" | ".join((c or "").replace("\n", " ").strip() for c in row) for row in t]
                out.append("")
    return "\n".join(out) or "표를 찾지 못했습니다(그림으로 된 표일 수 있음)."


def main():
    p = argparse.ArgumentParser()
    p.add_argument("src")
    p.add_argument("-o")
    p.add_argument("--tables", metavar="쪽", help="PDF 표만. 예: 3 또는 3-5")
    a = p.parse_args()
    src = os.path.abspath(a.src)
    if not os.path.isfile(src):
        sys.exit("파일이 없습니다: " + a.src)
    s = tables(src, a.tables) if a.tables else text(src)
    if a.o:
        open(a.o, "w", encoding="utf-8").write(s)
        print("%s (%d자)" % (a.o, len(s)))
    else:
        print(s)


if __name__ == "__main__":
    main()
