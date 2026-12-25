'use strict';
/* أعطال محرّك التعرف على الكلام: لازم تطلع كعطل (engine / timeout) مش
   كأن الطفل ما اتكلمش. كان العطل بيتحوّل لـretry، والطفل يسمع «قولها تاني». */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');

/* wav فيه صوت حقيقي (موجة ٤٤٠ هرتز): بيعدّي بوابات السكوت في السيرفر،
   عشان الاختبار يوصل للمحرك فعلًا. */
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

function fakeEngine(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-tech-'));
  const bin = path.join(dir, 'whisper-cli');
  const model = path.join(dir, 'ggml-small.bin');
  fs.writeFileSync(model, 'x');
  fs.writeFileSync(bin, '#!/bin/sh\n' + body + '\n', { mode: 0o755 });
  return { bin, model };
}

async function boot(opts) {
  opts = opts || {};
  if (opts.engine === 'off') {
    process.env.WHISPER_BIN = '/nonexistent/whisper-cli';
    process.env.WHISPER_MODEL = '/nonexistent/model.bin';
  } else if (opts.engine) {
    const e = fakeEngine(opts.engine);
    process.env.WHISPER_BIN = e.bin;
    process.env.WHISPER_MODEL = e.model;
  }
  if (opts.timeoutMs) process.env.ASR_TIMEOUT_MS = String(opts.timeoutMs);
  delete process.env.ASR_WARMUP;   /* مفيش تسخين في الاختبار */
  process.env.ASR_WARMUP = '0';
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

const AUDIO = toneWav(1).toString('base64');
const BODY = { audio: AUDIO, target: 'أسد', accept: ['أ'], sentMs: 1500, voicedMs: 1200, peak: 0.5 };

test('المحرك واقف: عطل engine، مش «مفيش صوت»', async () => {
  const ctx = await boot({ engine: 'off' });
  const r = await ctx.post(BODY);
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, false);
  assert.equal(r.json.error, 'engine');
  const h = await ctx.get('/api/asr/health');
  assert.ok(h.json.tech_fails_1h >= 1, 'العدّاد لازم يسجل العطل');
  ctx.srv.close();
});

test('المحرك بيرجع خطأ: عطل engine، مش retry', async () => {
  const ctx = await boot({ engine: 'exit 3' });
  const r = await ctx.post(BODY);
  assert.equal(r.json.error, 'engine');
  ctx.srv.close();
});

test('المحرك بطيء: timeout، مش retry ولا «مفيش صوت»', async () => {
  const ctx = await boot({ engine: 'sleep 5', timeoutMs: 300 });
  const r = await ctx.post(BODY);
  assert.equal(r.json.ok, false);
  assert.equal(r.json.error, 'timeout');
  const h = await ctx.get('/api/asr/health');
  assert.ok(h.json.tech_fails_1h >= 1);
  ctx.srv.close();
});

test('المحرك شغال: الإجابة الصح بتعدي عادي (مفيش عطل كدب)', async () => {
  const ctx = await boot({ engine: 'echo "أسد"' });
  const r = await ctx.post(BODY);
  assert.equal(r.json.ok, true);
  ctx.srv.close();
});
