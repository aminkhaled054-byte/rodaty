/* تغطية مسار SQL الحقيقي في billing — المخزن في التستات التانية كله ذاكرة،
   والعطل اللي وقع في الإنتاج (q is not a function) مش بيظهر في مسار الذاكرة. */
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const billing = require('../src/billing');

function fakeQ(subs) {
  const calls = [];
  const q = async (sql, args) => {
    calls.push({ sql, args });
    if (/from subscriptions/.test(sql)) return subs;
    if (/from payments/.test(sql)) return [];
    if (/from referrals/.test(sql)) return [];
    if (/from approvals/.test(sql)) return [];
    return [];
  };
  q.calls = calls;
  return q;
}

function withServer(app, fn) {
  return new Promise((resolve, reject) => {
    const srv = app.listen(0, '127.0.0.1', async () => {
      const port = srv.address().port;
      try { const out = await fn(port); srv.close(); resolve(out); }
      catch (e) { srv.close(); reject(e); }
    });
  });
}

function appWith(q) {
  const app = express();
  app.use(express.json());
  billing.mount(app, { store: { kind: 'pg', q }, auth: (req, res, next) => next() });
  return app;
}

test('مسار SQL: listSubs بيستخدم store.q ويرجّع الاشتراكات بالـjoin', async () => {
  const q = fakeQ([{ nursery_id: 'n1', plan: 'launch', price: 1200, nursery_name: 'حضانة أ', nursery_code: 'ABC123' }]);
  const rows = await billing.apiForTest({ kind: 'pg', q }).listSubs();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].nursery_name, 'حضانة أ');
  assert.ok(q.calls.some(c => /from subscriptions s join nurseries n/.test(c.sql)), 'الاستعلام اتنفّذ فعلاً');
});

test('مسار SQL: launchUsed بيعدّ اشتراكات launch السارية', async () => {
  const future = new Date(Date.now() + 86400000 * 30).toISOString();
  const q = fakeQ([
    { nursery_id: 'n1', plan: 'launch', price: 1200, price_locked_until: future },
    { nursery_id: 'n2', plan: 'launch', price: 1200, price_locked_until: future },
    { nursery_id: 'n3', plan: 'basic', price: 1800, price_locked_until: future }
  ]);
  const used = await billing.apiForTest({ kind: 'pg', q }).launchUsed(null);
  assert.equal(used, 2);
});

test('مسار SQL: GET /api/public/price بيرجع ٢٠٠ وسعر (مش ٥٠٠)', async () => {
  const q = fakeQ([]);
  const app = appWith(q);
  const out = await withServer(app, async (port) => {
    const r = await fetch('http://127.0.0.1:' + port + '/api/public/price');
    return { status: r.status, body: await r.json() };
  });
  assert.equal(out.status, 200);
  assert.equal(typeof out.body.price, 'number');
  assert.equal(typeof out.body.launch_left, 'number');
});

test('مسار SQL: من غير هيلبر استعلام بيرمي رسالة واضحة مش TypeError', () => {
  assert.throws(() => billing.mount(express(), { store: { kind: 'pg' }, auth: (req, res, next) => next() }),
    /مفيش هيلبر استعلام/);
});

test('مسار SQL: POST /api/signup بيكمّل معاملة حقيقية وبيرجع توكن (مش ٥٠٠)', async () => {
  const q = fakeQ([]);
  const log = [];
  const client = {
    query: async (sql, args) => {
      log.push(sql.split(' ').slice(0, 3).join(' '));
      if (/^begin|^commit|^rollback/i.test(sql.trim())) return { rows: [] };
      if (/insert into nurseries/i.test(sql)) return { rows: [{ id: 'n1', name: args[0], code: args[1] }] };
      if (/insert into users/i.test(sql)) return { rows: [{ id: 'u1' }] };
      if (/insert into subscriptions/i.test(sql)) return { rows: [{ nursery_id: 'n1', plan: args[2], price: args[3] }] };
      return { rows: [] };
    },
    release: () => { log.push('release'); }
  };
  const store = {
    kind: 'pg', q,
    pool: { connect: async () => client, query: async () => ({ rows: [] }) },
    findUserByEmail: async () => null,
    nurseryByCode: async () => null
  };
  const app = express();
  app.use(express.json());
  billing.mount(app, { store, auth: (req, res, next) => next() });
  const out = await withServer(app, async (port) => {
    const r = await fetch('http://127.0.0.1:' + port + '/api/signup', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nursery: 'حضانة النور', manager: 'أمينة', phone: '01012345678', password: 'Secret-123' })
    });
    return { status: r.status, body: await r.json() };
  });
  assert.ok(out.status === 200 || out.status === 201, 'الحالة: ' + out.status);
  assert.ok(out.body.token, 'فيه توكن');
  assert.ok(log.includes('begin') && log.includes('commit'), 'المعاملة اتعملت: ' + log.join(' | '));
  assert.equal(log[log.length - 1], 'release', 'العميل اترجّع للبول');
});
