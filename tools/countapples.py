#!/usr/bin/env python3
"""يعدّ التفاح في صور العدّ: مكوّنات متصلة على البكسلات الحمرا/الحمرا-برتقالي.
الاستخدام: python3 tools/countapples.py  → يطبع جدول: الملف · العدد المتوقع · العدّاد · الحالة"""
import sys, os, glob
import numpy as np
from PIL import Image

MIN_AREA = 350        # بكسل — أصغر من كده نقطة/ضجيج

def count_red(path):
    im = Image.open(path).convert('RGB')
    # صفحة الكتاب ٧٥٠×١٠٠٠ وفيها شارة/عناصر حمرا برّه لوحة الرسم — بنعدّ جوّه
    # اللوحة بس (X0=160, Y0=198, SZ=440 زي ما الصور اتركّبت).
    if '/book/' in path.replace('\\', '/'):
        im = im.crop((160, 198, 160 + 440, 198 + 440))
    a = np.asarray(im).astype(np.int16)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    # تفاح أحمر: أحمر واضح، وأعلى من الأخضر والأزرق بشكل ملحوظ
    mask = (r > 120) & (r - g > 45) & (r - b > 45)
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    blobs = 0
    sizes = []
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if seen[y0, x0]:
            continue
        # BFS
        stack = [(y0, x0)]
        seen[y0, x0] = True
        area = 0
        while stack:
            y, x = stack.pop()
            area += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if area >= MIN_AREA:
            sizes.append(area)
    if not sizes:
        return 0, []
    # التفاحة الواحدة ممكن تتقسم لكتلتين (جسم + لمعة): بنحتفظ بالكتل الكبيرة
    # نسبةً لأكبر كتلة — اللمعان/الظل الصغير بيتشال.
    big = max(sizes)
    keep = [a for a in sizes if a >= max(MIN_AREA, big * 0.28)]
    dropped = sorted([a for a in sizes if a < max(MIN_AREA, big * 0.28)], reverse=True)
    return len(keep), sorted(keep, reverse=True), dropped

def main():
    files = [f for f in sorted(glob.glob('assets/img/kg1/pre-num-*.webp')) + sorted(glob.glob('assets/img/book/pre-num-*.webp'))
             if not os.path.basename(f).startswith('pre-num-0.')]
    bad = 0
    print(f"{'file':46s} {'expect':>6s} {'count':>6s}  ok")
    for f in files:
        base = os.path.basename(f)
        n = int(''.join(ch for ch in base if ch.isdigit()))
        got, sizes, dropped = count_red(f)
        ok = (got == n)
        if not ok:
            bad += 1
        # dropped = كتل حمرا صغيرة (لمعة/أثر محتمل). الرقم ده بيكشف الترقيع.
        print(f"{f:46s} {n:6d} {got:6d}  {'✓' if ok else '✗'}  areas={sizes[:3]} dropped={dropped[:3]}")
    print(f"\n{len(files)} ملف · {bad} مش مطابق · العدّاد = كتل حمرا متصلة جوّه لوحة الرسم")
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
