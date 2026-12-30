'use strict';
/* API لوحة الحضانة — الصلاحيات بتتحقق هنا في السيرفر، مش في الشاشة. */
const express = require('express');
const crypto = require('crypto');
const { hashPassword, checkPassword, sign, verify } = require('./auth');

function forbidden(res, why) { return res.status(403).json({ error: 'forbidden', why: why || null }); }

/* PIN ضعيف: أرقام متكررة (111111) أو متسلسلة (123456 / 654321) */
function weakPin(pin) {
  const p = String(pin || '');
  if (!/^\d{6}$/.test(p)) return true;
  if (/^(\d)\1{5}$/.test(p)) return true;
  let up = true, down = true;
  for (let i = 1; i < p.length; i++) {
    const d = +p[i] - +p[i - 1];
    if (d !== 1) up = false;
    if (d !== -1) down = false;
  }
  return up || down;
}

/* كود دخول قصير لكل معلمة — من غير حروف متلخبطة */
function newLoginCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s2 = '';
  for (let i = 0; i < 4; i++) s2 += A[crypto.randomInt(0, A.length)];
  return s2;
}

/* وضع الإجازة: النهاردة بين تاريخين؟ */
function onVacation(n) {
  if (!n || !n.vacation_from || !n.vacation_to) return false;
  const today = new Date().toISOString().slice(0, 10);
  return String(n.vacation_from).slice(0, 10) <= today && today <= String(n.vacation_to).slice(0, 10);
}

/* أرقام عربية-هندية في أي نص بيظهر للمستخدم */
function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

function makeApp(store) {
  const app = express();
  /* ورا Caddy: هوب واحد، عشان req.ip يبقى IP العميل الحقيقي (بيساعد الـrate limit) */
  app.set('trust proxy', 1);
  /* ٢٥٦kb كانت بتضرب 413/500 لأي تسجيل ≥٣.٥ ثانية (wav + المرجع مع بعض) */
  app.use(express.json({ limit: '2mb' }));

  /* كل route ملفوف: أي throw أو promise مرفوض بيروح لمعالج الأخطاء ويرجع 500 JSON —
     مفيش خطأ غير متلقط يقتل العملية ويوقّع السيرفر كله. */
  ['get', 'post', 'put', 'patch', 'delete', 'all'].forEach(function (m) {
    const orig = app[m].bind(app);
    app[m] = function (routePath) {
      const handlers = Array.prototype.slice.call(arguments, 1).map(function (h) {
        if (typeof h !== 'function' || h.length >= 4) return h; /* error middleware زي ما هو */
        return function (req, res, next) {
          try {
            const r = h(req, res, next);
            if (r && typeof r.then === 'function') r.catch(next);
          } catch (e) { next(e); }
        };
      });
      return orig.apply(null, [routePath].concat(handlers));
    };
  });

  /* ---------- CORS: قائمة أصول مسموحة بالسويت ---------- */
  const ALLOWED_ORIGINS = ['https://aminkhaled054-byte.github.io', 'http://localhost:5173'];
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.indexOf(origin) >= 0) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    if (req.method === 'OPTIONS') return res.status(204).end();
    return next();
  });

  /* ---------- حد المحاولات: ٥ لكل (IP + كود) كل ١٥ دقيقة ---------- */
  const PIN_TRIES = new Map();
  const PIN_MAX = 5;
  const PIN_WINDOW_MS = 15 * 60 * 1000;
  function pinAllowed(key, max, windowMs) {
    const now = Date.now();
    const lim = max || PIN_MAX;
    const row = PIN_TRIES.get(key);
    if (!row || now > row.until) { PIN_TRIES.set(key, { n: 1, until: now + (windowMs || PIN_WINDOW_MS) }); return true; }
    if (row.n >= lim) return false;
    row.n += 1;
    return true;
  }
  function pinClear(key) { PIN_TRIES.delete(key); }
  /* قفل الحساب على كود الحضانة: ٥ محاولات غلط / ١٥ دقيقة، والمديرة ما تتقفلش */
  const NUR_MAX = 5, NUR_WINDOW_MS = 15 * 60 * 1000;
  function nurFails(key) { const r = PIN_TRIES.get(key); return (r && Date.now() <= r.until) ? r.n : 0; }
  function nurFail(key) {
    const r = PIN_TRIES.get(key);
    if (!r || Date.now() > r.until) PIN_TRIES.set(key, { n: 1, until: Date.now() + NUR_WINDOW_MS });
    else r.n += 1;
  }
  app.locals.pinTries = PIN_TRIES;

  /* ---------- فحص الصحة: من غير توكن ---------- */
  app.get('/api/health', (req, res) => res.json({ ok: true }));

  /* ---------- المصادقة ---------- */
  function auth(req, res, next) {
    const h = req.headers.authorization || '';
    const t = h.startsWith('Bearer ') ? h.slice(7) : '';
    const p = verify(t);
    if (!p) return res.status(401).json({ error: 'unauthorized' });
    req.me = p;
    next();
  }
  function requireRole(...roles) {
    return (req, res, next) => (roles.includes(req.me.role) ? next() : forbidden(res, 'role:' + req.me.role));
  }
  /* صلاحية داخل الدور: المديرة دايمًا مسموح لها، المعلمة حسب اللي المديرة حددته */
  function can(me, perm) {
    if (!me) return false;
    if (me.role === 'manager') return true;
    if (me.role !== 'teacher') return false;
    var p = me.perms || {};
    /* «assign» مفتاح جديد: معلمة موجودة قبل نظام الصلاحيات معندهاش المفتاح خالص —
       بنعتبرها مسموحة (زي سلوكها القديم) لحد ما المديرة تحددها صريحة true/false.
       باقي الصلاحيات زي ما هي: مش موجودة = ممنوعة. */
    if (perm === 'assign' && !Object.prototype.hasOwnProperty.call(p, 'assign')) return true;
    return p[perm] === true;
  }
  function requirePerm(perm) {
    return (req, res, next) => (can(req.me, perm) ? next() : forbidden(res, 'perm:' + perm));
  }

  app.post('/api/login', async (req, res) => {
    const { email, password } = req.body || {};
    const em = String(email || '').toLowerCase();
    /* حد محاولات على دخول الإيميل+الباسورد — بنقفل المحاولات من الـIP ده، مش الحساب نفسه:
       لو قفلنا الحساب، أي حد يعرف إيميل المديرة يقفلها بره لوحتها. المفتاح فيه الـIP عشان كده
       المديرة تدخل من شبكتها عادي حتى لو حد تاني بيرشّ من مكان تاني.
       ١٠ محاولات/١٥د لكل IP+إيميل · ٦٠ محاولة/١٥د لكل IP (نفس نمط staff/login). */
    const ip = String(req.ip || '');
    const W = 15 * 60 * 1000;
    if (!pinAllowed('loginip|' + ip, 60, W)) return res.status(429).json({ error: 'too_many_attempts' });
    if (!pinAllowed('login|' + ip + '|' + em, 10, W)) return res.status(429).json({ error: 'too_many_attempts' });
    const u = await store.findUserByEmail(em);
    if (!u || !checkPassword(password || '', u.salt, u.hash)) return res.status(401).json({ error: 'bad_credentials' });
    pinClear('login|' + ip + '|' + em);
    const staff = await store.staffOf(u.id);
    const s = staff[0];
    if (!s) return forbidden(res, 'no_staff');
    return res.json({
      token: sign({ sub: u.id, role: s.role, nursery: s.nursery_id, class: s.class_id || null, name: s.name || u.name, perms: s.permissions || {} }),
      role: s.role, nursery: s.nursery_id, class_id: s.class_id || null, name: s.name || u.name || '',
      perms: s.permissions || {}
    });
  });

  /* كود الطفل ٦ حروف — من غير حد محاولات أي حد يقدر يخمّنه بالتكرار ويشوف واجبات ودرجات طفل مش بتاعه.
     حدين: ١٠ محاولات على نفس (IP + الكود) في ١٥ دقيقة، و٦٠ محاولة من نفس الـIP في ١٥ دقيقة
     (عشان حد يجرّب أكواد مختلفة ما يفضلش يلف على الحضانة كلها). */
  function kidTriesOk(req, code) {
    const ip = String(req.ip || '');
    if (!pinAllowed('kidip|' + ip, 60, 15 * 60 * 1000)) return false;
    return pinAllowed('kid|' + ip + '|' + code, 10, 15 * 60 * 1000);
  }
  function kidTriesClear(req, code) {
    pinClear('kid|' + String(req.ip || '') + '|' + code);
  }

  /* ولي الأمر: يدخل بكود الطفل — مفيش حساب، ومفيش وصول لغير ولاده */
  app.post('/api/parent/login', async (req, res) => {
    const code = String((req.body || {}).code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'bad_code' });
    if (!kidTriesOk(req, code)) return res.status(429).json({ error: 'too_many_attempts' });
    const child = await store.childByCode(code);
    if (!child) return res.status(401).json({ error: 'bad_code' });
    kidTriesClear(req, code);
    return res.json({ token: sign({ sub: child.id, role: 'parent', kind: 'parent', nursery: child.nursery_id, child: child.id }) });
  });

  /* دخول الطفل بكوده — نفس توكن ولي الأمر (نفس الصلاحيات: بياناته هو بس)
     kind بيقول مين اللي دخل (طفل ولا ولي أمر) — الصلاحيات واحدة، والفرق بيبان في الشاشات. */
  app.post('/api/child/login', async (req, res) => {
    const code = String((req.body || {}).code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'bad_code' });
    if (!kidTriesOk(req, code)) return res.status(429).json({ error: 'too_many_attempts' });
    const child = await store.childByCode(code);
    if (!child) return res.status(401).json({ error: 'bad_code' });
    kidTriesClear(req, code);
    const cls = await store.classes(child.nursery_id);
    const c = (cls || []).filter(x => x.id === child.class_id)[0] || null;
    return res.json({
      token: sign({ sub: child.id, role: 'parent', kind: 'child', nursery: child.nursery_id, child: child.id }),
      child: { id: child.id, name: child.name, level: child.level, class_id: child.class_id,
        class_name: c ? c.name : '' }
    });
  });

  /* دخول المدرسين: كود الحضانة + PIN ٦ أرقام — نفس شكل توكن /api/login بالحرف */
  app.post('/api/staff/login', async (req, res) => {
    const b = req.body || {};
    const code = String(b.code || '').trim().toUpperCase();
    const pin = String(b.pin || '').trim();
    if (!code) return res.status(400).json({ error: 'bad_code' });

    /* ١) كود معلمة قصير (٤ حروف/أرقام): المحاولات بتتحسب على المعلمة نفسها */
    const byCode = await store.staffByLoginCode(code);
    if (byCode) {
      const locked = byCode.locked_until && new Date(byCode.locked_until).getTime() > Date.now();
      if (locked) return res.status(429).json({ error: 'locked', why: 'staff_locked' });
      if (!/^\d{6}$/.test(pin) || !byCode.pin_hash || byCode.pin_hash.indexOf(':') < 0) {
        await store.staffFail(byCode.id);
        return res.status(401).json({ error: 'bad_credentials' });
      }
      const [salt, hash] = byCode.pin_hash.split(':');
      const okPin = checkPassword(pin, salt, hash);
      if (!okPin) {
        await store.staffFail(byCode.id);
        return res.status(401).json({ error: 'bad_credentials' });
      }
      await store.staffOk(byCode.id);
      return res.json({
        token: sign({ sub: byCode.user_id, role: byCode.role, nursery: byCode.nursery_id, staff: byCode.id, class: byCode.class_id || null, name: byCode.name || '', perms: byCode.permissions || {} }),
        role: byCode.role, name: byCode.name || '', staff_id: byCode.id, class_id: byCode.class_id || null, nursery: byCode.nursery_id, perms: byCode.permissions || {}
      });
    }

    /* ٢) كود الحضانة (الطريقة القديمة) — حد محاولات لكل IP+كود */
    /* مسار كود الحضانة مش منسوب لحساب معيّن، فالقفل هنا قصير (٦٠ ثانية) وبعد ١٠ محاولات
       عشان غلطة معلمة ماتقفلش المديرة ١٥ دقيقة. القفل الحقيقي على حساب المعلمة في المسار فوق. */
    const key = String(req.ip || '') + '|' + code;
    if (!pinAllowed(key, 10, 60 * 1000)) return res.status(429).json({ error: 'too_many_attempts' });
    const nursery = await store.nurseryByCode(code);
    if (!nursery) return res.status(401).json({ error: 'bad_credentials', why: 'no_nursery' });
    const nkey = 'nur|' + nursery.id;
    const rows = await store.staffOfNursery(nursery.id);
    let hit = null;
    /* ٢أ) رمز ٦ أرقام */
    if (/^\d{6}$/.test(pin)) {
      for (const s2 of rows) {
        if (!s2.pin_hash || s2.pin_hash.indexOf(':') < 0) continue;
        const [salt2, hash2] = s2.pin_hash.split(':');
        if (checkPassword(pin, salt2, hash2)) { hit = s2; break; }
      }
    }
    /* ٢ب) المديرة اللي سجّلت بكلمة سر: بنقبل كلمة السر بدل الرمز — عشان ما تتقفلش بره لوحتها.
       (الرمز لسه شغال؛ ده مسار تاني جنبه، والمديرة بس.) */
    if (!hit && pin.length >= 8) {
      for (const s3 of rows) {
        if (s3.role !== 'manager') continue;
        try {
          const u = await store.findUserById(s3.user_id);
          if (u && u.salt && u.hash && checkPassword(pin, u.salt, u.hash)) { hit = s3; break; }
        } catch (e) { /* لو الاستعلام فشل نكمّل بالرمز العادي */ }
      }
    }
    /* البند الأمني: ٥ محاولات غلط على نفس الحضانة = قفل ١٥ دقيقة.
       المديرة مستثناة (بتدخل عادي) والقفل بيتصفّر مع دخولها. */
    const isManager = !!(hit && hit.role === 'manager');
    if (nurFails(nkey) >= NUR_MAX && !isManager) return res.status(429).json({ error: 'locked', why: 'nursery_locked' });
    if (!hit) { nurFail(nkey); return res.status(401).json({ error: 'bad_credentials', why: 'bad_pin' }); }
    if (isManager) pinClear(nkey);
    return res.json({
      token: sign({ sub: hit.user_id, role: hit.role, nursery: hit.nursery_id, staff: hit.id, class: hit.class_id || null, name: hit.name || '', perms: hit.permissions || {} }),
      role: hit.role, name: hit.name || '', staff_id: hit.id, class_id: hit.class_id || null, nursery: hit.nursery_id, perms: hit.permissions || {}
    });
  });

  app.get('/api/staff', auth, requireRole('manager', 'teacher'), async (req, res) => {
    let rows = await store.staffOfNursery(req.me.nursery);
    /* المعلمة بتشوف ستاف قاعتها بس — مش كل الحضانة */
    if (req.me.role === 'teacher') rows = rows.filter(s => s.class_id === req.me.class);
    /* معلمات اتضافوا قبل ميزة الكود: نولّد لهم كود مرة واحدة ويثبت */
    for (const s of rows) {
      if (s.role === 'teacher' && !s.login_code) {
        for (let i = 0; i < 8; i++) {
          const cand = newLoginCode();
          if (!(await store.staffByLoginCode(cand))) { s.login_code = cand; await store.staffSetLoginCode(s.id, cand); break; }
        }
      }
    }
    const isMgr = req.me.role === 'manager';
    return res.json({
      staff: rows.map(s => ({ id: s.id, user_id: s.user_id, role: s.role, class_id: s.class_id || null,
        name: s.name || '', phone: s.phone || null,
        /* كود الدخول = كلمة سر المعلمة عمليًا. المديرة بس تشوفه — قبل كده المعلمة كانت
           تقرا كود زميلتها من الـAPI وتدخل مكانها. */
        login_code: isMgr ? (s.login_code || null) : null,
        has_pin: !!s.pin_hash, permissions: s.permissions || {} }))
    });
  });

  /* المديرة تحدد PIN ٦ أرقام لعضو ستاف في حضانتها */
  app.post('/api/staff/:id/pin', auth, requireRole('manager'), async (req, res) => {
    const pin = String((req.body || {}).pin || '').trim();
    if (!/^\d{6}$/.test(pin)) return res.status(400).json({ error: 'bad_pin', why: 'six_digits' });
    if (weakPin(pin)) return res.status(400).json({ error: 'bad_pin', why: 'weak_pin' });
    const s = await store.staffById(req.params.id);
    if (!s) return res.status(404).json({ error: 'not_found' });
    if (s.nursery_id !== req.me.nursery) return forbidden(res, 'other_nursery');
    const p = hashPassword(pin);
    await store.setStaffPin(s.id, p.salt + ':' + p.hash);
    return res.json({ ok: true, staff: s.id });
  });

  /* المديرة تضيف معلمة/مديرة جديدة: عضوية ستاف + PIN ٦ أرقام في خطوة واحدة.
     المدرسين مش عندهم إيميل، فبنعمل مستخدم داخلي بإيميل مولّد (مش بيتعرض ولا بيتستخدم). */
  app.post('/api/staff', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    const name = String(b.name || '').trim();
    if (!name || name.length > 60) return res.status(400).json({ error: 'bad_name' });
    const role = b.role === 'manager' ? 'manager' : 'teacher';
    const pin = String(b.pin || '').trim();
    if (!/^\d{6}$/.test(pin)) return res.status(400).json({ error: 'bad_pin', why: 'six_digits' });
    if (weakPin(pin)) return res.status(400).json({ error: 'bad_pin', why: 'weak_pin' });
    let classId = null;
    if (role === 'teacher') {
      const cls = (await store.classes(req.me.nursery)).find(c => c.id === b.class_id);
      if (!cls) return res.status(400).json({ error: 'bad_class' });
      classId = cls.id;
    }
    const user = await store.createUser({
      email: 'staff-' + crypto.randomUUID() + '@nursery.local',
      password: crypto.randomUUID(),
      name
    });
    const phone = b.phone ? String(b.phone).trim() : null;
    /* كود دخول قصير فريد للمعلمة */
    let loginCode = null;
    if (role === 'teacher') {
      for (let i = 0; i < 8; i++) {
        const cand = newLoginCode();
        if (!(await store.staffByLoginCode(cand))) { loginCode = cand; break; }
      }
      if (!loginCode) loginCode = newLoginCode() + crypto.randomInt(10);
    }
    const row = await store.addStaff({ user_id: user.id, nursery_id: req.me.nursery, role, class_id: classId, name, phone, login_code: loginCode });
    /* لو المديرة بعتت صلاحيات مع الإنشاء، بنخزّن القيم صريحة (true/false) */
    if (b.permissions && typeof b.permissions === 'object' && role === 'teacher') {
      await store.setStaffPerms(row.id, {
        add_lessons: b.permissions.add_lessons === true,
        assign: b.permissions.assign === true
      });
    }
    const p = hashPassword(pin);
    await store.setStaffPin(row.id, p.salt + ':' + p.hash);
    return res.status(201).json({ staff: { id: row.id, role: row.role, class_id: row.class_id || null, name: row.name || '', phone: row.phone || null, login_code: row.login_code || null, has_pin: true } });
  });

  /* المديرة تحدد صلاحيات المعلمة */
  app.patch('/api/staff/:id/permissions', auth, requireRole('manager'), async (req, res) => {
    const row = await store.staffById(req.params.id);
    if (!row || row.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (row.role !== 'teacher') return res.status(400).json({ error: 'not_teacher' });
    const b = req.body || {};
    /* بنخزّن القيمة صريحة (true/false) — لو خزّنا المفاتيح الـtrue بس، سحب الصلاحية
       بيبقى {} والـbackfill بيرجّعها تاني، فالمديرة ماتقدرش تمنع حد. */
    const perms = {};
    perms.add_lessons = b.add_lessons === true;
    perms.assign = b.assign === true;
    const out = await store.setStaffPerms(row.id, perms);
    return res.json({ staff: { id: out.id, permissions: out.permissions || {} } });
  });

  app.delete('/api/staff/:id', auth, requireRole('manager'), async (req, res) => {
    const row = await store.staffById(req.params.id);
    if (!row || row.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (row.user_id === req.me.sub) return forbidden(res, 'self');
    await store.removeStaff(row.id);
    return res.json({ ok: true });
  });

  app.get('/api/me', auth, (req, res) => res.json({ me: req.me }));

  /* تغيير الرمز بنفسه: الرمز القديم + الجديد (٦ أرقام) — مديرة أو معلمة */
  app.post('/api/me/pin', auth, async (req, res) => {
    const b = req.body || {};
    const oldPin = String(b.old_pin || '').trim();
    const newPin = String(b.new_pin || '').trim();
    if (!/^\d{6}$/.test(newPin)) return res.status(400).json({ error: 'bad_pin', why: 'six_digits' });
    const rows = await store.staffOf(req.me.sub);
    const staff = rows.find(s => s.nursery_id === req.me.nursery);
    if (!staff) return forbidden(res, 'no_staff');
    if (staff.pin_hash) {
      if (!/^\d{6}$/.test(oldPin)) return res.status(401).json({ error: 'bad_old_pin' });
      const parts = String(staff.pin_hash).split(':');
      let ok = false;
      try { ok = checkPassword(oldPin, parts[0], parts[1]); } catch (e) { ok = false; }
      if (!ok) return res.status(401).json({ error: 'bad_old_pin' });
    }
    const p = hashPassword(newPin);
    await store.setStaffPin(staff.id, p.salt + ':' + p.hash);
    return res.json({ ok: true });
  });

  /* ---------- القاعات ---------- */
  async function decorateClasses(rows, nurseryId) {
    const staff = (await store.staffOfNursery(nurseryId)).filter(x => x.role === 'teacher');
    const legacy = await store.teachers(nurseryId);
    const teachers = staff.length ? staff : legacy;
    const out = [];
    for (const c of rows) {
      const kids = await store.childrenOfClass(c.id);
      const mine = teachers.filter(t => t.class_id === c.id);
      out.push({ id: c.id, name: c.name, level: c.level, children_count: kids.length,
        teachers_count: mine.length, teacher: (mine[0] || {}).name || '' });
    }
    return out;
  }

  app.get('/api/classes', auth, async (req, res) => {
    const all = await store.classes(req.me.nursery);
    if (req.me.role === 'manager') return res.json({ classes: await decorateClasses(all, req.me.nursery) });
    if (req.me.role === 'teacher') return res.json({ classes: await decorateClasses(all.filter(c => c.id === req.me.class), req.me.nursery) });
    return forbidden(res);
  });

  /* تعديل/حذف قاعة — المديرة بس */
  app.patch('/api/classes/:id', auth, requireRole('manager'), async (req, res) => {
    const c = (await store.classes(req.me.nursery)).find(x => x.id === req.params.id);
    if (!c) return res.status(404).json({ error: 'not_found' });
    const b = req.body || {};
    if (b.name != null && !String(b.name).trim()) return res.status(400).json({ error: 'bad_name' });
    if (b.level != null && !['pre', 'kg1', 'kg2'].includes(b.level)) return res.status(400).json({ error: 'bad_level' });
    if (b.name != null && (await store.classes(req.me.nursery)).some(x => x.id !== c.id && x.name === String(b.name))) {
      return res.status(409).json({ error: 'duplicate_name' });
    }
    const row = await store.updateClass(c.id, b);
    return res.json({ class: row });
  });

  app.delete('/api/classes/:id', auth, requireRole('manager'), async (req, res) => {
    const c = (await store.classes(req.me.nursery)).find(x => x.id === req.params.id);
    if (!c) return res.status(404).json({ error: 'not_found' });
    await store.deleteClass(c.id);
    return res.json({ ok: true });
  });

  /* القاعة بالتفصيل — معلمة على قاعة تانية = 403 */
  app.get('/api/classes/:id', auth, async (req, res) => {
    const c = (await store.classes(req.me.nursery)).find(x => x.id === req.params.id);
    if (!c) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && req.me.class !== c.id) return forbidden(res, 'other_class');
    if (req.me.role === 'parent') return forbidden(res, 'parent_no_class');
    return res.json({ class: c, children: await store.childrenOfClass(c.id) });
  });

  app.post('/api/classes', auth, requireRole('manager'), async (req, res) => {
    const { name, level } = req.body || {};
    if (!name || String(name).length > 40) return res.status(400).json({ error: 'bad_name' });
    try {
      const c = await store.createClass({ nursery_id: req.me.nursery, name: String(name), level });
      return res.status(201).json({ class: c });
    } catch (e) {
      if (e && (e.code === 'DUP' || e.code === '23505')) return res.status(409).json({ error: 'duplicate_name' });
      throw e;
    }
  });

  /* ---------- الأطفال ---------- */
  app.post('/api/children', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const { class_id, name, level } = req.body || {};
    if (req.me.role === 'teacher' && class_id !== req.me.class) return forbidden(res, 'other_class');
    if (!name || String(name).length > 40) return res.status(400).json({ error: 'bad_name' });
    const c = await store.createChild({ nursery_id: req.me.nursery, class_id, name: String(name), level });
    return res.status(201).json({ child: c });
  });

  /* قايمة أطفال الحضانة مرة واحدة — المديرة: الكل · المعلمة: قاعتها بس.
     الشاشة اللي بتدير المستخدمين والأكواد بتحتاج القايمة كلها في نداء واحد. */
  app.get('/api/children', auth, requireRole('manager', 'teacher'), async (req, res) => {
    let rows = await store.children(req.me.nursery);
    if (req.me.role === 'teacher') rows = rows.filter(c => c.class_id === req.me.class);
    if (req.query.class_id) rows = rows.filter(c => c.class_id === req.query.class_id);
    const cls = await store.classes(req.me.nursery);
    const byId = {};
    cls.forEach(c => { byId[c.id] = c; });
    return res.json({
      children: rows.map(c => ({ id: c.id, name: c.name, level: c.level, class_id: c.class_id || null,
        class_name: (byId[c.class_id] || {}).name || '', code: c.code || null }))
    });
  });

  app.get('/api/children/:id', auth, async (req, res) => {
    const c = await store.child(req.params.id);
    if (!c || c.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && c.class_id !== req.me.class) return forbidden(res, 'other_class');
    if (req.me.role === 'parent' && c.id !== req.me.child) return forbidden(res, 'other_child');
    return res.json({ child: c, results: await store.results({ child_id: c.id }) });
  });

  app.patch('/api/children/:id', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const c = await store.child(req.params.id);
    if (!c || c.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && c.class_id !== req.me.class) return forbidden(res, 'other_class');
    const b = req.body || {};
    if (b.class_id != null) {
      if (req.me.role === 'teacher' && b.class_id !== req.me.class) return forbidden(res, 'other_class');
      const cls = (await store.classes(req.me.nursery)).find(x => x.id === b.class_id);
      if (!cls) return res.status(400).json({ error: 'bad_class' });
    }
    if (b.name != null && !String(b.name).trim()) return res.status(400).json({ error: 'bad_name' });
    const row = await store.updateChild(c.id, b);
    return res.json({ child: row });
  });

  /* حذف طفل: المديرة بس — المعلمة ما بتحذفش أطفال */
  app.delete('/api/children/:id', auth, requireRole('manager'), async (req, res) => {
    const c = await store.child(req.params.id);
    if (!c || c.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && c.class_id !== req.me.class) return forbidden(res, 'other_class');
    await store.deleteChild(c.id);
    return res.json({ ok: true });
  });

  /* ---------- بيانات الحضانة ---------- */
  app.get('/api/nursery', auth, async (req, res) => {
    const n = await store.nursery(req.me.nursery);
    if (!n) return res.status(404).json({ error: 'not_found' });
    return res.json({ nursery: { id: n.id, name: n.name, code: n.code,
      logo_url: n.logo_url || null,
      vacation_from: n.vacation_from || null, vacation_to: n.vacation_to || null,
      allow_higher_level: !!n.allow_higher_level, on_vacation: onVacation(n) } });
  });

  app.patch('/api/nursery', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (b.name != null && !String(b.name).trim()) return res.status(400).json({ error: 'bad_name' });
    for (const k of ['vacation_from', 'vacation_to']) {
      if (b[k] != null && b[k] !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(String(b[k]))) return res.status(400).json({ error: 'bad_date', field: k });
    }
    if (b.vacation_from && b.vacation_to && String(b.vacation_to) < String(b.vacation_from)) return res.status(400).json({ error: 'bad_range' });
    if (b.code != null && !/^[A-Za-z0-9-]{4,40}$/.test(String(b.code))) return res.status(400).json({ error: 'bad_code' });
    if (b.code != null) {
      const other = await store.nurseryByCode(String(b.code).toUpperCase());
      if (other && other.id !== req.me.nursery) return res.status(409).json({ error: 'duplicate_code' });
    }
    /* لوجو الحضانة: data URL لصورة شفافة، حد أقصى ٥١٢KB بعد فك الترميز */
    if (b.logo_url != null && b.logo_url !== '') {
      const u = String(b.logo_url);
      const m = /^data:image\/(png|jpeg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/.exec(u);
      if (!m) return res.status(400).json({ error: 'bad_logo' });
      const bytes = Math.floor(m[2].length * 3 / 4);
      if (bytes > 512 * 1024) return res.status(413).json({ error: 'logo_too_big', max: 524288, got: bytes });
    }
    const n = await store.updateNursery(req.me.nursery, b);
    return res.json({ nursery: { id: n.id, name: n.name, code: n.code,
      logo_url: n.logo_url || null,
      vacation_from: n.vacation_from || null, vacation_to: n.vacation_to || null,
      allow_higher_level: !!n.allow_higher_level, on_vacation: onVacation(n) } });
  });

  /* ---------- المعلمات ---------- */
  app.get('/api/teachers', auth, async (req, res) => {
    if (req.me.role === 'parent') return forbidden(res);
    const classId = req.me.role === 'teacher' ? req.me.class : (req.query.class_id || null);
    return res.json({ teachers: await store.teachers(req.me.nursery, classId) });
  });

  app.post('/api/teachers', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (!b.name || !String(b.name).trim()) return res.status(400).json({ error: 'bad_name' });
    const cls = (await store.classes(req.me.nursery)).find(c => c.id === b.class_id);
    if (!cls) return res.status(400).json({ error: 'bad_class' });
    const t = await store.addTeacher({ nursery_id: req.me.nursery, class_id: cls.id, name: String(b.name).trim(), phone: b.phone ? String(b.phone) : null });
    return res.status(201).json({ teacher: t });
  });

  app.delete('/api/teachers/:id', auth, requireRole('manager'), async (req, res) => {
    const t = await store.teacherById(req.params.id);
    if (!t || t.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    await store.removeTeacher(t.id);
    return res.json({ ok: true });
  });

  /* ---------- خطة الدروس ---------- */
  app.get('/api/plan', auth, async (req, res) => {
    if (req.me.role === 'parent') return forbidden(res);
    const items = await store.plan(req.me.nursery, { level: req.query.level, subject: req.query.subject });
    return res.json({ items });
  });

  app.put('/api/plan', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (!b.level || !b.subject || !b.book || typeof b.idx !== 'number') return res.status(400).json({ error: 'bad_item' });
    const row = await store.upsertPlanItem({
      nursery_id: req.me.nursery, level: b.level, subject: b.subject, book: b.book,
      idx: b.idx, title: b.title, position: b.position || 0, hidden: !!b.hidden
    });
    return res.json({ item: row });
  });

  /* ---------- الدروس (المرحلة أ): المنهج كبيانات في السيرفر ---------- */
  const LEVELS = ['pre', 'kg1', 'kg2'];

  /* مستوى المستخدم: المديرة كل المستويات · المعلمة مستوى قاعتها · ولي الأمر مستوى ولاده */
  async function levelScope(me) {
    if (me.role === 'manager') return null;
    if (me.role === 'teacher') {
      const c = (await store.classes(me.nursery)).find(x => x.id === me.class);
      return c ? c.level : null;
    }
    if (me.role === 'parent') {
      const ch = await store.child(me.child);
      return ch ? ch.level : null;
    }
    return null;
  }

  function lessonError(b) {
    if (!b || typeof b !== 'object') return 'body';
    if (!LEVELS.includes(b.level)) return 'level';
    if (!b.subject || typeof b.subject !== 'string') return 'subject';
    if (!b.book || typeof b.book !== 'string') return 'book';
    if (!Number.isInteger(b.idx) || b.idx < 0) return 'idx';
    if (b.title != null && typeof b.title !== 'string') return 'title';
    if (b.video_url != null && String(b.video_url).trim() !== '' && !/^https?:\/\//i.test(String(b.video_url))) return 'video_url';
    if (b.body != null) {
      if (typeof b.body !== 'object' || Array.isArray(b.body)) return 'body_obj';
      const qs = b.body.questions;
      if (qs != null) {
        if (!Array.isArray(qs)) return 'questions';
        for (const q of qs) {
          if (!q || typeof q.prompt !== 'string' || !String(q.prompt).trim()) return 'question_prompt';
          const t = q.type || 'choice';
          if (t === 'match') {
            if (!(Array.isArray(q.pairs) && q.pairs.length >= 2)) return 'match_pairs';
            for (const pr of q.pairs) {
              if (!pr || !String(pr.left || '').trim() || !String(pr.right || '').trim()) return 'match_pair_shape';
            }
          } else if (t === 'order') {
            if (!(Array.isArray(q.answer) && q.answer.length >= 2)) return 'order_answer';
            if (!(Array.isArray(q.options) && q.options.length >= 2)) return 'order_options';
          } else {
            if (!(Array.isArray(q.options) && q.options.length >= 2)) return 'choice_options';
            if (q.answer == null || String(q.answer).trim() === '') return 'question_answer';
            /* الإجابة لازم تكون واحدة من الخيارات — نفس قاعدة المحتوى */
            if (!q.options.map(String).includes(String(q.answer))) return 'answer_not_in_options';
          }
        }
      }
    }
    return null;
  }

  /* دمج: الأساسي الأول وبعدين صف الحضانة يغلب اللي بنفس المفتاح */
  function mergeLessons(rows) {
    const key = l => [l.level, l.subject, l.book, l.idx].join('|');
    const map = new Map();
    rows.filter(l => !l.nursery_id).forEach(l => map.set(key(l), l));
    rows.filter(l => l.nursery_id).forEach(l => map.set(key(l), l));
    return Array.from(map.values()).sort((a, b) =>
      String(a.level).localeCompare(String(b.level)) ||
      String(a.subject).localeCompare(String(b.subject)) ||
      String(a.book).localeCompare(String(b.book)) ||
      (a.idx - b.idx));
  }

  app.get('/api/lessons', auth, async (req, res) => {
    const scope = await levelScope(req.me);
    if (!scope && req.me.role !== 'manager') return forbidden(res, 'no_level');
    const filter = { level: scope || req.query.level || null, subject: req.query.subject || null, book: req.query.book || null };
    let rows = mergeLessons(await store.lessons(req.me.nursery, filter));
    const q = String(req.query.q || '').trim();
    if (q) {
      const needle = q.toLowerCase();
      rows = rows.filter(l => String(l.title || '').toLowerCase().includes(needle) ||
        String(l.subject || '').toLowerCase().includes(needle));
    }
    if (req.me.role !== 'manager' && req.query.include_hidden !== '1') rows = rows.filter(l => !l.hidden);
    return res.json({
      lessons: rows.map(l => ({
        id: l.id, level: l.level, subject: l.subject, book: l.book, idx: l.idx,
        title: l.title || '', hidden: !!l.hidden, position: l.position || 0,
        video_url: l.video_url || null, activity: l.activity || 'read',
        mine: !!l.nursery_id, questions: (l.body && l.body.questions || []).length
      }))
    });
  });

  app.get('/api/lessons/:id', auth, async (req, res) => {
    const l = await store.lesson(req.params.id);
    if (!l) return res.status(404).json({ error: 'not_found' });
    const isGlobal = !l.nursery_id;
    if (!isGlobal && l.nursery_id !== req.me.nursery) return forbidden(res, 'other_nursery');
    const scope = await levelScope(req.me);
    if (scope && l.level !== scope) return forbidden(res, 'other_level');
    if (req.me.role !== 'manager' && l.hidden) return res.status(404).json({ error: 'not_found' });
    return res.json({
      lesson: { id: l.id, level: l.level, subject: l.subject, book: l.book, idx: l.idx,
        title: l.title || '', hidden: !!l.hidden, position: l.position || 0,
        video_url: l.video_url || null, activity: l.activity || 'read',
        mine: !isGlobal, body: l.body || {} }
    });
  });

  app.post('/api/lessons', auth, requireRole('manager', 'teacher'), requirePerm('add_lessons'), async (req, res) => {
    const b = req.body || {};
    const bad = lessonError(b);
    if (bad) return res.status(400).json({ error: 'bad_lesson', why: bad });
    /* المعلمة بتنزّل لمستوى قاعتها بس */
    if (req.me.role === 'teacher') {
      const sc = await levelScope(req.me);
      if (!sc || b.level !== sc) return forbidden(res, 'other_level');
    }
    const row = await store.addLesson({
      nursery_id: req.me.nursery, level: b.level, subject: String(b.subject).trim(),
      book: String(b.book).trim(), idx: b.idx, title: b.title || '',
      body: b.body || {}, hidden: !!b.hidden, position: b.position || 0,
      activity: ['read', 'quiz', 'game'].includes(b.activity) ? b.activity : 'read',
      video_url: b.video_url ? String(b.video_url).trim() : null
    });
    return res.status(201).json({ lesson: row });
  });

  /* مدى دروس: من idx لـ idx بنفس الإعدادات → صف لكل درس في المدى */
  app.post('/api/lessons/bulk', auth, requireRole('manager', 'teacher'), requirePerm('add_lessons'), async (req, res) => {
    const b = req.body || {};
    const from = Number(b.from_idx), to = Number(b.to_idx);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from || (to - from) > 60) {
      return res.status(400).json({ error: 'bad_range' });
    }
    if (!LEVELS.includes(b.level) || !b.subject || !b.book) return res.status(400).json({ error: 'bad_lesson', why: 'level' });
    if (req.me.role === 'teacher') {
      const sc = await levelScope(req.me);
      if (!sc || b.level !== sc) return forbidden(res, 'other_level');
    }
    const activity = ['read', 'quiz', 'game'].includes(b.activity) ? b.activity : 'read';
    const made = [];
    for (let i = from; i <= to; i++) {
      const title = String(b.title || '').trim() ? String(b.title).trim() + ' — ' + arNum(i - from + 1) : (String(b.subject) + ' · درس ' + arNum(i + 1));
      made.push(await store.addLesson({
        nursery_id: req.me.nursery, level: b.level, subject: String(b.subject).trim(), book: String(b.book).trim(),
        idx: i, title: title, body: { questions: [] }, hidden: false, position: i, activity: activity,
        video_url: b.video_url ? String(b.video_url).trim() : null
      }));
    }
    return res.status(201).json({ created: made.length, lessons: made.map(l => ({ id: l.id, idx: l.idx, title: l.title, activity: l.activity })) });
  });

  app.patch('/api/lessons/:id', auth, requireRole('manager', 'teacher'), requirePerm('add_lessons'), async (req, res) => {
    const l = await store.lesson(req.params.id);
    if (!l) return res.status(404).json({ error: 'not_found' });
    if (!l.nursery_id) return forbidden(res, 'global_lesson');
    if (l.nursery_id !== req.me.nursery) return forbidden(res, 'other_nursery');
    const b = req.body || {};
    const patch = {};
    if (b.title != null) patch.title = String(b.title);
    if (b.video_url != null) {
      var vu = String(b.video_url).trim();
      if (vu && !/^https?:\/\//i.test(vu)) return res.status(400).json({ error: 'bad_lesson', why: 'video_url' });
      patch.video_url = vu || null;
    }
    if (b.hidden != null) patch.hidden = !!b.hidden;
    if (b.activity != null) {
      if (!['read', 'quiz', 'game'].includes(b.activity)) return res.status(400).json({ error: 'bad_lesson', why: 'activity' });
      patch.activity = b.activity;
    }
    if (b.idx != null) {
      if (!Number.isInteger(b.idx) || b.idx < 0) return res.status(400).json({ error: 'bad_lesson', why: 'idx' });
      patch.idx = b.idx;
    }
    if (b.position != null) patch.position = +b.position || 0;
    if (b.body != null) {
      const bad = lessonError({ level: l.level, subject: l.subject, book: l.book, idx: l.idx, body: b.body });
      if (bad) return res.status(400).json({ error: 'bad_lesson', why: bad });
      patch.body = b.body;
    }
    if (b.subject != null) {
      if (!String(b.subject).trim()) return res.status(400).json({ error: 'bad_lesson', why: 'subject' });
      patch.subject = String(b.subject).trim();
    }
    if (b.book != null) {
      if (!String(b.book).trim()) return res.status(400).json({ error: 'bad_lesson', why: 'book' });
      patch.book = String(b.book).trim();
    }
    const row = await store.updateLesson(l.id, patch);
    return res.json({ lesson: row });
  });

  app.delete('/api/lessons/:id', auth, requireRole('manager', 'teacher'), requirePerm('add_lessons'), async (req, res) => {
    const l = await store.lesson(req.params.id);
    if (!l) return res.status(404).json({ error: 'not_found' });
    if (!l.nursery_id) return forbidden(res, 'global_lesson');
    if (l.nursery_id !== req.me.nursery) return forbidden(res, 'other_nursery');
    await store.deleteLesson(l.id);
    return res.json({ ok: true });
  });

  /* ---------- الواجبات ---------- */
  app.post('/api/assignments', auth, requireRole('manager', 'teacher'), requirePerm('assign'), async (req, res) => {
    const b = req.body || {};
    const cls = (await store.classes(req.me.nursery)).find(c => c.id === b.class_id);
    if (!cls) return res.status(400).json({ error: 'bad_class' });
    if (req.me.role === 'teacher' && cls.id !== req.me.class) return forbidden(res, 'other_class');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.due_date || ''))) return res.status(400).json({ error: 'bad_due' });
    const lesson = await store.lesson(b.lesson_id);
    if (!lesson) return res.status(404).json({ error: 'no_lesson' });
    if (lesson.nursery_id && lesson.nursery_id !== req.me.nursery) return forbidden(res, 'other_nursery');
    const activity = ['read', 'quiz', 'game'].includes(b.activity) ? b.activity
      : (['read', 'quiz', 'game'].includes(lesson.activity) ? lesson.activity : 'read');
    const row = await store.addAssignment({
      nursery_id: req.me.nursery, lesson_id: lesson.id, class_id: cls.id,
      due_date: String(b.due_date), created_by: req.me.sub, activity: activity
    });
    return res.status(201).json({ assignment: row });
  });

  app.get('/api/assignments', auth, async (req, res) => {
    if (req.me.role === 'parent') {
      const ch = await store.child(req.me.child);
      if (!ch) return res.status(404).json({ error: 'not_found' });
      return res.json({ assignments: await store.assignments(req.me.nursery, { class_id: ch.class_id }) });
    }
    const classId = req.me.role === 'teacher' ? req.me.class : (req.query.class_id || null);
    return res.json({ assignments: await store.assignments(req.me.nursery, {
      class_id: classId, from: req.query.from || null, to: req.query.to || null
    }) });
  });

  app.delete('/api/assignments/:id', auth, requireRole('manager', 'teacher'), requirePerm('assign'), async (req, res) => {
    const a = await store.assignment(req.params.id);
    if (!a || a.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && a.class_id !== req.me.class) return forbidden(res, 'other_class');
    await store.deleteAssignment(a.id);
    return res.json({ ok: true });
  });

  /* مين خلّص ومين لأ — للمديرة والمعلمة على قاعتها */
  app.get('/api/assignments/:id/done', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const a = await store.assignment(req.params.id);
    if (!a || a.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && a.class_id !== req.me.class) return forbidden(res, 'other_class');
    const kids = await store.childrenOfClass(a.class_id);
    const done = await store.doneOf([a.id]);
    const doneIds = done.map(d => d.child_id);
    return res.json({
      assignment: a,
      children: kids.map(k => {
        const d = done.filter(x => x.child_id === k.id)[0];
        return { id: k.id, name: k.name, done: !!d, score: d ? (d.score == null ? null : d.score) : null,
          total: d ? (d.total == null ? null : d.total) : null };
      })
    });
  });

  /* الرئيسية عند الطفل: واجبات النهاردة بعناوينها + اللي خلص — بتوكن كود الطفل */
  /* إنجاز درس: مرة واحدة لكل (طفل، درس). مفيش تغيير في أي endpoint موجود. */
  app.post('/api/kid/lesson-done', auth, requireRole('parent'), async (req, res) => {
    const lessonId = String((req.body || {}).lesson_id || '').trim();
    if (!lessonId) return res.status(400).json({ error: 'bad_lesson' });
    const childId = req.me.child;
    if (!childId) return res.status(400).json({ error: 'no_child' });
    const out = await store.markLessonDone(childId, lessonId);
    const all = await store.lessonsDone(childId);
    return res.json({ done: true, already: !!out.already, stars: all.length });
  });

  /* تقدّم الطفل لصاحبه — نفس بيانات /api/children/:id/progress بس من غير id:
     الطفل داخل بتوكنه، فبنستخدم req.me.child. */
  /* ---------- الحضور اليومي ----------
     «مفيش صف» = اليوم مش مسجّل — بيتعرض «—» مش غياب. الحفظ بزرار واحد بس.
     المعلمة تعدّل النهاردة بس (بتوقيت القاهرة) وقاعتها بس؛ المديرة أي يوم وأي قاعة. */
  const cairoDay = (d) => new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(d || new Date());
  const ATT_STATES = ['present', 'absent', 'late'];

  async function attClass(req, res) {
    const classId = String(req.query.class_id || (req.me.role === 'teacher' ? req.me.class : '') || '');
    const cls = (await store.classes(req.me.nursery)).find(c => c.id === classId);
    if (!cls) { res.status(400).json({ error: 'bad_class' }); return null; }
    if (req.me.role === 'teacher' && cls.id !== req.me.class) { forbidden(res, 'other_class'); return null; }
    return cls;
  }

  app.get('/api/attendance', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const cls = await attClass(req, res);
    if (!cls) return;
    const today = cairoDay();
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.day || '')) ? String(req.query.day) : today;
    const kids = (await store.children(req.me.nursery)).filter(c => c.class_id === cls.id);
    const rows = (await store.attendanceDay(cls.id, day)) || [];
    const by = {};
    rows.forEach(r => { by[r.child_id] = r.state; });
    return res.json({
      day, today, class_id: cls.id, class_name: cls.name,
      /* المعلمة تعدّل النهاردة بس — الواجهة تستخدم دي بدل ما تخمّن */
      editable: (req.me.role === 'manager') || (day === today),
      children: kids.map(c => ({ id: c.id, name: c.name, code: c.code, level: c.level, state: by[c.id] || null }))
    });
  });

  app.put('/api/attendance', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const b = req.body || {};
    const cls = (await store.classes(req.me.nursery)).find(c => c.id === String(b.class_id || ''));
    if (!cls) return res.status(400).json({ error: 'bad_class' });
    if (req.me.role === 'teacher' && cls.id !== req.me.class) return forbidden(res, 'other_class');
    const today = cairoDay();
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(b.day || '')) ? String(b.day) : today;
    if (req.me.role === 'teacher' && day !== today) return forbidden(res, 'att_day_closed');
    const items = Array.isArray(b.items) ? b.items : [];
    const kids = (await store.children(req.me.nursery)).filter(c => c.class_id === cls.id).map(c => c.id);
    const clean = [];
    for (const it of items) {
      if (!it || kids.indexOf(String(it.child_id)) < 0) return res.status(400).json({ error: 'bad_child' });
      if (ATT_STATES.indexOf(String(it.state)) < 0) return res.status(400).json({ error: 'bad_state' });
      clean.push({ child_id: String(it.child_id), state: String(it.state) });
    }
    if (!clean.length) return res.status(400).json({ error: 'empty' });
    const saved = await store.setAttendance(clean, day, req.me.staff || null);
    return res.json({ ok: true, day, saved: (saved || []).length });
  });

  app.get('/api/attendance/month', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const cls = await attClass(req, res);
    if (!cls) return;
    const m = /^(\d{4})-(\d{2})$/.exec(String(req.query.month || ''));
    const month = m ? (m[1] + '-' + m[2]) : cairoDay().slice(0, 7);
    const from = month + '-01';
    const last = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
    const to = month + '-' + String(last).padStart(2, '0');
    const rows = (await store.attendanceMonth(cls.id, from, to)) || [];
    const kids = (await store.children(req.me.nursery)).filter(c => c.class_id === cls.id);
    const tally = {};
    kids.forEach(k => { tally[k.id] = { present: 0, absent: 0, late: 0 }; });
    rows.forEach(r => { if (tally[r.child_id] && tally[r.child_id][r.state] != null) tally[r.child_id][r.state]++; });
    return res.json({
      month, from, to, class_id: cls.id, class_name: cls.name,
      children: kids.map(k => ({
        id: k.id, name: k.name,
        present: tally[k.id].present, absent: tally[k.id].absent, late: tally[k.id].late,
        /* الأيام اللي محدش سجّلها = «—» مش غياب */
        recorded: tally[k.id].present + tally[k.id].absent + tally[k.id].late
      }))
    });
  });

  app.get('/api/kid/progress', auth, requireRole('parent'), async (req, res) => {
    const c = await store.child(req.me.child);
    if (!c) return res.status(404).json({ error: 'not_found' });
    const done = (await store.lessonsDone(c.id)) || [];
    const results = (await store.results({ child_id: c.id })) || [];
    const asg = (await store.assignments(req.me.nursery, { class_id: c.class_id })) || [];
    const doneRows = asg.length ? ((await store.doneOf(asg.map(a => a.id))) || []) : [];
    const mine = doneRows.filter(d => d.child_id === c.id);
    return res.json({
      child: { id: c.id, name: c.name, level: c.level },
      stars: done.length,
      lessons_recorded: done.length > 0,
      lessons: done.slice(0, 5).map(d => ({ lesson_id: d.lesson_id, done_at: d.done_at })),
      results: results.slice(0, 5).map(r => ({ subject: r.subject, kind: r.kind, score: r.score, total: r.total, at: r.at })),
      assignments: { total: asg.length, done: mine.length }
    });
  });

  app.get('/api/kid/home', auth, requireRole('parent'), async (req, res) => {
    const ch = await store.child(req.me.child);
    if (!ch) return res.status(404).json({ error: 'not_found' });
    const today = new Date().toISOString().slice(0, 10);
    const asg = await store.assignments(req.me.nursery, { class_id: ch.class_id, to: today });
    const all = await store.lessons(req.me.nursery, {});
    const byId = {};
    all.forEach(l => { byId[l.id] = l; });
    const done = await store.doneOf(asg.map(a => a.id));
    const shape = (a) => {
      const l = byId[a.lesson_id];
      /* إتمام كل طفل لوحده — قبل كده كان بياخد أول صف للواجب مهما كان الطفل */
      const d = done.filter(x => x.assignment_id === a.id && x.child_id === ch.id)[0];
      return { id: a.id, due_date: a.due_date, title: l.title || '', book: l.book, idx: l.idx,
        level: l.level, activity: a.activity || 'read', video_url: l.video_url || null,
        done: !!d, score: d && d.score != null ? d.score : null, total: d && d.total != null ? d.total : null };
    };
    /* واجبات مستوى الطفل بس — المستوى الأعلى ليه قايمة لوحده (higher) */
    const out = asg.filter(a => byId[a.lesson_id] && byId[a.lesson_id].level === ch.level).map(shape);
    /* الإجازة: شارة + لو مسموح، واجبات المستوى الأعلى تبان كمان */
    const nur = await store.nursery(req.me.nursery);
    const vac = { on: onVacation(nur), from: (nur && nur.vacation_from) || null, to: (nur && nur.vacation_to) || null,
      allow_higher_level: !!(nur && nur.allow_higher_level) };
    const NEXT = { pre: 'kg1', kg1: 'kg2', kg2: null };
    let higher = [];
    if (vac.on && vac.allow_higher_level && NEXT[ch.level]) {
      const hAsg = await store.assignments(req.me.nursery, { class_id: ch.class_id, to: today });
      higher = hAsg.filter(a => byId[a.lesson_id] && byId[a.lesson_id].level === NEXT[ch.level])
        .map(shape).map(x => Object.assign(x, { higher: true }));
    }
    /* واجب النهاردة اللي المديرة كتبته لقاعة الطفل — من نفس جدول homework */
    const hwItems = (await store.homework(req.me.nursery, today, ch.class_id))
      .filter(h => h && String(h.body || '').trim());
    return res.json({ child: { id: ch.id, name: ch.name, level: ch.level, class_id: ch.class_id },
      assignments: out, vacation: vac, higher_level: NEXT[ch.level] || null, higher: higher,
      homework: { day: today, items: hwItems.map(h => ({ subject: h.subject, body: h.body })) } });
  });

  /* الطفل يعلّم إنه خلّص — بتوكن ولي الأمر (كود الطفل) */
  app.post('/api/assignments/:id/done', auth, async (req, res) => {
    if (req.me.role !== 'parent') return forbidden(res, 'parent_only');
    const b = req.body || {};
    const a = await store.assignment(req.params.id);
    if (!a) return res.status(404).json({ error: 'not_found' });
    const ch = await store.child(req.me.child);
    if (!ch || ch.class_id !== a.class_id) return forbidden(res, 'other_class');
    const score = b.score == null ? null : Math.max(0, +b.score || 0);
    const total = b.total == null ? null : Math.max(0, +b.total || 0);
    const row = await store.markDone(a.id, ch.id, score, total);
    return res.json({ ok: true, done: { assignment_id: a.id, child_id: ch.id, score: row.score, total: row.total } });
  });

  /* ---------- محتوى عام للتطبيق (من غير بيانات شخصية) ---------- */
  app.get('/api/content', async (req, res) => {
    const code = String(req.query.code || '').trim().toUpperCase();
    const level = String(req.query.level || '').trim();
    if (!code || !LEVELS.includes(level)) return res.status(400).json({ error: 'bad_query' });
    const nursery = await store.nurseryByCode(code);
    if (!nursery) return res.status(404).json({ error: 'not_found' });
    const lessons = mergeLessons(await store.lessons(nursery.id, { level: level }))
      .filter(l => !l.hidden)
      .map(l => ({ level: l.level, subject: l.subject, book: l.book, idx: l.idx,
        title: l.title || '', video_url: l.video_url || null, activity: l.activity || 'read' }));
    const today = new Date().toISOString().slice(0, 10);
    const asg = await store.assignments(nursery.id, { to: today });
    const byId = {};
    (await store.lessons(nursery.id, {})).forEach(l => { byId[l.id] = l; });
    const assignments = asg.filter(a => byId[a.lesson_id] && byId[a.lesson_id].level === level)
      .map(a => ({ id: a.id, due_date: a.due_date, title: byId[a.lesson_id].title || '',
        book: byId[a.lesson_id].book, idx: byId[a.lesson_id].idx,
        activity: a.activity || 'read', video_url: byId[a.lesson_id].video_url || null }));
    return res.json({ nursery: { name: nursery.name, logo_url: nursery.logo_url || null }, level: level, lessons: lessons, assignments: assignments,
      vacation: { on: onVacation(nursery), from: nursery.vacation_from || null, to: nursery.vacation_to || null,
        allow_higher_level: !!nursery.allow_higher_level } });
  });

  /* ---------- النتائج ---------- */
  app.get('/api/results', auth, async (req, res) => {
    const f = {};
    if (req.me.role === 'parent') f.child_id = req.me.child;
    else if (req.me.role === 'teacher') f.class_id = req.me.class;
    else if (req.query.class_id) f.class_id = req.query.class_id;
    if (req.query.child_id) {
      if (req.me.role === 'parent' && req.query.child_id !== req.me.child) return forbidden(res, 'other_child');
      if (req.me.role === 'teacher') {
        const c = await store.child(req.query.child_id);
        if (!c || c.class_id !== req.me.class) return forbidden(res, 'other_class');
      }
      f.child_id = req.query.child_id;
    }
    return res.json({ results: await store.results(f) });
  });

  app.post('/api/results', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const b = req.body || {};
    const child = await store.child(b.child_id);
    if (!child) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && child.class_id !== req.me.class) return forbidden(res, 'other_class');
    if (!['ar', 'ma', 'en', 're'].includes(b.subject)) return res.status(400).json({ error: 'bad_subject' });
    const r = await store.addResult({
      nursery_id: req.me.nursery, class_id: child.class_id, child_id: child.id,
      subject: b.subject, kind: b.kind || 'exam', score: Math.max(0, +b.score || 0), total: Math.max(0, +b.total || 0)
    });
    return res.status(201).json({ result: r });
  });

  /* ---------- الواجب اليومي + رسالة الأهل ---------- */
  const SUBJ = { ar: 'لغة عربية', ma: 'حساب', en: 'لغة إنجليزية', re: 'تربية دينية إسلامية' };
  const SUBJ_ORDER = ['ar', 'ma', 'en', 're'];

  app.get('/api/homework', auth, async (req, res) => {
    const day = String(req.query.day || new Date().toISOString().slice(0, 10));
    if (req.me.role === 'parent') {
      const c = await store.child(req.me.child);
      if (!c) return res.status(404).json({ error: 'not_found' });
      return res.json({ day, items: await store.homework(req.me.nursery, day, c.class_id) });
    }
    if (req.me.role === 'teacher') return res.json({ day, items: await store.homework(req.me.nursery, day, req.me.class) });
    return res.json({ day, items: await store.homework(req.me.nursery, day, req.query.class_id || null) });
  });

  app.put('/api/homework', auth, requireRole('manager', 'teacher'), requirePerm('assign'), async (req, res) => {
    const b = req.body || {};
    const day = String(b.day || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return res.status(400).json({ error: 'bad_day' });
    if (!SUBJ_ORDER.includes(b.subject)) return res.status(400).json({ error: 'bad_subject' });
    const classId = b.class_id;
    if (req.me.role === 'teacher' && classId !== req.me.class) return forbidden(res, 'other_class');
    const cls = (await store.classes(req.me.nursery)).find(c => c.id === classId);
    if (!cls) return res.status(404).json({ error: 'no_class' });
    const row = await store.setHomework({
      nursery_id: req.me.nursery, class_id: classId, day, subject: b.subject,
      body: String(b.body || ''), book: b.book ? String(b.book) : null
    });
    /* إشعار لكل أطفال القاعة — الواجب الجديد نفسه */
    try {
      const push = require('./push');
      if (push.enabled()) {
        const kids = (await store.children(req.me.nursery)).filter(k => k.class_id === classId);
        const items = await store.homework(req.me.nursery, day, classId);
        const payload = {
          c: cls.name || '', d: day,
          i: items.map(h => ({ s: h.subject, b: h.book || '', x: 0 })).filter(x => x.b)
        };
        const b64 = Buffer.from(JSON.stringify(payload)).toString('base64')
          .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        for (const k of kids) {
          const subs = await store.pushSubs(k.id);
          for (const sb of subs) {
            const r = await push.send(sb, {
              title: 'واجب النهاردة',
              body: 'واجب جديد من الحضانة — اضغط تشوفه',
              url: './index.html#/hw/' + b64,
              tag: 'hw-' + day
            });
            if (r && r.gone) { try { await store.pushSubDel(sb.endpoint); } catch (e) {} }
          }
        }
      }
    } catch (e) { /* الإشعار ما يفشّلش حفظ الواجب */ }
    return res.json({ item: row });
  });

  /* ---------- إشعارات الواجب (Web Push) ---------- */
  app.post('/api/push/subscribe', async (req, res) => {
    const b = req.body || {};
    const code = String(b.kid || '').trim().toUpperCase();
    const sub = b.sub || null;
    if (!code || !sub || !sub.endpoint) return res.status(400).json({ error: 'bad_request' });
    const child = await store.childByCode(code);
    if (!child) return res.status(401).json({ error: 'bad_code' });
    await store.pushSubSave({
      child_id: child.id, nursery_id: child.nursery_id, endpoint: String(sub.endpoint),
      p256dh: (sub.keys && sub.keys.p256dh) || '', auth: (sub.keys && sub.keys.auth) || ''
    });
    return res.json({ ok: true });
  });

  app.post('/api/push/unsubscribe', async (req, res) => {
    const b = req.body || {};
    const code = String(b.kid || '').trim().toUpperCase();
    const ep = String(b.endpoint || '').trim();
    if (!code || !ep) return res.status(400).json({ error: 'bad_request' });
    const child = await store.childByCode(code);
    if (!child) return res.status(401).json({ error: 'bad_code' });
    /* مينفعش تمسح اشتراك مش بتاع الطفل اللي معاه كوده */
    const mine = (await store.pushSubs(child.id)).some(s => s.endpoint === ep);
    if (!mine) return forbidden(res, 'not_yours');
    await store.pushSubDel(ep);
    return res.json({ ok: true });
  });

  /* رسالة الأهل: نص جاهز للنسخ على واتساب — بيتولد من البيانات، مش مكتوب بالإيد */
  app.get('/api/homework/message', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const day = String(req.query.day || new Date().toISOString().slice(0, 10));
    const classes = (await store.classes(req.me.nursery))
      .filter(c => req.me.role === 'manager' || c.id === req.me.class)
      .sort((a, b) => String(a.name).localeCompare(String(b.name), 'en'));
    const items = await store.homework(req.me.nursery, day, req.me.role === 'teacher' ? req.me.class : null);
    const only = req.query.class_id || null;
    const parts = [];
    const HEAD = 'واجب يوم ' + day;
    parts.push(HEAD);
    classes.forEach(c => {
      if (only && c.id !== only) return;
      const mine = items.filter(h => h.class_id === c.id);
      if (!mine.length) return;
      parts.push('');
      parts.push('قاعة ' + c.name + ':');
      SUBJ_ORDER.forEach(su => {
        const h = mine.find(x => x.subject === su);
        if (!h || !String(h.body || '').trim()) return;
        parts.push('• ' + SUBJ[su] + ': ' + String(h.body).trim() + (h.book ? ' — ' + h.book : ''));
      });
    });
    /* D11: لينك التطبيق في آخر الرسالة — الأهل يفتحوه ويدخلوا بكود الطفل */
    const APP_URL = 'https://aminkhaled054-byte.github.io/rodaty/';
    const tail = ['', 'افتحوا التطبيق واكتبوا كود الطفل عشان تشوفوا الواجب والنجوم:', APP_URL];
    const text = parts.length > 1 ? parts.concat(tail).join('\n') : (HEAD + '\n' + 'مفيش واجب مسجّل');
    return res.json({ day, text, per_class: classes.map(c => ({ class_id: c.id, name: c.name })) });
  });

  /* ---------- الامتحانات والمناسبات ---------- */
  app.get('/api/exams', auth, async (req, res) => {
    let rows = await store.exams(req.me.nursery);
    /* العزل: المعلمة تشوف امتحانات مستوى قاعتها، وولي الأمر مستوى ولاده — مش امتحانات الحضانة كلها */
    if (req.me.role === 'teacher') {
      const sc = await levelScope(req.me);
      rows = rows.filter(e => !e.level || e.level === sc);
    } else if (req.me.role === 'parent') {
      const ch = await store.child(req.me.child);
      rows = rows.filter(e => !e.level || (ch && e.level === ch.level));
    }
    return res.json({ exams: rows });
  });
  /* قرار أمين: المعلمة تعمل امتحان — لقاعتها بس */
  app.post('/api/exams', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const b = req.body || {};
    if (req.me.role === 'teacher') {
      if (!b.class_id) return res.status(400).json({ error: 'class_required', message: 'اختاري القاعة بتاعتك' });
      if (b.class_id !== req.me.class) return forbidden(res, 'other_class');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.day || ''))) return res.status(400).json({ error: 'bad_day' });
    if (!SUBJ_ORDER.includes(b.subject)) return res.status(400).json({ error: 'bad_subject' });
    /* المستوى بيتبع القاعة لو اتبعتت — مش المستوى المختار في الفورم */
    let level = b.level;
    if (b.class_id) {
      const cls = (await store.classes(req.me.nursery)).find(c => c.id === b.class_id);
      if (!cls) return res.status(404).json({ error: 'no_class', message: 'القاعة مش موجودة' });
      level = cls.level;
    }
    if (!['pre', 'kg1', 'kg2'].includes(level)) return res.status(400).json({ error: 'bad_level' });
    const dup = (await store.exams(req.me.nursery))
      .some(e => String(e.day || '').slice(0, 10) === b.day && e.subject === b.subject && e.level === level);
    if (dup) return res.status(409).json({ error: 'exists', message: 'فيه امتحان للمادة دي في اليوم ده بالفعل' });
    return res.status(201).json({ exam: await store.addExam({ nursery_id: req.me.nursery, day: b.day, subject: b.subject, level: level, note: b.note }) });
  });

  app.get('/api/events', auth, async (req, res) => {
    let rows = await store.events(req.me.nursery);
    if (req.me.role === 'teacher') {
      const sc = await levelScope(req.me);
      rows = rows.filter(e => !e.level || e.level === sc);
    } else if (req.me.role === 'parent') {
      const ch = await store.child(req.me.child);
      rows = rows.filter(e => !e.level || (ch && e.level === ch.level));
    }
    return res.json({ events: rows });
  });
  app.post('/api/events', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.day || '')) || !b.title) return res.status(400).json({ error: 'bad_event' });
    return res.status(201).json({ event: await store.addEvent({ nursery_id: req.me.nursery, day: b.day, level: b.level || null, title: String(b.title) }) });
  });

  /* معالج الأخطاء: أي route بيفشل بيرجع 500 JSON، والعملية تفضل عايشة (بتتسجل في اللوج) */
  /* الاشتراكات والمدفوعات والإحالات — ملف مستقل، صفر تعديل على المسارات الموجودة */
  require('./billing').mount(app, { store: store, auth: auth });
  /* تفريغ صوت الطفل (whisper.cpp) — محرّك قابل للتبديل، من غير أي مفاتيح دفع */
  require('./asr').mountAsr(app);
  /* إحصائيات المالك — مديرة/سوبر أدمن بس، والقراءة من السيرفر مش من المتصفح */
  require('./stats').mountStats(app, { auth: auth });

  app.use((err, req, res, next) => {
    try { console.error('route error ' + req.method + ' ' + req.path + ': ' + ((err && err.stack) || err)); } catch (e) {}
    if (res.headersSent) return next(err);
    res.status(500).json({ error: 'server', message: 'حصلت مشكلة في السيرفر — جرّب تاني' });
  });
  return app;
}

module.exports = { makeApp };
