/* يطلّع قائمة كليبات الصوت المطلوبة لمرحلة معيّنة (pre | kg1 | kg2 | all) بعد إزالة التكرار
   ومقارنتها بالمخزون الحالي. الاستخدام: node tools/list-required-sounds.mjs kg1 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scope = process.argv[2] || 'pre';
const raw = readFileSync(join(root, 'test-banks.js'), 'utf8');
const banks = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
const have = new Set(JSON.parse(readFileSync(join(root, 'assets/sounds/index.json'), 'utf8')));

const bare = (x) => String(x).replace(/[\u064B-\u0652\u0670]/g, '').trim();
const prefix = scope === 'all' ? '' : scope + '_';
const words = new Map(), prompts = new Map();

for (const [bk, v] of Object.entries(banks)) {
  if (!bk.startsWith(prefix)) continue;
  for (const L of v.lessons || []) {
    for (const q of L.questions || []) {
      if (q.type !== 'choice') continue;
      const tpl = bare(q.prompt || '').replace(/«[^»]*»/g, '').trim();
      if (tpl) prompts.set(tpl, q.prompt.trim());
      for (const o of q.options || []) {
        const w = bare(o);
        if (w && !have.has('word-' + w)) words.set(w, String(o).trim());
      }
    }
  }
}

const items = [];
for (const w of [...words.keys()].sort()) items.push({ id: 'word-' + w, text: words.get(w), kind: 'word' });
for (const t of [...prompts.keys()].sort()) items.push({ id: 'q-' + t.replace(/[^\w\u0600-\u06FF]+/g, '-').slice(0, 40), text: prompts.get(t), kind: 'question' });

const out = join(root, 'assets/sounds', scope + '-required.json');
writeFileSync(out, JSON.stringify({ voice: 'Achernar', format: 'wav', scope, count: items.length, items }, null, 1), 'utf8');
console.log(scope + ': ' + items.length + ' كليب جديد (' + words.size + ' كلمة + ' + prompts.size + ' سؤال) → ' + out);
