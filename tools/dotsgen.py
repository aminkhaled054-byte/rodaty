# -*- coding: utf-8 -*-
"""نقاط التتبع على محور الحبر — تُحسب من شكل الحرف نفسه (runs متصلة)، مرة واحدة، وتُخزَّن."""
import json, io, math
from fontTools.ttLib import TTFont
from PIL import Image, ImageFont, ImageDraw

SRC='assets/fonts/IBMPlexSansArabic-400.woff2'; TTF='/tmp/plex.ttf'
f=TTFont(SRC); f.flavor=None; f.save(TTF)
paths=json.load(io.open('assets/glyph-paths.json',encoding='utf-8'))
R=600

def comps_of(mask,W,H):
    seen=[[False]*W for _ in range(H)]; out=[]
    for y in range(H):
        for x in range(W):
            if mask[y][x] and not seen[y][x]:
                st=[(x,y)]; seen[y][x]=True; pts=[]
                while st:
                    cx,cy=st.pop(); pts.append((cx,cy))
                    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        nx,ny=cx+dx,cy+dy
                        if 0<=nx<W and 0<=ny<H and mask[ny][nx] and not seen[ny][nx]:
                            seen[ny][nx]=True; st.append((nx,ny))
                if len(pts)>60: out.append(pts)
    return out

def runs(seq):
    out=[]; s=None
    for i,v in enumerate(seq):
        if v and s is None: s=i
        if not v and s is not None: out.append((s,i-1)); s=None
    if s is not None: out.append((s,len(seq)-1))
    return out

out={}; report=[]
for ch,g in paths.items():
    font=ImageFont.truetype(TTF,R); img=Image.new('L',(R*2,R*2),0)
    ImageDraw.Draw(img).text((R//2,R//2),ch,fill=255,font=font)
    W,H=img.size; px=img.load()
    mask=[[px[x,y]>110 for x in range(W)] for y in range(H)]
    comps=comps_of(mask,W,H)
    if not comps: continue
    ys=[y for y in range(H) for x in range(0,W,4) if mask[y][x]]
    xs=[x for x in range(W) for y in range(0,H,4) if mask[y][x]]
    py0,py1,px0,px1=min(ys),max(ys),min(xs),max(xs)
    b=g['box']; k=(b[3]-b[1])/max(1,py1-py0)
    toF=lambda x,y:[round(b[0]+(x-px0)*k,1), round(b[3]-(y-py0)*k,1)]
    comps.sort(key=lambda p:-len(p))
    letters=[]
    for ci,pts in enumerate(comps):
        cy=[p[1] for p in pts]; cx=[p[0] for p in pts]
        w=max(cx)-min(cx)+1; h=max(cy)-min(cy)+1
        vertical = h >= w          # عمودي: نمشي صف صف؛ عريض: عمود عمود
        a0,a1=(min(cy),max(cy)) if vertical else (min(cx),max(cx))
        step=max(3,int((a1-a0+1)/9))
        prev=None; line=[]
        for a in range(a0,a1+1,step):
            if vertical: rr=runs([mask[a][x] for x in range(W)])
            else: rr=runs([mask[y][a] for y in range(H)])
            if not rr: continue
            mids=[((s+e)/2 if vertical else (s+e)/2, a) for s,e in rr]
            if vertical: cand=[(m,a) for m,a in mids]
            else: cand=[(a,m) for m,a in mids]
            if prev is None: pick=max(cand,key=lambda q:q[1])   # ابدأ من أعلى/أول جزء
            else: pick=min(cand,key=lambda q:math.hypot(q[0]-prev[0],q[1]-prev[1]))
            line.append(toF(pick[0],pick[1])); prev=pick
        if line: letters.append({'c':ci,'pts':line})
    # النقط/الدوائر: حلقة على محيط الحرف نفسه من الـfont (دقة أعلى من الراستر)
    try:
        glyf=f['glyf']; cmap=f.getBestCmap(); gname=cmap.get(ord(ch))
        if gname and gname in glyf:
            gg=glyf[gname]; _c=gg.getCoordinates(glyf); co,ends=_c[0],_c[1]
            pts_all=[(c[0],c[1]) for c in co]
            s0=0; rings=[]
            for e in ends:
                cont=pts_all[s0:e+1]; s0=e+1
                if len(cont)<6: continue
                xs=[q[0] for q in cont]; ys=[q[1] for q in cont]
                w=max(xs)-min(xs); h=max(ys)-min(ys)
                mx=max(w,h); mn=min(w,h)
                if mx>0 and mx<160 and mn>0.45*mx:
                    rings.append(cont)
            def _big(c):
                xs=[q[0] for q in c['pts']]; ys=[q[1] for q in c['pts']]
                return max(max(xs)-min(xs),max(ys)-min(ys))>=160
            big=[c for c in letters if _big(c)]
            for ci,cont in enumerate(rings):
                step=max(1,len(cont)//16)
                ring=[cont[i] for i in range(0,len(cont),step)]
                if ring[0]!=ring[-1]: ring.append(ring[0])
                big.append({'c':100+ci,'pts':[[round(q[0],1),round(q[1],1)] for q in ring],'ring':1})
            if rings: letters=big
    except Exception as ex:
        print('ring skip',ch,ex)
    out[ch]=letters
    # تحقق: أقصى مسافة من نقطة لأقرب بكسل حبر (بالبكسل على ٣٠٠px)
    sc=300.0/max(1,(b[3]-b[1]))
    ink=[(x,y) for y in range(0,H,2) for x in range(0,W,2) if mask[y][x]]
    worst=0; outside=0
    for c in letters:
        for q in c['pts']:
            fx=(q[0]-b[0])/max(1e-6,(b[2]-b[0]))*0  # placeholder
    # نحسب المسافة في إحداثيات الصورة مباشرة
    for c,comp in zip(letters,comps):
        pass
    report.append((ch,len(letters),sum(len(c['pts']) for c in letters)))
json.dump(out,io.open('assets/glyph-dots.json','w',encoding='utf-8'),ensure_ascii=False)
print('letters',len(out))
for ch in ['أ','ب','ت','د','ر']:
    print(ch,[len(c['pts']) for c in out.get(ch,[])])
