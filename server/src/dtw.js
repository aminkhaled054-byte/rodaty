'use strict';
/* مطابقة صوتية مرجعية (DTW) — الحكم على نطق الطفل، مش ASR.
   الفكرة: عندنا ملف نطق صح للكلمة. بنحوّل التسجيل والمرجع لـlog-mel (٤٠ مِلف، ٢٥ms، قفزة ١٠ms)
   ونقيس DTW بينهم. DTW مش بيخترع كلام وبيشتغل مع أي لهجة ومش محتاج GPU. */

/* ---------- WAV ---------- */
function decodeWav(buf) {
  if (!buf || buf.length < 44) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') return null;
  let off = 12, fmt = null, data = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    const body = off + 8;
    if (id === 'fmt ') {
      fmt = {
        format: buf.readUInt16LE(body),
        channels: buf.readUInt16LE(body + 2),
        rate: buf.readUInt32LE(body + 4),
        bits: buf.readUInt16LE(body + 14)
      };
    } else if (id === 'data') {
      data = buf.subarray(body, Math.min(buf.length, body + size));
    }
    off = body + size + (size % 2);
  }
  if (!fmt || !data) return null;
  if (fmt.format !== 1 && fmt.format !== 3) return null;
  const bits = fmt.bits || 16;
  const ch = fmt.channels || 1;
  const frames = Math.floor(data.length / (bits / 8) / ch);
  const out = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let acc = 0;
    for (let c = 0; c < ch; c++) {
      const p = (i * ch + c) * (bits / 8);
      if (bits === 16) acc += data.readInt16LE(p) / 32768;
      else if (bits === 8) acc += (data[p] - 128) / 128;
      else if (bits === 32) acc += data.readFloatLE(p);
    }
    out[i] = acc / ch;
  }
  return { samples: out, rate: fmt.rate || 16000 };
}

/* ---------- إعادة التردد لـ١٦ كيلو (استيفاء خطي) ---------- */
function to16k(sig) {
  if (!sig) return null;
  if (Math.abs(sig.rate - 16000) < 1) return sig.samples;
  const ratio = sig.rate / 16000;
  const n = Math.floor(sig.samples.length / ratio);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i * ratio, i0 = Math.floor(x), t = x - i0;
    const a = sig.samples[i0] || 0, b = sig.samples[i0 + 1] || a;
    out[i] = a + (b - a) * t;
  }
  return out;
}

/* ---------- FFT (radix-2) ---------- */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; const u = im[i]; im[i] = im[j]; im[j] = u; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
}

/* ---------- log-mel ---------- */
const NFFT = 512, WIN = 400, HOP = 160, NMEL = 40;
function hz2mel(f) { return 2595 * Math.log10(1 + f / 700); }
function mel2hz(m) { return 700 * (Math.pow(10, m / 2595) - 1); }

let FB = null;
function filterbank() {
  if (FB) return FB;
  const lo = hz2mel(60), hi = hz2mel(7600);
  const pts = [];
  for (let i = 0; i < NMEL + 2; i++) pts.push(mel2hz(lo + (hi - lo) * i / (NMEL + 1)));
  FB = [];
  for (let m = 1; m <= NMEL; m++) {
    const f0 = pts[m - 1], f1 = pts[m], f2 = pts[m + 1];
    const bin = new Float32Array(NFFT / 2 + 1);
    for (let k = 0; k <= NFFT / 2; k++) {
      const f = k * 16000 / NFFT;
      let v = 0;
      if (f >= f0 && f <= f1) v = (f - f0) / Math.max(1e-6, f1 - f0);
      else if (f > f1 && f <= f2) v = (f2 - f) / Math.max(1e-6, f2 - f1);
      bin[k] = v;
    }
    FB.push(bin);
  }
  return FB;
}

function logMel(samples) {
  const fb = filterbank();
  const frames = [];
  const win = new Float32Array(WIN);
  for (let i = 0; i < WIN; i++) win[i] = 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (WIN - 1));
  for (let s = 0; s + WIN <= samples.length; s += HOP) {
    const re = new Float32Array(NFFT), im = new Float32Array(NFFT);
    for (let i = 0; i < WIN; i++) re[i] = samples[s + i] * win[i];
    fft(re, im);
    const vec = new Float32Array(NMEL);
    for (let m = 0; m < NMEL; m++) {
      let e = 0;
      const bin = fb[m];
      for (let k = 0; k <= NFFT / 2; k++) {
        const p = re[k] * re[k] + im[k] * im[k];
        e += p * bin[k];
      }
      vec[m] = Math.log(e + 1e-8);
    }
    /* تطبيع كل إطار: بيلغي فرق مستوى الصوت بين الميك والمرجع */
    let mean = 0;
    for (let m = 0; m < NMEL; m++) mean += vec[m];
    mean /= NMEL;
    let norm = 0;
    for (let m = 0; m < NMEL; m++) { vec[m] -= mean; norm += vec[m] * vec[m]; }
    norm = Math.sqrt(norm) || 1;
    for (let m = 0; m < NMEL; m++) vec[m] /= norm;
    frames.push(vec);
  }
  return frames;
}

/* ---------- DTW ---------- */
function dtwDist(a, b, bandRatio) {
  const n = a.length, m = b.length;
  if (!n || !m) return { dist: 99, path: 0 };
  const band = Math.max(Math.abs(n - m) + 10, Math.round(Math.max(n, m) * (bandRatio || 0.25)));
  const INF = 1e9;
  let prev = new Float64Array(m + 1).fill(INF), cur = new Float64Array(m + 1).fill(INF);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(INF);
    const lo = Math.max(1, i - band), hi = Math.min(m, i + band);
    for (let j = lo; j <= hi; j++) {
      /* مسافة جيب التمام: ١ - التشابه (الاتجاهين مطبّعين) */
      let dot = 0;
      const va = a[i - 1], vb = b[j - 1];
      for (let k = 0; k < NMEL; k++) dot += va[k] * vb[k];
      const cost = 1 - dot;
      const best = Math.min(prev[j - 1], prev[j], cur[j - 1]);
      cur[j] = cost + (best === INF ? INF : best);
    }
    const t = prev; prev = cur; cur = t;
  }
  const total = prev[m];
  if (!isFinite(total) || total >= INF) return { dist: 99, path: 0 };
  /* تطبيع على طول المسار التقريبي (n+m) */
  return { dist: total / (n + m), path: n + m };
}

/* ---------- المقارنة الكاملة ---------- */
const MIN_MS = 700;

function compareRecordings(recBuf, refBuf) {
  const rec = decodeWav(recBuf), ref = decodeWav(refBuf);
  if (!rec || !ref) return { ok: false, error: 'bad_audio' };
  const rs = to16k(rec), fs = to16k(ref);
  const recMs = Math.round(rs.length / 16000 * 1000);
  const refMs = Math.round(fs.length / 16000 * 1000);
  const A = logMel(rs), B = logMel(fs);
  if (!A.length || !B.length) return { ok: false, error: 'no_frames' };
  const d = dtwDist(A, B, 0.25);
  /* فرق المدة الكبير مؤشر قوي على كلمة تانية */
  const ratio = Math.min(recMs, refMs) / Math.max(recMs, refMs);
  return { ok: true, dist: +d.dist.toFixed(4), recMs, refMs, durRatio: +ratio.toFixed(2), frames: A.length, refFrames: B.length };
}

module.exports = { decodeWav, to16k, logMel, dtwDist, compareRecordings, MIN_MS };
