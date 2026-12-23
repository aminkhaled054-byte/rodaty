/* عالم حمزة — حكم الكتابة على «قناع الحبر» بتاع الحرف نفسه.
   مفيش مسار مرسوم بإيد: الحرف بيترسم من خط التطبيق، والبكسلات هي الحكم.
   القاعدة المتفق عليها (معايرة ٢١/١٢):
     · الجسم (أي جزء كبير) لازم يتغطى ≥ ٧٥٪
     · النقطة (bbox < ٣٠٪ من أكبر جزء ونسبة أبعادها ٠.٦–١.٦) تتقاس بالتقارب:
       أي نقطة إصبع جوه دايرة نصف قطرها = نصف قطر النقطة + ٣٠٪ سماكة الحبر
     · نقاط الإصبع جوه الحبر (بعد توسيع ٦٥٪ من السماكة) ≥ ٨٠٪ */
(function () {
  'use strict';
  var BOX = 100;

  function make(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* الحرف كقناع: بنرسمه على كانفس بنفس مقاس اللوحة */
  function inkMask(ch, size, fontFamily) {
    var c = make(size, size), x = c.getContext('2d');
    x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = Math.round(size * 0.78) + 'px ' + (fontFamily || "'AppArabic',system-ui");
    x.fillText(ch, size / 2, size * 0.54);
    var d = x.getImageData(0, 0, size, size).data;
    var m = new Uint8Array(size * size);
    var x0 = size, y0 = size, x1 = -1, y1 = -1, n = 0;
    for (var i = 0, p = 0; i < m.length; i++, p += 4) {
      if (d[p + 3] > 110) { m[i] = 1; n++; var px = i % size, py = (i / size) | 0;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    }
    return { m: m, size: size, ink: n, x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  /* سماكة الحبر: وسيط أطوال المقاطع الأفقية — مقربة كفاية للقلم */
  function thickness(mask) {
    var s = mask.size, runs = [];
    for (var y = mask.y0; y <= mask.y1; y++) {
      var run = 0;
      for (var x = mask.x0; x <= mask.x1; x++) {
        if (mask.m[y * s + x]) run++;
        else if (run) { runs.push(run); run = 0; }
      }
      if (run) runs.push(run);
    }
    if (!runs.length) return 8;
    runs.sort(function (a, b) { return a - b; });
    return runs[Math.floor(runs.length * 0.75)] || 8;
  }

  /* توسيع القناع: بنرسم البكسلات في كانفس ونكرّرها بدوائر — تقريب سريع للـdilation */
  function dilated(mask, radius) {
    var s = mask.size, out = new Uint8Array(s * s), r = Math.max(1, Math.round(radius));
    var r2 = r * r;
    for (var y = mask.y0; y <= mask.y1; y++) {
      for (var x = mask.x0; x <= mask.x1; x++) {
        if (!mask.m[y * s + x]) continue;
        for (var dy = -r; dy <= r; dy++) {
          var yy = y + dy; if (yy < 0 || yy >= s) continue;
          for (var dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            var xx = x + dx; if (xx < 0 || xx >= s) continue;
            out[yy * s + xx] = 1;
          }
        }
      }
    }
    return out;
  }

  /* أجزاء متصلة (flood fill) */
  function parts(mask) {
    var s = mask.size, seen = new Uint8Array(s * s), out = [];
    for (var i = 0; i < mask.m.length; i++) {
      if (!mask.m[i] || seen[i]) continue;
      var stack = [i], px = [], x0 = s, y0 = s, x1 = -1, y1 = -1, cx = 0, cy = 0;
      seen[i] = 1;
      while (stack.length) {
        var j = stack.pop(); px.push(j);
        var x = j % s, y = (j / s) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        cx += x; cy += y;
        var nb = [j - 1, j + 1, j - s, j + s];
        for (var k = 0; k < 4; k++) {
          var q = nb[k];
          if (q < 0 || q >= mask.m.length || seen[q] || !mask.m[q]) continue;
          if ((k === 0 && x === 0) || (k === 1 && x === s - 1)) continue;
          seen[q] = 1; stack.push(q);
        }
      }
      if (px.length < 20) continue;
      out.push({ idx: px, area: px.length, x0: x0, y0: y0, x1: x1, y1: y1, cx: cx / px.length, cy: cy / px.length });
    }
    return out;
  }

  function isDot(p, big) {
    var w = p.x1 - p.x0 + 1, h = p.y1 - p.y0 + 1;
    var bw = big.x1 - big.x0 + 1, bh = big.y1 - big.y0 + 1;
    var ar = w / Math.max(1, h);
    return (w < 0.30 * bw && h < 0.30 * bh && ar >= 0.6 && ar <= 1.6);
  }

  /* قناع من كانفس الشاشة نفسه — نفس هندسة الطفل بالظبط (مفيش رندر تاني) */
  function maskFromCanvas(cv) {
    var size = cv.width, x = cv.getContext('2d');
    var d = x.getImageData(0, 0, size, size).data;
    var m = new Uint8Array(size * size), n = 0;
    var x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (var i = 0, p = 0; i < m.length; i++, p += 4) {
      if (d[p + 3] > 110) { m[i] = 1; n++; var px = i % size, py = (i / size) | 0;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    }
    return { m: m, size: size, ink: n, x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  /* خريطة التسامح حول الحبر — بتتحسب مرة واحدة للقناع */
  function tolMap(mask) {
    if (mask.__tol) return mask.__tol;
    mask.__tol = dilated(mask, 0.65 * thickness(mask));
    return mask.__tol;
  }
  /* v989: هل النقطة دي جوّه حبر الحرف (بتسامح)؟ — التقدّم في خطوة الكتابة
     كان بيتقدّم والصباع بره الحرف خالص (خط مستقيم أفقي وصّل ٧٧٪). */
  function hitAt(mask, x, y) {
    if (!mask || !mask.ink) return true;
    var t = tolMap(mask), size = mask.size;
    var xi = Math.round(x), yi = Math.round(y);
    if (!(xi >= 0 && yi >= 0 && xi < size && yi < size)) return false;
    return !!t[yi * size + xi];
  }

  /* الحكم الأساسي: قناع جاهز + نقاط بكسل من نفس الكانفس */
  function judge(mask, pix) {
    var size = mask.size;
    if (!mask.ink) return { ok: false, why: 'no-ink', inside: 0 };
    var th = thickness(mask), tol = tolMap(mask);
    var ps = parts(mask), big = ps[0] || null;
    ps.forEach(function (p) { if (!big || p.area > big.area) big = p; });

    pix = (pix || []).filter(function (q) { return q && q[0] >= 0 && q[1] >= 0 && q[0] < size && q[1] < size; });
    if (!pix.length) return { ok: false, why: 'no-points', inside: 0 };
    var inside = 0;
    pix.forEach(function (q) { if (tol[Math.round(q[1]) * size + Math.round(q[0])]) inside++; });
    inside = inside / pix.length;

    var finger = new Uint8Array(size * size);
    var r = Math.max(1, Math.round(0.625 * th));
    pix.forEach(function (q) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        var x = Math.round(q[0]) + dx, y = Math.round(q[1]) + dy;
        if (x >= 0 && y >= 0 && x < size && y < size) finger[y * size + x] = 1;
      }
    });

    var okAll = true, report = [];
    ps.forEach(function (p) {
      if (big && isDot(p, big)) {
        var rad = Math.sqrt(p.area / Math.PI) + 0.30 * th;
        var hit = pix.some(function (q) { return Math.hypot(q[0] - p.cx, q[1] - p.cy) <= rad; });
        if (!hit) okAll = false;
        report.push({ dot: true, ok: hit });
      } else {
        var cov = 0;
        p.idx.forEach(function (j) { if (finger[j]) cov++; });
        cov = cov / p.area;
        if (cov < 0.75) okAll = false;
        report.push({ dot: false, cover: Math.round(cov * 100) });
      }
    });
    return { ok: okAll && inside >= 0.80, inside: Math.round(inside * 100), report: report, thickness: Math.round(th) };
  }

  /* الحكم من الحرف نفسه: pts بإحداثيات 0..1 من مربع الحرف */
  function score(ch, pts, size, fontFamily) {
    var mask = inkMask(ch, size, fontFamily);
    var pix = (pts || []).map(function (q) {
      return [Math.round(mask.x0 + q[0] * (mask.x1 - mask.x0)), Math.round(mask.y0 + q[1] * (mask.y1 - mask.y0))];
    });
    return judge(mask, pix);
  }

  /* الحكم من قناع الشاشة: نقاط بكسل زي ما هي */
  function scoreMask(mask, pix) { return judge(mask, pix); }

  window.TraceInk = { score: score, scoreMask: scoreMask, maskFromCanvas: maskFromCanvas, judge: judge, inkMask: inkMask, parts: parts, isDot: isDot, thickness: thickness, hitAt: hitAt };
})();
