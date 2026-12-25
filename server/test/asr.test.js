'use strict';
/* /api/asr: تطبيع عربي، مقارنة صارمة (مفيش نجاح كدب)، وأعطال المحرّك */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');
const asr = require('../src/asr');

/* wav صغير صالح (رأس + شوية صمت) */
function wavBytes(n) {
  const data = Buffer.alloc(n || 3200);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/* موجة صوت حقيقية (٤٤٠ هرتز): بتعدّي بوابات السكوت في السيرفر.
   قبل كده الاختبارات كانت بتبعت wav صامت، والسيرفر كان بيقف عند بوابة
   السكوت ويرجّع silent قبل ما يوصل للمحرك أصلًا — يعني الاختبار كان
   بيقول «بنغطي المحرك» وهو مش بيغطيه. */
function toneWav(seconds) {
  const n = Math.round(16000 * (seconds || 1));
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    const v = Math.round(Math.sin(2 * Math.PI * 440 * i / 16000) * 0.5 * 32767);
    data.writeInt16LE(v, i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/* محرّك مزيّف: سكربت بيطبع اللي في FAKE_WHISPER_OUT أو بيفشل أو بينام */
function fakeEngine(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-eng-'));
  const bin = path.join(dir, 'whisper-cli');
  const model = path.join(dir, 'ggml-small.bin');
  fs.writeFileSync(model, 'x');
  fs.writeFileSync(bin, '#!/bin/sh\n' + body + '\n', { mode: 0o755 });
  return { bin, model };
}

async function boot(engineBody) {
  const e = fakeEngine(engineBody);
  process.env.WHISPER_BIN = e.bin;
  process.env.WHISPER_MODEL = e.model;
  const app = makeApp(memoryStore());
  const srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const post = async (body) => {
    const r = await fetch(base + '/api/asr', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return { status: r.status, json: await r.json() };
  };
  const get = async (p) => { const r = await fetch(base + p); return { status: r.status, json: await r.json() }; };
  return { post, get, srv };
}

test('تطبيع عربي: التشكيل وأشكال الألف والياء والتاء', () => {
  assert.equal(asr.normalizeAr('أَسَد'), 'اسد');
  assert.equal(asr.normalizeAr('إِبِل'), 'ابل');
  assert.equal(asr.normalizeAr('مُوز'), 'موز');
  assert.equal(asr.normalizeAr('بطة'), 'بطه');
  assert.equal(asr.normalizeAr('على'), 'علي');
  assert.equal(asr.normalizeAr('  أســـد  '), 'اسد');
});

test('مخرجات whisper: [BLANK_AUDIO] بتتشال', () => {
  assert.equal(asr.cleanWhisper('[BLANK_AUDIO]'), '');
  assert.equal(asr.cleanWhisper('أسد\n[BLANK_AUDIO]'), 'أسد');
  assert.equal(asr.cleanWhisper('(موسيقى)\nأسد'), 'أسد');
});

test('المقارنة: مطابقة، كلمة كاملة، حرف واحد', () => {
  assert.equal(asr.compare('أَسَد', 'أسد').ok, true);
  assert.equal(asr.compare('الأسد', 'أسد').ok, true);
  assert.equal(asr.compare('موز', 'أسد').ok, false);
  assert.equal(asr.compare('', 'أسد').ok, false);
  /* حرف واحد: مفيش نجاح من أول حرف — «قربت» بس (ممنوع نجاح كدب) */
  const one = asr.compare('بطا', 'ب');
  assert.equal(one.ok, false);
  assert.equal(one.near, true);
  assert.equal(asr.compare('م', 'م').ok, true);
  assert.equal(asr.compare('موز', 'م').ok, false);
});

test('لزقة whisper: «أساعدهو» على هدف «أسد» → ok (والكلمة الغلط بتفشل)', () => {
  assert.equal(asr.compare('أساعدهو', 'أسد').ok, true);
  assert.equal(asr.compare('الأسد', 'أسد').ok, true);
  assert.equal(asr.compare('موز', 'أسد').ok, false);
  assert.equal(asr.compare('أخروج', 'أرنب').ok, false);
  /* جزء من الكلمة = «قربت» مش نجاح */
  const part = asr.compare('أسا', 'أسد');
  assert.equal(part.ok, false);
});

test('اسم الحرف لوحده مقبول — بس الاسم (مش أي كلمة بتبدأ بالحرف)', () => {
  assert.equal(asr.letterMatch('ألف', 'أ'), true);
  assert.equal(asr.letterMatch('الف', 'ا'), true);
  assert.equal(asr.letterMatch('أسد', 'أ'), false);
  assert.equal(asr.letterMatch('موز', 'م'), false);
});

test('درس الحرف: الكلمة هي الهدف والحرف مقبول — «أسد» على هدف «أسد» + accept «أ»', async () => {
  const ctx = await boot('echo "أسد"');
  const r = await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد', accept: ['أ'] });
  assert.equal(r.json.ok, true);
  const ctx2 = await boot('echo "ألف"');
  const r2 = await ctx2.post({ audio: toneWav().toString('base64'), target: 'أسد', accept: ['أ'] });
  assert.equal(r2.json.ok, true);
  const ctx3 = await boot('echo "موز"');
  const r3 = await ctx3.post({ audio: toneWav().toString('base64'), target: 'أسد', accept: ['أ'] });
  assert.equal(r3.json.ok, false);
});

test('محرّك شغال: «أسد» → ok:true والنص والزمن بيرجعوا', async () => {
  const ctx = await boot('echo "أسد"');
  const r = await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد' });
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.text, 'أسد');
  assert.ok(typeof r.json.ms === 'number');
});

test('محرّك قال كلمة تانية → ok:false (مفيش نجاح كدب)', async () => {
  const ctx = await boot('echo "موز"');
  const r = await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد' });
  assert.equal(r.json.ok, false);
  assert.equal(r.json.text, 'موز');
});

test('محرّك ما سمعش → no-speech مش نجاح', async () => {
  const ctx = await boot('echo "[BLANK_AUDIO]"');
  const r = await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد' });
  assert.equal(r.json.ok, false);
  assert.equal(r.json.error, 'no-speech');
});

test('محرّك بيفشل → engine، والـroute بيرجع 200 بعذر واضح', async () => {
  const ctx = await boot('exit 3');
  const r = await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد' });
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, false);
  assert.equal(r.json.error, 'engine');
});

test('محرّك بطيء → timeout (السقف ٢٠ ثانية، ومقيس هنا بـ٣٠٠ms)', async () => {
  process.env.ASR_TIMEOUT_MS = '300';
  const ctx = await boot('sleep 5');
  const r = await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد' });
  delete process.env.ASR_TIMEOUT_MS;
  assert.equal(r.json.ok, false);
  assert.equal(r.json.error, 'timeout');
});

test('صوت فاضي أو مش wav → 400/415 من غير ما نشغّل المحرّك', async () => {
  const ctx = await boot('echo "أسد"');
  assert.equal((await ctx.post({ audio: '', target: 'أسد' })).status, 400);
  /* بيانات كبيرة بس مش wav (webm مثلاً) → 415، والـroute مبيشغّلش المحرّك */
  assert.equal((await ctx.post({ audio: Buffer.alloc(4000, 7).toString('base64'), target: 'أسد' })).status, 415);
});

test('health بيقول المحرّك جاهز ولا لأ', async () => {
  const ctx = await boot('echo "أسد"');
  const h = await ctx.get('/api/asr/health');
  assert.equal(h.json.enabled, true);
  assert.equal(h.json.engine, 'whisper');
});

test('آخر ٢٠ محاولة في الذاكرة: بترجع من /api/asr/recent ومن غير صوت', async () => {
  const ctx = await boot('echo "أسد"');
  for (let i = 0; i < 3; i++) await ctx.post({ audio: toneWav().toString('base64'), target: 'أسد', voicedMs: 640 });
  const r = await ctx.get('/api/asr/recent');
  assert.equal(r.status, 200);
  assert.ok(r.json.count >= 3);
  const row = r.json.recent[0];
  assert.equal(row.target, 'أسد');
  assert.equal(row.heard, 'أسد');
  assert.equal(row.ok, true);
  assert.equal(row.voicedMs, 640);
  /* ممنوع أي صوت أو بيانات صوت في السجل */
  assert.deepEqual(Object.keys(row).sort(), ['heard', 'ms', 'near', 'ok', 'target', 'ts', 'voicedMs'].sort());
});
