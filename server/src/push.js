'use strict';
/* إشعارات الواجب — web-push بمفاتيح السيرفر من env. مفيش أي مفتاح خاص في الكود. */
let webpush = null;
try { webpush = require('web-push'); } catch (e) { webpush = null; }

const PUB = process.env.VAPID_PUBLIC || '';
const PRIV = process.env.VAPID_PRIVATE || '';
const SUBJ = process.env.VAPID_SUBJECT || 'mailto:admin@example.com';
let ready = false;
if (webpush && PUB && PRIV) {
  try { webpush.setVapidDetails(SUBJ, PUB, PRIV); ready = true; } catch (e) { ready = false; }
}
function enabled() { return ready; }
async function send(sub, payload) {
  if (!ready || !sub || !sub.endpoint) return { ok: false, why: 'disabled' };
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh || '', auth: sub.auth || '' } },
      JSON.stringify(payload || {})
    );
    return { ok: true };
  } catch (e) {
    const code = (e && e.statusCode) || 0;
    return { ok: false, why: code || 'send_failed', gone: code === 404 || code === 410 };
  }
}
module.exports = { enabled, send };
