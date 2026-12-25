'use strict';
/* إحصائيات المالك — من السيرفر مش من المتصفح.
   ------------------------------------------------------------------
   قبل كده شاشة #/stats كانت بتقرا Supabase من المتصفح بمفتاح عام موجود
   في صفحة التطبيق، فأي حد يعرف الرابط يشوف الإحصائيات. دلوقتي القراءة
   بتعدي على /api/stats/* وبتتطلب توكن مديرة (أو سوبر أدمن).

   ملاحظة أمنية مهمة: الدالة analytics_sessions في Supabase نفسها لسه
   بترد على المفتاح العام، فالتحصين النهائي لازم يتعمل في Supabase
   (نفس اللي اتعمل في analytics_students اللي بتطلب p_key).
*/
const SB_URL = String(process.env.SUPABASE_URL || 'https://shmxwqxejeuyitvfuoie.supabase.co').replace(/\/+$/, '');
const SB_KEY = String(process.env.SUPABASE_ANON_KEY || 'sb_publishable_-yzynuWK0hpFarHsn02IjA_tfyJABJf');

function mountStats(app, ctx) {
  const auth = ctx.auth;
  /* صاحب الحضانة بس: مديرة أو سوبر أدمن. المعلمة وولي الأمر والطفل ٤٠٣. */
  function ownerOnly(req, res, next) {
    const r = req.me && req.me.role;
    if (r === 'manager' || r === 'superadmin') return next();
    return res.status(403).json({ error: 'forbidden', why: 'stats_owner_only' });
  }

  async function rpc(name, body) {
    const r = await fetch(SB_URL + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: SB_KEY,
        authorization: 'Bearer ' + SB_KEY
      },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
    if (!r.ok) throw Object.assign(new Error('stats_upstream_' + r.status), { status: 502 });
    return json;
  }

  app.post('/api/stats/sessions', auth, ownerOnly, async (req, res) => {
    const b = req.body || {};
    const hours = Math.min(72, Math.max(1, Number(b.hours) || 24));
    const out = await rpc('analytics_sessions', { p_hours: hours, p_today: !!b.today });
    return res.json(out || { sessions: [] });
  });

  /* قايمة الطلاب محمية بمفتاح خاص بي المديرة (p_key) — بنمرّره زي ما هو */
  app.post('/api/stats/students', auth, ownerOnly, async (req, res) => {
    const b = req.body || {};
    const out = await rpc('analytics_students', { p_key: String(b.key || '') });
    return res.json(out || { ok: false, students: [] });
  });
}

module.exports = { mountStats };
