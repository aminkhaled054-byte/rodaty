import json, os, subprocess, sys, glob, time
STATE='/downloads/loud2-state.json'
SRC='assets/sounds'
def lufs_of(p):
    out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','ebur128=framelog=quiet','-f','null','-'],
                       capture_output=True,text=True).stderr
    v=None
    for line in out.splitlines():
        s=line.strip()
        if s.startswith('I:') and 'LUFS' in s:
            try: v=float(s.split()[1])
            except: pass
    return v
files=sorted(glob.glob(SRC+'/*.mp3'))
st=json.load(open(STATE)) if os.path.exists(STATE) else {'phase':'measure','i':0,'lufs':{},'done':[]}
budget=float(sys.argv[1]) if len(sys.argv)>1 else 100
t0=time.time()
if st['phase']=='measure':
    while st['i']<len(files) and time.time()-t0<budget:
        p=files[st['i']]; st['i']+=1
        v=lufs_of(p)
        if v is not None: st['lufs'][os.path.basename(p)]=round(v,2)
    if st['i']>=len(files):
        st['phase']='apply'; st['i']=0
    json.dump(st,open(STATE,'w'))
    print('MEASURE %d/%d (%.0fs)'%(st['i'],len(files),time.time()-t0))
else:
    todo=[f for f in files if abs(st['lufs'].get(os.path.basename(f),-16)+16)>0.3]
    while st['i']<len(todo) and time.time()-t0<budget:
        p=todo[st['i']]; st['i']+=1
        base=os.path.basename(p); l=st['lufs'].get(base)
        if l is None: continue
        gain=round(-16.0-l,2)
        tmp=p+'.tmp.mp3'
        r=subprocess.run(['ffmpeg','-y','-hide_banner','-nostats','-i',p,
            '-af','volume=%.2fdB,alimiter=limit=0.70:level=false'%gain,
            '-c:a','libmp3lame','-b:a','128k',tmp],capture_output=True,text=True)
        if r.returncode==0 and os.path.exists(tmp): os.replace(tmp,p); st['done'].append(base)
    json.dump(st,open(STATE,'w'))
    print('APPLY %d/%d fixed=%d (%.0fs)'%(st['i'],len(todo),len(st['done']),time.time()-t0))
