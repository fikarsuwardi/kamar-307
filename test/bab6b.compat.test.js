import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAVE_VERSION } from '../src/core/save.js';
import { content } from '../story/index.js';
import { hitungBuktiInti, kelimaBuktiTerverifikasi, BUKTI_INTI } from '../data/ending.js';
import { makeGame, loadFixture, mainkanBab6, playDialogue, bandingkanSemua, susunLinimasaBenar } from './_helpers.js';

// Kompatibilitas simpanan untuk Bab 6 Tahap B. Simpanan akhir Tahap A (direkam dari HEAD b9b3940, sebelum keputusan akhir ada)
// harus terbaca tanpa migrasi, tetap bentuk v1, dan bisa diteruskan sampai salah satu dari empat ending. Simpanan yang lebih
// tua (akhir Bab 5, di tengah Tahap A) juga harus tetap bisa dimainkan sampai ending.

const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');
const baca = (f) => JSON.parse(readFileSync(join(fixtureDir, f), 'utf8'));

const TAHAP_A = [
  'save-v1-bab6a-selesai-naik-salin.json',
  'save-v1-bab6a-selesai-naik-serahkan.json',
  'save-v1-bab6a-selesai-rekaman-salin.json',
  'save-v1-bab6a-selesai-rekaman-serahkan.json',
  'save-v1-bab6a-lima-bukti.json',
  'save-v1-bab6a-bukti-lemah.json',
];
const BAB5 = [
  'save-v1-bab5-selesai-naik-salin.json',
  'save-v1-bab5-selesai-naik-serahkan.json',
  'save-v1-bab5-selesai-rekaman-salin.json',
  'save-v1-bab5-selesai-rekaman-serahkan.json',
];

const KEPUTUSAN = ['Saya tidak menghapus apa pun', 'Rekaman ini keluar', 'Hapus semuanya', 'Saya yang membuka pintu itu'];

function mulaiFinale(ctx) {
  assert.equal(ctx.game.beginFinale().ok, true);
  ctx.sched.advance(12000);
  assert.ok(ctx.game.dialogue);
}

test('simpanan akhir Tahap A: versi 1, bentuk state sama dengan permainan baru, semua bukti dan catatannya dikenal', () => {
  assert.equal(SAVE_VERSION, 1);
  const baru = makeGame();
  baru.game.newGame();
  const kunci = Object.keys(baru.game.state).sort();
  const ids = new Set(content.evidence.map((e) => e.id));
  const notes = new Set(Object.keys(content.notes));
  for (const f of [...TAHAP_A, 'save-v1-bab6a-tengah.json']) {
    const d = baca(f);
    assert.equal(d.v, 1, f);
    assert.deepEqual(Object.keys(d.state).sort(), kunci, f);
    for (const id of d.state.evidence.found) assert.ok(ids.has(id), `${f}: ${id}`);
    for (const e of d.state.casebook.entries) if (e.ref) assert.ok(notes.has(e.ref) || ids.has(e.ref), `${f}: ${e.ref}`);
    // Tahap A tidak pernah menyimpan flag atau catatan Tahap B.
    for (const k of ['akhir_dimulai', 'akhir_tawaran', 'keputusan_akhir', 'ending', 'ending_tercapai', 'akhir_pintu']) assert.equal(d.state.flags[k], undefined, `${f}: ${k}`);
    assert.ok(!d.state.casebook.entries.some((e) => e.ref === 'note_ratna_menunggu' || e.ref === 'note_tangga_darurat'), f);
  }
});

for (const berkas of TAHAP_A) {
  test(`${berkas}: terbaca tanpa migrasi, keputusan akhir ditawarkan, dan bisa diselesaikan lewat keempat keputusan`, () => {
    const lemah = berkas.includes('lemah');
    for (const pilihan of KEPUTUSAN) {
      const ctx = loadFixture(berkas);
      const { game } = ctx;
      assert.equal(ctx.res.ok, true);
      assert.equal(game.state.chapter, 6);
      assert.equal(game.flag('tuntas_bab6'), true);
      assert.equal(game.objective().id, 'o_temui_ratna');
      assert.equal(ctx.ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
      assert.equal(ctx.ofType('ending:reached').length, 0, 'belum ada ending untuk simpanan Tahap A');
      assert.deepEqual(game.pendingFinale(), { n: 6, label: 'Bab 6: Check-out', started: false });
      assert.equal(game.canRewindDecision(), false, 'tidak ada salinan lama yang terbawa');
      assert.deepEqual(game.store.readEndings(), []);
      const inti = hitungBuktiInti(game.state.evidence.status);
      assert.equal(inti >= 3, !lemah);
      assert.ok(BUKTI_INTI.length === 8);
      mulaiFinale(ctx);
      playDialogue(game, [pilihan]);
      ctx.sched.advance(300000);
      assert.equal(game.flag('ending_tercapai'), true, pilihan);
      assert.equal(ctx.ofType('ending:reached').length, 1);
      assert.equal(ctx.bus.errors.length, 0);
    }
  });
}

test('lima-bukti: lima bukti Ratna-Maya Terverifikasi dan keputusan "mengungkap masa lalu" berujung Ending Rahasia', () => {
  const ctx = loadFixture('save-v1-bab6a-lima-bukti.json');
  assert.equal(kelimaBuktiTerverifikasi(ctx.game.state.evidence.status), true);
  mulaiFinale(ctx);
  playDialogue(ctx.game, ['Saya yang membuka pintu itu']);
  ctx.sched.advance(300000);
  assert.equal(ctx.game.flag('ending'), 'rahasia');
  assert.equal(ctx.ofType('ending:reached')[0].label, 'Ending Rahasia');
});

test('simpanan di tengah Tahap A diteruskan sampai selesai lalu keputusan akhir diambil, dan tidak ada tombol keputusan sebelum tuntas', () => {
  const ctx = loadFixture('save-v1-bab6a-tengah.json');
  const { game } = ctx;
  assert.equal(game.flag('tuntas_bab6'), undefined);
  assert.equal(game.pendingFinale(), null, 'keputusan akhir belum terbuka sebelum Tahap A tuntas');
  assert.equal(game.beginFinale().ok, false);
  bandingkanSemua(game);
  susunLinimasaBenar(game);
  game.accuse('maya', { suspect: 'arya', evidence: ['ev_rekaman_terakhir_rusak', 'ev_pengakuan_hadi', 'ev_buku_tamu'].filter((id) => game.state.evidence.found.includes(id)) });
  assert.equal(game.flag('tuntas_bab6'), true);
  assert.deepEqual(game.pendingFinale(), { n: 6, label: 'Bab 6: Check-out', started: false });
  assert.equal(ctx.ofType('chapter:complete').filter((c) => c.chapter === 6).at(-1).finale, true);
  mulaiFinale(ctx);
  playDialogue(game, ['Saya tidak menghapus apa pun']);
  ctx.sched.advance(300000);
  assert.equal(game.flag('ending'), 'kebenaran_terbuka');
  assert.equal(ctx.bus.errors.length, 0);
});

test('simpanan akhir Bab 5 (empat jalur, dua ingatan) dimainkan dari awal Bab 6 sampai ending dengan semua keputusan', () => {
  for (const berkas of BAB5) {
    for (const ingatan of ['cerita', 'simpan']) {
      for (const [i, pilihan] of KEPUTUSAN.entries()) {
        // Dua ingatan x empat keputusan hanya penuh untuk satu berkas, supaya tes tidak makan waktu: lainnya satu ingatan dan satu keputusan.
        if (berkas !== BAB5[0] && (ingatan === 'simpan' || i > 0) && !(berkas === BAB5[2] && i === 1)) continue;
        const ctx = loadFixture(berkas);
        mainkanBab6(ctx, { ingatan });
        assert.equal(ctx.game.flag('tuntas_bab6'), true);
        mulaiFinale(ctx);
        playDialogue(ctx.game, [pilihan]);
        ctx.sched.advance(300000);
        assert.equal(ctx.game.flag('ending_tercapai'), true, `${berkas} ${ingatan} ${pilihan}`);
        assert.equal(ctx.game.flag('keputusan_ingatan'), ingatan);
        assert.equal(ctx.ofType('ending:reached').length, 1);
        assert.equal(ctx.bus.errors.length, 0);
      }
    }
  }
});

test('simpanan lama tidak mengandung peristiwa atau kunci penyimpanan Tahap B, dan kunci baru terpisah dari simpanan permainan', () => {
  const ctx = loadFixture('save-v1-bab6a-selesai-naik-salin.json');
  const kunci = [];
  const asli = ctx.storage.setItem.bind(ctx.storage);
  ctx.storage.setItem = (k, v) => {
    kunci.push(k);
    asli(k, v);
  };
  mulaiFinale(ctx);
  playDialogue(ctx.game, ['Hapus semuanya']);
  ctx.sched.advance(300000);
  assert.deepEqual([...new Set(kunci)].sort(), ['k307:endings', 'k307:rewind', 'k307:save']);
  assert.ok(ctx.storage.getItem('k307:endings'));
  // Simpanan permainan tetap v1 dan bisa dibaca versi Tahap A (flag baru hanya flag bebas).
  const raw = JSON.parse(ctx.storage.getItem('k307:save'));
  assert.equal(raw.v, 1);
  assert.equal(raw.state.flags.ending, 'hotel_menang');
  const dir = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'story/bab6');
  assert.ok(readdirSync(dir).includes('keputusan.js'));
});
