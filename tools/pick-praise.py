"""قياس ومقارنة كليبات مرشّحة لكليب المدح ٧ب — بمسطرة واحدة على كل الملفات.
الطريقة: فك لتشفير 16kHz مونو · إطارات 40ms بخطوة 20ms · F0 بالـcepstrum (+ارتباط ذاتي للتأكيد)
· مركز الطيف · انبساط الطيف · RMS · المدة. والمقارنة بمسافة z عن الثمانية المرجعية.
"""
import subprocess, numpy as np, glob, os, sys, json

SR = 16000
def pcm(path):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(SR),'-f','s16le','-'],
                         capture_output=True).stdout
    return np.frombuffer(raw, dtype='<i2').astype(np.float32)/32768.0

def feats(path):
    x = pcm(path)
    if len(x) < SR*0.2: return None
    win, hop = int(SR*0.04), int(SR*0.02)
    f0c, f0a, ce, fl = [], [], [], []
    for i in range(0, len(x)-win, hop):
        f = x[i:i+win]
        if float(np.sqrt(np.mean(f*f))) < 0.01: continue
        fc = (f-f.mean())*np.hanning(len(f))
        # cepstrum
        S = np.abs(np.fft.rfft(fc, n=2*len(fc)))
        cep = np.fft.irfft(np.log(S+1e-12))
        lo, hi = int(SR/400), int(SR/70)
        seg = cep[lo:hi]
        if len(seg) and seg.max() > 0: f0c.append(SR/(lo+int(np.argmax(seg))))
        # autocorr
        fa = f - f.mean()
        ac = np.correlate(fa, fa, 'full')[len(fa)-1:]
        seg2 = ac[lo:hi]
        if len(seg2) and seg2.max() > 0: f0a.append(SR/(lo+int(np.argmax(seg2))))
        # spectral
        S2 = np.abs(np.fft.rfft(fc)); fr = np.fft.rfftfreq(len(fc), 1/SR); p = S2**2+1e-12
        ce.append(float((fr*S2).sum()/S2.sum()))
        fl.append(float(np.exp(np.mean(np.log(p)))/np.mean(p)))
    if not f0c: return None
    return {
        'f0': float(np.median(f0c)), 'f0_ac': float(np.median(f0a)) if f0a else float('nan'),
        'centroid': float(np.median(ce)), 'flatness': float(np.median(fl)),
        'rms': float(np.median([float(np.sqrt(np.mean(x[j:j+win]**2))) for j in range(0,len(x)-win,hop) if float(np.sqrt(np.mean(x[j:j+win]**2)))>0.01])),
        'dur': len(x)/SR,
        'peak_db': 20*np.log10(max(1e-9, float(np.abs(x).max()))),
        'mean_db': 20*np.log10(max(1e-9, float(np.sqrt(np.mean(x*x))))),
    }

base_files = sorted(glob.glob('assets/sounds/praise-generic-[1-8].mp3'))
base = {f.split('/')[-1]: feats(f) for f in base_files}
keys = ['f0','centroid','flatness','rms']
stats = {k: (np.mean([v[k] for v in base.values()]), np.std([v[k] for v in base.values()]),
             min(v[k] for v in base.values()), max(v[k] for v in base.values())) for k in keys}
print('المرجع (٨ كليبات):')
for k in keys:
    mu, sd, lo, hi = stats[k]
    print('  %-9s مدى [%8.2f .. %8.2f]  متوسط %8.2f  انحراف %6.2f' % (k, lo, hi, mu, sd))

cands = sys.argv[1:]
print('\nالمرشّحون:')
rows = []
for c in cands:
    v = feats(c)
    if not v: print('  %s — مقروش' % c); continue
    zs = {k: (v[k]-stats[k][0])/stats[k][1] if stats[k][1] > 0 else 0 for k in keys}
    dist = float(np.sqrt(sum(z*z for z in zs.values())))
    inside = all(stats[k][2]*0.97 <= v[k] <= stats[k][3]*1.03 for k in keys)
    rows.append((dist, c, v, zs, inside))
    print('  %-38s F0=%6.1f (ac %6.1f) · centroid=%5.0f · flat=%.4f · rms=%.4f · dur=%.2f · peak=%5.1f dB · mean=%5.1f dB'
          % (os.path.basename(c), v['f0'], v['f0_ac'], v['centroid'], v['flatness'], v['rms'], v['dur'], v['peak_db'], v['mean_db']))
    print('      z: ' + ' · '.join('%s=%+.2f' % (k, zs[k]) for k in keys) + ('   [جوّه المدى]' if inside else '   [برّه المدى]') + '   مسافة=%.2f' % dist)
if rows:
    rows.sort(key=lambda r: r[0])
    print('\nالأقرب: %s (مسافة %.2f)' % (os.path.basename(rows[0][1]), rows[0][0]))
