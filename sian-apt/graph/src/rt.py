import subprocess,json,sys,time
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
B="https://rt.molit.go.kr"
def post(p,d,out=None):
    c=["curl","-sS","--http1.1","--retry","3","--retry-all-errors","--max-time","50","-A",UA,"-b","rt/ck","-c","rt/ck","-e",B+"/pt/xls/xls.do?mobileAt=",B+p]
    for k,v in d.items(): c+=["--data-urlencode",f"{k}={v}"]
    import tempfile,os
    f=out or tempfile.mktemp(); subprocess.run(c+["-o",f],capture_output=True)
    return open(f,"rb").read() if os.path.exists(f) else b""
def form(sec,a,b,sido="41000",sgg="",emd="",hs="",sn="",gn="",en="",hn=""):
    return dict(srhThingNo="A",srhDelngSecd=sec,srhAddrGbn="1",srhLfstsSecd="1",sidoNm=sn,sggNm=gn,emdNm=en,loadNm="",areaNm="",hsmpNm=hn,mobileAt="",srhFromDt=a,srhToDt=b,srhNewRonSecd="",srhSidoCd=sido,srhSggCd=sgg,srhEmdCd=emd,srhRoadNm="",srhLoadCd="",srhHsmpCd=hs,srhArea="",srhFromAmount="",srhToAmount="",srhLrArea="")
