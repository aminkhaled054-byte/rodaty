'use strict';
/* المستخدمين والصلاحيات — اختبارات العزل اللي اتقفلت في نسخة «المستخدمين»:
   ١) كود دخول المعلمة ما يتعرضش لمعلمة تانية
   ٢) كود الطفل ما يتخمّنش بالتكرار (حد محاولات)
   ٣) الطفل وولي الأمر ليهم kind مختلف على نفس الصلاحيات
   ٤) الامتحانات والمناسبات مش كل الحضانة للمعلمة
   ٥) قايمة أطفال الحضانة: المديرة الكل، المعلمة قاعتها، ولي الأمر ممنوع */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');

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
  return { store, srv, app, base, call };
}

async function seed(ctx) {
  const n = await ctx.store.createNursery({ name: 'حضانة النور', code: 'NOUR1' });
  const c1 = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة أ', level: 'kg1' });
  const c2 = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة ب', level: 'kg2' });
  const uM = await ctx.store.createUser({ email: 'boss@x.com', password: 'pw123456', name: 'المديرة' });
  const uT1 = await ctx.store.createUser({ email: 't1@x.com', password: 'pw123456', name: 'معلمة أ' });
  const uT2 = await ctx.store.createUser({ email: 't2@x.com', password: 'pw123456', name: 'معلمة ب' });
  const sM = await ctx.store.addStaff({ user_id: uM.id, nursery_id: n.id, role: 'manager', name: 'المديرة' });
  const sT1 = await ctx.store.addStaff({ user_id: uT1.id, nursery_id: n.id, role: 'teacher', class_id: c1.id, name: 'معلمة أ', login_code: 'AAA1' });
  const sT2 = await ctx.store.addStaff({ user_id: uT2.id, nursery_id: n.id, role: 'teacher', class_id: c1.id, name: 'معلمة ب', login_code: 'BBB2' });
  const ch = await ctx.store.createChild({ nursery_id: n.id, class_id: c1.id, name: 'حمزة', level: 'kg1' });
  const ch2 = await ctx.store.createChild({ nursery_id: n.id, class_id: c2.id, name: 'سلمى', level: 'kg2' });
  return { n, c1, c2, ch, ch2, uM, uT1, uT2, sM, sT1, sT2 };
}

test('كود دخول المعلمة: المديرة تشوفه، والمعلمة ما تشوفش كود زميلتها', async () => {
  const ctx = await boot(); await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const ms = await ctx.call('GET', '/api/staff', null, m.token);
  const ts = await ctx.call('GET', '/api/staff', null, t.token);
  const codes = ms.json.staff.map(s => s.login_code).filter(Boolean);
  assert.ok(codes.length >= 2, 'المديرة لازم تشوف أكواد الدخول');
  assert.equal(ts.status, 200);
  assert.ok(ts.json.staff.every(s => s.login_code === null), 'المعلمة مش المفروض تشوف أي كود دخول');
  ctx.srv.close();
});

test('كود الطفل: ١٠ محاولات غلط على نفس الكود وبعدها 429 بدل تخمين مفتوح', async () => {
  const ctx = await boot(); await seed(ctx);
  let last = null;
  for (let i = 0; i < 11; i++) {
    last = await ctx.call('POST', '/api/parent/login', { code: 'CH-ZZZZZZ' });
    if (last.status === 429) break;
  }
  assert.equal(last.status, 429);
  assert.equal(last.json.error, 'too_many_attempts');
  ctx.srv.close();
});

test('كود الطفل: ٦٠ محاولة من نفس الـIP على أكواد مختلفة وبعدها 429', async () => {
  const ctx = await boot(); await seed(ctx);
  let last = null;
  for (let i = 0; i < 70; i++) {
    last = await ctx.call('POST', '/api/child/login', { code: 'CH-' + String(100000 + i) });
    if (last.status === 429) break;
  }
  assert.equal(last.status, 429);
  ctx.srv.close();
});

test('الدخول الصح بيفتح، وكود الطفل بيرجع kind=child وولي الأمر kind=parent', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const kid = await ctx.call('POST', '/api/child/login', { code: s.ch.code });
  assert.equal(kid.status, 200);
  assert.equal(kid.json.child.name, 'حمزة');
  const me = await ctx.call('GET', '/api/me', null, kid.json.token);
  assert.equal(me.json.me.kind, 'child');
  assert.equal(me.json.me.role, 'parent');
  const par = await ctx.call('POST', '/api/parent/login', { code: s.ch.code });
  const me2 = await ctx.call('GET', '/api/me', null, par.json.token);
  assert.equal(me2.json.me.kind, 'parent');
  ctx.srv.close();
});

test('الامتحانات والمناسبات: المعلمة تشوف مستوى قاعتها بس', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  await ctx.store.addExam({ nursery_id: s.n.id, day: '2026-12-27', subject: 'ar', level: 'kg1' });
  await ctx.store.addExam({ nursery_id: s.n.id, day: '2026-12-27', subject: 'ar', level: 'kg2' });
  await ctx.store.addEvent({ nursery_id: s.n.id, day: '2026-12-30', title: 'حفلة', level: 'kg2' });
  await ctx.store.addEvent({ nursery_id: s.n.id, day: '2026-12-31', title: 'يوم مفتوح', level: null });
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const me = await ctx.call('GET', '/api/exams', null, m.token);
  const te = await ctx.call('GET', '/api/exams', null, t.token);
  assert.equal(me.json.exams.length, 2);
  assert.equal(te.json.exams.length, 1);
  assert.equal(te.json.exams[0].level, 'kg1');
  const mv = await ctx.call('GET', '/api/events', null, m.token);
  const tv = await ctx.call('GET', '/api/events', null, t.token);
  assert.equal(mv.json.events.length, 2);
  assert.equal(tv.json.events.length, 1, 'المعلمة تشوف مناسبات مستواها والمناسبات العامة بس');
  ctx.srv.close();
});

test('قايمة أطفال الحضانة: المديرة الكل · المعلمة قاعتها · ولي الأمر ممنوع', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const kid = (await ctx.call('POST', '/api/child/login', { code: s.ch.code })).json;
  const ma = await ctx.call('GET', '/api/children', null, m.token);
  const ta = await ctx.call('GET', '/api/children', null, t.token);
  const pa = await ctx.call('GET', '/api/children', null, kid.token);
  assert.equal(ma.json.children.length, 2);
  assert.equal(ta.json.children.length, 1);
  assert.equal(ta.json.children[0].name, 'حمزة');
  assert.ok(ta.json.children[0].code, 'المعلمة لازم تشوف كود الطفل في قاعتها (بتقوله للأهل)');
  assert.equal(pa.status, 403);
  ctx.srv.close();
});

test('الإحصائيات: الطفل والمعلمة ٤٠٣، والمديرة بتعدي', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const kid = (await ctx.call('POST', '/api/child/login', { code: s.ch.code })).json;
  const k = await ctx.call('POST', '/api/stats/sessions', { hours: 1 }, kid.token);
  const tt = await ctx.call('POST', '/api/stats/sessions', { hours: 1 }, t.token);
  assert.equal(k.status, 403);
  assert.equal(tt.status, 403);
  /* المديرة: ٢٠٠ لو وصلت سوبابيز، أو ٥٠٢ لو الشبكة قطعت — المهم مش ٤٠٣ */
  const mm = await ctx.call('POST', '/api/stats/sessions', { hours: 1 }, m.token);
  assert.notEqual(mm.status, 403);
  ctx.srv.close();
});
