'use strict';
/* مسار SQL للحضور: المخزن في التستات التانية ذاكرة، واللي بيقع في الإنتاج هو pgStore. */
const test = require('node:test');
const assert = require('node:assert');
const { pgStore } = require('../src/store');

function fakePool(rows) {
  const calls = [];
  const pool = { query: async (sql, args) => { calls.push({ sql: String(sql).replace(/\s+/g, ' ').trim(), args }); const r = rows.shift(); return { rows: r === undefined ? [] : r }; } };
  pool.calls = calls;
  return pool;
}

test('setAttendance: upsert لكل طفل — مفيش صف مكرر لنفس (طفل، يوم)', async () => {
  const pool = fakePool([[{ child_id: 'c1', day: '2026-12-30', state: 'present' }], [{ child_id: 'c2', day: '2026-12-30', state: 'late' }]]);
  const store = pgStore(pool);
  const out = await store.setAttendance([{ child_id: 'c1', state: 'present' }, { child_id: 'c2', state: 'late' }], '2026-12-30', 'st1');
  assert.equal(out.length, 2);
  assert.match(pool.calls[0].sql, /insert into attendance/i);
  assert.match(pool.calls[0].sql, /on conflict \(child_id,day\) do update set state=excluded\.state/i);
  assert.deepEqual(pool.calls[0].args, ['c1', '2026-12-30', 'present', 'st1']);
});

test('attendanceDay / attendanceMonth: بيفلتر بالقاعة والتاريخ', async () => {
  const pool = fakePool([[{ child_id: 'c1', state: 'present' }], [{ child_id: 'c1', day: '2026-12-30', state: 'present' }]]);
  const store = pgStore(pool);
  await store.attendanceDay('cl1', '2026-12-30');
  assert.match(pool.calls[0].sql, /join children c on c\.id = a\.child_id where c\.class_id=\$1 and a\.day=\$2/i);
  assert.deepEqual(pool.calls[0].args, ['cl1', '2026-12-30']);
  await store.attendanceMonth('cl1', '2026-12-01', '2026-12-31');
  assert.match(pool.calls[1].sql, /a\.day >= \$2 and a\.day <= \$3/i);
  assert.deepEqual(pool.calls[1].args, ['cl1', '2026-12-01', '2026-12-31']);
});
