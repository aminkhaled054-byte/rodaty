/* بند ٢٣: سلم الخطوط — ٨ مستويات بدل ٦١ توكن. الاستبدال بالقيمة المقاسة من
   المواصفة، وكل حجم بيتبدّل بـvar(--fs-*) الدلالي. الاستخدام: node tools/type-scale.mjs [--write] */
import fs from 'fs';
import path from 'path';
const root = process.cwd();
const write = process.argv.includes('--write');
const LEVELS = { xs: 13, sm: 15, base: 18, md: 21, lg: 26, xl: 34, '2xl': 48, display: 76 };
const LH = { xs: 1.45, sm: 1.5, base: 1.6, md: 1.4, lg: 1.3, xl: 1.15, '2xl': 1.1, display: 1 };
const NUM = { 9: 'xs', 9.5: 'xs', 10: 'xs', 10.5: 'xs', 11: 'xs', 11.5: 'xs', 12: 'xs', 12.5: 'xs', 13: 'xs',
  13.5: 'sm', 14: 'sm', 14.5: 'sm', 15: 'sm', 15.5: 'sm',
  16: 'base', 16.5: 'base', 17: 'base', 18: 'base',
  19: 'md', 20: 'md', 21: 'md',
  22: 'lg', 23: 'lg', 24: 'lg', 26: 'lg', 27: 'lg', 28: 'lg',
  30: 'xl', 32: 'xl', 34: 'xl', 36: 'xl', 38: 'xl',
  40: '2xl', 42: '2xl', 44: '2xl', 46: '2xl', 52: '2xl', 54: '2xl',
  56: 'display', 58: 'display', 62: 'display', 64: 'display', 70: 'display', 72: 'display', 74: 'display',
  76: 'display', 84: 'display', 96: 'display', 98: 'display', 104: 'display', 112: 'display', 118: 'display', 122: 'display' };
const SEM = { '--fs-h': 'lg', '--fs-title': 'md', '--fs-lg': 'base', '--fs-md': 'base', '--fs-label': 'sm', '--fs-prompt': 'base', '--fs-opt': 'md' };
const files = fs.readdirSync(root).filter(f => f.endsWith('.css') && !['palette.css', 'typography.css', 'tokens.css'].includes(f));
const stat = { sem: 0, num: 0, px: 0, fluid: 0, unknown: [] };
/* تقييم بسيط لـclamp/min/max/calc عند عرض ٣٩٠ (vw = 3.9px) */
function evalLen(expr, vw = 390) {
  let e = expr.trim().replace(/clamp\(([^,]+),([^,]+),([^)]+)\)/g, (m, a, b, c) => 'MIN(MAX(' + a + ',' + b + '),' + c + ')')
    .replace(/min\(([^)]+)\)/g, (m, a) => 'MIN(' + a + ')').replace(/max\(([^)]+)\)/g, (m, a) => 'MAX(' + a + ')');
  const toks = e.match(/MIN\(|MAX\(|\)|,|[0-9.]+(?:vw|px|rem|em)?/g) || [];
  let i = 0;
  const px = t => { if (/vw$/.test(t)) return parseFloat(t) * vw / 100; if (/rem$/.test(t)) return parseFloat(t) * 16; if (/em$/.test(t)) return parseFloat(t) * 16; return parseFloat(t); };
  function expr2() {
    let v = atom();
    while (toks[i] === ',') { i++; const w = atom(); v = v; }
    return v;
  }
  function atom() {
    const t = toks[i++];
    if (t === 'MIN(') { const a = expr2(); return Math.min(a, expr2()); }
    if (t === 'MAX(') { const a = expr2(); return Math.max(a, expr2()); }
    if (t === ')') { const a = expr2(); i++; return a; }
    return px(t);
  }
  return expr2();
}
const rep = { num: 0, sem: 0, px: 0, fluid: 0, total: 0 };
for (const f of files) {
  const p = path.join(root, f); let s = fs.readFileSync(p, 'utf8'); const before = s;
  /* ١) الأسماء الدلالية القديمة */
  s = s.replace(/var\((--fs-(?:h|title|label|prompt|opt|lg|md|sm))\)/g, (m, name) => {
    if (SEM[name]) { rep.sem++; return 'var(--fs-' + SEM[name] + ')'; }
    return m;
  });
  /* ٢) التوكنات الرقمية */
  s = s.replace(/var\(--fs-([0-9]+(?:_[0-9]+)?)\)/g, (m, n) => {
    const v = parseFloat(n.replace('_', '.'));
    const lv = NUM[v];
    if (!lv) { stat.unknown.push(f + ':--fs-' + n); return m; }
    rep.num++; return 'var(--fs-' + lv + ')';
  });
  /* ٣) clamp/min/calc على font-size */
  s = s.replace(/font-size:\s*((?:clamp|min|max|calc)\([^;}]+\))/g, (m, expr, off) => {
    if (s.slice(Math.max(0, off - 160), off).includes('glyph-only')) return m; /* استثناء موثّق: حرف مفرد بيكبر مع الشاشة بالقصد */
    const v = evalLen(expr); const lv = NUM[Math.round(v)] || (v <= 13 ? 'xs' : v <= 15 ? 'sm' : v <= 18 ? 'base' : v <= 21 ? 'md' : v <= 28 ? 'lg' : v <= 38 ? 'xl' : v <= 54 ? '2xl' : 'display');
    rep.fluid++; return m; /* الـfluid بيتحول يدوي بخريطة المواصفة — المقيّم التلقائي مش موثوق */
  });
  /* ٤) px / rem / em صريحة */
  s = s.replace(/font-size:\s*([0-9.]+)(px|rem|em)\b/g, (m, n, u) => {
    let v = parseFloat(n); if (u !== 'px') v = v * 16;
    const lv = NUM[Math.round(v * 10) / 10] || (v <= 13 ? 'xs' : v <= 15 ? 'sm' : v <= 18 ? 'base' : v <= 21 ? 'md' : v <= 28 ? 'lg' : v <= 38 ? 'xl' : v <= 54 ? '2xl' : 'display');
    rep.px++; return 'font-size: var(--fs-' + lv + ')';
  });
  if (write && s !== before) fs.writeFileSync(p, s);
}
const typo = `/* عالم حمزة — سلم الخطوط (بند ٢٣) — ٨ مستويات بس، مولّد من tools/type-scale.mjs\n   الأساس: مواصفة سلم الخطوط ١.٠ المبنية على ٦١٩ عقدة نص مقاسة في التطبيق. */\n:root{\n` +
  Object.entries(LEVELS).map(([k, v]) => `  --fs-${k}: ${v}px;`).join('\n') + '\n\n' +
  Object.entries(LH).map(([k, v]) => `  --lh-${k}: ${v};`).join('\n') + '\n\n' +
  `  --fw-body: 400;\n  --fw-label: 700;\n  --fw-title: 800;\n  --fw-head: 900;\n}\n`;
if (write) fs.writeFileSync(path.join(root, 'typography.css'), typo);
console.log(JSON.stringify({ ...rep, unknown: stat.unknown.slice(0, 10) }));
if (write) {
  let left = 0, fluidLeft = 0;
  for (const f of files) { const s = fs.readFileSync(path.join(root, f), 'utf8'); left += (s.match(/font-size:\s*[0-9.]+(px|rem|em)/g) || []).length; fluidLeft += (s.match(/font-size:\s*(clamp|min|max|calc)\(/g) || []).length; }
  console.log('px/rem/em font-size left', left, '| fluid left', fluidLeft);
}
