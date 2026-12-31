'use strict';
/* الحضور اليومي: مسار الذاكرة. القواعد المهمة:
   «مفيش تسجيل» ≠ غياب · المعلمة قاعتها والنهاردة بس · المديرة أي يوم · الحفظ بزرار واحد. */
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
    let json = null; try { json = await res.json(); } catch (e) {}
    return { status: res.status, json };
  };
  return { store, srv, call };
}

async function seed(ctx) {
  const pin = p => { const h = hashPassword(p); return h.salt + ':' + h.hash; };
  const n = await ctx.store.createNursery({ name: 'حضانة الحضور', code: 'ATT1' });
  const c1 = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة أ', level: 'kg1' });
  const c2 = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة ب', level: 'kg1' });
  const k1 = await ctx.store.createChild({ nursery_id: n.id, class_id: c1.id, name: 'يوسف', code: 'CH-ATT001', level: 'kg1' });
  const k2 = await ctx.store.createChild({ nursery_id: n.id, class_id: c1.id, name: 'مريم', code: 'CH-ATT002', level: 'kg1' });
  const k3 = await ctx.store.createChild({ nursery_id: n.id, class_id: c2.id, name: 'آدم', code: 'CH-ATT003', level: 'kg1' });
  const mu = await ctx.store.createUser({ email: 'm@t.local', password: 'managerpass123', name: 'مديرة' });
  await ctx.store.addStaff({ user_id: mu.id, nursery_id: n.id, role: 'manager', name: 'مديرة', pin_hash: pin('111222') });
  const tu = await ctx.store.createUser({ email: 't@t.local', password: 'teacherpass123', name: 'معلمة' });
  await ctx.store.addStaff({ user_id: tu.id, nursery_id: n.id, role: 'teacher', name: 'معلمة', login_code: 'TT1', pin_hash: pin('222333'), permissions: {}, class_id: c1.id });
  const mt = (await ctx.call('POST', '/api/staff/login', { code: 'ATT1', pin: '111222' })).json.token;
  const tt = (await ctx.call('POST', '/api/staff/login', { code: 'TT1', pin: '222333' })).json.token;
  return { n, c1, c2, k1, k2, k3, mt, tt };
}

test('المعلمة: تسجيل النهاردة، و«مش مسجّل» بيظهر null مش غياب', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const before = await ctx.call('GET', '/api/attendance?class_id=' + s.c1.id, null, s.tt);
  assert.equal(before.status, 200);
  assert.equal(before.json.children.length, 2, 'أطفال قاعتها بس');
  assert.deepEqual(before.json.children.map(c => c.state), [null, null], 'لسه مفيش تسجيل = null');
  assert.equal(before.json.editable, true, 'النهاردة تعدّل');

  const save = await ctx.call('PUT', '/api/attendance', {
    class_id: s.c1.id, day: before.json.today,
    items: [{ child_id: s.k1.id, state: 'present' }, { child_id: s.k2.id, state: 'absent' }]
  }, s.tt);
  assert.equal(save.status, 200);
  assert.equal(save.json.saved, 2);

  const after = await ctx.call('GET', '/api/attendance?class_id=' + s.c1.id + '&day=' + before.json.today, null, s.tt);
  const byId = {};
  after.json.children.forEach(c => { byId[c.id] = c.state; });
  assert.equal(byId[s.k1.id], 'present');
  assert.equal(byId[s.k2.id], 'absent');
  ctx.srv.close();
});

test('المعلمة: يوم فات = ٤٠٣ · قاعة تانية = ٤٠٣ · المديرة تعدّل أي يوم', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const today = (await ctx.call('GET', '/api/attendance?class_id=' + s.c1.id, null, s.tt)).json.today;
  const yest = new Date(new Date(today + 'T12:00:00Z').getTime() - 86400000).toISOString().slice(0, 10);

  const old = await ctx.call('PUT', '/api/attendance', {
    class_id: s.c1.id, day: yest, items: [{ child_id: s.k1.id, state: 'present' }]
  }, s.tt);
  assert.equal(old.status, 403);
  assert.equal(old.json.why, 'att_day_closed');

  const other = await ctx.call('PUT', '/api/attendance', {
    class_id: s.c2.id, day: today, items: [{ child_id: s.k3.id, state: 'present' }]
  }, s.tt);
  assert.equal(other.status, 403);
  assert.equal(other.json.why, 'other_class');

  const mgr = await ctx.call('PUT', '/api/attendance', {
    class_id: s.c1.id, day: yest, items: [{ child_id: s.k1.id, state: 'late' }]
  }, s.mt);
  assert.equal(mgr.status, 200, 'المديرة تعدّل يوم فات');
  ctx.srv.close();
});

test('التقرير الشهري: «مش مسجّل» مش غياب', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const today = (await ctx.call('GET', '/api/attendance?class_id=' + s.c1.id, null, s.tt)).json.today;
  await ctx.call('PUT', '/api/attendance', {
    class_id: s.c1.id, day: today, items: [{ child_id: s.k1.id, state: 'present' }, { child_id: s.k2.id, state: 'late' }]
  }, s.tt);
  const mon = await ctx.call('GET', '/api/attendance/month?class_id=' + s.c1.id + '&month=' + today.slice(0, 7), null, s.mt);
  assert.equal(mon.status, 200);
  const y = mon.json.children.find(c => c.id === s.k1.id);
  const m = mon.json.children.find(c => c.id === s.k2.id);
  assert.equal(y.present, 1);
  assert.equal(y.absent, 0, 'يوم مش مسجّل مايتحسبش غياب');
  assert.equal(y.recorded, 1);
  assert.equal(m.late, 1);
  assert.equal(m.absent, 0);
  ctx.srv.close();
});

test('مدخلات غلط: حالة مش معروفة أو طفل من قاعة تانية', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const today = (await ctx.call('GET', '/api/attendance?class_id=' + s.c1.id, null, s.tt)).json.today;
  const badState = await ctx.call('PUT', '/api/attendance', {
    class_id: s.c1.id, day: today, items: [{ child_id: s.k1.id, state: 'sick' }]
  }, s.tt);
  assert.equal(badState.status, 400);
  assert.equal(badState.json.error, 'bad_state');

  const badKid = await ctx.call('PUT', '/api/attendance', {
    class_id: s.c1.id, day: today, items: [{ child_id: s.k3.id, state: 'present' }]
  }, s.tt);
  assert.equal(badKid.status, 400);
  assert.equal(badKid.json.error, 'bad_child');
  ctx.srv.close();
});
