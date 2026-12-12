/*
 * Sistem bukti dan reliabilitas (lihat docs/evidence-system.md).
 *
 * Empat tingkat yang dilihat pemain:
 *   terverifikasi   didukung dua sumber independen atau lebih (hubungan sudah dibandingkan)
 *   tidak_stabil    kurang dari dua sumber pendukung
 *   terkontaminasi  dipengaruhi ingatan, ketakutan, atau manipulasi (bawaan, bisa dibersihkan)
 *   palsu           sengaja dibuat menyesatkan DAN sudah terbongkar oleh bukti kredibel yang bertentangan
 *
 * Kebenaran tersembunyi (`nature: 'fake'`) tidak pernah ditampilkan. Bukti palsu yang belum terbongkar
 * tampil seperti bukti biasa (dan bahkan bisa ikut "memverifikasi" bukti lain) sampai pemain
 * membandingkannya dengan bukti kredibel yang bertentangan. Itulah jebakannya.
 *
 * Modul ini murni: semua fungsi menerima `es` (state bukti) dan `reg` (registry), tanpa DOM.
 */

export const STATUS = Object.freeze({
  VERIFIED: 'terverifikasi',
  UNSTABLE: 'tidak_stabil',
  CONTAMINATED: 'terkontaminasi',
  FAKE: 'palsu',
});

export const STATUS_LABEL = Object.freeze({
  terverifikasi: 'Terverifikasi',
  tidak_stabil: 'Tidak stabil',
  terkontaminasi: 'Terkontaminasi',
  palsu: 'Palsu',
});

export const STATUS_LIST = Object.freeze(Object.values(STATUS));

export const VERIFY_THRESHOLD = 2;

export const LINK_TYPES = Object.freeze(['supports', 'contradicts']);

export const LINK_LABEL = Object.freeze({
  supports: 'Saling mendukung',
  contradicts: 'Bertentangan',
  none: 'Tidak berkaitan',
});

const NO_LINK_NOTE = 'Tidak ada hubungan yang bisa kamu tunjukkan antara keduanya. Belum.';

export function pairKey(a, b) {
  return a < b ? a + '|' + b : b + '|' + a;
}

export function createEvidenceState() {
  return {
    found: [], // urutan penemuan
    important: {}, // id -> true
    compared: {}, // pairKey -> 'supports' | 'contradicts' | 'none'
    status: {}, // id -> status terakhir yang dihitung (untuk mendeteksi perubahan)
  };
}

/*
 * Definisi bukti:
 * {
 *   id, title, kind ('dokumen'|'foto'|'kaset'|'surat'|'rekaman'|'kunci'|'benda'),
 *   source: kelompok sumber (dua bukti dari sumber yang sama dihitung satu),
 *   summary, detail,
 *   mysteries: ['maya'|'tamu'|'bima'|'nara'],
 *   entry: teks catatan kasus otomatis saat ditemukan,
 *   nature: 'genuine' (default) | 'fake'      (tersembunyi)
 *   fakeReason: penjelasan setelah terbongkar,
 *   taint: { reason, clearedBy?: [id] }       terkontaminasi bawaan
 *   unstableReason: penjelasan bila belum terdukung,
 *   links: [{ to, type: 'supports'|'contradicts', note }]
 * }
 */
export function createRegistry(defs) {
  const byId = new Map();
  const duplicates = [];
  for (const d of defs) {
    if (byId.has(d.id)) duplicates.push(d.id);
    else byId.set(d.id, d);
  }

  const pairs = new Map();
  const conflicts = [];
  for (const d of defs) {
    for (const l of d.links || []) {
      const key = pairKey(d.id, l.to);
      const old = pairs.get(key);
      if (old) {
        if (old.type !== l.type) conflicts.push(`${key}: ${old.type} lawan ${l.type}`);
        else if (!old.note && l.note) old.note = l.note;
      } else {
        pairs.set(key, { a: d.id, b: l.to, type: l.type, note: l.note || '' });
      }
    }
  }

  const adjacency = new Map();
  for (const p of pairs.values()) {
    if (!adjacency.has(p.a)) adjacency.set(p.a, []);
    if (!adjacency.has(p.b)) adjacency.set(p.b, []);
    adjacency.get(p.a).push({ other: p.b, type: p.type, note: p.note });
    adjacency.get(p.b).push({ other: p.a, type: p.type, note: p.note });
  }

  function validate() {
    const errors = [];
    for (const id of duplicates) errors.push(`bukti ganda: ${id}`);
    for (const c of conflicts) errors.push(`hubungan bertentangan: ${c}`);
    for (const d of byId.values()) {
      if (!d.title) errors.push(`${d.id}: tanpa judul`);
      if (d.nature && !['genuine', 'fake'].includes(d.nature)) errors.push(`${d.id}: nature tidak sah`);
      for (const l of d.links || []) {
        if (!byId.has(l.to)) errors.push(`${d.id}: link ke bukti tidak ada (${l.to})`);
        if (!LINK_TYPES.includes(l.type)) errors.push(`${d.id}: tipe link tidak sah (${l.type})`);
        if (l.to === d.id) errors.push(`${d.id}: link ke diri sendiri`);
        if (!l.note) errors.push(`${d.id}: link ke ${l.to} tanpa catatan`);
      }
      if (d.taint) {
        if (!d.taint.reason) errors.push(`${d.id}: taint tanpa alasan`);
        for (const c of d.taint.clearedBy || []) {
          if (!byId.has(c)) errors.push(`${d.id}: clearedBy tidak ada (${c})`);
        }
      }
      if (d.nature === 'fake') {
        if (!d.fakeReason) errors.push(`${d.id}: palsu tanpa fakeReason`);
        const canBeExposed = (adjacency.get(d.id) || []).some((l) => l.type === 'contradicts');
        if (!canBeExposed) errors.push(`${d.id}: palsu tapi tidak punya hubungan "contradicts", tak akan pernah terbongkar`);
      }
    }
    return errors;
  }

  return {
    get: (id) => byId.get(id),
    has: (id) => byId.has(id),
    all: () => [...byId.values()],
    linkBetween: (a, b) => pairs.get(pairKey(a, b)) || null,
    linksOf: (id) => adjacency.get(id) || [],
    validate,
  };
}

export function isHeld(es, id) {
  return es.found.includes(id);
}

function groupOf(reg, id) {
  const d = reg.get(id);
  return (d && d.source) || id;
}

// Terkontaminasi bawaan, kecuali sudah dibersihkan oleh bukti lain yang dimiliki.
function isTainted(es, reg, id) {
  const d = reg.get(id);
  if (!d || !d.taint) return false;
  const cleared = (d.taint.clearedBy || []).some((c) => isHeld(es, c));
  return !cleared;
}

// Penguji yang kredibel: bukan palsu (tersembunyi) dan tidak terkontaminasi.
function isCredibleExposer(es, reg, id) {
  const d = reg.get(id);
  return Boolean(d) && d.nature !== 'fake' && !isTainted(es, reg, id);
}

export function isExposedFake(es, reg, id) {
  const d = reg.get(id);
  if (!d || d.nature !== 'fake') return false;
  return reg.linksOf(id).some(
    (l) =>
      l.type === 'contradicts' &&
      isHeld(es, l.other) &&
      es.compared[pairKey(id, l.other)] === 'contradicts' &&
      isCredibleExposer(es, reg, l.other),
  );
}

// Pendukung yang dihitung: dimiliki, hubungannya sudah dibandingkan, dan bukan palsu terbongkar
// atau terkontaminasi.
export function supportersOf(es, reg, id) {
  return reg
    .linksOf(id)
    .filter(
      (l) =>
        l.type === 'supports' &&
        isHeld(es, l.other) &&
        es.compared[pairKey(id, l.other)] === 'supports' &&
        !isExposedFake(es, reg, l.other) &&
        !isTainted(es, reg, l.other),
    )
    .map((l) => l.other);
}

// Sumber independen: kelompok sumber berbeda, tidak termasuk kelompok bukti itu sendiri.
export function independentSources(es, reg, id) {
  const own = groupOf(reg, id);
  const groups = new Map();
  for (const s of supportersOf(es, reg, id)) {
    const g = groupOf(reg, s);
    if (g !== own && !groups.has(g)) groups.set(g, s);
  }
  return [...groups.values()]; // satu id wakil per kelompok
}

export function statusOf(es, reg, id) {
  if (isExposedFake(es, reg, id)) return STATUS.FAKE;
  if (isTainted(es, reg, id)) return STATUS.CONTAMINATED;
  if (independentSources(es, reg, id).length >= VERIFY_THRESHOLD) return STATUS.VERIFIED;
  return STATUS.UNSTABLE;
}

// Menghitung ulang semua status bukti yang dimiliki. Mengembalikan perubahan:
// [{ id, from, to }], dengan from === null untuk bukti yang baru dimiliki.
export function refreshStatuses(es, reg) {
  const changes = [];
  for (const id of es.found) {
    const next = statusOf(es, reg, id);
    const prev = es.status[id];
    if (prev !== next) {
      es.status[id] = next;
      changes.push({ id, from: prev === undefined ? null : prev, to: next });
    }
  }
  return changes;
}

export function addEvidence(es, reg, id) {
  if (!reg.has(id)) throw new Error('Bukti tidak dikenal: ' + id);
  if (isHeld(es, id)) return { added: false, changes: [] };
  es.found.push(id);
  return { added: true, changes: refreshStatuses(es, reg) };
}

export function toggleImportant(es, id) {
  if (!isHeld(es, id)) return false;
  if (es.important[id]) delete es.important[id];
  else es.important[id] = true;
  return Boolean(es.important[id]);
}

// Membandingkan dua bukti yang dimiliki. Mencatat hasilnya (hubungan terkonfirmasi) dan menghitung
// ulang status.
export function compare(es, reg, a, b) {
  if (a === b) return { ok: false, reason: 'sama' };
  if (!isHeld(es, a) || !isHeld(es, b)) return { ok: false, reason: 'belum_dimiliki' };
  const link = reg.linkBetween(a, b);
  const type = link ? link.type : 'none';
  const key = pairKey(a, b);
  const already = key in es.compared;
  es.compared[key] = type;
  const changes = refreshStatuses(es, reg);
  return {
    ok: true,
    a,
    b,
    type,
    note: link && link.note ? link.note : NO_LINK_NOTE,
    already,
    changes,
  };
}

export function comparedBefore(es, a, b) {
  return pairKey(a, b) in es.compared;
}

// Penjelasan status untuk pemain (hanya yang boleh diketahui pemain).
export function explainStatus(es, reg, id) {
  const d = reg.get(id);
  const st = es.status[id] || statusOf(es, reg, id);
  if (st === STATUS.FAKE) return d.fakeReason || 'Terbukti sengaja dibuat untuk menyesatkan.';
  if (st === STATUS.CONTAMINATED) return d.taint.reason;
  const reps = independentSources(es, reg, id);
  if (st === STATUS.VERIFIED) {
    const names = reps.map((r) => reg.get(r).title).join(' dan ');
    return `Didukung ${reps.length} sumber yang terpisah: ${names}.`;
  }
  if (reps.length === 1) {
    return `Baru satu sumber lain yang mendukung: ${reg.get(reps[0]).title}. Perlu satu sumber terpisah lagi.`;
  }
  return d.unstableReason || 'Belum ada bukti lain yang sudah kamu bandingkan dan mendukungnya.';
}

// Hubungan yang sudah diketahui pemain untuk sebuah bukti (sudah dibandingkan dan terkonfirmasi).
export function knownLinks(es, reg, id) {
  return reg
    .linksOf(id)
    .filter((l) => isHeld(es, l.other) && es.compared[pairKey(id, l.other)] === l.type)
    .map((l) => ({ id: l.other, title: reg.get(l.other).title, type: l.type, note: l.note }));
}

// Model tampilan satu bukti. Tidak pernah membocorkan `nature` atau `fakeReason` sebelum terbongkar.
export function describe(es, reg, id) {
  const d = reg.get(id);
  if (!d) return null;
  const status = es.status[id] || statusOf(es, reg, id);
  return {
    id,
    title: d.title,
    kind: d.kind,
    summary: d.summary,
    detail: d.detail,
    mysteries: d.mysteries || [],
    status,
    statusLabel: STATUS_LABEL[status],
    reason: explainStatus(es, reg, id),
    important: Boolean(es.important[id]),
    links: knownLinks(es, reg, id),
  };
}

export function list(es, reg) {
  return es.found.map((id) => describe(es, reg, id));
}
