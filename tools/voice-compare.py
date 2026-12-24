"""مقارنة كليبات جديدة بمرجع: نفس بصمة voice-fingerprint.py (F0 · centroid · flatness · rms).
الاستخدام: python3 tools/voice-compare.py ref_glob new1 new2 ..."""
import subprocess, numpy as np, sys, glob

def load(path, sr=16000):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(sr),'-f','s16le','-'],
                         capture_output=True).stdout
    return np.frombuffer(raw, dtype='<i2').astype(np.float32)/32768.0, sr

def feats(path):
    x, sr = load(path)
    if len(x) < sr*0.15: return None
    win, hop = int(sr*0.04), int(sr*0.02)
    f0s, cents, flats, rms = [], [], [], []
    for i in range(0, len(x)-win, hop):
        f = x[i:i+win]
        r = float(np.sqrt(np.mean(f*f)))
        if r < 0.01: continue
        rms.append(r); f = f - f.mean()
        ac = np.correlate(f, f, 'full')[len(f)-1:]
        lo, hi = int(sr/400), int(sr/70)
        if hi < len(ac):
            seg = ac[lo:hi]
            if len(seg) and seg.max() > 0:
                f0s.append(sr/(lo+int(np.argmax(seg))))
        S = np.abs(np.fft.rfft(f*np.hanning(len(f))))
        freqs = np.fft.rfftfreq(len(f), 1/sr); p = S**2 + 1e-12
        cents.append(float((freqs*S).sum()/S.sum()))
        flats.append(float(np.exp(np.mean(np.log(p)))/np.mean(p)))
    if not f0s: return None
    return dict(f0_med=float(np.median(f0s)), f0_iqr=float(np.percentile(f0s,75)-np.percentile(f0s,25)),
                centroid=float(np.median(cents)), flatness=float(np.median(flats)),
                rms=float(np.median(rms)), dur=len(x)/sr)

ref = [feats(f) for f in sorted(glob.glob(sys.argv[1]))]
ref = [r for r in ref if r]
print('مرجع:', len(ref), 'ملف')
keys = ['f0_med','f0_iqr','centroid','flatness','rms']
print('%-28s %8s %7s %9s %9s %7s %6s' % ('clip','F0med','F0iqr','centroid','flatness','rms','dur'))
for f in sys.argv[2:]:
    v = feats(f)
    if not v: print(f, '— مقروش'); continue
    n = f.split('/')[-1][:28]
    print('%-28s %8.1f %7.1f %9.0f %9.4f %7.4f %6.2f' % (n, v['f0_med'], v['f0_iqr'], v['centroid'], v['flatness'], v['rms'], v['dur']))
    for k in keys:
        vals = np.array([r[k] for r in ref]); lo, hi = vals.min(), vals.max()
        mu, sd = vals.mean(), vals.std(); z = (v[k]-mu)/sd if sd else 0
        inside = lo*0.95 <= v[k] <= hi*1.05
        print('   %-9s = %9.4f  مرجع [%.4f .. %.4f]  z=%+.2f  %s' % (k, v[k], lo, hi, z, 'جوّه المدى' if inside else 'برّه المدى'))
