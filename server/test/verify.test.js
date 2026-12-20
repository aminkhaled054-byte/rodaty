'use strict';
/* الحكم الصوتي (DTW): نفس المقطع قريب، الكلمة الغلط بعيدة، والقصير مرفوض */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const dtw = require('../src/dtw');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');

/* wav 16kHz mono 16-bit من دالة */
function wav(ms, fn) {
  const n = Math.round(16000 * ms / 1000);
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((fn(i / 16000) || 0) * 32767))), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}
/* «كلمة» مركّبة: نغمة متغيرة التردد */
const wordA = t => Math.sin(2 * Math.PI * (220 + 180 * Math.sin(2 * Math.PI * 3 * t)) * t) * 0.5;
const wordB = t => Math.sin(2 * Math.PI * (600 + 120 * Math.cos(2 * Math.PI * 7 * t)) * t) * 0.5;

async function boot() {
  const app = makeApp(memoryStore());
  const srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const post = async (p, b) => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); return { status: r.status, json: await r.json() }; };
  return { post, srv };
}

test('wav بيتفك وبيرجع تردد صح', () => {
  const d = dtw.decodeWav(wav(500, wordA));
  assert.equal(d.rate, 16000);
  assert.equal(d.samples.length, 8000);
});

test('نفس الصوت: مسافة صفر', () => {
  const r = dtw.compareRecordings(wav(900, wordA), wav(900, wordA));
  assert.equal(r.ok, true);
  assert.ok(r.dist < 0.01, JSON.stringify(r));
});

test('نفس الكلمة بصوت أوطى وضجة: مسافة صغيرة', () => {
  const noisy = t => wordA(t) * 0.4 + Math.sin(2 * Math.PI * 90 * t) * 0.02;
  const r = dtw.compareRecordings(wav(900, noisy), wav(900, wordA));
  assert.ok(r.dist < 0.12, JSON.stringify(r));
});

test('كلمة تانية: مسافة أكبر بوضوح', () => {
  const a = dtw.compareRecordings(wav(900, wordA), wav(900, wordA)).dist;
  const b = dtw.compareRecordings(wav(900, wordB), wav(900, wordA)).dist;
  assert.ok(b > a * 3, { same: a, other: b });
});

test('المقطع القصير جدًا مرفوض too_short', async () => {
  const ctx = await boot();
  const r = await ctx.post('/api/verify', { audio: wav(300, wordA).toString('base64'), ref: wav(900, wordA).toString('base64') });
  assert.equal(r.json.ok, false);
  assert.equal(r.json.error, 'too_short');
});

test('نفس الكلمة عبر الـroute: ok:true مع المسافة والعتبة', async () => {
  const ctx = await boot();
  const r = await ctx.post('/api/verify', { audio: wav(900, wordA).toString('base64'), ref: wav(900, wordA).toString('base64') });
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.ok(typeof r.json.dist === 'number');
  assert.ok(typeof r.json.threshold === 'number');
});

test('كلمة غلط عبر الـroute: ok:false', async () => {
  const ctx = await boot();
  const r = await ctx.post('/api/verify', { audio: wav(900, wordB).toString('base64'), ref: wav(900, wordA).toString('base64') });
  assert.equal(r.json.ok, false);
  assert.ok(r.json.dist > r.json.threshold, r.json);
});

test('مفيش مرجع: 400', async () => {
  const ctx = await boot();
  const r = await ctx.post('/api/verify', { audio: wav(900, wordA).toString('base64') });
  assert.equal(r.status, 400);
});
