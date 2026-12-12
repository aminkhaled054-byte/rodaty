const assert = require('assert');
const { Tracker } = require('./events');
let sent = [];
const mk = (opts) => new Tracker(Object.assign({ send: e => sent.push(e) }, opts || {}));

// ١) فتحة واحدة لكل تحميل
let t = mk(); t.fire('open');
assert.strictEqual(sent.length, 1);
// ٢) ريفريش = فتحة جديدة (Tracker جديد = تحميل جديد)
t = mk(); t.fire('open');
assert.strictEqual(sent.length, 2);
// ٣) نفس الدرس مرتين في نفس الجلسة = حدث واحد
t = mk(); t.fire('lesson', 'kg1-ar-letters-0'); t.fire('lesson', 'kg1-ar-letters-0');
assert.strictEqual(sent.length, 3);
// ٤) درس تاني = حدث جديد
t.fire('lesson', 'kg1-ar-letters-1');
assert.strictEqual(sent.length, 4);
// ٥) لعبة مرتين = حدث واحد
t.fire('game', 'memory'); t.fire('game', 'memory');
assert.strictEqual(sent.length, 5);
// ٦) أوفلاين = بنسقط ومش بنخزّن
let off = mk({ online: () => false }); off.fire('lesson', 'x'); off.fire('open');
assert.strictEqual(sent.length, 5);
assert.strictEqual(off.stats().droppedOffline, 2);
// ٧) أنواع ممنوعة (install / unique / child) بترفض
t.fire('install'); t.fire('unique'); t.fire('child', 'حمزة');
assert.strictEqual(sent.length, 5);
assert.strictEqual(t.stats().rejected, 3);
// ٨) الشكل المرسل: مفتاحين بس
assert.deepStrictEqual(Object.keys(sent[0]).sort(), ['d', 'e']);
assert.ok(!JSON.stringify(sent).includes('حمزة'));
console.log('PASS — ٨ اختبارات. الأحداث المرسلة:', JSON.stringify(sent));
