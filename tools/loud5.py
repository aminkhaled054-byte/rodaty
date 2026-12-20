import json, os, subprocess, sys, glob, time, re
STATE='/downloads/loud5-state.json'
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
        st['todo']=[k for k,v in st['m'].items() if v['l'] is not None and abs(v['l']+16)>0.7]
    json.dump(st,open(STATE,'w')); print('SCAN %d/%d offenders=%d'%(st['i'],len(files),len(st.get('todo',[]))))
else:
    todo=st.get('todo',[])
    while st['i']<len(todo) and time.time()-t0<budget:
        base=todo[st['i']]; st['i']+=1
        p=os.path.join(SRC,base)
        if not os.path.exists(p): continue
        tmp=p+'.tmp.mp3'
        # مرور ديناميكي (بضغط) عشان الملفات عالية الـcrest توصل الهدف
        r=subprocess.run(['ffmpeg','-y','-hide_banner','-nostats','-i',p,
            '-af','loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false',
            '-c:a','libmp3lame','-b:a','128k',tmp],capture_output=True,text=True)
        if r.returncode==0 and os.path.exists(tmp):
            os.replace(tmp,p)
            l,t=meas(p)
            if l is not None and abs(l+16)>0.4:
                g=round(-16.0-l,2)
                tmp2=p+'.tmp2.mp3'
                r2=subprocess.run(['ffmpeg','-y','-hide_banner','-nostats','-i',p,
                    '-af','volume=%.2fdB,alimiter=limit=0.84:level=false'%g,
                    '-c:a','libmp3lame','-b:a','128k',tmp2],capture_output=True,text=True)
                if r2.returncode==0 and os.path.exists(tmp2): os.replace(tmp2,p)
            st['fixed'].append(base)
    json.dump(st,open(STATE,'w')); print('FIX %d/%d fixed=%d'%(st['i'],len(todo),len(st['fixed'])))
