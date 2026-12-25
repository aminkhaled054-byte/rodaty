'use strict';
/* /api/asr — تفريغ صوت الطفل على سيرفرنا بمحرّك whisper.cpp.
   المحرّك قابل للتبديل: أي محرّك بياخد wav 16kHz mono وبيرجّع نص.
   ممنوع أي نجاح كدب: لو المحرّك فشل أو ما سمعش، الرد ok:false وسبب واضح. */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

/* ---------- تطبيع عربي ---------- */
/* الحركات والتطويل بتتشال، وأشكال الألف/الياء/التاء بتتوحّد، وكل حاجة مش حرف عربي بتتشال. */
function normalizeAr(s) {
  let t = String(s == null ? '' : s);
  t = t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); /* تشكيل */
  t = t.replace(/\u0640/g, '');                                          /* تطويل */
  t = t.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627');                /* آ أ إ ٱ → ا */
  t = t.replace(/\u0649/g, '\u064A');                                    /* ى → ي */
  t = t.replace(/\u0629/g, '\u0647');                                    /* ة → ه */
  t = t.replace(/\u0624/g, '\u0648');                                    /* ؤ → و */
  t = t.replace(/\u0626/g, '\u064A');                                    /* ئ → ي */
  t = t.replace(/[^\u0621-\u063A\u0641-\u064A\s]/g, ' ');                /* غير الحروف */
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

/* مخرجات whisper فيها سطور زي [BLANK_AUDIO] أو (موسيقى) — بتتشال قبل المقارنة */
function cleanWhisper(raw) {
  const drop = /^\[(BLANK_AUDIO|SILENCE|MUSIC|SOUND|NOISE|INAUDIBLE|.*موسيقى.*)\]$/i;
  const lines = String(raw || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    .filter(l => !drop.test(l))
    .filter(l => !/^\(.*\)$/.test(l))
    .filter(l => !/^[\s.\-–—]*$/.test(l));
  return lines.join(' ').trim();
}

/* مقارنة: مطابقة تامة، أو الكلمة موجودة ككلمة كاملة في اللي اتسمع.
   لحرف واحد: كلمة بتبدأ بالحرف بتُقبل (الطفل بيقول اسم الحرف أو صوته) بس بترجع weak. */
function compare(heard, target) {
  /* التطبيع الكامل قبل أي مقارنة: التشكيل/الهمزات (normalizeAr) + إزالة التكرار
     (dedupeRepeat). قبل كده كانت إزالة التكرار بتحصل في الراوت بس، فأي نداء
     مباشر لـcompare («اسد ا اسد ا») كان بيرجع near/weak بدل ok. */
  let h = normalizeAr(heard);
  let t = normalizeAr(target);
  try { const dh = dedupeRepeat(h); if (dh && dh.repeated) h = dh.text; } catch (eDH) {}
  try { const dt = dedupeRepeat(t); if (dt && dt.repeated) t = dt.text; } catch (eDT) {}
  if (!h || !t) return { ok: false, weak: false, heard: h, target: t };
  if (h === t) return { ok: true, weak: false, heard: h, target: t };
  /* «اسد ا» — whisper بيسيب حرف مفرد في الآخر. مش جزء من الكلمة، فبيتشال قبل المقارنة. */
  let hh = h;
  try {
    const parts = h.split(' ').filter(Boolean);
    while (parts.length > 1 && parts[parts.length - 1].length === 1) parts.pop();
    hh = parts.join(' ');
  } catch (eT) {}
  if (hh === t) return { ok: true, weak: false, heard: h, target: t };
  const toks = hh.split(' ').filter(Boolean);
  const lev = (a, b) => {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = new Array(n + 1), cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      const t2 = prev; prev = cur; cur = t2;
    }
    return prev[n];
  };
  const maxLev = 1;
  /* مطابقة تقريبية محدودة: زيادة أو نقص حرف في آخر الكلمة بس — ممنوع استبدال في وسطها.
     «اسد ا» و«اسدم» يعدّوا، لكن «اسل» أو «احمر» لأ. */
  for (const x of toks) {
    if (t.length >= 3 && x.length === t.length + 1 && x.slice(0, t.length) === t) return { ok: true, weak: true, near: false, heard: h, target: t };
    if (t.length >= 3 && x.length === t.length - 1 && t.slice(0, x.length) === x) return { ok: true, weak: true, near: false, heard: h, target: t };
  }
  for (const x of toks) {
    if (Math.abs(x.length - t.length) <= maxLev && lev(x, t) <= maxLev) return { ok: false, near: true, weak: true, heard: h, target: t };
  }
  if (toks.indexOf(t) >= 0) return { ok: true, weak: false, heard: h, target: t };
  /* الكلمة الملزوقة بأداة تعريف: «الأسد» → «اسد» في الآخر */
  if (t.length > 2 && toks.some(x => x.endsWith(t))) return { ok: true, weak: false, heard: h, target: t };
  /* لزقة زيادة في آخر الكلمة: «أساعدهو» — whisper بيلزق حرفين/تلاتة. مسموح لو الكلمة في أول المقطع. */
  if (t.length > 2 && toks.some(x => x.startsWith(t) && x.length <= t.length + 3)) return { ok: true, weak: false, heard: h, target: t };
  /* whisper بيلزق حروف جوّه الكلمة كمان («أساعدهو» = أسد + لزقة). بنقبل لو حروف الكلمة
     موجودة بالترتيب جوه الكلمة المسموعة، والزيادة مش أكتر من ٤ حروف — كلمة تانية مش هتعدّي. */
  const isSub = (needle, hay) => { let i = 0; for (let k = 0; k < hay.length && i < needle.length; k++) if (hay[k] === needle[i]) i++; return i === needle.length; };
  if (t.length >= 2 && toks.some(x => x.length > t.length && x.length <= t.length + 4 && isSub(t, x))) return { ok: true, weak: true, heard: h, target: t };
  /* الطفل قال جزء من الكلمة (ناقص آخرها) — بنعدّه «قربت» مش نجاح، إلا لو قال نصها أو أكتر */
  if (t.length > 2 && h.length >= Math.ceil(t.length * 0.6) && t.indexOf(h) === 0) return { ok: false, near: true, heard: h, target: t };
  /* حرف واحد: «قربت» بس — مش نجاح. أي كلمة بتبدأ بالحرف هتعدّي لو قبلناها،
     وده نجاح كدب (الطفل يقول «موز» وياخد نجمة على «م»). النجاح هنا لـ«قلتها ✓» أو للنطق الصح. */
  if (t.length === 1 && toks.some(x => x.charAt(0) === t)) return { ok: false, near: true, weak: true, heard: h, target: t };
  return { ok: false, weak: false, heard: h, target: t };
}

/* اسم الحرف: الطفل بيقول «ألف» مش «أ» — بنقبل الاسم لوحده، وبس الاسم (مش أي كلمة بتبدأ بالحرف) */
const LETTER_NAMES = {
  'ا': ['الف'], 'ب': ['باء', 'با'], 'ت': ['تاء', 'تا'], 'ث': ['ثاء', 'ثا'], 'ج': ['جيم'],
  'ح': ['حاء', 'حا'], 'خ': ['خاء', 'خا'], 'د': ['دال'], 'ذ': ['ذال'], 'ر': ['راء', 'را'],
  'ز': ['زاي'], 'س': ['سين'], 'ش': ['شين'], 'ص': ['صاد'], 'ض': ['ضاد'], 'ط': ['طاء', 'طا'],
  'ظ': ['ظاء', 'ظا'], 'ع': ['عين'], 'غ': ['غين'], 'ف': ['فاء', 'فا'], 'ق': ['قاف'],
  'ك': ['كاف'], 'ل': ['لام'], 'م': ['ميم'], 'ن': ['نون'], 'ه': ['هاء', 'ها'], 'و': ['واو'], 'ي': ['ياء', 'يا'], 'ء': ['همزه', 'همزة']
};
function letterMatch(heard, letter) {
  const h = normalizeAr(heard);
  const L = normalizeAr(letter);
  if (!h || !L || L.length !== 1) return false;
  const toks = h.split(' ');
  if (h === L || toks.indexOf(L) >= 0) return true;
  const names = (LETTER_NAMES[L] || []).map(normalizeAr);
  return names.some(n => toks.indexOf(n) >= 0 || (n.length >= 3 && h.indexOf(n) >= 0));
}

function engine() {
  const bin = process.env.WHISPER_BIN || '';
  const model = process.env.WHISPER_MODEL || '';
  return { bin, model, enabled: !!(bin && model && fs.existsSync(bin) && fs.existsSync(model)) };
}

/* ===== حكم «المايك هو اللي غلط» =====
   قاعدة: التطبيق ما يقولش للطفل «غلط» لما التفريغ نفسه مش موثوق.
   أي شك → retry (مش nomatch)، ومفيش احتساب جولة. */
const UI_WORDS = ['الكلمه المطلوبه', 'حرف', 'فين', 'اسمع', 'اختار', 'جوله', 'قول', 'قل', 'الكلمه', 'اللي', 'فيها', 'ازاي'];
function normalizeForUi(s) { return normalizeAr(s).replace(/\s+/g, ' ').trim(); }
/* هلوسة whisper: نص مفيهوش غير كلمة واحدة متكررة ٣ مرات أو أكتر — مش كلام طفل */
function isHallucination(text) {
  try {
    const w = normalizeForUi(text).split(' ').filter(Boolean);
    if (w.length < 3) return false;
    const counts = {};
    w.forEach(x => { counts[x] = (counts[x] || 0) + 1; });
    const maxN = Math.max.apply(null, Object.keys(counts).map(k => counts[k]));
    return maxN >= 3 && maxN >= Math.ceil(w.length * 0.5);
  } catch (e) { return false; }
}
function dedupeRepeat(text) {
  const w = normalizeForUi(text).split(' ').filter(Boolean);
  if (w.length >= 4 && w.length % 2 === 0) {
    const h = w.length / 2;
    if (w.slice(0, h).join(' ') === w.slice(h).join(' ')) return { text: w.slice(0, h).join(' '), repeated: true };
  }
  /* «اسد ا اسد ا» — نفس الكلمة مرتين */
  if (w.length >= 3) {
    const half = Math.floor(w.length / 2);
    const a = w.slice(0, half).join(' '), b = w.slice(half).join(' ');
    if (a && b && a === b) return { text: a, repeated: true };
  }
  return { text: text, repeated: false };
}
function doubtReason(text, target) {
  /* نفس التطبيع اللي في compare: نزيل التكرار الأول، وإلا «اسد ا اسد ا» تتحسب too_long */
  let n = normalizeForUi(text);
  try { const d = dedupeRepeat(n); if (d && d.repeated) n = normalizeForUi(d.text); } catch (eDD) {}
  if (!n) return 'empty';
  const words = n.split(' ').filter(Boolean);
  if (words.length > 3) return 'too_long';
  /* الهدف كلمة واحدة والتفريغ جملة من ٣ كلمات أو أكتر → مش إجابة الطفل، ده هلوسة/صدى */
  try { if (words.length >= 3 && normalizeForUi(target).split(' ').filter(Boolean).length === 1) return 'too_long'; } catch (eTL) {}
  for (const u of UI_WORDS) { const nu = normalizeForUi(u); if (nu && (n === nu || n.indexOf(nu) >= 0)) return 'ui_echo'; }
  return null;
}

/* wav 16kHz mono 16-bit؟ */
function isWav(buf) {
  return !!buf && buf.length > 44 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WAVE';
}

function tmpFile(ext) {
  return path.join(os.tmpdir(), 'asr-' + crypto.randomBytes(8).toString('hex') + ext);
}

function runWhisper(wavPath, timeoutMs, promptText) { /* ASR_PROMPT_V1 */
  const e = engine();
  return new Promise((resolve) => {
    if (!e.enabled) return resolve({ error: 'engine' });
    const args = ['-m', e.model, '-l', 'ar', '-nt', '-np', '-f', wavPath];
    const pr = String(promptText || '').trim();
    if (pr) { args.push('--prompt', pr.slice(0, 120)); }
    let out = '', errOut = '', done = false;
    let child;
    try {
      child = spawn(e.bin, args, {
        env: Object.assign({}, process.env, {
          LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH || '/opt/whisper/lib'
        }),
        stdio: ['ignore', 'pipe', 'pipe']
      });
    } catch (e0) { return resolve({ error: 'engine' }); }
    const t = setTimeout(() => {
      if (done) return;
      done = true;
      try { child.kill('SIGKILL'); } catch (eK) {}
      resolve({ error: 'timeout' });
    }, Math.max(1000, timeoutMs));
    child.stdout.on('data', d => { out += d.toString('utf8'); });
    child.stderr.on('data', d => { errOut += d.toString('utf8'); });
    child.on('error', () => { if (!done) { done = true; clearTimeout(t); resolve({ error: 'engine' }); } });
    child.on('close', (code) => {
      if (done) return;
      done = true; clearTimeout(t);
      if (code !== 0) return resolve({ error: 'engine', code });
      resolve({ text: cleanWhisper(out), stderr: errOut.slice(0, 400) });
    });
  });
}

/* سجل كل طلب ASR (حتى المرفوض) + نداءات النسخة — في الذاكرة بس */
/* single-flight (owner 2026-12-20 11:44): one whisper at a time on 2 vCPU.
   Others wait up to 25s, then answer busy fast instead of colliding into a timeout. */
const WHISPER_MAX_WAIT_MS = +(process.env.ASR_MAX_WAIT_MS || 25000);
let whisperBusy = false;
let whisperActive = 0;
const whisperWaiters = [];
/* ASR_SLOTS — owner 2026-12-20 13:55: one slot made a fast repeat wait behind the previous request. */
const ASR_SLOTS = Math.max(1, +(process.env.ASR_SLOTS || 2));
function acquireWhisper(maxWaitMs) {
  if (whisperActive < ASR_SLOTS) { whisperActive++; return Promise.resolve(true); }
  return new Promise((resolve) => {
    const w = { resolve: resolve, timer: null };
    whisperWaiters.push(w);
    w.timer = setTimeout(() => {
      const i = whisperWaiters.indexOf(w);
      if (i >= 0) { whisperWaiters.splice(i, 1); resolve(false); }
    }, Math.max(1000, maxWaitMs));
  });
}
function releaseWhisper() {
  const next = whisperWaiters.shift();
  if (next) { clearTimeout(next.timer); next.resolve(true); }
  else { whisperActive = Math.max(0, whisperActive - 1); }
}
async function runWhisperQueued(wavPath, timeoutMs, promptText) {
  const got = await acquireWhisper(WHISPER_MAX_WAIT_MS);
  if (!got) return { error: 'busy' };
  try { return await runWhisper(wavPath, timeoutMs, promptText); }
  finally { releaseWhisper(); }
}

const ASR_REQ = [];
/* ASR_FILE_LOG — owner 2026-12-20 12:39: every attempt must survive a restart.
   One line on stdout (docker logs keeps it) plus an append-only file on the server. */
const ASR_LOG_FILE = process.env.ASR_LOG_FILE || '/var/log/nursery-asr.log';
function asrLog(row) {
  try { ASR_REQ.push(row); while (ASR_REQ.length > 50) ASR_REQ.shift(); } catch (e) {}
  try {
    const line = JSON.stringify(row);
    try { console.log('ASRREQ ' + line); } catch (e1) {}
    try {
      const fs2 = require('fs');
      try { if (fs2.statSync(ASR_LOG_FILE).size > 8 * 1024 * 1024) fs2.renameSync(ASR_LOG_FILE, ASR_LOG_FILE + '.1'); } catch (e3) {}
      fs2.appendFileSync(ASR_LOG_FILE, line + '\n');
    } catch (e2) {}
  } catch (e) {}
}
const BEACONS = [];
function beaconLog(row) { /* BEACON_FILE_LOG */
  try { BEACONS.push(row); while (BEACONS.length > 50) BEACONS.shift(); } catch (e) {}
  try {
    const line = JSON.stringify(Object.assign({ type: 'beacon' }, row));
    try { console.log('BEACON ' + line); } catch (e1) {}
    try {
      const fs3 = require('fs');
      fs3.appendFileSync(process.env.ASR_LOG_FILE || '/var/log/nursery-asr.log', line + '\n');
    } catch (e2) {}
  } catch (e) {}
}

/* آخر ٢٠ محاولة — في الذاكرة بس، مفيش صوت ولا أسماء، وبتضيع مع أي restart */
const RECENT = [];
function remember(row) {
  try {
    RECENT.push(row);
    while (RECENT.length > 20) RECENT.shift();
  } catch (e) {}
}

/* أعطال المحرك (وقوع/مهلة/انشغال) — عدّاد للساعة الأخيرة، عشان صاحب التطبيق
   يعرف إن فيه مشكلة على السيرفر بدل ما الأطفال تفضل تعيد ومحدش حاسس. */
const TECH_FAILS = [];
function noteTechFail(kind) {
  try {
    TECH_FAILS.push({ at: Date.now(), kind: String(kind || 'engine') });
    while (TECH_FAILS.length > 200) TECH_FAILS.shift();
  } catch (e) {}
}
function techFails() {
  const cut = Date.now() - 60 * 60 * 1000;
  const list = TECH_FAILS.filter(f => f.at >= cut);
  return { count: list.length, last: list.length ? list[list.length - 1] : null };
}

/* ---------- الـroute ---------- */
function mountAsr(app) {
  const TIMEOUT = +(process.env.ASR_TIMEOUT_MS || 6000);
  /* أقل مدة صوت حقيقية: مقطع أقصر من كده مش كلمة — بنرجّع too_short بدل ما نخمّن */
  const MIN_VOICED_MS = +(process.env.MIN_VOICED_MS || 150);
  const MAX_BYTES = 1024 * 1024;

  /* صحة المحرّك — الواجهة بتسأل مرة واحدة وتقرر: سيرفر ولا Web Speech */
  app.get('/api/asr/health', (req, res) => {
    const e = engine();
    const f = techFails();
    res.json({ enabled: e.enabled, engine: e.enabled ? 'whisper' : null,
      tech_fails_1h: f.count, tech_fail_last: f.last });
  });

  /* تشخيص: اللي whisper سمعه فعلاً — من غير أي صوت محفوظ */
  app.get('/api/asr/recent', (req, res) => res.json({ count: RECENT.length, recent: RECENT.slice().reverse() }));

  /* تسخين الموديل بعد كل restart: أول طلب بعد الإقلاع كان بيضرب timeout (تحميل 487MB من الديسك) */
  if (process.env.ASR_WARMUP !== '0') {
    setTimeout(() => {
      try {
        const p0 = tmpFile('.wav');
        const n0 = 1600;
        const b0 = Buffer.alloc(44 + n0 * 2);
        b0.write('RIFF', 0); b0.writeUInt32LE(36 + n0 * 2, 4); b0.write('WAVE', 8); b0.write('fmt ', 12);
        b0.writeUInt32LE(16, 16); b0.writeUInt16LE(1, 20); b0.writeUInt16LE(1, 22);
        b0.writeUInt32LE(16000, 24); b0.writeUInt32LE(32000, 28); b0.writeUInt16LE(2, 32); b0.writeUInt16LE(16, 34);
        b0.write('data', 36); b0.writeUInt32LE(n0 * 2, 40);
        fs.writeFileSync(p0, b0);
        const t0 = Date.now();
        runWhisper(p0, 120000).then((r) => {
          try { fs.unlinkSync(p0); } catch (e) {}
          console.log('ASR_WARMUP done ms=' + (Date.now() - t0) + ' err=' + (r && r.error ? r.error : 'none'));
        });
      } catch (e) { console.log('ASR_WARMUP fail ' + (e && e.message)); }
    }, 1200);
  }

  /* الحكم الصوتي: مطابقة مرجعية (DTW) — مش ASR. whisper بيفضل للعرض بس. */
  const VERIFY_TH = +(process.env.VERIFY_THRESHOLD || 0.20);
  app.post('/api/verify', (req, res) => {
    const body = req.body || {};
    const dec = (x) => { try { return Buffer.from(String(x || '').replace(/^data:[^,]*,/, ''), 'base64'); } catch (e) { return null; } };
    const rec = dec(body.audio), ref = dec(body.ref);
    const V = (status, extra) => asrLog(Object.assign({ ts: new Date().toISOString(), kind: 'verify', status: status, bytes: rec ? rec.length : 0, refBytes: ref ? ref.length : 0, target: String(body.target || '') }, extra || {}));
    if (!rec || rec.length < 800) { V(400, { error: 'empty' }); return res.status(400).json({ ok: false, error: 'empty' }); }
    if (!ref || ref.length < 800) { V(400, { error: 'no_ref' }); return res.status(400).json({ ok: false, error: 'no_ref' }); }
    const t0 = Date.now();
    let r;
    try { r = require('./dtw').compareRecordings(rec, ref); } catch (e) { r = { ok: false, error: 'engine' }; }
    const ms = Date.now() - t0;
    if (!r.ok) { V(200, { error: r.error || 'engine', ms }); return res.json({ ok: false, error: r.error || 'engine', ms }); }
    if (r.recMs < require('./dtw').MIN_MS) {
      V(200, { error: 'too_short', ms, dist: r.dist });
      return res.json({ ok: false, error: 'too_short', recMs: r.recMs, min: require('./dtw').MIN_MS, dist: r.dist, threshold: VERIFY_TH, ms });
    }
    const pass = r.dist <= VERIFY_TH;
    V(200, { error: pass ? null : 'far', ms, dist: r.dist });
    return res.json({ ok: pass, dist: r.dist, threshold: VERIFY_TH, recMs: r.recMs, refMs: r.refMs, durRatio: r.durRatio, ms });
  });

  /* نسخة التطبيق اللي الموبايل شغّال عليها فعلاً */
  app.get('/api/beacon', (req, res) => {
    beaconLog({ ts: new Date().toISOString(), v: String(req.query.v || ''), kid: String(req.query.kid || ''), ua: String(req.headers['user-agent'] || '').slice(0, 120) });
    res.status(204).end();
  });
  app.get('/api/beacon/recent', (req, res) => res.json({ count: BEACONS.length, recent: BEACONS.slice().reverse() }));
  app.get('/api/asr/reqs', (req, res) => res.json({ count: ASR_REQ.length, recent: ASR_REQ.slice().reverse() }));

  app.post('/api/asr', async (req, res) => {
    const tStart = Date.now();
    const body = req.body || {};
    /* صوت أكتر من ١.٥ ثانية مش سكوت: ممنوع نرجع silent من غير محاولة تحويل */
    const voicedMsIn = Math.max(0, Math.round(+body.voicedMs || 0));
    const FORCE_TRY = voicedMsIn > 1500;
    const _log = (status, extra) => asrLog(Object.assign({
      ts: new Date().toISOString(), ua: String(req.headers['user-agent'] || '').slice(0, 80),
      tookMs: Date.now() - tStart, status: status,
      bytes: typeof body.audio === 'string' ? Math.round(body.audio.length * 0.75) : 0,
      error: null, target: String(body.target || ''), heard: '', ms: null,
      voicedMs: Math.max(0, Math.round(+body.voicedMs || 0)),
      rawMs: Math.max(0, Math.round(+body.ms || 0)),
      sentMs: Math.max(0, Math.round(+body.sentMs || 0)),
      playBlocked: Math.max(0, Math.round(+body.playBlocked || 0)),
      mic: body.mic && typeof body.mic === 'object' ? body.mic : null,
      gain: Math.round((+body.gain || 1) * 100) / 100,
      peak: Math.round((+body.peak || 0) * 1000) / 1000
    }, extra || {}));
    const b64 = typeof body.audio === 'string' ? body.audio.replace(/^data:[^,]*,/, '') : '';
    const target = typeof body.target === 'string' ? body.target : '';
    if (!b64) { _log(400, { error: 'empty' }); return res.status(400).json({ ok: false, error: 'empty' }); }
    let buf;
    try { buf = Buffer.from(b64, 'base64'); } catch (e0) { return res.status(400).json({ ok: false, error: 'bad_audio' }); }
    if (!buf || buf.length < 800) { _log(400, { error: 'empty' }); return res.status(400).json({ ok: false, error: 'empty' }); }
    if (buf.length > MAX_BYTES) return res.status(413).json({ ok: false, error: 'too_long' });
    if (!isWav(buf)) { _log(415, { error: 'bad_audio' }); return res.status(415).json({ ok: false, error: 'bad_audio', why: 'wav only' }); }
    if (!engine().enabled) { noteTechFail('engine_off'); _log(200, { error: 'engine' }); return res.json({ ok: false, error: 'engine' }); }

    /* ASR_PROMPT_V1: a silent / very quiet clip is "I can't hear you", not a wrong answer. */
    let pcmRms = 0, pcmZcr = 0, pcmPeak = 0, pcmOk = false;
    try {
      let off = 12, dataOff = -1, dataLen = 0;
      while (off + 8 <= buf.length) {
        const id = buf.toString('ascii', off, off + 4);
        const sz = buf.readUInt32LE(off + 4);
        if (id === 'data') { dataOff = off + 8; dataLen = Math.min(sz, buf.length - dataOff); break; }
        off += 8 + sz + (sz % 2);
      }
      if (dataOff > 0 && dataLen > 1) {
        let sum = 0, n = 0, zc = 0, prev = 0;
        for (let i = dataOff; i + 1 < dataOff + dataLen; i += 2) {
          const v = buf.readInt16LE(i) / 32768;
          sum += v * v; n++;
          if ((v >= 0) !== (prev >= 0)) zc++;
          prev = v;
        }
        pcmRms = n ? Math.sqrt(sum / n) : 0;
        pcmZcr = n ? zc / n : 0;
        /* الذروة الحقيقية من الـPCM نفسه — مش الرقم اللي بيجي من العميل */
        let pk = 0;
        for (let i2 = dataOff; i2 + 1 < dataOff + dataLen; i2 += 2) {
          const v2 = Math.abs(buf.readInt16LE(i2) / 32768);
          if (v2 > pk) pk = v2;
        }
        pcmPeak = pk;
        pcmOk = n > 0;
        const MIN_ZCR = +(process.env.ASR_MIN_ZCR || 0.012);
        if (pcmRms > 0 && pcmRms >= MIN_RMS && pcmZcr > 0 && pcmZcr < MIN_ZCR && !FORCE_TRY) {
          _log(200, { error: 'silent', why: 'tone', rms: +pcmRms.toFixed(4), zcr: +pcmZcr.toFixed(4) });
          return res.json({ ok: false, error: 'silent', why: 'tone', rms: +pcmRms.toFixed(4) });
        }
      }
    } catch (eR) {}
    const MIN_RMS = +(process.env.ASR_MIN_RMS || 0.008);
    if (pcmRms > 0 && pcmRms < MIN_RMS) {
      if (!FORCE_TRY) { _log(200, { error: 'silent', rms: +pcmRms.toFixed(4) }); return res.json({ ok: false, error: 'silent', rms: +pcmRms.toFixed(4) }); }
      _log(200, { error: null, why: 'forced_try_low_rms', rms: +pcmRms.toFixed(4), voicedMs: voicedMsIn });
    }

    const voicedMs = Math.max(0, Math.round(+body.voicedMs || 0));
    /* owner 2026-12-20 11:54: a fifth of a second is not a word - answer fast instead of guessing. */
    /* owner 2026-12-20 12:16: voicedMs reads 0/240 on real speech, so it is NOT the gate.
       Gate on what was actually sent (sentMs); voicedMs stays in the log for information only. */
    /* بوابة طاقة قبل أي سؤال لـwhisper: تسجيل صامت = «مش سامعك»، مش نص متخيّل.
       (المراجع شاف whisper بيرجّع «أحب أكثر أكثر…» على الصامت والتطبيق عرضها للطفل) */
    /* بوابة الذروة من الـPCM اللي السيرفر شايفه. `peak` الجاي من العميل بيتسجّل للمقارنة بس —
       عميل بيقول peak=0 على صوت صامت كان بيعدّي وياخد نجمة على هلوسة whisper. */
    const peakIn = Math.max(0, +(body.peak || 0));
    const PEAK_MIN = +(process.env.ASR_MIN_PEAK || 0.02);
    if (pcmOk && pcmPeak <= PEAK_MIN) {
      _log(200, { error: 'silent', why: 'pcm_peak', peakSrv: +pcmPeak.toFixed(3), peak: +peakIn.toFixed(3) });
      return res.json({ ok: false, error: 'silent', why: 'pcm_peak', peakSrv: +pcmPeak.toFixed(3) });
    }
    const MIN_SENT_MS = +(process.env.ASR_MIN_SENT_MS || 700);
    const sentMs = Math.max(0, Math.round(+body.sentMs || 0));
    if (sentMs > 0 && sentMs < MIN_SENT_MS) { _log(200, { error: 'too_short' }); return res.json({ ok: false, error: 'too_short', sentMs: sentMs, voicedMs: voicedMs }); }
    const accept = Array.isArray(body.accept) ? body.accept.filter(x => typeof x === 'string') : [];
    const p = tmpFile('.wav');
    const t0 = Date.now();
    try { fs.writeFileSync(p, buf); } catch (e1) { noteTechFail('write'); return res.json({ ok: false, error: 'engine' }); }
    let out;
    const asrPrompt = (function () {
      const t = String(target || '').trim();
      if (!t) return '';
      const letter = t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').charAt(0);
      return 'الكلمة المطلوبة: ' + t + (letter ? ' (حرف ' + letter + ')' : '') + '.';
    })();
    try {
      out = await runWhisperQueued(p, TIMEOUT, asrPrompt);
      /* مهلة ٦ ثواني: محاولة تانية بنفس الصوت قبل أي حكم */
      if (out && out.error === 'timeout') out = await runWhisperQueued(p, TIMEOUT, asrPrompt);
    } finally { try { fs.unlinkSync(p); } catch (e2) {} }
    const ms = Date.now() - t0;
    if (out.error) {
      /* عطل المحرك مش إجابة غلط: قبل كده كان بيرجع retry، والطفل كان بيسمع
         «قولها تاني بصوت أوضح» والمشكلة في السيرفر. دلوقتي الأعطال بتطلع
         بكودها (engine/timeout/busy) عشان الشاشة تقول الحقيقة. */
      const tech = (out.error === 'engine' || out.error === 'timeout' || out.error === 'busy');
      if (tech) {
        noteTechFail(out.error);
        _log(200, { error: out.error, ms: ms });
        return res.json({ ok: false, error: out.error, ms: ms });
      }
      _log(200, { error: 'retry', why: out.error, ms: ms });
      return res.json({ ok: false, error: 'retry', why: out.error, ms });
    }
    if (isHallucination(out.text || '')) {
      _log(200, { error: 'retry', why: 'hallucination', heard: String(out.text || '').slice(0, 60), ms: ms });
      return res.json({ ok: false, error: 'retry', why: 'hallucination', ms });
    }
    /* ECHO_GUARD_V1: whisper repeats the prompt back on non-speech. The words "الكلمة المطلوبة" and "حرف"
       exist only in our prompt, never in a child's answer, so their presence means it was an echo. */
    let text = out.text || '';
    if (text) {
      const nAll = normalizeAr(text);
      if (/(الكلمه المطلوبه|حرف)/.test(nAll)) {
        /* ECHO_STRIP_V2 - owner 2026-12-20 13:16: whisper returns the prompt glued to the child's real word
           ("أسَد (حرف أ)"). Strip ONLY the prompt scaffolding, never the target word, or a correct answer
           gets thrown away as an echo. */
        const promptWords = new Set(('الكلمه المطلوبه حرف').split(' ').filter(Boolean));
        const rest = nAll.split(' ').filter(w => w && !promptWords.has(w)).join(' ');
        if (!rest) {
          _log(200, { error: 'echo', heard: text, ms: Date.now() - t0 });
          remember({ ts: new Date().toISOString(), target: target, heard: '', ok: false, near: false, ms: Date.now() - t0, voicedMs: voicedMs, error: 'echo' });
          return res.json({ ok: false, error: 'retry', why: 'echo', ms: Date.now() - t0 });
        }
        text = rest;
      }
    }
    /* المحرك ردّ ومفيش نص: الطفل ما قالش حاجة (أو صوت بعيد). ده «مسمعتش»، مش «غلط»،
       ومش «قولها تاني بصوت أوضح». no-speech بتخلي الشاشة تعيد المحاولة لوحدها بلطف
       بعد ٧٠٠ms بدل ما تطلب من الطفل يدوس المايك تاني. */
    if (!text) { _log(200, { error: 'no-speech', why: 'empty', ms: ms }); return res.json({ ok: false, error: 'no-speech', why: 'empty', text: '', ms }); }
    /* التكرار من البَفر: خد أول جزء بس */
    try { const d = dedupeRepeat(text); if (d.repeated) { text = d.text; } } catch (eDd) {}
    /* شك في التفريغ → retry، مش غلط */
    const doubt = doubtReason(text, target);
    if (doubt) { _log(200, { error: 'retry', why: doubt, heard: text, ms: ms }); return res.json({ ok: false, error: 'retry', why: doubt, text: text, ms }); }
    const cmp = compare(text, target);
    let ok = cmp.ok, near = !!cmp.near;
    if (!ok) {
      for (const a of accept) {
        if (normalizeAr(a).length === 1) { if (letterMatch(text, a)) { ok = true; break; } }
        else { const c2 = compare(text, a); if (c2.ok) { ok = true; break; } if (c2.near) near = true; }
      }
    }
    _log(200, { heard: text, ms: ms, error: ok ? null : (near ? 'near' : 'nomatch') });
    remember({ ts: new Date().toISOString(), target: target, heard: text, ok: ok, near: near, ms: ms, voicedMs: voicedMs });
    return res.json({ ok, near, weak: !!cmp.weak, text, heard: cmp.heard, target: cmp.target, ms });
  });
}

module.exports = { mountAsr, normalizeAr, cleanWhisper, compare, letterMatch, engine, isWav, doubtReason, dedupeRepeat, isHallucination };
