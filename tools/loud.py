import json, os, random, subprocess, sys, glob
STATE='/downloads/loud-state.json'
SRC='assets/sounds'
def measure(p):
    out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','ebur128=peak=true','-f','null','-'],
                       capture_output=True,text=True).stderr
    i=out.rfind('I:')
    lufs=None; tp=None
    for line in out.splitlines():
        s=line.strip()
        if s.startswith('I:') and 'LUFS' in s:
            try: lufs=float(s.split()[1])
            except: pass
        if s.startswith('True peak:') or s.startswith('Peak:'):
            try: tp=float(s.split()[2].replace('dBFS',''))
            except: pass
    return lufs,tp
def norm(src,dst):
    tmp=dst+'.tmp.mp3'
    r=subprocess.run(['ffmpeg','-y','-hide_banner','-nostats','-i',src,
        '-af','loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.841',
        '-c:a','libmp3lame','-b:a','128k',tmp],capture_output=True,text=True)
    if r.returncode!=0 or not os.path.exists(tmp): return False
    os.replace(tmp,dst)
    return True
files=sorted(glob.glob(SRC+'/*.mp3'))
st=json.load(open(STATE)) if os.path.exists(STATE) else {'i':0,'fixed':[],'skipped':0,'before':{}}
budget=float(sys.argv[1]) if len(sys.argv)>1 else 100
import time
t0=time.time()
while st['i']<len(files) and time.time()-t0<budget:
    p=files[st['i']]; st['i']+=1
    try:
        lufs,tp=measure(p)
    except Exception as e:
        continue
    if lufs is None: continue
    if abs(lufs+16)>0.5 or (tp is not None and tp>-1.5):
        st['before'][os.path.basename(p)]={'lufs':lufs,'tp':tp}
        if norm(p,p): st['fixed'].append(os.path.basename(p))
    else:
        st['skipped']+=1
json.dump(st,open(STATE,'w'))
print('progress %d/%d fixed=%d skipped=%d elapsed=%.0fs'%(st['i'],len(files),len(st['fixed']),st['skipped'],time.time()-t0))
