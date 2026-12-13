/*
 * Kondisi cerita sebagai data biasa (bisa disimpan, diuji, dan divalidasi tanpa menjalankan game).
 *
 *   undefined / true          selalu benar
 *   [a, b]                    semua benar
 *   { flag: 'x' }             flag x terisi (truthy)
 *   { flag: 'x', is: 3 }      flag x sama dengan 3 (juga gte, lte)
 *   { not: c } { all: [..] } { any: [..] }
 *   { has: 'ev_id' }          bukti dimiliki (string, atau array berarti semuanya)
 *   { hasAny: ['a', 'b'] }    salah satu bukti dimiliki
 *   { status: { id: 'ev_id', is: 'terverifikasi' } }   (is boleh array)
 *   { chapter: 2 } atau { chapter: { gte: 2 } }
 *   { visited: 'lobi' } { seen: 'dialog:node' } { important: 'ev_id' } { room: 'lobi' }
 *   { timeline: { complete: true, ordered: true, min: 3 } }   keadaan linimasa susunan pemain
 *                             (complete = semua peristiwa terbuka sudah ditaruh, ordered = urutannya
 *                             tidak bertentangan dengan bukti, min = paling sedikit sekian ditaruh)
 *
 * `api` disediakan Game: flag(k), has(id), status(id), chapter(), visited(id), seen(key),
 * important(id), room(), timeline().
 */

const MAIN_KEYS = [
  'all',
  'any',
  'not',
  'flag',
  'has',
  'hasAny',
  'status',
  'chapter',
  'visited',
  'seen',
  'important',
  'room',
  'timeline',
];

function numberCompare(value, spec) {
  if (typeof spec === 'number') return value === spec;
  if (spec && typeof spec === 'object') {
    if ('gte' in spec && !(value >= spec.gte)) return false;
    if ('lte' in spec && !(value <= spec.lte)) return false;
    if ('is' in spec && value !== spec.is) return false;
    return true;
  }
  throw new TypeError('Pembanding angka tidak valid: ' + JSON.stringify(spec));
}

export function check(cond, api) {
  if (cond === undefined || cond === null || cond === true) return true;
  if (cond === false) return false;
  if (Array.isArray(cond)) return cond.every((c) => check(c, api));
  if (typeof cond !== 'object') throw new TypeError('Kondisi tidak valid: ' + String(cond));

  if ('all' in cond) return cond.all.every((c) => check(c, api));
  if ('any' in cond) return cond.any.some((c) => check(c, api));
  if ('not' in cond) return !check(cond.not, api);
  if ('flag' in cond) {
    const v = api.flag(cond.flag);
    if ('is' in cond) return v === cond.is;
    if ('gte' in cond) return Number(v || 0) >= cond.gte;
    if ('lte' in cond) return Number(v || 0) <= cond.lte;
    return Boolean(v);
  }
  if ('has' in cond) return [].concat(cond.has).every((id) => api.has(id));
  if ('hasAny' in cond) return [].concat(cond.hasAny).some((id) => api.has(id));
  if ('status' in cond) {
    const { id, is } = cond.status;
    const s = api.status(id);
    return Array.isArray(is) ? is.includes(s) : s === is;
  }
  if ('chapter' in cond) return numberCompare(api.chapter(), cond.chapter);
  if ('visited' in cond) return Boolean(api.visited(cond.visited));
  if ('seen' in cond) return Boolean(api.seen(cond.seen));
  if ('important' in cond) return Boolean(api.important(cond.important));
  if ('room' in cond) return api.room() === cond.room;
  if ('timeline' in cond) {
    const t = api.timeline();
    const want = cond.timeline;
    if ('complete' in want && Boolean(t.complete) !== Boolean(want.complete)) return false;
    if ('ordered' in want && Boolean(t.ordered) !== Boolean(want.ordered)) return false;
    if ('min' in want && !(t.placed >= want.min)) return false;
    return true;
  }
  throw new TypeError('Kunci kondisi tidak dikenal: ' + Object.keys(cond).join(', '));
}

// Mengembalikan daftar pesan kesalahan (kosong berarti sah). Dipakai tes integritas cerita.
export function validateCondition(cond, path = 'when') {
  const errors = [];
  if (cond === undefined || cond === null || typeof cond === 'boolean') return errors;
  if (Array.isArray(cond)) {
    cond.forEach((c, i) => errors.push(...validateCondition(c, `${path}[${i}]`)));
    return errors;
  }
  if (typeof cond !== 'object') return [`${path}: bukan objek`];
  const main = MAIN_KEYS.filter((k) => k in cond);
  if (main.length !== 1) {
    return [`${path}: harus punya tepat satu kunci utama, ditemukan [${Object.keys(cond).join(', ')}]`];
  }
  const key = main[0];
  const extras = Object.keys(cond).filter((k) => k !== key);
  const allowedExtras = key === 'flag' ? ['is', 'gte', 'lte'] : [];
  for (const x of extras) if (!allowedExtras.includes(x)) errors.push(`${path}: kunci ekstra "${x}"`);
  if (key === 'all' || key === 'any') {
    if (!Array.isArray(cond[key])) errors.push(`${path}.${key}: harus array`);
    else cond[key].forEach((c, i) => errors.push(...validateCondition(c, `${path}.${key}[${i}]`)));
  } else if (key === 'not') {
    errors.push(...validateCondition(cond.not, `${path}.not`));
  } else if (key === 'flag' || key === 'visited' || key === 'seen' || key === 'important' || key === 'room') {
    if (typeof cond[key] !== 'string') errors.push(`${path}.${key}: harus string`);
  } else if (key === 'has' || key === 'hasAny') {
    const v = cond[key];
    if (!(typeof v === 'string' || (Array.isArray(v) && v.every((s) => typeof s === 'string')))) {
      errors.push(`${path}.${key}: harus string atau array string`);
    }
  } else if (key === 'status') {
    const s = cond.status;
    if (!s || typeof s.id !== 'string' || !('is' in s)) errors.push(`${path}.status: butuh {id, is}`);
  } else if (key === 'chapter') {
    const c = cond.chapter;
    if (!(typeof c === 'number' || (c && typeof c === 'object'))) errors.push(`${path}.chapter: angka atau {gte, lte}`);
  } else if (key === 'timeline') {
    const t = cond.timeline;
    if (!t || typeof t !== 'object' || Array.isArray(t)) errors.push(`${path}.timeline: harus objek {complete, ordered, min}`);
    else for (const k of Object.keys(t)) if (!['complete', 'ordered', 'min'].includes(k)) errors.push(`${path}.timeline: kunci tidak dikenal "${k}"`);
  }
  return errors;
}

// Mengumpulkan id bukti yang dirujuk sebuah kondisi (untuk tes integritas).
export function referencedEvidence(cond, out = new Set()) {
  if (!cond || typeof cond !== 'object') return out;
  if (Array.isArray(cond)) {
    cond.forEach((c) => referencedEvidence(c, out));
    return out;
  }
  if ('all' in cond) cond.all.forEach((c) => referencedEvidence(c, out));
  else if ('any' in cond) cond.any.forEach((c) => referencedEvidence(c, out));
  else if ('not' in cond) referencedEvidence(cond.not, out);
  else if ('has' in cond) [].concat(cond.has).forEach((id) => out.add(id));
  else if ('hasAny' in cond) [].concat(cond.hasAny).forEach((id) => out.add(id));
  else if ('status' in cond) out.add(cond.status.id);
  else if ('important' in cond) out.add(cond.important);
  return out;
}
