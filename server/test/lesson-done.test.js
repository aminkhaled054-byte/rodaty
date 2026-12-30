'use strict';
/* lesson-done: مسار الذاكرة — الطفل يخلّص درس، السيرفر يسجّله مرة واحدة، والنجوم تتعدّ.
   قبل كده: الجدول والدوال مكانوش في pgStore، والعميل مكانش بيبعت توكن. */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');
const { hashPassword } = require('../src/auth');

async function boot() {
  const store = memoryStore();
  const app = makeApp(store);
  const srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    let json = null;
    try { json = await res.json(); } catch (e) {}
    return { status: res.status, json };
  };
  return { store, srv, call };
}

async function seed(ctx) {
  const n = await ctx.store.createNursery({ name: 'حضانة النجوم', code: 'STAR1' });
  const c = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة أ', level: 'kg1' });
  const kid = await ctx.store.createChild({ nursery_id: n.id, class_id: c.id, name: 'يوسف', code: 'CH-TEST01', level: 'kg1' });
  return { n, c, kid };
}

test('lesson-done: يسجّل مرة واحدة، والنجوم = عدد الدروس', async () => {
  const ctx = await boot();
  const { kid } = await seed(ctx);
  const login = await ctx.call('POST', '/api/child/login', { code: kid.code });
  assert.equal(login.status, 200, 'دخول الطفل بكوده');
  const token = login.json.token;

  const first = await ctx.call('POST', '/api/kid/lesson-done', { code: kid.code, lesson_id: 'kg1-ar-letters/0' }, token);
  assert.equal(first.status, 200);
  assert.equal(first.json.done, true);
  assert.equal(first.json.already, false);
  assert.equal(first.json.stars, 1);

  const again = await ctx.call('POST', '/api/kid/lesson-done', { code: kid.code, lesson_id: 'kg1-ar-letters/0' }, token);
  assert.equal(again.status, 200);
  assert.equal(again.json.already, true, 'نفس الدرس مش بيتحسب مرتين');
  assert.equal(again.json.stars, 1);

  const second = await ctx.call('POST', '/api/kid/lesson-done', { code: kid.code, lesson_id: 'kg1-ar-letters/1' }, token);
  assert.equal(second.json.stars, 2, 'درس تاني يزوّد النجمة');

  const rows = await ctx.store.lessonsDone(kid.id);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].child_id, kid.id);
  ctx.srv.close();
});

test('lesson-done: من غير توكن بيرجع ٤٠١ (وده اللي كان بيحصل في الصامت على اللايف)', async () => {
  const ctx = await boot();
  const { kid } = await seed(ctx);
  const noTok = await ctx.call('POST', '/api/kid/lesson-done', { code: kid.code, lesson_id: 'x' });
  assert.equal(noTok.status, 401);
  ctx.srv.close();
});
