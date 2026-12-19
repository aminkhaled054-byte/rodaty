/* قائمة كليبات الصوت المطلوبة لمرحلة (pre | kg1 | kg2 | all).
   كل سؤال بنصه الكامل بالحرف — مفيش دمج قوالب.
   الـid حتمي: kind + "-" + sha1(text.strip())[:10] — نفس دالة التوليد عند الأمين. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scope = process.argv[2] || 'pre';
const raw = readFileSync(join(root, 'test-banks.js'), 'utf8');
const banks = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
const have = new Set(JSON.parse(readFileSync(join(root, 'assets/sounds/index.json'), 'utf8')));

const bare = (x) => String(x).replace(/[\u064B-\u0652\u0670]/g, '').trim();
const id = (kind, text) => kind + '-' + createHash('sha1').update(String(text).trim(), 'utf8').digest('hex').slice(0, 10);

const prefix = scope === 'all' ? '' : scope + '_';
const items = new Map();   /* id -> item (المفاتيح فريدة فالتكرار بيتشال تلقائيًا) */

for (const [bk, v] of Object.entries(banks)) {
  if (!bk.startsWith(prefix)) continue;
  for (const L of v.lessons || []) {
    for (const q of L.questions || []) {
      if (q.type !== 'choice') continue;
      const prompt = String(q.prompt || '').trim();
      if (prompt) { const k = id('question', prompt); if (!items.has(k)) items.set(k, { id: k, text: prompt, kind: 'question' }); }
      for (const o of q.options || []) {
        const w = bare(o);
        if (!w) continue;
        if (have.has('word-' + w)) continue;           /* مسجّل بالفعل */
        const k = id('word', String(o).trim());
        if (!items.has(k)) items.set(k, { id: k, text: String(o).trim(), kind: 'word' });
      }
    }
  }
}

const list = [...items.values()].sort((a, b) => (a.kind + a.text).localeCompare(b.kind + b.text));
const out = join(root, 'assets/sounds', scope + '-required.json');
writeFileSync(out, JSON.stringify({ voice: 'Achernar', format: 'wav', scope, count: list.length, id_scheme: 'kind + "-" + sha1(text.strip())[:10]', items: list }, null, 1), 'utf8');
const words = list.filter((x) => x.kind === 'word').length;
console.log(scope + ': ' + list.length + ' كليب (' + words + ' كلمة + ' + (list.length - words) + ' سؤال) → ' + out);
