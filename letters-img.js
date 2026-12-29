/* صور الحروف الـ٢٨ — مولّدة من manifest.json. الربط بالحرف نفسه مش باسم الدرس. */
(function(){
  var MAP = {
    'أ': 'assets/letters/let-alef-1200.webp',
    'ب': 'assets/letters/let-baa-1200.webp',
    'ت': 'assets/letters/let-taa-1200.webp',
    'ث': 'assets/letters/let-thaa-1200.webp',
    'ج': 'assets/letters/let-jeem-1200.webp',
    'ح': 'assets/letters/let-haa-1200.webp',
    'خ': 'assets/letters/let-khaa-1200.webp',
    'د': 'assets/letters/let-dal-1200.webp',
    'ذ': 'assets/letters/let-thal-1200.webp',
    'ر': 'assets/letters/let-raa-1200.webp',
    'ز': 'assets/letters/let-zay-1200.webp',
    'س': 'assets/letters/let-seen-1200.webp',
    'ش': 'assets/letters/let-sheen-1200.webp',
    'ص': 'assets/letters/let-saad-1200.webp',
    'ض': 'assets/letters/let-daad-1200.webp',
    'ط': 'assets/letters/let-taa-emphatic-1200.webp',
    'ظ': 'assets/letters/let-zaa-1200.webp',
    'ع': 'assets/letters/let-ain-1200.webp',
    'غ': 'assets/letters/let-ghain-1200.webp',
    'ف': 'assets/letters/let-fa-1200.webp',
    'ق': 'assets/letters/let-qaf-1200.webp',
    'ك': 'assets/letters/let-kaf-1200.webp',
    'ل': 'assets/letters/let-lam-1200.webp',
    'م': 'assets/letters/let-meem-1200.webp',
    'ن': 'assets/letters/let-noon-1200.webp',
    'ه': 'assets/letters/let-haa-final-1200.webp',
    'و': 'assets/letters/let-waw-1200.webp',
    'ي': 'assets/letters/let-yaa-1200.webp',
    'ا': 'assets/letters/let-alef-bare-1200.webp',
    'ء': 'assets/letters/let-hamza-1200.webp',
    'ؤ': 'assets/letters/let-waw-hamza-1200.webp',
    'ئ': 'assets/letters/let-yaa-hamza-1200.webp',
    'آ': 'assets/letters/let-alef-madda-1200.webp',
  };

  /* مشاهد نضيفة بدون حرف مدفون (٨ مشاهد التمهيدي) — الحرف بيظهر في كارت لوحده */
  var SCENE = {
    'أ': 'assets/scenes/scene-alef-1200.webp',
    'ب': 'assets/scenes/scene-baa-1200.webp',
    'ت': 'assets/scenes/scene-taa-1200.webp',
    'د': 'assets/scenes/scene-dal-1200.webp',
    'ر': 'assets/scenes/scene-raa-1200.webp',
    'س': 'assets/scenes/scene-seen-1200.webp',
    'م': 'assets/scenes/scene-meem-1200.webp',
    'ن': 'assets/scenes/scene-noon-1200.webp',
  };
  window.LETTER_SCENE = SCENE;
  window.sceneImg = function (ch) {
    if (!ch) return null;
    var c = String(ch).replace(/[\u064B-\u0652\u0670\u0640]/g, '').trim();
    if (SCENE[c]) return SCENE[c];
    var k = c.replace(/^ال/, '').charAt(0);
    return SCENE[k] || null;
  };
  window.LETTER_IMG = MAP;
  window.letterImg = function (ch) {
    if (!ch) return null;
    var c = String(ch).replace(/[\u064B-\u0652\u0670\u0640]/g, '').trim();
    if (MAP[c]) return MAP[c];
    var k = c.replace(/^ال/, '').charAt(0);
    return MAP[k] || MAP[c] || null;
  };
})();
