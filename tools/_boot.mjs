/* دخول ضيف مضمون: بيدوس أي زرار يفتح التطبيق لحد ما الرئيسية تبان */
export async function bootGuest(p, base, tries = 6) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  await p.goto(base + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await sleep(2600);
  for (let i = 0; i < tries; i++) {
    const where = await p.evaluate(() => {
      const txt = document.body.innerText || '';
      if (/الرئيسية/.test(txt) && /الدروس/.test(txt)) return 'home';
      const btns = [...document.querySelectorAll('button,a')];
      const b = btns.find(x => /كضيف|كمل كضيف|كمّل كضيف/.test(x.textContent || '')) ||
                btns.find(x => /يلا نبدأ|ابدأ|كمّل/.test(x.textContent || ''));
      if (b) { b.click(); return 'clicked:' + b.textContent.trim().slice(0, 18); }
      return 'stuck';
    });
    if (where === 'home') return true;
    await sleep(1600);
  }
  return false;
}
