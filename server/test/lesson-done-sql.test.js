'use strict';
/* مسار SQL في pgStore: المخزن في التستات التانية كله ذاكرة،
   والعطل الحقيقي على اللايف كان في pgStore (الدوال مش موجودة أصلًا).
   + إثبات إن كل خطوات الهجرة idempotent (if not exists) — من غير داتابيز. */
const test = require('node:test');
const assert = require('node:assert');
const { pgStore } = require('../src/store');
const { STEPS } = require('../src/migrate');
const fs = require('fs');
const path = require('path');

function fakePool(rows) {
  const calls = [];
  const pool = {
    query: async (sql, args) => {
      calls.push({ sql: String(sql).replace(/\s+/g, ' ').trim(), args });
      const r = rows.shift();
      return { rows: r === undefined ? [] : r };
    }
  };
  pool.calls = calls;
  return pool;
}

test('pgStore.markLessonDone: أول مرة already=false، وتاني مرة already=true من غير صف جديد', async () => {
  const row = { child_id: 'c1', lesson_id: 'kg1-ar-letters/0', done_at: '2026-12-30T00:00:00Z' };

  /* أول مرة: الإدخال نجح ورجّع الصف */
  const poolA = fakePool([[row]]);
  const a = await pgStore(poolA).markLessonDone('c1', 'kg1-ar-letters/0');
  assert.equal(a.already, false);
  assert.equal(a.row.lesson_id, 'kg1-ar-letters/0');
  assert.match(poolA.calls[0].sql, /insert into lesson_done/i);
  assert.match(poolA.calls[0].sql, /on conflict \(child_id,lesson_id\) do nothing/i, 'مفيش صف مكرر');

  /* تاني مرة: الإدخال ما رجّعش حاجة (conflict) → بنقرا الصف الموجود */
  const poolB = fakePool([[], [row]]);
  const b = await pgStore(poolB).markLessonDone('c1', 'kg1-ar-letters/0');
  assert.equal(b.already, true, 'نفس الطفل ونفس الدرس مش بيتكرر');
  assert.deepEqual(b.row, row, 'بيرجّع الصف الموجود');
  assert.match(poolB.calls[1].sql, /select \* from lesson_done where child_id=\$1 and lesson_id=\$2/i);
});

test('pgStore.lessonsDone: بيقرا دروس الطفل مرتّبة بالأحدث', async () => {
  const pool = fakePool([[{ child_id: 'c1', lesson_id: 'a' }]]);
  const store = pgStore(pool);
  const rows = await store.lessonsDone('c1');
  assert.equal(rows.length, 1);
  assert.match(pool.calls[0].sql, /order by done_at desc/i);
  assert.deepEqual(pool.calls[0].args, ['c1']);
});

test('كل خطوات الهجرة idempotent: كل create فيها if not exists وكل alter فيها if exists', () => {
  const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8')
    .split('\n').map(l => l.replace(/--.*$/, '')).join('\n');
  const parts = schema.split(';').map(x => x.trim()).filter(Boolean);
  const all = STEPS.concat(parts);
  const bad = [];
  for (const sql of all) {
    const s = sql.toLowerCase();
    if (/^create (table|index|unique index|extension)/.test(s) && !/if not exists/.test(s)) bad.push(sql.slice(0, 70));
    if (/^alter table/.test(s) && !/if exists/.test(s)) bad.push(sql.slice(0, 70));
  }
  assert.deepEqual(bad, [], 'خطوات مش idempotent: ' + bad.join(' | '));
  assert.ok(all.some(s => /create table if not exists lesson_done/i.test(s)), 'جدول lesson_done موجود في الهجرة');
  assert.ok(all.some(s => /lesson_done_child_idx/i.test(s)), 'فهرس lesson_done موجود في الهجرة');
});
