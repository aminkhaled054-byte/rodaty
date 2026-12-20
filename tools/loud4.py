import json, os, subprocess, sys, glob, time, re
STATE='/downloads/loud4-state.json'
SRC='assets/sounds'
def twopass(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],
                     capture_output=True,text=True).stderr
    i=r.rfind('{'); j=r.rfind('}')
    if i<0 or j<0: return False
    try: d=json.loads(r[i:j+1])
    except Exception: return False
    af=('loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'
        % (d.get('input_i'), d.get('input_tp'), d.get('input_lra'), d.get('input_thresh'), d.get('target_offset')))
    tmp=p+'.tmp.mp3'
    rr=subprocess.run(['ffmpeg','-y','-hide_banner','-nostats','-i',p,'-af',af,'-c:a','libmp3lame','-b:a','128k',tmp],
                      capture_output=True,text=True)
    if rr.returncode==0 and os.path.exists(tmp): os.replace(tmp,p); return True
    return False
files=sorted(glob.glob(SRC+'/*.mp3'))
st=json.load(open(STATE)) if os.path.exists(STATE) else {'i':0,'done':[]}
budget=float(sys.argv[1]) if len(sys.argv)>1 else 100
t0=time.time()
while st['i']<len(files) and time.time()-t0<budget:
    p=files[st['i']]; st['i']+=1
    if twopass(p): st['done'].append(os.path.basename(p))
json.dump(st,open(STATE,'w'))
print('LOUDNORM %d/%d done=%d (%.0fs)'%(st['i'],len(files),len(st['done']),time.time()-t0))
