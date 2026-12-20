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
  /* حرف واحد: «قربت» بس — مش نجاح. أي كلمة بتبدأ بالحرف هتعدّي لو قبلناها،
     وده نجاح كدب (الطفل يقول «موز» وياخد نجمة على «م»). النجاح هنا لـ«قلتها ✓» أو للنطق الصح. */
  if (t.length === 1 && toks.some(x => x.charAt(0) === t)) return { ok: false, near: true, weak: true, heard: h, target: t };
  return { ok: false, weak: false, heard: h, target: t };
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

/* ---------- الـroute ---------- */
function mountAsr(app) {
  const TIMEOUT = +(process.env.ASR_TIMEOUT_MS || 20000);
  const MAX_BYTES = 1024 * 1024;

  /* صحة المحرّك — الواجهة بتسأل مرة واحدة وتقرر: سيرفر ولا Web Speech */
  app.get('/api/asr/health', (req, res) => {
    const e = engine();
    res.json({ enabled: e.enabled, engine: e.enabled ? 'whisper' : null });
  });

  app.post('/api/asr', async (req, res) => {
    const body = req.body || {};
    const b64 = typeof body.audio === 'string' ? body.audio.replace(/^data:[^,]*,/, '') : '';
    const target = typeof body.target === 'string' ? body.target : '';
    if (!b64) return res.status(400).json({ ok: false, error: 'empty' });
    let buf;
    try { buf = Buffer.from(b64, 'base64'); } catch (e0) { return res.status(400).json({ ok: false, error: 'bad_audio' }); }
    if (!buf || buf.length < 800) return res.status(400).json({ ok: false, error: 'empty' });
    if (buf.length > MAX_BYTES) return res.status(413).json({ ok: false, error: 'too_long' });
    if (!isWav(buf)) return res.status(415).json({ ok: false, error: 'bad_audio', why: 'wav only' });
    if (!engine().enabled) return res.json({ ok: false, error: 'engine' });

    const p = tmpFile('.wav');
    const t0 = Date.now();
    try { fs.writeFileSync(p, buf); } catch (e1) { return res.json({ ok: false, error: 'engine' }); }
    let out;
    try { out = await runWhisper(p, TIMEOUT); } finally { try { fs.unlinkSync(p); } catch (e2) {} }
    const ms = Date.now() - t0;
    if (out.error) return res.json({ ok: false, error: out.error, ms });
    const text = out.text || '';
    if (!text) return res.json({ ok: false, error: 'no-speech', text: '', ms });
    const cmp = compare(text, target);
    return res.json({ ok: cmp.ok, near: !!cmp.near, weak: cmp.weak, text, heard: cmp.heard, target: cmp.target, ms });
  });
}

module.exports = { mountAsr, normalizeAr, cleanWhisper, compare, engine, isWav };
