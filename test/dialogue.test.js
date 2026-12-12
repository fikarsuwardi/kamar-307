import test from 'node:test';
import assert from 'node:assert/strict';
import { createDialogueRunner } from '../src/core/dialogue.js';

function io(flags = {}) {
  const seen = new Set();
  const applied = [];
  return {
    flags,
    seen,
    applied,
    check: (c) => (c === undefined ? true : Boolean(flags[c.flag])),
    apply: (e) => applied.push(...[].concat(e || [])),
    seenFn: (k) => seen.has(k),
    markSeen: (k) => seen.add(k),
    toIo() {
      return { check: this.check, apply: this.apply, seen: this.seenFn, markSeen: this.markSeen };
    },
  };
}

const def = {
  id: 'd',
  start: 'a',
  onEnd: [{ set: 'selesai' }],
  nodes: {
    a: {
      effects: [{ set: 'masuk_a' }],
      lines: [
        { who: 'dimas', text: 'Satu.' },
        { who: 'nara', text: 'Rahasia.', when: { flag: 'tahu' } },
        { who: 'dimas', text: 'Dua.' },
      ],
      options: [
        { id: 'x', text: 'Ke b (sekali)', goto: 'b', once: true },
        { id: 'y', text: 'Hanya bila tahu', goto: 'b', when: { flag: 'tahu' } },
        { id: 'z', text: 'Selesai', end: true, effects: [{ set: 'pilih_z' }] },
      ],
    },
    b: { lines: [{ who: 'narator', text: 'Di b.' }], effects: [{ set: 'masuk_b' }], next: 'a' },
  },
};

test('dialog: baris per langkah, baris bersyarat disaring, efek node dijalankan saat masuk', () => {
  const h = io({});
  const r = createDialogueRunner(def, h.toIo());
  assert.deepEqual(h.applied, [{ set: 'masuk_a' }]);
  assert.equal(r.view().text, 'Satu.');
  assert.equal(r.view().progress.total, 2, 'baris dengan when salah tidak dihitung');
  r.advance();
  assert.equal(r.view().text, 'Dua.');
  r.advance();
  const v = r.view();
  assert.equal(v.kind, 'options');
  assert.equal(v.text, 'Dua.', 'pilihan menampilkan baris terakhir sebagai konteks');
  assert.deepEqual(v.options.map((o) => o.text), ['Ke b (sekali)', 'Selesai']);
});

test('dialog: pilihan once hilang setelah dipakai, when menampilkan opsi baru, dan akhir menjalankan onEnd', () => {
  const h = io({ tahu: true });
  const r = createDialogueRunner(def, h.toIo());
  r.advance();
  r.advance();
  r.advance(); // tiga baris karena tahu = true
  assert.deepEqual(r.view().options.map((o) => o.text), ['Ke b (sekali)', 'Hanya bila tahu', 'Selesai']);
  assert.equal(r.choose(0), true);
  assert.equal(r.view().text, 'Di b.');
  r.advance(); // b selesai, next 'a'
  assert.equal(r.view().kind, 'line');
  assert.equal(r.view().node, 'a');
  r.advance();
  r.advance();
  r.advance();
  assert.deepEqual(r.view().options.map((o) => o.text), ['Hanya bila tahu', 'Selesai'], 'opsi once sudah hilang');
  assert.equal(r.isDone(), false);
  r.choose(1);
  assert.equal(r.isDone(), true);
  assert.deepEqual(r.view(), { id: 'd', done: true });
  assert.ok(h.applied.some((e) => e.set === 'pilih_z'));
  assert.ok(h.applied.some((e) => e.set === 'selesai'), 'onEnd dijalankan');
  assert.equal(r.choose(0), false, 'tidak bisa memilih setelah selesai');
  assert.ok(h.seen.has('d:a#x'), 'pilihan tercatat sudah dilihat');
});

test('dialog: node tanpa baris langsung menampilkan opsi, node tanpa jalan keluar mengakhiri dialog', () => {
  const h = io({});
  const r = createDialogueRunner(
    {
      id: 'q',
      start: 'p',
      nodes: { p: { options: [{ text: 'Lanjut', goto: 'q2' }] }, q2: { lines: [{ who: 'nara', text: 'Habis.' }] } },
    },
    h.toIo(),
  );
  assert.equal(r.view().kind, 'options');
  r.choose(0);
  assert.equal(r.view().text, 'Habis.');
  r.advance();
  assert.equal(r.isDone(), true);
});

test('dialog: node yang tidak ada dilaporkan jelas', () => {
  assert.throws(() => createDialogueRunner({ id: 'x', start: 'tidak_ada', nodes: {} }, io().toIo()), /node tidak ada/);
});
