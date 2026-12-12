import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEvidenceState,
  createRegistry,
  addEvidence,
  compare,
  describe,
  toggleImportant,
  refreshStatuses,
  statusOf,
  STATUS,
} from '../src/core/evidence.js';

// Dunia kecil untuk menguji aturan:
//   claim   didukung s1 dan s2 (sumber berbeda), juga s2b (sumber SAMA dengan s2)
//   solo    hanya didukung satu sumber
//   fog     terkontaminasi bawaan, bisa dibersihkan oleh `clear`
//   forged  palsu: bertentangan dengan `solid` (kredibel) dan `fog` (tidak kredibel)
//   liar    palsu yang ikut mendukung `claim2` sebelum terbongkar
const defs = [
  {
    id: 'claim', title: 'Klaim', mysteries: ['tamu'], source: 'a',
    links: [
      { to: 's1', type: 'supports', note: 'n1' },
      { to: 's2', type: 'supports', note: 'n2' },
      { to: 's2b', type: 'supports', note: 'n2b' },
    ],
  },
  { id: 's1', title: 'Pendukung 1', mysteries: ['tamu'], source: 'b' },
  { id: 's2', title: 'Pendukung 2', mysteries: ['tamu'], source: 'c' },
  { id: 's2b', title: 'Pendukung 2b', mysteries: ['tamu'], source: 'c' },
  { id: 'solo', title: 'Sendiri', mysteries: ['tamu'], source: 'd', links: [{ to: 's1', type: 'supports', note: 'x' }] },
  { id: 'fog', title: 'Kabut', mysteries: ['nara'], source: 'e', taint: { reason: 'Karena takut.', clearedBy: ['clear'] } },
  { id: 'clear', title: 'Penjernih', mysteries: ['nara'], source: 'f' },
  {
    id: 'forged', title: 'Palsu', mysteries: ['bima'], source: 'g', nature: 'fake', fakeReason: 'Ditulis ulang.',
    links: [
      { to: 'solid', type: 'contradicts', note: 'tidak cocok' },
      { to: 'fog', type: 'contradicts', note: 'kabut menolak' },
    ],
  },
  { id: 'solid', title: 'Kokoh', mysteries: ['bima'], source: 'h' },
  {
    id: 'liar', title: 'Pembohong', mysteries: ['tamu'], source: 'i', nature: 'fake', fakeReason: 'Bohong.',
    links: [
      { to: 'claim2', type: 'supports', note: 'tampak mendukung' },
      { to: 'solid', type: 'contradicts', note: 'bohong lawan fakta' },
    ],
  },
  { id: 'claim2', title: 'Klaim kedua', mysteries: ['tamu'], source: 'j', links: [{ to: 's1', type: 'supports', note: 'ok' }] },
];

const setup = () => ({ es: createEvidenceState(), reg: createRegistry(defs) });
const st = (es, reg, id) => es.status[id] ?? statusOf(es, reg, id);

test('registry valid dan mengenali data yang rusak', () => {
  assert.deepEqual(createRegistry(defs).validate(), []);
  const bad = createRegistry([
    { id: 'a', title: 'A', links: [{ to: 'zzz', type: 'supports', note: 'n' }] },
    { id: 'a', title: 'A lagi' },
    { id: 'p', title: 'P', nature: 'fake', fakeReason: 'x' },
  ]);
  const msg = bad.validate().join('\n');
  assert.match(msg, /bukti ganda/);
  assert.match(msg, /link ke bukti tidak ada/);
  assert.match(msg, /tidak akan pernah terbongkar|tak akan pernah terbongkar/);
});

test('bukti baru dimulai Tidak stabil; hubungan baru dihitung setelah dibandingkan', () => {
  const { es, reg } = setup();
  for (const id of ['claim', 's1', 's2']) addEvidence(es, reg, id);
  assert.equal(st(es, reg, 'claim'), STATUS.UNSTABLE, 'dimiliki saja belum cukup, harus dibandingkan');
  compare(es, reg, 'claim', 's1');
  assert.equal(st(es, reg, 'claim'), STATUS.UNSTABLE, 'satu pendukung belum cukup');
  const r = compare(es, reg, 'claim', 's2');
  assert.equal(r.type, 'supports');
  assert.equal(st(es, reg, 'claim'), STATUS.VERIFIED);
  assert.deepEqual(r.changes, [{ id: 'claim', from: STATUS.UNSTABLE, to: STATUS.VERIFIED }]);
});

test('dua bukti dari sumber yang sama dihitung satu', () => {
  const { es, reg } = setup();
  for (const id of ['claim', 's2', 's2b']) addEvidence(es, reg, id);
  compare(es, reg, 'claim', 's2');
  compare(es, reg, 'claim', 's2b');
  assert.equal(st(es, reg, 'claim'), STATUS.UNSTABLE);
  addEvidence(es, reg, 's1');
  compare(es, reg, 'claim', 's1');
  assert.equal(st(es, reg, 'claim'), STATUS.VERIFIED);
});

test('membandingkan pasangan tak berkaitan atau bukti yang belum dimiliki', () => {
  const { es, reg } = setup();
  addEvidence(es, reg, 's1');
  addEvidence(es, reg, 'solid');
  const none = compare(es, reg, 's1', 'solid');
  assert.equal(none.ok, true);
  assert.equal(none.type, 'none');
  assert.match(none.note, /Tidak ada hubungan/);
  assert.equal(compare(es, reg, 's1', 'claim').reason, 'belum_dimiliki');
  assert.equal(compare(es, reg, 's1', 's1').reason, 'sama');
  assert.equal(compare(es, reg, 'solid', 's1').already, true);
});

test('terkontaminasi bawaan dan bisa dibersihkan oleh bukti lain', () => {
  const { es, reg } = setup();
  addEvidence(es, reg, 'fog');
  assert.equal(st(es, reg, 'fog'), STATUS.CONTAMINATED);
  assert.equal(describe(es, reg, 'fog').reason, 'Karena takut.');
  const res = addEvidence(es, reg, 'clear');
  assert.deepEqual(res.changes.find((c) => c.id === 'fog'), { id: 'fog', from: STATUS.CONTAMINATED, to: STATUS.UNSTABLE });
});

test('terkontaminasi tidak dihitung sebagai pendukung', () => {
  const { es, reg } = setup();
  const local = createRegistry([
    { id: 'm', title: 'M', mysteries: ['tamu'], source: 'm', links: [{ to: 'x', type: 'supports', note: 'n' }, { to: 'y', type: 'supports', note: 'n' }] },
    { id: 'x', title: 'X', mysteries: ['tamu'], source: 'x' },
    { id: 'y', title: 'Y', mysteries: ['tamu'], source: 'y', taint: { reason: 'takut' } },
  ]);
  for (const id of ['m', 'x', 'y']) addEvidence(es, local, id);
  compare(es, local, 'm', 'x');
  compare(es, local, 'm', 'y');
  assert.equal(statusOf(es, local, 'm'), STATUS.UNSTABLE);
  void reg;
});

test('palsu hanya terbongkar oleh bukti KREDIBEL yang bertentangan dan sudah dibandingkan', () => {
  const { es, reg } = setup();
  addEvidence(es, reg, 'forged');
  assert.equal(st(es, reg, 'forged'), STATUS.UNSTABLE, 'tampak biasa sebelum terbongkar');
  assert.equal(describe(es, reg, 'forged').reason.includes('Ditulis ulang'), false, 'alasan palsu tidak bocor');
  addEvidence(es, reg, 'solid');
  assert.equal(st(es, reg, 'forged'), STATUS.UNSTABLE, 'dimiliki saja belum membongkar');
  const r = compare(es, reg, 'forged', 'solid');
  assert.equal(r.type, 'contradicts');
  assert.equal(st(es, reg, 'forged'), STATUS.FAKE);
  assert.deepEqual(r.changes, [{ id: 'forged', from: STATUS.UNSTABLE, to: STATUS.FAKE }]);
  assert.equal(describe(es, reg, 'forged').reason, 'Ditulis ulang.');
});

test('bukti terkontaminasi tidak bisa membongkar palsu', () => {
  const { es, reg } = setup();
  addEvidence(es, reg, 'forged');
  addEvidence(es, reg, 'fog');
  compare(es, reg, 'forged', 'fog');
  assert.equal(st(es, reg, 'forged'), STATUS.UNSTABLE);
  addEvidence(es, reg, 'clear'); // fog dibersihkan, kini kredibel
  assert.equal(st(es, reg, 'forged'), STATUS.FAKE);
});

test('palsu yang belum terbongkar bisa ikut memverifikasi, lalu verifikasi gugur setelah terbongkar', () => {
  const { es, reg } = setup();
  for (const id of ['claim2', 'liar', 's1', 'solid']) addEvidence(es, reg, id);
  compare(es, reg, 'claim2', 'liar');
  compare(es, reg, 'claim2', 's1');
  assert.equal(st(es, reg, 'claim2'), STATUS.VERIFIED, 'jebakan: dua pendukung, salah satunya palsu');
  const r = compare(es, reg, 'liar', 'solid');
  assert.equal(st(es, reg, 'liar'), STATUS.FAKE);
  assert.equal(st(es, reg, 'claim2'), STATUS.UNSTABLE, 'verifikasi gugur');
  assert.deepEqual(
    r.changes.map((c) => [c.id, c.from, c.to]).sort(),
    [['claim2', STATUS.VERIFIED, STATUS.UNSTABLE], ['liar', STATUS.UNSTABLE, STATUS.FAKE]].sort(),
  );
});

test('tandai penting, penambahan ganda, dan bukti tak dikenal', () => {
  const { es, reg } = setup();
  assert.throws(() => addEvidence(es, reg, 'tidak_ada'), /tidak dikenal/);
  assert.equal(addEvidence(es, reg, 's1').added, true);
  assert.equal(addEvidence(es, reg, 's1').added, false);
  assert.equal(toggleImportant(es, 'solid'), false, 'belum dimiliki');
  assert.equal(toggleImportant(es, 's1'), true);
  assert.equal(describe(es, reg, 's1').important, true);
  assert.equal(toggleImportant(es, 's1'), false);
  assert.deepEqual(refreshStatuses(es, reg), []);
});
