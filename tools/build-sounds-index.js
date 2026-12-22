#!/usr/bin/env node
/* يبني assets/sounds/index.json من الملفات الموجودة فعلًا.
   الفهرس = قايمة مفاتيح مرتّبة، والمفتاح = اسم الملف من غير .mp3.
   التشغيل: node tools/build-sounds-index.js [--dir .] [--check]
   --check: ما بيكتبش، بيقارن بس ويطلع بكود 1 لو فيه فرق.

   ملاحظة: الملف ده كان CommonJS وpackage.json فيه "type":"module" —
   فكان بيرمي "require is not defined" ومكنش بيشتغل خالص. اتكتب ESM. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : def;
};

const root = path.resolve(arg('dir', path.join(__dirname, '..')));
const dir = path.join(root, 'assets', 'sounds');
const outFile = path.join(dir, 'index.json');
const check = process.argv.indexOf('--check') >= 0;

const files = fs.readdirSync(dir)
  .filter(f => f.toLowerCase().endsWith('.mp3'))
  .map(f => f.slice(0, -4))
  .sort();

const uniq = Array.from(new Set(files));
let prev = null;
try { prev = JSON.parse(fs.readFileSync(outFile, 'utf8')); } catch (e) { prev = null; }

if (check) {
  /* المقارنة على المجموعة مش على الترتيب: الفهرس ملف بحث، الترتيب مش مهم.
     (قبل كده كان بيقول «مش متطابق» لمجرد اختلاف الترتيب.) */
  const pset = new Set(prev || []);
  const missing = uniq.filter(k => !pset.has(k));
  const extra = (prev || []).filter(k => !uniq.includes(k));
  const same = !!prev && missing.length === 0 && extra.length === 0;
  console.log(JSON.stringify({ files: files.length, keys: uniq.length, duplicates: files.length - uniq.length, missing: missing.length, extra: extra.length, orderSame: !!prev && prev.length === uniq.length && prev.every((k, i) => k === uniq[i]), matches: same }));
  process.exit(same ? 0 : 1);
}

fs.writeFileSync(outFile, JSON.stringify(uniq, null, 0) + '\n');
console.log(JSON.stringify({ files: files.length, keys: uniq.length, duplicates: files.length - uniq.length, written: outFile }));
