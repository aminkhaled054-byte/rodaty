# -*- coding: utf-8 -*-
"""نقاط التتبع على محور الحبر — تُحسب مرة واحدة من الخط وتُخزَّن في assets/glyph-dots.json"""
import json, io, sys
from fontTools.ttLib import TTFont
from PIL import Image, ImageFont, ImageDraw

SRC = 'assets/fonts/IBMPlexSansArabic-400.woff2'
TTF = '/tmp/plex.ttf'
f = TTFont(SRC); f.flavor = None; f.save(TTF)
upm = f['head'].unitsPerEm
paths = json.load(io.open('assets/glyph-paths.json', encoding='utf-8'))
R = 600

def components(mask, w, h):
    seen = [[False]*w for _ in range(h)]
    comps = []
    for y in range(h):
        for x in range(w):
            if mask[y][x] and not seen[y][x]:
                stack = [(x, y)]; seen[y][x] = True; pts = []
                while stack:
                    cx, cy = stack.pop(); pts.append((cx, cy))
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        nx, ny = cx+dx, cy+dy
                        if 0 <= nx < w and 0 <= ny < h and mask[ny][nx] and not seen[ny][nx]:
                            seen[ny][nx] = True; stack.append((nx, ny))
                if len(pts) > 40: comps.append(pts)
    return comps

out = {}
for ch, g in paths.items():
    try:
        font = ImageFont.truetype(TTF, R)
        img = Image.new('L', (R*2, R*2), 0)
        d = ImageDraw.Draw(img); d.text((R//2, R//2), ch, fill=255, font=font)
    except Exception as e:
        print('skip', ch, e); continue
    W, H = img.size
    px = img.load()
    mask = [[px[x, y] > 110 for x in range(W)] for y in range(H)]
    comps = components(mask, W, H)
    if not comps: continue
    b = g['box']
    # إحداثيات الصورة → إحداثيات الخط (y مقلوب)، بمقياس يماثل ارتفاع الجزء في الخط
    ink_ys = [y for y in range(H) for x in range(0, W, 3) if mask[y][x]]
    ink_xs = [x for x in range(W) for y in range(0, H, 3) if mask[y][x]]
    if not ink_ys: continue
    py0, py1 = min(ink_ys), max(ink_ys); px0, px1 = min(ink_xs), max(ink_xs)
    k = (b[3]-b[1]) / max(1, (py1-py0))     # وحدة الخط لكل بكسل
    def to_font(x, y):
        return [round(b[0] + (x-px0)*k, 1), round(b[3] - (y-py0)*k, 1)]
    # ترتيب الأجزاء: الأعلى أولًا (الهمزة قبل العمود في «أ»)
    # ترتيب الكتابة: الجسم الأكبر (العمود) الأول، بعدين الهمزة/النقطة
    comps.sort(key=lambda pts: -len(pts))
    letters = []
    for ci, pts in enumerate(comps):
        ys = sorted({p[1] for p in pts})
        y0c, y1c = ys[0], ys[-1]
        step = max(3, int((y1c-y0c+1) / 9))
        rowset = {}
        for (x, y) in pts:
            rowset.setdefault(y, []).append(x)
        line = []
        for y in range(y0c, y1c+1, step):
            xs = rowset.get(y) or rowset.get(min(rowset, key=lambda yy: abs(yy-y)))
            if not xs: continue
            line.append(to_font((min(xs)+max(xs))/2, y))
        if line: letters.append({'c': ci, 'pts': line})
    out[ch] = letters
json.dump(out, io.open('assets/glyph-dots.json','w',encoding='utf-8'), ensure_ascii=False)
print('letters', len(out), '| أ:', [len(l['pts']) for l in out.get('أ',[])])
