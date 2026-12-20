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
  const h = normalizeAr(heard);
  const t = normalizeAr(target);
  if (!h || !t) return { ok: false, weak: false, heard: h, target: t };
  if (h === t) return { ok: true, weak: false, heard: h, target: t };
  const toks = h.split(' ');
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

/* wav 16kHz mono 16-bit؟ */
function isWav(buf) {
  return !!buf && buf.length > 44 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WAVE';
}

function tmpFile(ext) {
  return path.join(os.tmpdir(), 'asr-' + crypto.randomBytes(8).toString('hex') + ext);
}

function runWhisper(wavPath, timeoutMs) {
  const e = engine();
  return new Promise((resolve) => {
    if (!e.enabled) return resolve({ error: 'engine' });
    const args = ['-m', e.model, '-l', 'ar', '-nt', '-np', '-f', wavPath];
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
const ASR_REQ = [];
function asrLog(row) { try { ASR_REQ.push(row); while (ASR_REQ.length > 50) ASR_REQ.shift(); } catch (e) {} }
const BEACONS = [];
function beaconLog(row) { try { BEACONS.push(row); while (BEACONS.length > 50) BEACONS.shift(); } catch (e) {} }

/* آخر ٢٠ محاولة — في الذاكرة بس، مفيش صوت ولا أسماء، وبتضيع مع أي restart */
const RECENT = [];
function remember(row) {
  try {
    RECENT.push(row);
    while (RECENT.length > 20) RECENT.shift();
  } catch (e) {}
}

/* ---------- الـroute ---------- */
function mountAsr(app) {
  const TIMEOUT = +(process.env.ASR_TIMEOUT_MS || 20000);
  /* أقل مدة صوت حقيقية: مقطع أقصر من كده مش كلمة — بنرجّع too_short بدل ما نخمّن */
  const MIN_VOICED_MS = +(process.env.MIN_VOICED_MS || 150);
  const MAX_BYTES = 1024 * 1024;

  /* صحة المحرّك — الواجهة بتسأل مرة واحدة وتقرر: سيرفر ولا Web Speech */
  app.get('/api/asr/health', (req, res) => {
    const e = engine();
    res.json({ enabled: e.enabled, engine: e.enabled ? 'whisper' : null });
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
    const _log = (status, extra) => asrLog(Object.assign({
      ts: new Date().toISOString(), ua: String(req.headers['user-agent'] || '').slice(0, 80),
      tookMs: Date.now() - tStart, status: status,
      bytes: typeof body.audio === 'string' ? Math.round(body.audio.length * 0.75) : 0,
      error: null, target: String(body.target || ''), heard: '', ms: null,
      voicedMs: Math.max(0, Math.round(+body.voicedMs || 0)),
      sentMs: Math.max(0, Math.round(+body.sentMs || 0))
    }, extra || {}));
    const b64 = typeof body.audio === 'string' ? body.audio.replace(/^data:[^,]*,/, '') : '';
    const target = typeof body.target === 'string' ? body.target : '';
    if (!b64) { _log(400, { error: 'empty' }); return res.status(400).json({ ok: false, error: 'empty' }); }
    let buf;
    try { buf = Buffer.from(b64, 'base64'); } catch (e0) { return res.status(400).json({ ok: false, error: 'bad_audio' }); }
    if (!buf || buf.length < 800) { _log(400, { error: 'empty' }); return res.status(400).json({ ok: false, error: 'empty' }); }
    if (buf.length > MAX_BYTES) return res.status(413).json({ ok: false, error: 'too_long' });
    if (!isWav(buf)) { _log(415, { error: 'bad_audio' }); return res.status(415).json({ ok: false, error: 'bad_audio', why: 'wav only' }); }
    if (!engine().enabled) { _log(200, { error: 'engine' }); return res.json({ ok: false, error: 'engine' }); }

    const voicedMs = Math.max(0, Math.round(+body.voicedMs || 0));
    const sentMs = Math.max(0, Math.round(+body.sentMs || 0));
    /* البوابة على طول المقطع اللي اتبعت فعلًا — voicedMs لوحده كان بيقصّ محاولات سليمة */
    const gateMs = sentMs || voicedMs;
    if (gateMs > 0 && gateMs < MIN_VOICED_MS) {
      _log(200, { error: 'too_short' });
      return res.json({ ok: false, error: 'too_short', voicedMs: voicedMs, sentMs: sentMs, min: MIN_VOICED_MS });
    }
    const accept = Array.isArray(body.accept) ? body.accept.filter(x => typeof x === 'string') : [];
    const p = tmpFile('.wav');
    const t0 = Date.now();
    try { fs.writeFileSync(p, buf); } catch (e1) { return res.json({ ok: false, error: 'engine' }); }
    let out;
    try { out = await runWhisper(p, TIMEOUT); } finally { try { fs.unlinkSync(p); } catch (e2) {} }
    const ms = Date.now() - t0;
    if (out.error) { _log(200, { error: out.error, ms: ms }); remember({ ts: new Date().toISOString(), target: target, heard: '', ok: false, near: false, ms: ms, voicedMs: voicedMs, error: out.error }); return res.json({ ok: false, error: out.error, ms }); }
    const text = out.text || '';
    if (!text) { _log(200, { error: 'no-speech', ms: ms }); remember({ ts: new Date().toISOString(), target: target, heard: '', ok: false, near: false, ms: ms, voicedMs: voicedMs, error: 'no-speech' }); return res.json({ ok: false, error: 'no-speech', text: '', ms }); }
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

module.exports = { mountAsr, normalizeAr, cleanWhisper, compare, letterMatch, engine, isWav };
