import json, os, subprocess, sys, glob, time, re
STATE='/downloads/loud3-state.json'
SRC='assets/sounds'
def meas(p):
    out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    lufs=tp=None
    for line in out.splitlines():
        s=line.strip()
        m=re.match(r'I:\s+(-?\d+\.\d+)\s+LUFS', s)
        if m: lufs=float(m.group(1))
        m2=re.match(r'(?:True peak|Peak):\s+(-?\d+\.\d+)', s)
        if m2: tp=float(m2.group(1))
    return lufs,tp
files=sorted(glob.glob(SRC+'/*.mp3'))
st=json.load(open(STATE)) if os.path.exists(STATE) else {'phase':'scan','i':0,'m':{},'fixed':[]}
budget=float(sys.argv[1]) if len(sys.argv)>1 else 100
t0=time.time()
if st['phase']=='scan':
    while st['i']<len(files) and time.time()-t0<budget:
        p=files[st['i']]; st['i']+=1
        l,t=meas(p); st['m'][os.path.basename(p)]={'l':l,'tp':t}
    if st['i']>=len(files):
        st['phase']='fix'; st['i']=0
    json.dump(st,open(STATE,'w')); print('SCAN done=%d'%st['i'])
else:
    todo=[f for f in files if (lambda d: d['l'] is not None and (abs(d['l']+16)>0.5 or (d['tp'] is not None and d['tp']>-1.5)))(st['m'].get(os.path.basename(f),{'l':None,'tp':None}))]
    while st['i']<len(todo) and time.time()-t0<budget:
        p=todo[st['i']]; st['i']+=1
        d=st['m'].get(os.path.basename(p),{})
        l=d.get('l'); tp=d.get('tp')
        g1=(-16.0-l) if l is not None else 0.0
        g2=(-2.0-tp) if (tp is not None and tp>-1.5) else 0.0
        gain=round(min(g1,g2),2)
        if abs(gain)<0.2: continue
        tmp=p+'.tmp.mp3'
        r=subprocess.run(['ffmpeg','-y','-hide_banner','-nostats','-i',p,
            '-af','volume=%.2fdB,alimiter=limit=0.68:level=false'%gain,
            '-c:a','libmp3lame','-b:a','128k',tmp],capture_output=True,text=True)
        if r.returncode==0 and os.path.exists(tmp): os.replace(tmp,p); st['fixed'].append(os.path.basename(p))
    json.dump(st,open(STATE,'w')); print('FIX %d/%d fixed=%d'%(st['i'],len(todo),len(st['fixed'])))
