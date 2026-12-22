import json,subprocess,re,time
app=json.load(open('/tmp/app_surahs.json'))
BAS='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'
def norm(t):
    t=str(t or '').replace('\ufeff','').replace('\u0640','')
    return re.sub(r'\s+',' ',t).strip()
def fetch(n):
    for _ in range(3):
        r=subprocess.run(['curl','-s','--max-time','25',f'https://api.alquran.cloud/v1/surah/{n}/quran-uthmani'],capture_output=True,text=True)
        try:
            j=json.loads(r.stdout)
            if j.get('code')==200: return j['data']['ayahs']
        except Exception: pass
        time.sleep(2)
    return None
ok=[];bad=[]
for name,v in app.items():
    ref=fetch(v['n'])
    if ref is None: bad.append((name,'fetch-failed')); continue
    r=[norm(x['text']) for x in ref]; a=[norm(x) for x in v['ayahs']]
    if r and r[0].startswith(BAS) and not a[0].startswith(BAS): r[0]=norm(r[0][len(BAS):])
    if len(r)!=len(a): bad.append((name,f'count {len(a)} vs {len(r)}')); continue
    d=[i+1 for i in range(len(a)) if a[i]!=r[i]]
    (bad.append((name,'ayah '+','.join(map(str,d[:5])))) if d else ok.append(name))
print('MATCH',len(ok),'/',len(app))
print('BAD',bad)
