/* V24: الملف ده بقى مش محتاجينه.
   كان بيزوّد padding-bottom على .screen عشان «الشريط بيغطي آخر عنصر» — لكن الشريط
   بقى ثابت بره منطقة السكرول، و#app بقى عليه padding-bottom = ارتفاع الشريط المقيس
   (--bottom-h). فالحشوة الزيادة دي كانت بتعمل فراغ ميت (٣٧–٢٤٠px).
   سايبينه بينضّف أي حشوة inline قديمة بس، عشان أجهزة عليها نسخة قديمة متفضلش محجوزة. */
(function () {
  function clean() {
    try {
      var scr = document.querySelector('.screen');
      if (scr && scr.style && scr.style.paddingBottom) scr.style.paddingBottom = '';
    } catch (e) {}
  }
  function later() { setTimeout(clean, 120); setTimeout(clean, 500); }
  window.addEventListener('hashchange', later);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later);
  else later();
  window.__chromeFix = clean;
})();
