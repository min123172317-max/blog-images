import csv,io
def load(f):
    t=open(f,'rb').read().decode('cp949','replace')
    L=t.splitlines(); i=[k for k,l in enumerate(L) if l.startswith('"NO"') or l.startswith('NO')][-1]
    return list(csv.DictReader(io.StringIO("\n".join(L[i:]))))
