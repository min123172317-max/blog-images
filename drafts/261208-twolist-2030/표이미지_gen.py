CSS='''body{margin:0;font-family:"Noto Sans CJK KR","Noto Sans KR",sans-serif;background:#fff;width:1080px}
.h{padding:34px 40px 24px;color:#fff}.h .s{font-size:23px;opacity:.8;margin-bottom:8px}.h h1{margin:0;font-size:46px;letter-spacing:-1px;line-height:1.25}.h h1 em{color:#ffd84a;font-style:normal}
.src{margin:6px 40px 26px;font-size:18px;color:#8a94a6;text-align:right}'''
# 01 서울 직결 5개: 출발 → 경기 끝점 화살표형
r1=[("서울 8호선","의정부 연장","의정부"),("고양은평선","일산 연장","고양 일산"),("서울 6호선","남양주 연장","남양주"),("위례신사선","하남 연장","하남"),("서울 2호선 신정지선","김포 연장","김포")]
rows="".join(f'<div class="r"><div class="a">{a}<small>{b}</small></div><div class="ar">━━━▶</div><div class="c">{c}</div><div class="k"><span>철도망 신규</span><span class="g">광역교통 신규</span></div></div>' for a,b,c in r1)
h1=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}
.h{{background:#0f4c5c}}.r{{display:flex;align-items:center;margin:16px 40px;padding:20px 22px;border-radius:16px;background:#f1f7f8;border:2px solid #cfe3e7}}
.a{{width:330px;font-size:30px;font-weight:800;color:#0f4c5c}}.a small{{display:block;font-size:22px;font-weight:600;color:#5b7480}}
.ar{{width:150px;color:#2a9d8f;font-size:26px;text-align:center}}.c{{width:200px;font-size:32px;font-weight:800;color:#e76f51}}
.k{{display:flex;flex-direction:column;gap:6px}}.k span{{background:#264653;color:#fff;font-size:19px;padding:5px 12px;border-radius:14px;text-align:center}}.k span.g{{background:#2a9d8f}}
.note{{margin:20px 40px 6px;padding:18px 22px;background:#fff7dc;border:2px solid #f0d27a;border-radius:14px;font-size:24px;font-weight:700}}</style></head><body>
<div class="h"><div class="s">5차 국가철도망 × 5차 광역교통시행계획 공통 신규</div><h1>서울 노선이 경기로 나가는 <em>5개</em></h1></div>
{rows}<div class="note">✔ 두 계획 모두 신규 · 국가철도망 '수도권 주택공급 지원' 과제</div>
<div class="src">자료: 국토부 2026.12.4 국가철도망 공청회 40·41쪽, 2026.12.8 광역교통 공청회 발표 화면 재구성</div></body></html>'''
# 02 공통 신규 11개 체크 매트릭스
g1=["서울 8호선 의정부 연장","고양은평선 일산 연장","서울 6호선 남양주 연장","위례신사선 하남 연장","서울 2호선 신정지선 김포 연장"]
g2=["GTX-D","GTX-E","GTX-F","경기남부광역철도","위례~과천선 의왕 연장","광명시흥선"]
def tr(lst,grp,col):
    o=""
    for i,n in enumerate(lst):
        o+=f'<tr>{"<td class=g rowspan=%d style=background:%s>%s</td>"%(len(lst),col,grp) if i==0 else ""}<td class=n>{n}</td><td class=y>●</td><td class=y>●</td></tr>'
    return o
h2=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}
.h{{background:#16325c}}table{{border-collapse:collapse;width:1000px;margin:24px 40px 8px}}
th{{background:#16325c;color:#fff;font-size:23px;padding:14px 8px}}td{{border-bottom:1px solid #d5deea;padding:14px 12px;font-size:26px}}
td.g{{color:#fff;font-weight:800;font-size:25px;text-align:center;width:170px;line-height:1.4}}td.n{{font-weight:700}}td.y{{text-align:center;color:#1f9d55;font-size:30px;width:170px}}
.sum{{display:flex;gap:16px;margin:16px 40px 4px}}.sum div{{flex:1;text-align:center;padding:16px;border-radius:14px;background:#eef3fa;font-size:23px;font-weight:700;color:#16325c}}.sum b{{display:block;font-size:40px;color:#e07a10}}</style></head><body>
<div class="h"><div class="s">수도권 신규 광역철도, 두 계획 대조</div><h1>공통 신규 <em>11개</em>, 하나도 안 빠졌다</h1></div>
<table><tr><th>분류</th><th>노선</th><th>국가철도망<br>(12.4)</th><th>광역교통<br>(12.8)</th></tr>{tr(g1,"서울<br>직결","#0f4c5c")}{tr(g2,"GTX·<br>경기 광역","#7b2cbf")}</table>
<div class="sum"><div><b>11 / 11</b>국가철도망 신규</div><div><b>11 / 11</b>광역교통 신규</div><div><b>100%</b>일치</div></div>
<div class="src">자료: 국토부 국가철도망 공청회 40·41쪽, 대광위 광역교통 공청회 수도권 신규 표 재구성</div></body></html>'''
# 03 추가검토: 공통 12 + 철도망만 5
c12=["신천신림선","위례~과천선 안양 연장","위례~과천선 송파 연장","대장홍대선 청라 연장","경인구로선 평창동 연장","서울 서부선 안양 연장","서울 3호선 양주 연장","숭의송우선","신분당선 군포·안산·의왕 연장","통일로선(지축~금촌)","신안산선 대부도 연장","위례문산선"]
o5=["교외선(의정부~능곡)","경강선 연장(경기광주~남사)","인천신항선","KTX 파주연장","경기남부 동서횡단선(반도체선)"]
chips="".join(f'<span>{x}</span>' for x in c12); chips2="".join(f'<span>{x}</span>' for x in o5)
h3=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}
.h{{background:#5a189a}}.box{{margin:22px 40px 8px;padding:22px;border-radius:18px}}
.box h2{{margin:0 0 14px;font-size:30px}}.box h2 em{{font-style:normal;color:#e07a10}}
.box span{{display:inline-block;margin:6px 6px;padding:10px 16px;border-radius:24px;font-size:24px;font-weight:700}}
.b1{{background:#f3ecfb;border:3px solid #7b2cbf}}.b1 span{{background:#7b2cbf;color:#fff}}
.b2{{background:#f4f5f7;border:3px dashed #9aa3af}}.b2 span{{background:#fff;color:#4b5563;border:2px solid #c3c8d0}}.b2 h2{{color:#4b5563}}</style></head><body>
<div class="h"><div class="s">수도권 추가검토 사업, 두 계획 대조</div><h1>추가검토도 <em>12개 모두</em> 겹쳤다</h1></div>
<div class="box b1"><h2>두 계획 공통 추가검토 <em>12개</em></h2>{chips}</div>
<div class="box b2"><h2>국가철도망 추가검토에만 있는 수도권 5개</h2>{chips2}</div>
<div class="src">자료: 국토부 국가철도망 공청회 49·50쪽(추가검토 35개), 대광위 광역교통 공청회 수도권 추가검토 표 재구성</div></body></html>'''
for n,h in (("01",h1),("02",h2),("03",h3)): open(n+".html","w").write(h)
