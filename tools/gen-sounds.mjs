/* توليد/تحويل كليبات الأصوات من قائمة مطلوبة.
   الاستخدام:
     1) tools speak لكل عنصر في assets/sounds/pre-required.json (أداة speak عند الأمين فقط) → wav في assets/sounds/wav/<id>.wav
     2) node tools/gen-sounds.mjs pre   → يحوّل كل wav لـmp3 بنفس اسم الـid، ويحدّث assets/sounds/index.json
   أي عنصر ناقص بيطبع في الآخر كـMISSING — مفيش كليب بيتحط من غير ما يكون موجود فعلًا. */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scope = process.argv[2] || 'pre';
const listPath = join(root, 'assets/sounds', `${scope}-required.json`);
if (!existsSync(listPath)) { console.error('مفيش قائمة: ' + listPath); process.exit(1); }
const spec = JSON.parse(readFileSync(listPath, 'utf8'));
const wavDir = join(root, 'assets/sounds', 'wav');
if (!existsSync(wavDir)) mkdirSync(wavDir, { recursive: true });

/* حدود المدة: كلمة ٠.٣–٢.٢ث · سؤال ٠.٨–٥.٠ث — بتكشف الكليب المقطوع/الفاضي أو اللي فيه كلام زيادة، مش طول الكلمة */
const RANGE = { word: [0.3, 2.2], question: [0.8, 5.0] };
function duration(file) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
    return parseFloat(out);
  } catch (e) { return NaN; }
}
const made = [], missing = [], bad = [];
for (const item of spec.items) {
  const wav = join(wavDir, item.id + '.wav');
  const mp3 = join(root, 'assets/sounds', item.id + '.mp3');
  if (!existsSync(wav)) { missing.push(item.id); continue; }
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '4', mp3]);
    const d = duration(mp3);
    const r = RANGE[item.kind] || RANGE.word;
    if (!isFinite(d) || d < r[0] || d > r[1]) bad.push(item.id + ' | ' + (isFinite(d) ? d.toFixed(2) + 's' : '?') + ' | ' + item.text);
    made.push(item.id);
  } catch (e) { missing.push(item.id + ' (ffmpeg)'); }
}

/* الفهرس من الملفات الموجودة فعلًا */
const files = readdirSync(join(root, 'assets/sounds')).filter((f) => f.endsWith('.mp3')).map((f) => f.replace(/\.mp3$/, ''));
writeFileSync(join(root, 'assets/sounds/index.json'), JSON.stringify(files.sort()), 'utf8');

console.log('اتولد: ' + made.length + ' | ناقص: ' + missing.length + ' | بره المدى: ' + bad.length + ' | الفهرس: ' + files.length);
if (bad.length) { console.log('BAD (مدة غلط):\n' + bad.join('\n')); }
if (missing.length) { console.log('MISSING:\n' + missing.join('\n')); process.exitCode = 2; }
