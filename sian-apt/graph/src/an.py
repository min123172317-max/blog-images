from load import *
from collections import Counter,defaultdict
from statistics import median
D=lambda x:x['계약년월']+x['계약일'].zfill(2)
P=lambda x:int(x['거래금액(만원)'].replace(',',''))
c26=load('csv/dt_1_2026.csv');c25=load('csv/dt_1_2025.csv');al=c25+c26
A=lambda x:float(x['전용면적(㎡)'])
live=[x for x in al if x['해제사유발생일']=='-']; can=[x for x in al if x['해제사유발생일']!='-']
key=lambda x:(x['단지명'],x['번지'],x['전용면적(㎡)'],D(x),x['층'],P(x))
K=Counter(key(x) for x in live)
L='동탄역롯데캐슬'
print('동탄구 2026 월별(해제 제외)',sorted(Counter(x['계약년월'] for x in live if x['계약년월']>'2025').items()))
lo=[x for x in live if x['단지명']==L]
print('롯캐 월별',sorted(Counter(x['계약년월'] for x in lo).items()))
for a,b,n in [('20260101','20260704','상반기~7/4'),('20260705','20261231','7/5~'),('20260101','20260630','H1'),('20260701','20261231','H2')]:
  s=[x for x in lo if a<=D(x)<=b];d=[x for x in live if a<=D(x)<=b]
  print(n,'롯캐',len(s),Counter(int(A(x)) for x in s),'동탄구',len(d))
for yr,cc in (('2025',[x for x in can if x['계약년월'][:4]=='2025']),('2026',[x for x in can if x['계약년월'][:4]=='2026'])):
  print(yr,'해제',len(cc),'똑같은 거래 다시',sum(key(x) in K for x in cc), '중 등기',sum(any(y['등기일자']!='-' for y in live if key(y)==key(x)) for x in cc if key(x) in K))
print('롯캐 해제'); 
for x in can:
  if x['단지명']==L: print(D(x),A(x),x['층'],P(x),x['해제사유발생일'],[ (y['동'],y['등기일자']) for y in live if key(y)==key(x)])
print('최고가 단지 84대 2026'); 
m=defaultdict(list)
for x in live:
  if x['계약년월']>='202601' and 84<=A(x)<86: m[x['단지명']].append(x)
for n,v in sorted(m.items(),key=lambda t:-max(map(P,t[1])))[:12]: 
  z=max(v,key=P);l=max(v,key=D);print(n,z['시군구'][-4:],len(v),'최고',P(z),D(z),'최근',P(l),D(l),l['층'])
r=load('csv/dt_2_2026.csv')
q=[x for x in r if x['단지명']==L];print('전월세',len(q),Counter((x['전월세구분'],int(A(x))) for x in q))
for x in sorted(q,key=D):
  if x['전월세구분']=='전세' and D(x)>='20260601': print(D(x),A(x),x['층'],x['보증금(만원)'],x['계약구분'],x['갱신요구권 사용'])
# 병점 아이파크캐슬 ; 두 분기 변화
