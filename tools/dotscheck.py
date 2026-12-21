import json,io,math
from fontTools.ttLib import TTFont
from PIL import Image, ImageFont, ImageDraw
f=TTFont('assets/fonts/IBMPlexSansArabic-400.woff2'); f.flavor=None; f.save('/tmp/p.ttf')
P=json.load(io.open('assets/glyph-paths.json',encoding='utf-8'))
D=json.load(io.open('assets/glyph-dots.json',encoding='utf-8'))
S=300.0
rows=[]
for ch,g in P.items():
    if ch not in D: continue
    b=g['box']; w=b[2]-b[0]; h=b[3]-b[1]
    k=min(S/h,S/w)                      # نفس منطق الشاشة
    W=int(w*k)+4; H=int(h*k)+4
    img=Image.new('L',(W,H),0)
    font=ImageFont.truetype('/tmp/p.ttf',int(S))
    # نرسم بنفس مقياس الحرف
    sc=font.size
    img=Image.new('L',(int(S*1.4),int(S*1.4)),0)
    d=ImageDraw.Draw(img); d.text((S*0.7,S*0.7),ch,fill=255,font=font,anchor='mm')
    px=img.load(); W,H=img.size
    ink=[(x,y) for y in range(H) for x in range(0,W,2) if px[x,y]>110]
    if not ink: continue
    # حدود الحبر بالبكسل
    ix0=min(p[0] for p in ink); ix1=max(p[0] for p in ink)
    iy0=min(p[1] for p in ink); iy1=max(p[1] for p in ink)
    worst=0; out_n=0; tot=0
    for c in D[ch]:
        for q in c['pts']:
            fx=(q[0]-b[0])/max(1e-9,w); fy=(q[1]-b[1])/max(1e-9,h)
            X=ix0+fx*(ix1-ix0); Y=iy1-fy*(iy1-iy0)
            tot+=1
            if not (ix0-2<=X<=ix1+2 and iy0-2<=Y<=iy1+2): out_n+=1
            dm=min(math.hypot(X-p[0],Y-p[1]) for p in ink[::3])
            worst=max(worst,dm)
    rows.append((ch,tot,round(worst,1),out_n))
bad=[r for r in rows if r[2]>10 or r[3]>0]
print('حرف | نقط | أقصى مسافة(px على ٣٠٠) | نقط برّه')
for r in rows: print('%s | %d | %.1f | %d'%r)
print('FAIL',len(bad),'of',len(rows))
