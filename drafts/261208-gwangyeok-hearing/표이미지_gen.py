A=[("8호선(별내선) 의정부 연장","별내선 끝에서 의정부 방향으로 연장","연장"),
("고양은평선 일산 연장","고양은평선을 일산 방향으로 연장","연장"),
("6호선 남양주 연장","6호선을 남양주 방향으로 연장","연장"),
("위례신사선 하남 연장","위례신사선을 하남 방향으로 연장","연장"),
("광명시흥선","광명시흥 3기 신도시를 잇는 새 노선","신설"),
("서울 2호선 신정지선 김포 연장","신정지선을 김포 방향으로 연장","연장"),
("경기남부광역철도","잠실~수원~봉담 약 50.7km","신설"),
("위례~과천선 의왕 연장","위례~과천선을 의왕 방향으로 연장","연장"),
("GTX-D","수도권 광역급행철도 D노선","신설"),
("GTX-E","수도권 광역급행철도 E노선","신설"),
("GTX-F","수도권 광역급행철도 F노선","신설")]
B=[("신천신림선","신천~하안~신림 약 16.4km","신설"),
("위례~과천선 안양 연장","위례~과천선을 안양 방향으로 연장","연장"),
("대장홍대선 청라 연장","대장홍대선을 청라 방향으로 연장","연장"),
("경인구로선 평창동 연장","경인구로선을 평창동 방향으로 연장","연장"),
("숭의송우선","숭의~송우를 잇는 새 노선","신설"),
("신분당선 군포·안산·의왕 연장","신분당선을 군포·안산·의왕으로 연장","연장"),
("통일로선(지축~금촌)","고양 지축~파주 금촌, 통일로 축","신설"),
("신안산선 대부도 연장","신안산선을 안산 대부도로 연장","연장"),
("위례문산선","발표 자료 표기 기준","신설"),
("위례~과천선 송파 연장","위례~과천선을 송파 방향으로 연장","연장"),
("서울 서부선 안양 연장","서부선을 안양 방향으로 연장","연장"),
("서울 3호선 양주 연장","3호선을 양주 방향으로 연장","연장")]
C=["#e8f1fb","#ffffff"]
def page(title,num,sub,rows,foot):
    tr=""
    for i,(n,d,t) in enumerate(rows,1):
        col="#1f6fd1" if t=="신설" else "#e07a10"
        tr+=f'<tr style="background:{C[i%2]}"><td class="n"><span>{i}</span></td><td class="name">{n}</td><td class="d">{d}</td><td class="t"><b style="background:{col}">{t}</b></td></tr>'
    ext=sum(1 for r in rows if r[2]=="연장"); new=len(rows)-ext
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{{margin:0;font-family:"Noto Sans CJK KR","Noto Sans KR",sans-serif;background:#fff;width:1080px}}
.h{{background:#16325c;color:#fff;padding:34px 40px 26px;}}
.h .s{{font-size:24px;color:#b9cbe6;margin-bottom:8px}}
.h h1{{margin:0;font-size:50px;letter-spacing:-1px}} .h h1 em{{color:#ffd84a;font-style:normal}}
.sub{{background:#eef3fa;font-size:24px;color:#33476a;padding:16px 40px;}}
table{{border-collapse:collapse;width:1000px;margin:24px 40px 10px}}
th{{background:#16325c;color:#fff;font-size:24px;padding:14px 8px}}
td{{border-bottom:1px solid #d5deea;padding:15px 10px;font-size:25px;color:#222}}
td.n{{width:60px;text-align:center}} td.n span{{display:inline-block;width:42px;height:42px;line-height:42px;border-radius:50%;background:#16325c;color:#fff;font-weight:700;font-size:22px}}
td.name{{font-weight:700;font-size:27px;width:400px}} td.d{{color:#4a5568;font-size:22px}}
td.t{{width:90px;text-align:center}} td.t b{{color:#fff;font-size:21px;padding:6px 14px;border-radius:18px}}
.f{{margin:18px 40px 34px;padding:20px 24px;border-radius:14px;background:#fff7dc;border:2px solid #f0d27a;font-size:25px;color:#222;font-weight:700}}
.src{{margin:-18px 40px 24px;font-size:19px;color:#8a94a6;text-align:right}}
</style></head><body>
<div class="h"><div class="s">제5차 대도시권 광역교통시행계획(2026~2030) 공청회안</div><h1>{title} <em>{num}</em></h1></div>
<div class="sub">{sub}</div>
<table><tr><th>번호</th><th>노선명</th><th>내용</th><th>구분</th></tr>{tr}</table>
<div class="f">✔ {foot} &nbsp;(연장 {ext}개 · 신설 {new}개)</div>
<div class="src">자료: 2026년 12월 8일 광역교통 공청회 발표 자료 재구성</div>
</body></html>'''
open("a.html","w").write(page("수도권 신규 광역철도","11개","5년 안에 추진하는 신규 사업 명단, 발표 자료 순서",A,"GTX-D·E·F와 경기남부광역철도 포함"))
open("b.html","w").write(page("수도권 추가검토 광역철도","12개","장래 여건 변화에 따라 추진을 검토하는 사업, 신규 11개와 별도",B,"위례~과천선: 의왕 연장은 신규, 안양·송파 연장은 추가검토"))
