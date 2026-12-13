/*
 * Catatan kasus (lihat docs/evidence-system.md).
 *
 * Bagian tetap: empat misteri inti (data/mysteries.js). Bagian dinamis:
 *   entries      entri otomatis dari penemuan (bukti, catatan cerita, perubahan status)
 *   conclusions  kesimpulan pemain per misteri, bisa diubah, dengan riwayat revisi
 *   timeline     urutan peristiwa susunan pemain (struktur siap, UI menyusul)
 *   accusations  tuduhan terhadap tersangka (struktur siap, UI menyusul)
 *
 * Murni logika, tanpa DOM.
 */
import { STATUS } from './evidence.js';

export function createCasebookState() {
  return { entries: [], conclusions: {}, timeline: [], accusations: [] };
}

// ---------- Entri otomatis ----------

export function addEntry(cb, entry) {
  if (cb.entries.some((e) => e.id === entry.id)) return false;
  cb.entries.push({
    id: entry.id,
    mystery: entry.mystery,
    text: entry.text,
    kind: entry.kind || 'temuan', // 'temuan' | 'catatan' | 'perubahan'
    chapter: entry.chapter || 1,
    ref: entry.ref || null,
    order: cb.entries.length + 1,
  });
  return true;
}

export function entriesFor(cb, mysteryId) {
  return cb.entries.filter((e) => e.mystery === mysteryId);
}

// ---------- Kesimpulan ----------

export function visibleHypotheses(mysteryDef, chapter) {
  return (mysteryDef.hypotheses || []).filter((h) => !h.from || chapter >= h.from);
}

// hypothesis null = mengosongkan kesimpulan. Bukti yang dikutip harus dimiliki pemain.
export function setConclusion(cb, es, mysteryDef, { hypothesis, evidence = [] }, chapter) {
  if (hypothesis !== null && !visibleHypotheses(mysteryDef, chapter).some((h) => h.id === hypothesis)) {
    return { ok: false, reason: 'hipotesis_tidak_tersedia' };
  }
  for (const id of evidence) {
    if (!es.found.includes(id)) return { ok: false, reason: 'bukti_belum_dimiliki' };
  }
  const prev = cb.conclusions[mysteryDef.id];
  const history = prev ? [...(prev.history || []), snapshot(prev)] : [];
  const revision = (prev ? prev.revision : 0) + 1;
  cb.conclusions[mysteryDef.id] = {
    hypothesis,
    evidence: [...evidence],
    revision,
    chapter,
    needsReview: false,
    history,
  };
  return {
    ok: true,
    revision,
    changed: !prev || prev.hypothesis !== hypothesis,
    previous: prev ? prev.hypothesis : null,
  };
}

function snapshot(c) {
  return { hypothesis: c.hypothesis, evidence: [...c.evidence], revision: c.revision, chapter: c.chapter };
}

export function conclusionHealth(cb, es, mysteryId) {
  const c = cb.conclusions[mysteryId];
  if (!c || !c.hypothesis) return { level: 'kosong', issues: [] };
  const issues = [];
  let verified = 0;
  for (const id of c.evidence) {
    const st = es.status[id];
    if (st === STATUS.FAKE || st === STATUS.CONTAMINATED) issues.push({ id, status: st });
    else if (st === STATUS.VERIFIED) verified++;
  }
  let level;
  if (c.evidence.length === 0) level = 'tanpa_bukti';
  else if (issues.some((i) => i.status === STATUS.FAKE)) level = 'rapuh';
  else if (verified >= 2 && issues.length === 0) level = 'kuat';
  else if (verified >= 1) level = 'cukup';
  else level = 'lemah';
  return { level, issues };
}

// Dipanggil setelah status bukti berubah: kesimpulan yang bersandar pada bukti yang kini palsu atau
// terkontaminasi ditandai perlu ditinjau. Mengembalikan id misteri yang baru ditandai.
export function flagConclusionsForReview(cb, changes) {
  const flagged = [];
  for (const ch of changes) {
    if (ch.from === null) continue;
    const worsened =
      ch.to === STATUS.FAKE ||
      ch.to === STATUS.CONTAMINATED ||
      (ch.from === STATUS.VERIFIED && ch.to !== STATUS.VERIFIED);
    if (!worsened) continue;
    for (const [mid, c] of Object.entries(cb.conclusions)) {
      if (c.hypothesis && c.evidence.includes(ch.id) && !c.needsReview) {
        c.needsReview = true;
        flagged.push(mid);
      }
    }
  }
  return flagged;
}

// ---------- Linimasa ----------
// Definisi peristiwa (data/timeline.js): { id, label, at, order, requires: [evidenceId], source }

export function unlockedTimelineEvents(es, defs) {
  return defs.filter((e) => (e.requires || []).every((id) => es.found.includes(id)));
}

export function setTimeline(cb, es, defs, ids) {
  const unlocked = new Set(unlockedTimelineEvents(es, defs).map((e) => e.id));
  const seen = new Set();
  for (const id of ids) {
    if (!unlocked.has(id)) return { ok: false, reason: 'peristiwa_belum_terbuka', id };
    if (seen.has(id)) return { ok: false, reason: 'peristiwa_ganda', id };
    seen.add(id);
  }
  cb.timeline = [...ids];
  return { ok: true };
}

// Memindahkan satu peristiwa dalam susunan (delta -1 = naik, +1 = turun). Mengembalikan susunan baru;
// susunan yang sama bila peristiwa tidak ada atau sudah di ujung.
export function moveTimelineItem(ids, id, delta) {
  const i = ids.indexOf(id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= ids.length) return [...ids];
  const out = [...ids];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

// Memeriksa susunan pemain terhadap urutan kanonik. `unreliable` berisi peristiwa yang bersumber dari
// bukti palsu atau terkontaminasi.
export function checkTimeline(cb, es, defs) {
  const byId = new Map(defs.map((e) => [e.id, e]));
  const placed = cb.timeline.map((id) => byId.get(id)).filter(Boolean);
  const misordered = [];
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      if (placed[i].order > placed[j].order) misordered.push([placed[i].id, placed[j].id]);
    }
  }
  const unreliable = placed
    .filter((e) => {
      const st = es.status[e.source];
      return st === STATUS.FAKE || st === STATUS.CONTAMINATED;
    })
    .map((e) => e.id);
  return {
    placed: placed.length,
    ordered: misordered.length === 0,
    misordered,
    unreliable,
    complete: placed.length > 0 && placed.length === unlockedTimelineEvents(es, defs).length,
  };
}

// ---------- Tuduhan ----------
// mysteryDef.accusation = { unlockChapter, minEvidence, suspects: [id] }
// mysteryDef.truth = { suspect } (opsional, belum diputuskan = tidak dinilai)

export function canAccuse(mysteryDef, chapter) {
  const rule = mysteryDef.accusation;
  return Boolean(rule) && chapter >= rule.unlockChapter;
}

export function accuse(cb, es, mysteryDef, { suspect, evidence = [] }, chapter) {
  const rule = mysteryDef.accusation;
  if (!rule) return { ok: false, reason: 'misteri_tanpa_tuduhan' };
  if (chapter < rule.unlockChapter) return { ok: false, reason: 'belum_terbuka' };
  if (!rule.suspects.includes(suspect)) return { ok: false, reason: 'tersangka_tidak_sah' };
  for (const id of evidence) if (!es.found.includes(id)) return { ok: false, reason: 'bukti_belum_dimiliki' };
  if (evidence.length < rule.minEvidence) return { ok: false, reason: 'bukti_kurang', needed: rule.minEvidence };

  const counts = { verified: 0, fake: 0, contaminated: 0 };
  for (const id of evidence) {
    const st = es.status[id];
    if (st === STATUS.VERIFIED) counts.verified++;
    else if (st === STATUS.FAKE) counts.fake++;
    else if (st === STATUS.CONTAMINATED) counts.contaminated++;
  }
  let strength = 'lemah';
  if (counts.fake > 0) strength = 'rapuh';
  else if (counts.verified >= 2) strength = 'kuat';
  else if (counts.verified === 1) strength = 'sedang';

  const correct = mysteryDef.truth ? mysteryDef.truth.suspect === suspect : null;
  const record = {
    mystery: mysteryDef.id,
    suspect,
    evidence: [...evidence],
    chapter,
    strength,
    correct,
    order: cb.accusations.length + 1,
  };
  cb.accusations.push(record);
  return { ok: true, record };
}

export function finalAccusation(cb, mysteryId) {
  for (let i = cb.accusations.length - 1; i >= 0; i--) {
    if (cb.accusations[i].mystery === mysteryId) return cb.accusations[i];
  }
  return null;
}
