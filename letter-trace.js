/* عالم حمزة — السبورة: «اكتب الحرف».
   الحرف مرسوم بمسار (polyline) مش بخط جهاز، فشكله ثابت على أي موبايل.
   الطفل بيرسم بصباعه، والتطبيق بيقيس:
   - نسبة النقط اللي بره المسار (تسامح للأطفال)
   - نسبة المسار اللي اتغطّى
   نجاح = تغطية كفاية وخروج قليل → نجمة وتعدية. ٣ محاولات فاشلة → مسار متحرك يوريه.
   مفيش صوت مولّد: بيستخدم أصوات التطبيق الموجودة + صوت الجهاز لو متاح. */
(function () {
  'use strict';
  if (!window.App) return;
  var el = App.el, arNum = App.arNum;
  App.Screens = App.Screens || {};

  var BOX = 100;            /* إحداثيات ١٠٠×١٠٠ */
  var TOL = 11;             /* تسامح بالأطفال: ١١ وحدة */
  var NEED_COVER = 0.55;    /* لازم يغطي ٥٥٪ من المسار */
  var MAX_OUT = 0.22;       /* وأقل من ٢٢٪ من نقطة بره */

  /* ---------- بناء المسارات ---------- */
  function ln(x1, y1, x2, y2, n) {
    n = n || 12;
    var out = [];
    for (var i = 0; i <= n; i++) out.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]);
    return out;
  }
  function arc(cx, cy, r, a0, a1, n) {
    n = n || 20;
    var out = [];
    for (var i = 0; i <= n; i++) {
      var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  function dot(x, y) { return [[x, y], [x, y]]; }
  /* الهمزة: خطاف (قوس) عرضه ~٢٢ وحدة — مش نقطة ولا دايرة. نفس شكلها في الحرف المعروض */
  function hamza(cx, cy) { return arc(cx, cy, 11, 200, 345, 16); }

  var BOWL = function () { return arc(50, 50, 20, 0, 180, 22); };        /* قصعة ب */
  var D = Math.PI;

  var STROKES = {
    'ا': [ln(50, 24, 50, 76)],
    'أ': [ln(50, 30, 50, 76), hamza(50, 22)],   /* الهمزة: خطاف فوق العمود */
    'ب': [BOWL(), dot(50, 80)],
    'ت': [BOWL(), dot(42, 40), dot(58, 40)],
    'ث': [BOWL(), dot(38, 40), dot(50, 34), dot(62, 40)],
    'ج': [arc(50, 48, 20, 350, 180, 20), ln(50, 48, 50, 68), ln(50, 68, 30, 68)],
    'ح': [arc(50, 48, 20, 350, 180, 20), ln(50, 48, 50, 68), ln(50, 68, 30, 68)],
    'خ': [arc(50, 52, 20, 350, 180, 20), ln(50, 52, 50, 70), ln(50, 70, 30, 70), dot(50, 30)],
    'د': [arc(46, 46, 18, 200, 340, 18), ln(64, 46, 64, 62), ln(64, 62, 78, 62)],
    'ذ': [arc(46, 50, 18, 200, 340, 18), ln(64, 50, 64, 66), ln(64, 66, 78, 66), dot(48, 28)],
    'ر': [arc(46, 44, 18, 200, 340, 18), ln(64, 44, 64, 64)],
    'ز': [arc(46, 48, 18, 200, 340, 18), ln(64, 48, 64, 66), dot(50, 28)],
    'س': [ln(24, 62, 32, 48), ln(32, 48, 40, 62), ln(40, 62, 48, 48), ln(48, 48, 56, 62), ln(56, 62, 64, 48), ln(64, 48, 72, 62), ln(72, 62, 82, 62)],
    'ش': [ln(24, 62, 32, 48), ln(32, 48, 40, 62), ln(40, 62, 48, 48), ln(48, 48, 56, 62), ln(56, 62, 64, 48), ln(64, 48, 72, 62), ln(72, 62, 82, 62), dot(36, 34), dot(50, 30), dot(64, 34)],
    'ص': [arc(42, 56, 14, 0, 360, 26), ln(56, 56, 72, 56), ln(72, 56, 80, 62)],
    'ض': [arc(42, 58, 14, 0, 360, 26), ln(56, 58, 72, 58), ln(72, 58, 80, 64), dot(42, 32)],
    'ط': [arc(40, 56, 14, 0, 360, 26), ln(62, 34, 62, 70)],
    'ظ': [arc(40, 58, 14, 0, 360, 26), ln(62, 38, 62, 72), dot(40, 32)],
    'ع': [arc(48, 50, 16, 300, 120, 20), ln(56, 38, 66, 60), ln(66, 60, 78, 60)],
    'غ': [arc(48, 54, 16, 300, 120, 20), ln(56, 42, 66, 64), ln(66, 64, 78, 64), dot(48, 28)],
    'ف': [arc(46, 58, 15, 0, 360, 26), ln(61, 58, 74, 58), dot(46, 34)],
    'ق': [arc(46, 60, 15, 0, 360, 26), ln(61, 60, 74, 60), dot(40, 32), dot(52, 32)],
    'ك': [ln(40, 28, 40, 62), ln(40, 62, 62, 62), ln(62, 62, 74, 66), ln(44, 46, 58, 46)],
    'ل': [ln(52, 26, 52, 62), ln(52, 62, 34, 62)],
    'م': [arc(46, 56, 12, 0, 360, 24), ln(58, 56, 72, 62)],
    'ن': [BOWL(), dot(50, 32)],
    'ه': [arc(50, 52, 16, 0, 360, 26)],
    'و': [arc(48, 46, 13, 0, 360, 24), ln(60, 52, 60, 68), ln(60, 68, 72, 68)],
    'ي': [BOWL(), dot(42, 84), dot(58, 84)],
    'ء': [arc(50, 50, 9, 40, 320, 16)],
    'ؤ': [arc(48, 46, 13, 0, 360, 24), ln(60, 52, 60, 68), ln(60, 68, 72, 68), hamza(50, 28)],
    'ئ': [BOWL(), dot(42, 84), dot(58, 84), hamza(50, 32)],
    'آ': [ln(50, 30, 50, 76), ln(39, 20, 61, 20)]   /* المدّة: شرطة أفقية قصيرة */
  };

  /* ===== مسارات شاطر بالحرف (نفس مربع 0..100، نفس عدد الضربات) =====
     منقولة رقميًا من /js/strokes.js?v=pro35 عندهم — الشكل والنسب من عندهم، الألوان والخط من عندنا. */
  var AR_SHATER = {
    'أ': [[[52,34],[52,94]], [[60,8],[56.1,7.7],[52.6,7.9],[49.8,8.5],[47.7,9.5],[46.2,10.8],[45.6,12.2],[45.8,13.7],[46.9,15.2],[48.9,16.7],[52,18],[62,26]]],
    'ب': [[[92,26],[92,52],[91.7,57],[90.8,61.2],[89.4,64.7],[87.5,67.5],[85,69.8],[82.1,71.4],[78.7,72.6],[74.8,73.4],[70.6,73.9],[66,74],[34,74],[28.9,73.8],[24.4,73],[20.4,71.7],[17.1,69.9],[14.2,67.5],[12,64.5],[10.2,60.9],[9,56.6],[8.2,51.6],[8,46]], dot(50, 92)],
    'ت': [[[92,26],[92,52],[91.7,57],[90.8,61.2],[89.4,64.7],[87.5,67.5],[85,69.8],[82.1,71.4],[78.7,72.6],[74.8,73.4],[70.6,73.9],[66,74],[34,74],[28.9,73.8],[24.4,73],[20.4,71.7],[17.1,69.9],[14.2,67.5],[12,64.5],[10.2,60.9],[9,56.6],[8.2,51.6],[8,46]], dot(64, 8), dot(36, 8)],
    'ث': [[[92,26],[92,52],[91.7,57],[90.8,61.2],[89.4,64.7],[87.5,67.5],[85,69.8],[82.1,71.4],[78.7,72.6],[74.8,73.4],[70.6,73.9],[66,74],[34,74],[28.9,73.8],[24.4,73],[20.4,71.7],[17.1,69.9],[14.2,67.5],[12,64.5],[10.2,60.9],[9,56.6],[8.2,51.6],[8,46]], dot(68, 14), dot(32, 14), dot(50, 3)],
    'ج': [[[18,24],[19,20],[21,17],[25,15],[30,14],[37,15],[45,17],[51,19],[55,22],[57,22],[72,22],[82,17]], [[54,22],[51,28],[41,33],[34,38],[26,47],[24,53],[22,59],[23,66],[24,72],[28,77],[32,81],[38,84],[45,86],[52,86],[62,85],[81,80]], dot(54, 57)],
    'ح': [[[18,24],[19,20],[21,17],[25,15],[30,14],[37,15],[45,17],[51,19],[55,22],[57,22],[72,22],[82,17]], [[54,22],[51,28],[41,33],[34,38],[26,47],[24,53],[22,59],[23,66],[24,72],[28,77],[32,81],[38,84],[45,86],[52,86],[62,85],[81,80]]],
    'خ': [[[25,39],[26,36],[28,35],[31,33],[35,32],[40,33],[46,34],[51,36],[54,38],[55,38],[67,38],[74,34]], [[53,38],[50,43],[43,47],[38,51],[32,58],[30,62],[29,67],[29,72],[30,77],[33,81],[36,84],[41,86],[46,87],[52,87],[59,87],[74,83]], dot(49, 15)],
    'د': [[[26,22],[33.1,23.5],[39.8,25.5],[46,28.1],[51.6,31.1],[56.5,34.5],[60.6,38.3],[63.7,42.4],[65.7,46.7],[66.5,51.3],[66,56],[64.3,60.5],[61.8,64.4],[58.5,67.8],[54.4,70.5],[49.8,72.8],[44.5,74.4],[38.9,75.6],[32.8,76.2],[26.5,76.4],[20,76]]],
    'ذ': [[[26,22],[33.1,23.5],[39.8,25.5],[46,28.1],[51.6,31.1],[56.5,34.5],[60.6,38.3],[63.7,42.4],[65.7,46.7],[66.5,51.3],[66,56],[64.3,60.5],[61.8,64.4],[58.5,67.8],[54.4,70.5],[49.8,72.8],[44.5,74.4],[38.9,75.6],[32.8,76.2],[26.5,76.4],[20,76]], dot(44, 6)],
    'ر': [[[64,12],[64.8,21.5],[64.6,30.7],[63.5,39.6],[61.3,48.1],[58,56.2],[53.5,64],[47.7,71.3],[40.6,78],[32,84.3],[22,90]]],
    'ز': [[[64,14],[64.8,23.5],[64.6,32.7],[63.5,41.6],[61.3,50.1],[58,58.2],[53.5,66],[47.7,73.3],[40.6,80],[32,86.3],[22,92]], dot(44, 3)],
    'س': [[[88,22],[86,30],[89,42],[89,46],[88,48],[86,50],[83,50],[77,49],[68,46]], [[74,31],[72,32],[70,35],[69,40],[68,46],[67,47],[61,50],[54,50],[49,50]], [[48,32],[46,38],[46,42],[47,47],[49,50]], [[49,50],[49,60],[48,62],[45,66],[41,69],[36,71],[31,73],[25,74],[17,72],[15,70],[12,67],[11,64],[10,60],[11,50]]],
    'ش': [[[88,30],[86,39],[89,50],[89,54],[88,56],[86,58],[83,58],[77,57],[68,55]], [[74,39],[72,40],[70,43],[69,49],[68,54],[67,55],[61,58],[54,59],[49,58]], [[48,41],[46,46],[46,50],[47,56],[49,58]], [[49,58],[49,68],[48,71],[45,74],[41,77],[36,80],[31,81],[25,82],[17,81],[15,79],[12,76],[11,72],[10,69],[11,58]], dot(75, 25), dot(68, 18), dot(62, 27)],
    'ص': [[[45,34],[43,40],[43,44],[44,47],[45,49],[47,49],[49,49],[50,48],[55,41],[63,33],[67,30],[71,28],[76,28],[81,29],[86,33],[89,37],[89,41],[87,43],[82,47],[76,49],[70,51],[63,51],[52,50],[50,49]], [[47,49],[45,49],[45,50],[46,57],[46,60],[43,65],[39,68],[35,70],[30,72],[24,73],[20,72],[17,71],[14,69],[12,67],[11,64],[10,60],[11,51]]],
    'ض': [[[45,44],[43,50],[43,53],[44,57],[45,58],[47,59],[49,58],[50,58],[55,51],[63,43],[67,40],[71,38],[76,37],[81,39],[86,42],[89,47],[89,51],[87,53],[82,57],[76,59],[70,60],[63,61],[52,59],[50,58]], [[47,59],[45,59],[45,60],[46,67],[46,70],[43,74],[39,77],[35,80],[30,81],[24,82],[20,82],[17,81],[14,79],[12,77],[11,73],[10,70],[11,61]], dot(64, 20)],
    'ط': [[[35,10],[33,15],[32,24],[38,69],[37,73],[33,78],[31,85]], [[30,84],[50,86],[65,84],[72,82],[79,79],[85,75],[88,72],[88,66],[85,61],[77,55],[70,52],[63,53],[58,55],[51,59],[43,66],[39,68]], [[30,84],[21,82],[11,78]]],
    'ظ': [[[35,10],[33,15],[32,24],[38,69],[37,73],[33,78],[31,85]], [[30,84],[50,86],[65,84],[72,82],[79,79],[85,75],[88,72],[88,66],[85,61],[77,55],[70,52],[63,53],[58,55],[51,59],[43,66],[39,68]], [[30,84],[21,82],[11,78]], dot(66, 26)],
    'ع': [[[50,17],[42,14],[37,14],[29,16],[26,19],[25,21],[24,28],[25,33],[29,37],[36,42],[37,43],[35,48],[30,55],[27,60],[26,68],[28,74],[30,79],[35,82],[40,85],[46,86],[52,86],[60,86],[78,81]], [[37,44],[39,43],[46,41],[55,37],[59,34],[62,31]]],
    'غ': [[[50,33],[44,31],[40,31],[34,33],[31,35],[30,36],[29,42],[30,46],[33,49],[39,53],[40,54],[38,57],[34,63],[32,67],[31,73],[32,78],[35,81],[38,84],[42,86],[47,87],[52,88],[58,87],[72,83]], [[40,54],[41,53],[47,52],[54,49],[57,47],[59,45]], dot(39, 14)],
    'ف': [[[59,53],[61,47],[64,43],[69,40],[74,40],[78,42],[82,46],[86,54],[86,59],[85,61],[77,64],[71,65],[67,64],[63,63],[61,60],[59,57],[59,53]], [[87,60],[88,61],[89,64],[89,71],[87,75],[84,77],[75,80],[63,83],[51,84],[37,85],[29,84],[23,83],[18,81],[14,77],[12,73],[11,68],[11,60],[13,57]], dot(71, 18)],
    'ق': [[[46,50],[47,44],[50,38],[54,35],[60,34],[64,36],[68,41],[72,48],[73,54],[71,56],[64,58],[58,59],[55,59],[51,58],[48,56],[46,53],[46,50]], [[73,55],[74,57],[74,66],[73,71],[71,75],[65,79],[59,83],[52,85],[45,87],[40,87],[34,85],[31,83],[28,80],[26,77],[25,72],[26,60]], dot(65, 15), dot(50, 16)],
    'ك': [[[88,6],[88,70],[87.5,73.9],[86,77],[83.6,79.6],[80.4,81.7],[76.5,83.2],[72,84.4],[67,85.2],[61.6,85.7],[55.9,85.9],[50,86],[18,86],[15.8,85.7],[13.9,84.9],[12.4,83.5],[11.3,81.7],[10.5,79.5],[10.1,76.9],[10,74],[10.3,70.9],[11,67.5],[12,64]], [[62,44],[40,54],[58,62]]],
    'ل': [[[84,4],[84,62],[83.2,68.7],[80.9,74.3],[77.3,78.9],[72.6,82.5],[67,85.2],[60.7,87.1],[53.8,88],[46.6,88.1],[39.3,87.4],[32,86],[28,84.7],[24.3,83.1],[21,81.3],[18.1,79.2],[15.5,76.8],[13.3,74],[11.4,71],[9.9,67.7],[8.8,64],[8,60]]],
    'م': [[[34,25],[38,20],[41,17],[47,15],[51,15],[55,19],[64,30],[66,33],[66,37],[66,39],[64,40],[50,41],[37,43],[33,45],[30,48],[29,54],[32,82],[31,86],[28,92]]],
    'ن': [[[90,34],[89.5,44.6],[88.1,53.8],[85.9,61.6],[82.8,68],[79,73.2],[74.4,77.3],[69.2,80.4],[63.4,82.4],[57,83.6],[50,84],[43,83.6],[36.6,82.4],[30.8,80.4],[25.6,77.3],[21,73.2],[17.2,68],[14.1,61.6],[11.9,53.8],[10.5,44.6],[10,34]], dot(50, 14)],
    'ه': [[[48,25],[56,29],[66,41],[72,53],[73,62],[71,70],[64,77],[56,81],[45,82],[37,81],[31,77],[27,71],[26,64],[28,53],[31,45],[44,29],[48,25]]],
    'و': [[[56,16],[62,19],[68,26],[74,36],[75,46],[74,48],[63,52],[51,54],[44,52],[39,47],[37,42],[37,35],[39,28],[43,22],[48,18],[56,16]], [[75,48],[76,51],[76,56],[72,65],[67,74],[60,80],[52,83],[45,85],[34,83],[25,80]]],
    'ي': [[[78,19],[71,14],[68,14],[65,15],[61,17],[57,21],[53,26],[51,30],[50,36],[51,38],[52,40],[58,43],[71,46],[74,48],[75,49],[75,53],[72,56],[66,61],[59,64],[50,67],[42,68],[36,67],[31,65],[27,61],[25,56],[25,51],[26,41]], dot(52, 84), dot(37, 85)],
    '٠': [dot(50, 61.2)],
  };
  /* أرقام عربية من شاطر بالحرف (٣ = ٣ ضربات، ٧ = ضربة واحدة) */
  AR_SHATER['٣'] = [
    [[71,8],[74,12],[74,17],[73,24],[71,27],[66,29],[58,30],[48,34],[39,34],[37,35],[42,65],[42,86],[44,92]],
    [[58,29],[57,26],[57,12]],
    [[37,34],[33,30],[29,20],[29,16],[31,9]]
  ];
  AR_SHATER['٧'] = [[[27,9],[25,17],[26,21],[37,46],[48,76],[51,81],[55,75],[63,50],[74,21],[74,8]]];
  (function () {
    Object.keys(AR_SHATER).forEach(function (k) { STROKES[k] = AR_SHATER[k]; });
    function shift(pts, dx, dy) { return pts.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
    var ALEF = STROKES['أ'][0], HAMZA = STROKES['أ'][1];
    /* شاطر مفيهاش إ/آ/ؤ/ئ — بنبنيها بنفس منطقهم (الهمزة مسار واحد، والمدّة شرطة) */
    STROKES['إ'] = [ALEF, HAMZA];
    STROKES['آ'] = [ALEF, [[39, 19], [52, 17], [65, 19]]];
    if (STROKES['و']) STROKES['ؤ'] = STROKES['و'].concat([shift(HAMZA, -4, -12)]);
    if (STROKES['ي']) STROKES['ئ'] = STROKES['ي'].concat([shift(HAMZA, -6, -14)]);
  })();

  try { window.__STROKES = STROKES; window.__keyOf = keyOf; } catch (eSt) {}

  /* تطبيع الحرف: أ إ آ ٱ → ا للبحث، والهمزة لوحدها */
  function keyOf(ch) {
    var c = String(ch || '').trim();
    if (!c) return '';
    c = c.charAt(0);
    if (STROKES[c]) return c;
    if ('أإآٱ'.indexOf(c) >= 0) return 'أ';
    return '';
  }

  function dist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var L = dx * dx + dy * dy;
    var t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    var qx = ax + dx * t, qy = ay + dy * t;
    return Math.hypot(px - qx, py - qy);
  }

  /* ---------- الشاشة ---------- */
  /* توسيط الحرف: نحسب حدوده ونكبّره/نوسّطه على مربع واحد عشان كل حرف يملأ اللوحة */
  function fit(strokes, pad) {
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    strokes.forEach(function (st) {
      st.forEach(function (p) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      });
    });
    var w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    var box = BOX - 2 * (pad == null ? 14 : pad);
    var k = Math.min(box / w, box / h);
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    return strokes.map(function (st) {
      return st.map(function (p) {
        return [BOX / 2 + (p[0] - cx) * k, BOX / 2 + (p[1] - cy) * k];
      });
    });
  }

  App.Screens.write = function (letter) {
    var ch = keyOf(letter) || 'ب';
    var strokes = fit(STROKES[ch]);
    var s = el('section', 'screen write-screen');
    s.appendChild(App.crumbs ? App.crumbs([{ label: 'عالم حمزة', href: '#/home' }, { label: 'اكتب الحرف' }]) : el('div'));

    var head = el('div', 'write-head');
    head.appendChild(el('div', 'write-letter', ch));
    var info = el('div', 'write-info');
    info.appendChild(el('h1', 'write-t', 'اكتب حرف «' + ch + '»'));
    info.appendChild(el('p', 'write-s', 'امشي بصباعك على النقط من النقطة الخضرا.'));
    head.appendChild(info);
    s.appendChild(head);

    var stage = el('div', 'write-stage');
    var cv = document.createElement('canvas');
    cv.className = 'write-canvas';
    cv.setAttribute('aria-label', 'لوحة كتابة حرف ' + ch);
    stage.appendChild(cv);
    s.appendChild(stage);

    var fb = el('div', 'write-fb');
    s.appendChild(fb);
    var actions = el('div', 'write-actions');
    var again = el('button', 'btn ghost', 'امسح وأعيد');
    again.type = 'button';
    actions.appendChild(again);
    s.appendChild(actions);

    /* ---------- الرسم ---------- */
    var W = 0, H = 0, scale = 1, ox = 0, oy = 0;
    var ctx = cv.getContext('2d');
    var drawn = [];          /* نقاط الطفل */
    var drawing = false;
    var tries = 0, fails = 0, done = false;
    var anim = null;

    function toBox(ev) {
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left - ox) / scale;
      var y = (ev.clientY - r.top - oy) / scale;
      return [x, y];
    }
    function size() {
      var w = stage.clientWidth || 320;
      var h = Math.min(Math.round(w * 1.05), Math.round((window.innerHeight || 700) * 0.46));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      scale = Math.min(w, h) / BOX;
      ox = (w - BOX * scale) / 2;
      oy = (h - BOX * scale) / 2;
      W = w; H = h;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }

    function paint(markerAt) {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      /* المسار الإرشادي: خط باهت + نقط إرشاد */
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(15,143,126,.18)';
      ctx.lineWidth = 16;
      strokes.forEach(function (st) {
        ctx.beginPath();
        st.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
        ctx.stroke();
      });
      /* نقط الإرشاد */
      strokes.forEach(function (st) {
        for (var i = 0; i < st.length; i += 3) {
          ctx.beginPath();
          ctx.arc(st[i][0], st[i][1], 1.6, 0, 6.283);
          ctx.fillStyle = 'rgba(15,143,126,.45)';
          ctx.fill();
        }
      });
      /* نقطة البداية */
      var st0 = strokes[0][0];
      ctx.beginPath();
      ctx.arc(st0[0], st0[1], 5, 0, 6.283);
      ctx.fillStyle = '#1aa88f';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(st0[0], st0[1], 7.5, 0, 6.283);
      ctx.strokeStyle = 'rgba(26,168,143,.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      /* رسم الطفل */
      if (drawn.length > 1) {
        ctx.beginPath();
        drawn.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
        ctx.strokeStyle = '#f0a63c';
        ctx.lineWidth = 9;
        ctx.stroke();
      }
      /* النقطة المتحركة (بعد ٣ محاولات) */
      if (markerAt) {
        ctx.beginPath();
        ctx.arc(markerAt[0], markerAt[1], 4.5, 0, 6.283);
        ctx.fillStyle = '#e8563f';
        ctx.fill();
      }
      ctx.restore();
    }

    function measure() {
      var out = 0, hit = 0;
      drawn.forEach(function (p) {
        var best = 1e9;
        strokes.forEach(function (st) {
          for (var i = 1; i < st.length; i++) {
            var d = dist(p[0], p[1], st[i - 1][0], st[i - 1][1], st[i][0], st[i][1]);
            if (d < best) best = d;
          }
        });
        if (best <= TOL) hit++; else out++;
      });
      /* التغطية: نقسّم المسار لخانات ونشوف كل خانة اتقربت منها نقطة */
      var bins = [], total = 0;
      strokes.forEach(function (st) {
        for (var i = 1; i < st.length; i++) {
          var ax = st[i - 1][0], ay = st[i - 1][1], bx = st[i][0], by = st[i][1];
          var len = Math.hypot(bx - ax, by - ay);
          var n = Math.max(1, Math.round(len / 2));
          for (var k = 0; k < n; k++) {
            var t = k / n;
            bins.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
            total++;
          }
        }
      });
      var covered = 0;
      bins.forEach(function (b) {
        for (var i = 0; i < drawn.length; i++) {
          if (Math.hypot(drawn[i][0] - b[0], drawn[i][1] - b[1]) <= TOL) { covered++; return; }
        }
      });
      return { out: out, hit: hit, cover: total ? covered / total : 0, total: drawn.length };
    }

    function say(text) {
      fb.textContent = text;
      fb.className = 'write-fb show';
      try { if (window.Speak && Speak.arabic) Speak.arabic(text); } catch (e) {}
    }

    function logResult(ok) {
      try {
        var k = 'rodaty.write.v1';
        var d = JSON.parse(localStorage.getItem(k) || '{}');
        var r = d[ch] || { tries: 0, ok: 0, last: null };
        r.tries++; if (ok) r.ok++; r.last = new Date().toISOString();
        d[ch] = r;
        localStorage.setItem(k, JSON.stringify(d));
      } catch (e) {}
      try { if (window.Analytics && Analytics.event) Analytics.event('write', ch, ok ? 'ok' : 'miss'); } catch (e) {}
    }

    function success() {
      done = true;
      if (window.Sound && Sound.sfx && Sound.sfx.win) { try { Sound.sfx.win(); } catch (e) {} }
      try { if (App.awardDone && window.__lessonId) App.awardDone(window.__lessonId); } catch (e) {}
      logResult(true);
      say('شاطر! كتبت «' + ch + '» 💚');
      fb.className = 'write-fb show ok';
      var go = el('button', 'btn teal wide', 'كمّل ▶');
      go.type = 'button';
      go.onclick = function () { location.hash = '#/home'; };
      actions.innerHTML = '';
      actions.appendChild(go);
      actions.appendChild(el('button', 'btn ghost', 'اكتب تاني'));
      actions.lastChild.type = 'button';
      actions.lastChild.onclick = reset;
    }

    function fail() {
      fails++;
      logResult(false);
      if (window.Sound && Sound.sfx && Sound.sfx.pop) { try { Sound.sfx.pop(); } catch (e) {} }
      if (fails >= 3) {
        say('بصّ على النقط… الحرف بيتكتب كده. جرّب معايا.');
        animate();
      } else {
        say('خرجت بره الخط — ابدأ من النقطة الخضرا وحاول تاني.');
      }
    }

    function check() {
      if (done || drawn.length < 6) return;
      var m = measure();
      var outRatio = m.total ? m.out / m.total : 1;
      if (outRatio > 0.5) { fail(); return; }
      if (m.cover >= NEED_COVER && outRatio <= MAX_OUT) { success(); return; }
      if (fails >= 2) { say('قرّب على النقط — كمّل الحرف للآخر.'); fails++; if (fails >= 4) animate(); return; }
      say('قرّب على النقط — كمّل الحرف للآخر.');
    }

    function animate() {
      if (anim) clearInterval(anim);
      var flat = [];
      strokes.forEach(function (st) { st.forEach(function (p) { flat.push(p); }); });
      var i = 0;
      anim = setInterval(function () {
        if (i >= flat.length) { clearInterval(anim); anim = null; paint(); return; }
        paint(flat[i]);
        i++;
      }, 45);
    }

    function reset() {
      if (anim) { clearInterval(anim); anim = null; }
      drawn = []; done = false; fails = 0;
      fb.textContent = '';
      fb.className = 'write-fb';
      actions.innerHTML = '';
      actions.appendChild(again);
      paint();
    }

    cv.addEventListener('pointerdown', function (ev) {
      if (done) return;
      drawing = true;
      drawn = [];
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      drawn.push(toBox(ev));
      paint();
      ev.preventDefault();
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!drawing || done) return;
      var p = toBox(ev);
      var last = drawn[drawn.length - 1];
      if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.8) drawn.push(p);
      paint();
      ev.preventDefault();
    });
    cv.addEventListener('pointerup', function () {
      if (!drawing) return;
      drawing = false;
      check();
    });
    cv.addEventListener('pointercancel', function () { drawing = false; check(); });
    again.onclick = reset;

    var ro = null;
    try {
      ro = new ResizeObserver(size);
      ro.observe(stage);
    } catch (e) {}
    setTimeout(size, 0);
    window.addEventListener('orientationchange', size);
    return s;
  };

  /* بيانات المسارات للاستخدام في الاختبارات/الشاشات التانية */
  window.LetterTrace = { strokes: STROKES, keyOf: keyOf, TOL: TOL, NEED_COVER: NEED_COVER, MAX_OUT: MAX_OUT };
})();
