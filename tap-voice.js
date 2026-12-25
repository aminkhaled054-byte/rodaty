/* لمس العروسة = كلام. أول لمسة بعد فتح التطبيق: تحية + تعالى نتعلم (متتاليتين).
   بعد كده tap1/2/3 بالتناوب. صوت واحد بس في أي لحظة. */
(function () {
  var first = true, i = 0, busy = false, token = 0, followT = null;
  function cancel() {
    token++;
    busy = false;
    if (followT) { clearTimeout(followT); followT = null; }
  }
  if (window.AudioBus && AudioBus.onStop) AudioBus.onStop(cancel);

  function sfx() { return (window.PlayerVoice && PlayerVoice.girl()) ? '_girl' : '_boy'; }
  function play(key, myTok, after) {
    var fired = false;
    function done(ok) {
      if (fired) return;
      fired = true;
      if (after) after(ok);
    }
    if (!window.Voice || !Voice.play) return done(false);
    try {
      var pr = Voice.play(key, { onEnd: function () { done(myTok === token); } });
      if (pr && pr.then) pr.then(function (ok) { if (ok !== true) done(false); });
    } catch (e) { done(false); }
  }
  document.addEventListener('puppettap', function (e) {
    /* جوه مشهد الرئيسية: hero-voice هو اللي بيتولّى الصوت (كليب الشخصية نفسها) */
    var el = e && e.detail && e.detail.el;
    if (el && el.closest && el.closest('.hero-stage')) return;
    if (busy) return;
    var myTok = ++token;
    busy = true;
    var s = sfx();
    if (first) {
      first = false;
      play('line-hi' + s, myTok, function (ok) {
        if (!ok || myTok !== token) { if (myTok === token) busy = false; return; }
        followT = setTimeout(function () {
          followT = null;
          if (myTok !== token) return;
          play('line-comelearn' + s, myTok, function () { if (myTok === token) busy = false; });
        }, 300);
      });
    } else {
      play('line-tap' + ((i++ % 3) + 1) + s, myTok, function () { if (myTok === token) busy = false; });
    }
  });
})();
