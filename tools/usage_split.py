#!/usr/bin/env python3
"""글 단계 vs 이미지·서식 단계 사용량(토큰) 나누기. 2026-12-19 민국 요청.
이 세션의 대화 기록(~/.claude/projects/*/*.jsonl)의 message.usage를 합산한다.
경계: get_session을 3번 이상 불렀으면 1·2·3번째 호출 시각, 아니면 첫 캡처(tools/cap.py) 실행 시각(이미지 작업 시작, 2026-12-19 보정), 그것도 없으면 원고 점검(minsom_format.py --check)을 마지막으로 돌린 시각(바로 올려줘 방은 image.md를 처음에 읽으므로), 그것도 없으면 rules/image.md를 처음 읽은 시각.
'USAGE-MEASURE-REQ'가 든 사용자 메시지 이후(측정 요청 자체)는 뺀다.
비용 비중 가중치(요금 비율): 입력 1, 캐시쓰기 2, 캐시읽기 0.1, 출력 5.
출력 한 줄: USAGE|글%|이미지%|글가중|이미지가중|글출력|이미지출력|경계방식
"""
import json, glob, os
fs = glob.glob(os.path.expanduser('~/.claude/projects/*/*.jsonl'))
if not fs:
    print('USAGE|기록 파일 없음'); raise SystemExit
f = max(fs, key=os.path.getsize)
W = {'input_tokens': 1, 'cache_creation_input_tokens': 2, 'cache_read_input_tokens': 0.1, 'output_tokens': 5}
seen, gs, img, cut, chk, cap = {}, [], None, None, None, None
for l in open(f, encoding='utf-8'):
    try: d = json.loads(l)
    except Exception: continue
    m = d.get('message'); ts = d.get('timestamp', '')
    if not isinstance(m, dict): continue
    c = m.get('content')
    if d.get('type') == 'user' and cut is None and 'USAGE-MEASURE-REQ' in json.dumps(c, ensure_ascii=False):
        cut = ts
    for x in (c if isinstance(c, list) else []):
        if isinstance(x, dict) and x.get('type') == 'tool_use':
            if 'get_session' in x.get('name', '') and ts not in gs: gs.append(ts)
            inp = json.dumps(x.get('input', {}), ensure_ascii=False)
            if 'minsom_format.py' in inp and '--check' in inp and (cut is None): chk = ts
            if cap is None and cut is None and x.get('name') == 'Bash' and 'cap.py' in inp: cap = ts
            if img is None and 'rules/image.md' in json.dumps(x.get('input', {}), ensure_ascii=False): img = ts
    if m.get('usage') and m.get('id'): seen[m['id']] = (ts, m['usage'])
end = cut or '9999'
if len(gs) >= 3: b1, b2, b3, how = gs[0], gs[1], gs[2], 'get_session'
elif cap: b1, b2, b3, how = '', cap, end, '첫 캡처(cap.py)'
elif chk: b1, b2, b3, how = '', chk, end, '원고점검(--check) 마지막'
elif img: b1, b2, b3, how = '', img, end, 'image.md'
else: b1, b2, b3, how = '', end, end, '이미지 단계 없음(전부 글)'
ph = {'글': [0, 0], '이미지': [0, 0]}
for ts, u in seen.values():
    if ts >= end: continue
    k = '글' if b1 <= ts < b2 else '이미지' if b2 <= ts <= b3 else None
    if not k: continue
    ph[k][0] += sum(W[x] * u.get(x, 0) for x in W); ph[k][1] += u.get('output_tokens', 0)
t = (ph['글'][0] + ph['이미지'][0]) or 1
print(f"USAGE|{ph['글'][0]/t*100:.0f}|{ph['이미지'][0]/t*100:.0f}|{ph['글'][0]:.0f}|{ph['이미지'][0]:.0f}|{ph['글'][1]}|{ph['이미지'][1]}|{how}")
