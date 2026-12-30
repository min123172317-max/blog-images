import json,io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from an import *
from datetime import date
bj=load('csv/bj_1_2026.csv')
F='file:///root/.cache/map_thumb/node_modules/pretendard/dist/web/static/woff2/Pretendard-'
css=''.join(f"@font-face{{font-family:P;font-weight:{w};src:url({F}{n}.woff2)}}" for w,n in((500,'Medium'),(700,'Bold'),(800,'ExtraBold'),(900,'Black')))
dt=lambda x:date(int(D(x)[:4]),int(D(x)[4:6]),int(D(x)[6:]))
UP,DN,INK='#e0342b','#1f62d6','#14213d'
def page(bg,svg,extra=''):
    return f"<!doctype html><meta charset=utf-8><style>{css}*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1080px;overflow:hidden;background:{bg}}}svg{{display:block;font-family:P;letter-spacing:-.03em}}{extra}</style><svg width=1080 height=1080>{svg}</svg>"
def T(x,y,s,t,w=900,c=INK,a='middle',e=''): return f'<text x="{x}" y="{y}" font-size="{s}" font-weight="{w}" fill="{c}" text-anchor="{a}" {e}>{t}</text>'
def src(c='#6b7280'): return T(540,1048,26,'국토교통부 실거래가 · 2026.12.30. 기준',500,c)
def head(name,sub,c=INK,sc='#4b5563',s=92): return T(540,128,s,name,900,c)+T(540,196,46,sub,700,sc)
def med(rows,name,lo_,hi,mk=True):
    q=defaultdict(list)
    for x in rows:
        if x['단지명']==name and lo_<=A(x)<hi and x['해제사유발생일']=='-' and (not mk or x['거래유형']=='중개거래') and x['계약년월']>='202601': q[int(x['계약년월'][4:])].append(P(x))
    return {k:(len(v),median(v)) for k,v in sorted(q.items())}
G={};info={}
# 1 거래 0건
pts=[x for x in lo if 84<=A(x)<85]
X=lambda d:110+(d-date(2025,1,1)).days/729*900;Y=lambda v:860-(v-14)/9*560
s=head('동탄역롯데캐슬','84㎡ 실거래표')
for v in(14,16,18,20,22): s+=f'<line x1=110 x2=1010 y1={Y(v)} y2={Y(v)} stroke="#e5e7eb" stroke-width=3 />'+T(96,Y(v)+11,32,f'{v}억',700,'#6b7280','end')
s+=f'<rect x={X(date(2026,7,5))} y=250 width={1010-X(date(2026,7,5))} height=610 rx=24 fill="#ffe9e4"/>'
m=(X(date(2026,7,5))+1010)/2
for x in pts: s+=f'<circle cx={X(dt(x)):.0f} cy={Y(P(x)/1e4):.0f} r=15 fill="{DN}" stroke="#fff" stroke-width=4 />'
s+=T(m,520,118,'0건',900,UP)+T(m,580,38,'7월 5일부터',800,UP)
for d,n in((date(2025,1,15),'25년 1월'),(date(2025,7,1),'7월'),(date(2026,1,1),'26년 1월')): s+=T(X(d)+20,920,32,n,700,'#6b7280')
s+=T(m,920,32,'하반기',700,'#6b7280')+src();G[1]=page('#fff',s)
# 2 하락 큰 화살표
nm='그린힐 반도유보라 아이비파크 10(1단지)'
g=[x for x in live if x['단지명']==nm and x['전용면적(㎡)']=='59.7731']
g11=[P(x) for x in g if x['계약년월']=='202611'];g12=[P(x) for x in g if x['계약년월']=='202612']
info['그린힐']=(len(g11),median(g11),len(g12),median(g12),{x['거래유형'] for x in g if x['계약년월']>='202611'})
def won(v): v=int(v);return f'{v//10000}억'+(f' {v%10000:,}만' if v%10000 else '')
df=int(median(g11)-median(g12))
s=head('그린힐 반도유보라','동탄 · 59㎡ 실거래 중간값',s=88)
s+=T(540,345,130,f'▼{df:,}만',900,DN)
s+=f'<path d="M190 560 L800 800" stroke="{DN}" stroke-width=60 stroke-linecap=round fill=none /><path d="M915 846 L735 868 L808 700 Z" fill="{DN}" stroke="{DN}" stroke-width=20 stroke-linejoin=round />'
s+=T(150,470,44,'11월',800,'#4b5563','start')+T(250,470,70,won(median(g11)),900,INK,'start')
s+=T(930,965,70,won(median(g12)),900,INK,'end')+T(515,965,44,'12월',800,'#4b5563','end')+src();G[2]=page('#fdf6e9',s)
# 3 상승 면
mi=med(bj,'병점역아이파크캐슬',84,86);info['병점']=mi
X=lambda k:110+(k-1)/11*860;Y=lambda v:880-(v-6.8)/3.4*430
L_=[(X(k),Y(v[1]/1e4)) for k,v in mi.items()]
pl=' '.join(f'{a:.0f},{b:.0f}' for a,b in L_)
s=head('병점역 아이파크캐슬','84㎡ 실거래 중간값',s=88)
s+=T(540,330,112,f'▲{won(mi[12][1]-mi[6][1])}',900,UP)+T(540,392,42,'6월보다 12월이 높아요',800,'#7c2d25')
s+=f'<polygon points="{L_[0][0]},900 {pl} {L_[-1][0]},900" fill="#ffd5cc"/><polyline points="{pl}" fill=none stroke="{UP}" stroke-width=12 stroke-linejoin=round stroke-linecap=round />'
for k,dy,an in((6,-34,'middle'),(12,-60,'end')):
    a,b=X(k),Y(mi[k][1]/1e4);s+=f'<circle cx={a} cy={b} r=20 fill="#fff" stroke="{UP}" stroke-width=12 />'
s+=T(X(6)-10,Y(mi[6][1]/1e4)-62,48,won(mi[6][1]),900,INK,'end')+T(1000,Y(mi[12][1]/1e4)+92,48,won(mi[12][1]),900,INK,'end')
for k in(1,6,12): s+=T(X(k),955,36,f'{k}월',700,'#7c5b55')
s+=src('#7c5b55');G[3]=page('#fff3ef',s)
# 4 특별한 이유: 거래량 막대
vol={int(k[4:]):v for k,v in Counter(x['계약년월'] for x in live if x['계약년월']>'2025').items() if k>='202601'};info['vol']=vol
s=head('동탄구 아파트 거래','7월 5일, 허가제가 시작됐어요')
Y=lambda v:900-v/1912*520
for k in range(1,13):
    x=80+(k-1)*78;c='#8fb8ee' if k<7 else '#c9ced6'
    if k in(6,):c=DN
    if k==7:c=UP
    s+=f'<path d="M{x} 900 V{Y(vol[k])+min(10,(900-Y(vol[k]))/2):.0f} q0 -10 10 -10 h42 q10 0 10 10 V900Z" fill="{c}"/>'+T(x+31,945,32,f'{k}월',700,'#4b5563')
s+=T(80+5*78+20,Y(1912)-24,62,'1,912건',900,DN)+T(552,800,62,f'{vol[7]}건',900,UP,'start')
s+=f'<path d="M560 420 C680 440 650 600 628 672" stroke="{UP}" stroke-width=12 fill=none stroke-linecap=round /><path d="M616 716 l-22 -52 l58 8z" fill="{UP}" stroke="{UP}" stroke-width=8 stroke-linejoin=round />'
s+=f'<rect x=700 y=420 width=300 height=110 rx=55 fill="{UP}"/>'+T(850,494,54,'한 달 만에',900,'#fff')+src();G[4]=page('#eef5fd',s)
# 5 비교
sk=med(bj,'에스케이뷰파크',84,86);info['sk']=sk
X=lambda k:100+(k-1)/11*640;Y=lambda v:890-(v-6)/4.3*500
s=head('병점 두 단지 비교','84㎡ 실거래 중간값')
for d,c in((mi,'#0f8a6b'),(sk,'#e07b1a')): s+='<polyline points="%s" fill=none stroke="%s" stroke-width=13 stroke-linejoin=round stroke-linecap=round />'%(' '.join(f'{X(k):.0f},{Y(v[1]/1e4):.0f}' for k,v in d.items()),c)+f'<circle cx={X(12)} cy={Y(d[12][1]/1e4)} r=20 fill="{c}" stroke="#fff" stroke-width=6 />'
y1,y2=Y(mi[12][1]/1e4),Y(sk[12][1]/1e4)
w=lambda v:f'{round(v/1000)/10:.1f}억'
s+=T(785,y1-32,40,'아이파크캐슬',800,'#0f8a6b','start')+T(785,y1+34,68,w(mi[12][1]),900,INK,'start')+T(785,y2+26,40,'SK뷰파크',800,'#b85f0c','start')+T(785,y2+94,68,w(sk[12][1]),900,INK,'start')
for k in(1,6,12): s+=T(X(k),950,34,f'{k}월',700,'#4b5563')
gap=round((mi[12][1]-sk[12][1])/100)*100
s+=f'<rect x=320 y=250 width=440 height=100 rx=50 fill="{INK}"/>'+T(540,317,50,f'{int(gap):,}만 원 차이',900,'#fff')+src();G[5]=page('#f1f8f3',s)
# 6 멈췄다 뛴
s=head('더샵센트럴시티','동탄 · 84㎡ 실거래')
s+='<line x1=90 x2=990 y1=880 y2=880 stroke="#c8bfe6" stroke-width=5 />'
s+=f'<rect x=100 y=500 width=230 height=380 rx=22 fill="#a897e0"/><rect x=750 y=435 width=230 height=445 rx=22 fill="#5b3fc4"/><rect x=362 y=500 width=356 height=380 rx=22 fill="none" stroke="#a897e0" stroke-width=6 stroke-dasharray="18 16"/>'
s+=T(215,470,66,'17.5억')+T(865,405,66,'20.5억',900,'#5b3fc4')+T(540,700,96,'0건',900,'#5b3fc4')+T(540,765,40,'다섯 달 동안',800,'#5b3fc4')+T(215,940,40,'6월 30일',800,'#4b5563')+T(865,940,40,'12월 26일',800,'#4b5563')
s+=f'<path d="M330 430 Q520 330 690 366" stroke="{UP}" stroke-width=14 fill=none stroke-linecap=round /><path d="M730 378 l-50 -36 l-14 56z" fill="{UP}" stroke="{UP}" stroke-width=8 stroke-linejoin=round />'+T(540,318,96,'▲3억',900,UP)+src();G[6]=page('#f6f3ff',s)
# 7 계단 하락, 큰 숫자
s=f'<rect x=50 y=50 width=980 height=955 rx=48 fill="#fff"/>'+T(540,165,82,'그린힐 반도유보라')+T(540,228,42,'동탄 · 59㎡ 실거래',700,'#4b5563')
s+=T(540,400,150,f'−{df:,}만 원',900,DN)
s+=f'<rect x=140 y=500 width=360 height=250 rx=26 fill="#d6e4fa"/><rect x=580 y=640 width=360 height=250 rx=26 fill="{DN}"/>'
s+=T(320,625,56,won(median(g11)))+T(320,690,40,'11월 5건',800,'#4b5563')+T(760,765,56,won(median(g12)),900,'#fff')+T(760,830,40,'12월 5건',800,'#fff')
s+=f'<path d="M600 500 H700 q34 0 34 34 V570" stroke="{UP}" stroke-width=0 fill=none /><path d="M520 540 H730 q30 0 30 30 V588" stroke="{INK}" stroke-width=14 fill=none stroke-linecap=round /><path d="M760 622 l-28 -34 h56z" fill="{INK}" stroke="{INK}" stroke-width=8 stroke-linejoin=round />'
s+=T(540,960,28,'국토교통부 실거래가 중간값 · 2026.12.30. 기준',500,'#6b7280');G[7]=page('#dbe7f8',s)
json.dump({'g%d'%k:v for k,v in G.items()},open('cards.json','w'));print(info)
