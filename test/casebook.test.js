import test from 'node:test';
import assert from 'node:assert/strict';
import { createEvidenceState, createRegistry, addEvidence, compare, STATUS } from '../src/core/evidence.js';
import {
  createCasebookState,
  addEntry,
  entriesFor,
  setConclusion,
  conclusionHealth,
  flagConclusionsForReview,
  unlockedTimelineEvents,
  setTimeline,
  checkTimeline,
  accuse,
  canAccuse,
  finalAccusation,
  visibleHypotheses,
} from '../src/core/casebook.js';

const mystery = {
  id: 'maya',
  hypotheses: [
    { id: 'arya', text: 'Arya' },
    { id: 'hadi', text: 'Hadi' },
    { id: 'rahasia', text: 'Rahasia', from: 4 },
  ],
  accusation: { unlockChapter: 5, minEvidence: 2, suspects: ['arya', 'hadi'] },
  truth: { suspect: 'arya' },
};

const defs = [
  { id: 'e1', title: 'E1', mysteries: ['maya'], source: 'a', links: [{ to: 'e2', type: 'supports', note: 'n' }, { to: 'e3', type: 'supports', note: 'n' }] },
  { id: 'e2', title: 'E2', mysteries: ['maya'], source: 'b' },
  { id: 'e3', title: 'E3', mysteries: ['maya'], source: 'c' },
  { id: 'bad', title: 'Bad', mysteries: ['maya'], source: 'd', nature: 'fake', fakeReason: 'palsu', links: [{ to: 'e2', type: 'contradicts', note: 'n' }] },
];

function world() {
  const es = createEvidenceState();
  const reg = createRegistry(defs);
  const cb = createCasebookState();
  return { es, reg, cb };
}

test('entri otomatis unik per id dan terkelompok per misteri', () => {
  const { cb } = world();
  assert.equal(addEntry(cb, { id: 'a', mystery: 'maya', text: 'satu' }), true);
  assert.equal(addEntry(cb, { id: 'a', mystery: 'maya', text: 'lagi' }), false);
  addEntry(cb, { id: 'b', mystery: 'tamu', text: 'dua', kind: 'catatan', chapter: 2 });
  assert.equal(cb.entries.length, 2);
  assert.deepEqual(entriesFor(cb, 'tamu').map((e) => e.id), ['b']);
  assert.equal(cb.entries[1].order, 2);
});

test('kesimpulan: hipotesis bergantung bab, bukti harus dimiliki, revisi tercatat', () => {
  const { es, reg, cb } = world();
  addEvidence(es, reg, 'e1');
  assert.deepEqual(visibleHypotheses(mystery, 1).map((h) => h.id), ['arya', 'hadi']);
  assert.deepEqual(visibleHypotheses(mystery, 4).map((h) => h.id), ['arya', 'hadi', 'rahasia']);
  assert.equal(setConclusion(cb, es, mystery, { hypothesis: 'rahasia' }, 1).reason, 'hipotesis_tidak_tersedia');
  assert.equal(setConclusion(cb, es, mystery, { hypothesis: 'arya', evidence: ['e2'] }, 1).reason, 'bukti_belum_dimiliki');
  const r1 = setConclusion(cb, es, mystery, { hypothesis: 'arya', evidence: ['e1'] }, 1);
  assert.deepEqual([r1.ok, r1.revision, r1.changed], [true, 1, true]);
  const r2 = setConclusion(cb, es, mystery, { hypothesis: 'hadi', evidence: ['e1'] }, 2);
  assert.deepEqual([r2.revision, r2.changed, r2.previous], [2, true, 'arya']);
  assert.equal(cb.conclusions.maya.history.length, 1);
  assert.equal(cb.conclusions.maya.history[0].hypothesis, 'arya');
  const r3 = setConclusion(cb, es, mystery, { hypothesis: 'hadi', evidence: ['e1'] }, 2);
  assert.equal(r3.changed, false, 'kesimpulan sama tetap dihitung revisi tetapi tidak berubah');
  const r4 = setConclusion(cb, es, mystery, { hypothesis: null }, 2);
  assert.equal(r4.ok, true);
  assert.equal(conclusionHealth(cb, es, 'maya').level, 'kosong');
});

test('kekuatan kesimpulan mengikuti status bukti, dan perubahan status menandai peninjauan', () => {
  const { es, reg, cb } = world();
  for (const id of ['e1', 'e2', 'e3', 'bad']) addEvidence(es, reg, id);
  setConclusion(cb, es, mystery, { hypothesis: 'arya', evidence: [] }, 1);
  assert.equal(conclusionHealth(cb, es, 'maya').level, 'tanpa_bukti');
  setConclusion(cb, es, mystery, { hypothesis: 'arya', evidence: ['e1', 'bad'] }, 1);
  assert.equal(conclusionHealth(cb, es, 'maya').level, 'lemah');

  compare(es, reg, 'e1', 'e2');
  compare(es, reg, 'e1', 'e3');
  assert.equal(es.status.e1, STATUS.VERIFIED);
  assert.equal(conclusionHealth(cb, es, 'maya').level, 'cukup');

  const res = compare(es, reg, 'bad', 'e2'); // 'bad' terbongkar
  assert.equal(es.status.bad, STATUS.FAKE);
  assert.equal(conclusionHealth(cb, es, 'maya').level, 'rapuh');
  const flagged = flagConclusionsForReview(cb, res.changes);
  assert.deepEqual(flagged, ['maya']);
  assert.equal(cb.conclusions.maya.needsReview, true);
  assert.deepEqual(flagConclusionsForReview(cb, res.changes), [], 'tidak ditandai dua kali');

  setConclusion(cb, es, mystery, { hypothesis: 'arya', evidence: ['e1', 'e2'] }, 3);
  assert.equal(cb.conclusions.maya.needsReview, false, 'menyimpan ulang menghapus tanda');
});

test('linimasa: peristiwa terbuka lewat bukti, susunan diperiksa terhadap urutan kanonik', () => {
  const { es, reg, cb } = world();
  const events = [
    { id: 't1', label: 'Satu', order: 1, requires: ['e1'], source: 'e1' },
    { id: 't2', label: 'Dua', order: 2, requires: ['e2'], source: 'e2' },
    { id: 't3', label: 'Tiga', order: 3, requires: ['bad'], source: 'bad' },
  ];
  addEvidence(es, reg, 'e1');
  assert.deepEqual(unlockedTimelineEvents(es, events).map((e) => e.id), ['t1']);
  assert.equal(setTimeline(cb, es, events, ['t2']).reason, 'peristiwa_belum_terbuka');
  for (const id of ['e2', 'bad']) addEvidence(es, reg, id);
  assert.equal(setTimeline(cb, es, events, ['t1', 't1']).reason, 'peristiwa_ganda');
  assert.equal(setTimeline(cb, es, events, ['t2', 't1', 't3']).ok, true);
  let r = checkTimeline(cb, es, events);
  assert.equal(r.ordered, false);
  assert.deepEqual(r.misordered, [['t2', 't1']]);
  assert.equal(r.complete, true);
  setTimeline(cb, es, events, ['t1', 't2', 't3']);
  compare(es, reg, 'bad', 'e2');
  r = checkTimeline(cb, es, events);
  assert.equal(r.ordered, true);
  assert.deepEqual(r.unreliable, ['t3'], 'peristiwa bersumber bukti palsu ditandai tidak andal');
});

test('tuduhan: terkunci sampai bab tertentu, butuh bukti cukup, kekuatan dan kebenaran dicatat', () => {
  const { es, reg, cb } = world();
  for (const id of ['e1', 'e2', 'e3']) addEvidence(es, reg, id);
  compare(es, reg, 'e1', 'e2');
  compare(es, reg, 'e1', 'e3');
  assert.equal(canAccuse(mystery, 4), false);
  assert.equal(accuse(cb, es, mystery, { suspect: 'arya', evidence: ['e1', 'e2'] }, 4).reason, 'belum_terbuka');
  assert.equal(accuse(cb, es, mystery, { suspect: 'zzz', evidence: ['e1', 'e2'] }, 5).reason, 'tersangka_tidak_sah');
  assert.equal(accuse(cb, es, mystery, { suspect: 'arya', evidence: ['e1'] }, 5).reason, 'bukti_kurang');
  assert.equal(accuse(cb, es, mystery, { suspect: 'arya', evidence: ['e1', 'bad'] }, 5).reason, 'bukti_belum_dimiliki');
  const ok = accuse(cb, es, mystery, { suspect: 'hadi', evidence: ['e1', 'e2'] }, 5);
  assert.equal(ok.ok, true);
  assert.equal(ok.record.correct, false);
  const again = accuse(cb, es, mystery, { suspect: 'arya', evidence: ['e1', 'e2'] }, 6);
  assert.equal(again.record.correct, true);
  assert.equal(finalAccusation(cb, 'maya').suspect, 'arya', 'tuduhan terakhir yang berlaku');
  assert.equal(accuse(cb, es, { id: 'x' }, { suspect: 'a' }, 6).reason, 'misteri_tanpa_tuduhan');
});
