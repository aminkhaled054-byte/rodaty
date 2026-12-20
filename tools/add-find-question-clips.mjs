#!/usr/bin/env node
/* يضيف كليبات «فين حرف «X»؟» الناقصة للبنك.
   الاستخدام: node tools/add-find-question-clips.mjs [--src DIR]
   - بيحسب id = 'question-' + sha1(text).slice(0,10) (نفس قاعدة البنك الحالي).
   - لو --src فيه <id>.wav أو <id>.mp3، بيحوّله لـ mp3 44.1k mono في assets/sounds/.
   - بيضيف المدخلات الناقصة في all-required.json وindex.json.
   - من غير --src: بيطبع القايمة بس (dry run). */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';

const LETTERS = ['ث','ج','ح','خ','ذ','ز','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','ه','و','ي'];
const texts = LETTERS.map(ch => `فين حرف «${ch}»؟`);
const idOf = t => 'question-' + crypto.createHash('sha1').update(t, 'utf8').digest('hex').slice(0, 10);

const args = process.argv.slice(2);
const srcIdx = args.indexOf('--src');
const src = srcIdx >= 0 ? args[srcIdx + 1] : null;

const SND = 'assets/sounds';
const allPath = path.join(SND, 'all-required.json');
const idxPath = path.join(SND, 'index.json');
const all = JSON.parse(fs.readFileSync(allPath, 'utf8'));
const index = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
const have = new Set((all.items || []).map(x => x.id));

let added = 0, converted = 0, missing = [];
for (const t of texts) {
  const id = idOf(t);
  const mp3 = path.join(SND, id + '.mp3');
  if (src) {
    /* الملف ممكن يكون <id>.wav أو <id>-<hash>.wav (زي مرفقات الشات) */
    let cand = null;
    try {
      const files = fs.readdirSync(src);
      const hit = files.find(f => /^(\.wav|\.mp3|\.m4a|\.ogg)$/i.test(path.extname(f)) && (f === id + path.extname(f) || f.startsWith(id + '-')));
      if (hit) cand = path.join(src, hit);
    } catch (e) {}
    if (!cand) { missing.push(id + '  ' + t); continue; }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', cand, '-ac', '1', '-ar', '44100', '-b:a', '128k', mp3]);
    converted++;
  } else if (!fs.existsSync(mp3)) { missing.push(id + '  ' + t); continue; }
  if (!have.has(id)) { all.items.push({ id, text: t, kind: 'question' }); have.add(id); added++; }
  if (!index.includes(id)) index.push(id);
}

fs.writeFileSync(allPath, JSON.stringify(all, null, 1) + '\n');
fs.writeFileSync(idxPath, JSON.stringify(index) + '\n');
console.log(`كليبات جديدة: ${added} | محوّلة: ${converted} | ناقصة: ${missing.length}`);
if (missing.length) console.log(missing.join('\n'));
