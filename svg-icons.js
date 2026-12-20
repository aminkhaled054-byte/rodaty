/* أيقونات SVG بدل الإيموجي — نفس لغة الأيقونات على كل شاشة */
(function () {
  var P = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z"/><path d="M19 18v3H6.5A2.5 2.5 0 0 1 4 18.5"/>',
    calc: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><rect x="7.5" y="6.5" width="9" height="3.5" rx="1"/><circle cx="8.5" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/><circle cx="8.5" cy="17.5" r="1"/><circle cx="12" cy="17.5" r="1"/><circle cx="15.5" cy="17.5" r="1"/>',
    letters: '<path d="M3 18 7.5 6l4.5 12"/><path d="M4.7 14h5.6"/><path d="M14 18V6h3a3 3 0 0 1 0 6h-3"/>',
    link: '<path d="M4 12h16"/><path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/>',
    faith: '<path d="M12 3v18"/><path d="M12 8a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4Z"/><path d="M5 21h14"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/>',
    school: '<path d="M3 10 12 4l9 6"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    sound: '<path d="M4 9.5v5h3l5 4V5.5l-5 4H4Z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.6 6.4a7.8 7.8 0 0 1 0 11.2"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>',
    test: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12.5l2 2 4-4.5"/>',
    sura: '<path d="M12 6c-2-1.6-4.5-2-7-2v13c2.5 0 5 .4 7 2 2-1.6 4.5-2 7-2V4c-2.5 0-5 .4-7 2Z"/><path d="M12 6v13"/>',
    /* ===== أيقونات كروت الألعاب (بدل الإيموجي) ===== */
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.5" r="1.2"/>',
    order: '<path d="M4 18h4M4 12h8M4 6h14"/><path d="M19 13.5l1.8 2.2L19 17.9"/>',
    arrows: '<path d="M4 12h16"/><path d="M7.5 8.5 4 12l3.5 3.5"/><path d="M16.5 8.5 20 12l-3.5 3.5"/>',
    puzzle: '<path d="M6 4h5v3.2a1.8 1.8 0 1 0 3.6 0V4H20v6h-3.2a1.8 1.8 0 1 0 0 3.6H20V20H6Z"/>',
    scale: '<path d="M12 4v16"/><path d="M6 8h12"/><path d="M6 8 3.5 14h5L6 8Z"/><path d="M18 8l-2.5 6h5L18 8Z"/><path d="M9 20h6"/>',
    flower: '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6C12 7 10.6 5 9 5s-2.4 2.4-.6 3.6C10 10 12 9.6 12 9.6Z"/><path d="M14.4 12c2.6 0 4.6-1.4 4.6-3s-2.4-2.4-3.6-.6C14 10 14.4 12 14.4 12Z"/><path d="M12 14.4c0 2.6 1.4 4.6 3 4.6s2.4-2.4.6-3.6C14 14 12 14.4 12 14.4Z"/><path d="M9.6 12c-2.6 0-4.6 1.4-4.6 3s2.4 2.4 3.6.6C10 14 9.6 12 9.6 12Z"/>',
    tens: '<rect x="3.5" y="6" width="7" height="12" rx="2"/><circle cx="17" cy="12" r="4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    run: '<circle cx="14" cy="5" r="2"/><path d="M13 8l-3 4 3 2 1 5"/><path d="M10 12l-3 1"/><path d="M16 10l3 2"/>',
    ear: '<path d="M8 9a4.5 4.5 0 0 1 9 0c0 3-2.5 3.6-2.5 6a3 3 0 0 1-5.4 1.8"/><path d="M11 9.5a1.6 1.6 0 0 1 3 0"/>',
    blocks: '<rect x="3.5" y="13" width="8" height="7.5" rx="1.6"/><rect x="12.5" y="13" width="8" height="7.5" rx="1.6"/><rect x="8" y="3.5" width="8" height="7.5" rx="1.6"/>',
    cards: '<rect x="4" y="6" width="8.5" height="12" rx="2"/><rect x="11.5" y="6" width="8.5" height="12" rx="2"/>',
    abacus: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 14.5h17"/><circle cx="8" cy="10" r="1"/><circle cx="14" cy="14.5" r="1"/>',
    ball: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>',
    train: '<rect x="5" y="6" width="11" height="9" rx="2"/><path d="M16 9h2.5v6H16"/><circle cx="8" cy="18" r="1.6"/><circle cx="14" cy="18" r="1.6"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    basket: '<path d="M4 10h16l-2 8H6Z"/><path d="M8.5 10 10 5M15.5 10 14 5"/>',
    triangle: '<path d="M12 4.5 20 19H4Z"/>',
    pencil: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19Z"/><path d="M14 6.5 17.5 10"/>',
    palette: '<path d="M12 4a8 8 0 1 0 0 16c1.4 0 2-.9 2-1.8 0-1.6-1.6-1.7-1.6-3 0-1 .8-1.7 1.9-1.7H16a4 4 0 0 0 4-4c0-3-3.6-5.5-8-5.5Z"/><circle cx="8.5" cy="9" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="7.5" cy="13" r="1"/>',
    balloon: '<path d="M12 3.5c3.3 0 5.5 2.6 5.5 5.8 0 3.6-2.7 6.2-5.5 6.2S6.5 12.9 6.5 9.3C6.5 6.1 8.7 3.5 12 3.5Z"/><path d="M12 15.5v2"/><path d="M12 17.5c-1.2 1-.6 2 .6 3"/>'
  };
  /* مفتاح اللعبة → أيقونة. مفيش إيموجي في أي كارت. */
  var GAME_ICON = {
    'arq-order':'order','arq-before':'arrows','arq-missing':'puzzle','arq-compare':'scale',
    'arq-addend':'flower','arq-tens':'tens','arq-bigger':'search','platform':'run',
    'find':'ear','first':'letters','build':'blocks','read':'book','verse':'book',
    'memory':'cards','order':'order','count':'abacus','ball':'ball','train':'train',
    'sling':'target','catch':'basket','pairs':'cards','shapes':'triangle','tools':'pencil',
    'colors':'palette','add':'chart','balloons':'balloon','quiz':'test'
  };
  window.gameIcon = function (key, size) { return svg(GAME_ICON[key] || 'star', size || 26); };
  window.GameIconName = function (key) { return GAME_ICON[key] || 'star'; };
  function svg(name, size) {
    var d = P[name];
    if (!d) return '';
    var s = size || 20;
    return '<svg class="ic-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  window.SVGI = svg;
  var st = document.createElement('style');
  st.textContent = '.ic-svg{display:inline-block;vertical-align:-3px}.hw-ic .ic-svg{color:#0F766E}.mgr-tab .ic-svg{width:20px;height:20px}.rv-link .ic-svg{width:14px;height:14px;margin-left:4px}.dh-tools .ic-svg{width:17px;height:17px;margin-left:5px;vertical-align:-2px}';
  document.head.appendChild(st);
})();
