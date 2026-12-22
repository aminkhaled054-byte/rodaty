/* عالم حمزة — النطق بالصوت: كليب مسجّل لو موجود، وإلا صوت الجهاز العربي لو موجود.
   لو مفيش صوت عربي على الجهاز: مننطقش عربي بصوت إنجليزي (بيطلع كلام مش مفهوم) — بنسيب النص مكتوب. */
(function () {
  var voices = [];
  function refresh() {
    try { voices = (window.speechSynthesis && speechSynthesis.getVoices()) || []; } catch (e) { voices = []; }
  }
  refresh();
  try { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = refresh; } catch (e) {}

  function arabicVoice() {
    refresh();
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      if (/^ar/i.test(v.lang || '')) return v;
    }
    return null;
  }
  function hasArabic() { return !!arabicVoice(); }

  function speak(text, opts) {
    opts = opts || {};
    /* ممنوع النطق الآلي في التطبيق كله: صاحب التطبيق رافض الأصوات الصناعية
       وبيسمع الفرق. لو الكليب المسجّل مش موجود، بنسكت — الصمت أهون من صوت آلي.
       (المفتاح ده بيقفل كل مسارات Speak.arabic مرة واحدة.) */
    /* v955: اتشال النطق الآلي من الجذر — الدالة موجودة عشان النداءات القديمة
       ما تكسرش، وبترجع false دايمًا. مفيش أي كلام من صوت الجهاز في التطبيق. */
    return false;
  }

  window.Speak = {
    arabic: speak,
    hasArabic: hasArabic,
    voiceName: function () { var v = arabicVoice(); return v ? v.name : ''; },
    list: function () { refresh(); return voices.map(function (v) { return v.name + ' (' + v.lang + ')'; }); }
  };
})();
