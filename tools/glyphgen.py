from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
import json, sys
LETTERS = ['ا','أ','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي','ء','ؤ','ئ','آ']
f = TTFont('assets/fonts/IBMPlexSansArabic-400.woff2')
cmap = f.getBestCmap(); gs = f.getGlyphSet(); upm = f['head'].unitsPerEm
out = {}
for ch in LETTERS:
    gn = cmap.get(ord(ch))
    if not gn: continue
    bp = BoundsPen(gs); gs[gn].draw(bp)
    if not bp.bounds: continue
    x0,y0,x1,y1 = bp.bounds
    sp = SVGPathPen(gs); gs[gn].draw(sp)
    d = sp.getCommands()
    out[ch] = {"d": d, "box": [x0,y0,x1,y1], "upm": upm}
json.dump(out, open('assets/glyph-paths.json','w'), ensure_ascii=False)
print(len(out), 'glyphs', 'upm', upm)
print('أ box', out.get('أ',{}).get('box'), len(out.get('أ',{}).get('d','')))
