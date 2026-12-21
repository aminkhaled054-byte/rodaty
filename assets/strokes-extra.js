/* الحروف اللي مش موجودة في strokes.js بتاعة شاطر — مستنتجة من أصولها الموجودة عندهم.
   مش مخترعة: كل خطوة مأخوذة من خطوة موجودة (عمود «أ»، همزة «أ»، «و»، «ي»). */
(function () {
  if (!window.STROKES) return;
  var STEM = 'M52 34 L52 94';                        /* عمود «أ» عندهم بالحرف */
  var HAMZA = 'M60 8 C46 6 40 14 52 18 L62 26';      /* همزة «أ» عندهم بالحرف */
  var WAW = window.STROKES['و'], YA = window.STROKES['ي'];
  if (!STROKES['ا']) STROKES['ا'] = [STEM];
  if (!STROKES['ء']) STROKES['ء'] = [HAMZA];
  if (!STROKES['آ']) STROKES['آ'] = [STEM, 'M42 22 C46 16 58 16 62 22'];   /* مدّة فوق العمود */
  if (!STROKES['ؤ'] && WAW) STROKES['ؤ'] = WAW.slice().concat([HAMZA]);
  if (!STROKES['ئ'] && YA) STROKES['ئ'] = YA.slice().concat([HAMZA]);
})();
