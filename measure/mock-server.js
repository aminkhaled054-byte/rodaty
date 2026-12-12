/* سيرفر وهمي محلي — بيستقبل {e,d} ويزوّد عدّاد يومي. مفيش لوجات، مفيش IP مخزّن، مفيش معرّفات. */
const http = require('http');
const counts = Object.create(null); // "2026-12-12|open" -> n
const server = http.createServer((req, res) => {
  if (req.method !== 'POST') { res.writeHead(405); return res.end(); }
  let body = '';
  req.on('data', c => { body += c; if (body.length > 200) req.destroy(); });
  req.on('end', () => {
    let o;
    try { o = JSON.parse(body); } catch (e) { res.writeHead(400); return res.end(); }
    const okKind = o && (o.e === 'open' || o.e === 'lesson' || o.e === 'game');
    const okDay = o && typeof o.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.d);
    if (!okKind || !okDay) { res.writeHead(400); return res.end(); }
    const k = o.d + '|' + o.e;
    counts[k] = (counts[k] || 0) + 1;
    res.writeHead(204, { 'access-control-allow-origin': '*' });
    res.end();
  });
});
module.exports = { server, counts };
if (require.main === module) { server.listen(8787, () => console.log('mock on 8787')); }
