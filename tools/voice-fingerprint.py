"""بصمة صوتية: مقارنة كليب المدح الجديد بالثمانية القديمة.
القياس: F0 المقطعي (median)، مركز الطيف (spectral centroid)، انبساط الطيف (flatness)،
ونسبة الطاقة في نطاقات. لو نفس المحرك ونفس الصوت، القيم بتقع في نفس المدى.
"""
import subprocess, numpy as np, sys, glob, json

def load(path, sr=16000):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(sr),'-f','s16le','-'],
                         capture_output=True).stdout
    x = np.frombuffer(raw, dtype='<i2').astype(np.float32)/32768.0
    return x, sr

def feats(path):
    x, sr = load(path)
    if len(x) < sr*0.2: return None
    # إطارات 40ms بخطوة 20ms
    win, hop = int(sr*0.04), int(sr*0.02)
    frames = [x[i:i+win] for i in range(0, len(x)-win, hop)]
    f0s, cents, flats, rms = [], [], [], []
    for f in frames:
        r = float(np.sqrt(np.mean(f*f)))
        if r < 0.01:            # إطار صامت
            continue
        rms.append(r)
        f = f - f.mean()
        # F0 بالارتباط الذاتي (70–400Hz)
        ac = np.correlate(f, f, 'full')[len(f)-1:]
        lo, hi = int(sr/400), int(sr/70)
        if hi < len(ac):
            seg = ac[lo:hi]
            if len(seg) and seg.max() > 0:
                f0s.append(sr/(lo+int(np.argmax(seg))))
        # الطيف
        S = np.abs(np.fft.rfft(f*np.hanning(len(f))))
        freqs = np.fft.rfftfreq(len(f), 1/sr)
        p = S**2 + 1e-12
        cents.append(float((freqs*S).sum()/S.sum()))
        flats.append(float(np.exp(np.mean(np.log(p)))/np.mean(p)))
    if not f0s: return None
    return {
        'f0_med': float(np.median(f0s)),
        'f0_iqr': float(np.percentile(f0s,75)-np.percentile(f0s,25)),
        'centroid': float(np.median(cents)),
        'flatness': float(np.median(flats)),
        'rms': float(np.median(rms)),
        'dur': len(x)/sr,
    }

rows=[]
files = sorted(glob.glob('assets/sounds/praise-generic-*.mp3'))
for f in files:
    v = feats(f)
    if v: rows.append((f.split('/')[-1], v))

key = ['f0_med','f0_iqr','centroid','flatness','rms']
base = [v for n,v in rows if n != 'praise-generic-7b.mp3']
new  = [v for n,v in rows if n == 'praise-generic-7b.mp3']
print('%-26s %8s %7s %9s %9s %7s' % ('clip','F0med','F0iqr','centroid','flatness','rms'))
for n,v in rows:
    print('%-26s %8.1f %7.1f %9.0f %9.4f %7.4f' % (n, v['f0_med'], v['f0_iqr'], v['centroid'], v['flatness'], v['rms']))
if base and new:
    nv = new[0]
    print('\n== المقارنة (الجديد مقابل مدى الثمانية) ==')
    for k in key:
        vals = np.array([b[k] for b in base])
        lo, hi = vals.min(), vals.max()
        mu, sd = vals.mean(), vals.std()
        z = (nv[k]-mu)/sd if sd>0 else 0
        inside = lo*0.95 <= nv[k] <= hi*1.05
        print('%-9s جديد=%9.4f  مدى القديم=[%.4f .. %.4f]  z=%+.2f  %s' % (k, nv[k], lo, hi, z, 'جوّه المدى' if inside else 'برّه المدى'))
