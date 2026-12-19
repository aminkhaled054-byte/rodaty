/* D23: أي صورة تفشل تتحول لأيقونة بدل صورة مكسورة — على مستوى التطبيق كله.
   capture=true عشان نلقط error قبل ما يوصل لأي معالج تاني. */
(function () {
  var FALLBACK = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">' +
    '<rect width="120" height="120" rx="18" fill="#FFF7E6"/>' +
    '<path d="M30 78l18-22 14 17 10-12 18 17z" fill="#E7C98A"/>' +
    '<circle cx="44" cy="42" r="8" fill="#F5B731"/></svg>');
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    if (t.dataset && t.dataset.fellBack) return;
    try { t.dataset.fellBack = '1'; t.src = FALLBACK; } catch (err) {}
  }, true);
})();
