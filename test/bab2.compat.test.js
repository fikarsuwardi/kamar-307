import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMemoryStorage, SAVE_VERSION } from '../src/core/save.js';
import { checkTimeline, moveTimelineItem } from '../src/core/casebook.js';
import { check } from '../src/core/conditions.js';
import { timelineSummary } from '../src/ui/model.js';
import { makeGame, playDialogue } from './_helpers.js';

// Kompatibilitas simpanan: dua simpanan v1 sungguhan, direkam dari HEAD 8069355 (sebelum Bab 2 ada),
// harus tetap terbaca dan bisa diteruskan sampai ke akhir Bab 2 tanpa migrasi.

const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');

function loadFixture(name) {
  const raw = readFileSync(join(fixtureDir, name), 'utf8');
  const storage = createMemoryStorage();
  storage.setItem('k307:save', raw);
  const ctx = makeGame({ storage });
  const res = ctx.game.loadGame();
  return { ...ctx, res, saved: JSON.parse(raw) };
}

// Dari lobi Bab 2 sampai akhir potongan, memakai hanya API yang dipakai UI.
function mainkanBab2({ game, sched }) {
  game.interact('h_laci_meja');
  game.interact('h_pintu_arsip');
  game.interact('h_rak');
  game.interact('h_buku_tamu');
  while (game.dialogue) game.advanceDialogue();
  game.interact('h_pemutar');
  sched.advance(31000);
  playDialogue(game, ['Tekan STOP']);
  sched.advance(8000);
  assert.equal(game.busy, false);
  game.interact('h_pintu_keluar');
  game.interact('h_tangga');
  game.interact('h_lukisan');
  game.compareEvidence('ev_transkrip_rekaman', 'ev_rekaman_pertama');
  game.compareEvidence('ev_buku_tamu', 'ev_berkas_polisi');
  game.compareEvidence('ev_buku_tamu', 'ev_kertas_lukisan');
  const urut = ['t_maya_rekam', 't_hilang_pertama', 't_hilang_wiryo', 't_hilang_ketujuh', 't_bima_masuk', 't_bima_keluar_register', 't_jam_berhenti'];
  for (const id of urut) game.placeOnTimeline(id);
}

test('versi simpanan tetap 1: Bab 2 hanya menambah flag dan bukti, bentuk state tidak berubah', () => {
  assert.equal(SAVE_VERSION, 1);
  for (const f of ['save-v1-bab1-tengah.json', 'save-v1-bab1-selesai.json']) {
    assert.equal(JSON.parse(readFileSync(join(fixtureDir, f), 'utf8')).v, 1, f);
  }
});

test('simpanan Bab 1 yang sudah selesai terbaca, menawarkan Bab 2, dan bisa dimainkan sampai akhir Bab 2', () => {
  const ctx = loadFixture('save-v1-bab1-selesai.json');
  const { game, res, ofType } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.state.chapter, 1);
  assert.equal(game.state.roomId, 'lobi');
  assert.equal(game.state.evidence.status.ev_berkas_polisi, 'terverifikasi');
  assert.equal(game.state.evidence.status.ev_catatan_checkout, 'palsu');
  assert.equal(game.state.evidence.status.ev_daftar_tamu_lama, 'terkontaminasi');
  assert.ok(game.state.casebook.conclusions.bima, 'kesimpulan pemain tetap ada');
  assert.equal(game.objective(), null);
  assert.deepEqual(game.pendingChapter(), { n: 2, label: 'Bab 2: Tiga Belas Menit', title: 'Tiga Belas Menit' });
  assert.equal(ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');

  assert.equal(game.beginNextChapter().ok, true);
  assert.equal(game.state.chapter, 2);
  assert.equal(game.state.time, '03.14');
  assert.ok(game.roomView().hotspots.some((h) => h.id === 'h_pintu_arsip'));
  mainkanBab2(ctx);
  assert.equal(game.flag('tuntas_bab2'), true);
  assert.equal(game.timelineView().ordered, true);
  assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'palsu');
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'terverifikasi');
  assert.deepEqual(ofType('chapter:complete').map((c) => c.chapter), [2]);
  assert.equal(ctx.bus.errors.length, 0);
});

test('simpanan di tengah Bab 1 terbaca, bisa menuntaskan Bab 1, lalu terus ke Bab 2', () => {
  const ctx = loadFixture('save-v1-bab1-tengah.json');
  const { game, sched, res } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.state.time, '23.40');
  assert.equal(game.pendingChapter(), null, 'Bab 1 belum tuntas');
  assert.equal(game.beginNextChapter().reason, 'belum_tuntas');

  game.compareEvidence('ev_berkas_polisi', 'ev_jam_bima');
  game.interact('h_ranjang');
  sched.advance(64000);
  game.interact('h_celah');
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_papan_kunci');
  game.compareEvidence('ev_berkas_polisi', 'ev_kunci_kembali');
  assert.equal(game.flag('tuntas_bab1'), true);
  assert.equal(game.pendingChapter().n, 2);

  assert.equal(game.beginNextChapter().ok, true);
  mainkanBab2(ctx);
  assert.equal(game.flag('tuntas_bab2'), true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('muat simpanan di tengah Bab 2: kembali ke titik terakhir yang tersimpan, keputusan rekaman belum diambil', () => {
  const ctx = loadFixture('save-v1-bab1-selesai.json');
  const { game, sched, storage } = ctx;
  game.beginNextChapter();
  game.interact('h_laci_meja');
  game.interact('h_pintu_arsip');
  game.interact('h_buku_tamu');
  while (game.dialogue) game.advanceDialogue();
  game.interact('h_pemutar');
  sched.advance(31000);
  assert.equal(game.dialogueView().id, 'keputusan_rekaman');

  // Selama adegan dan dialog keputusan berjalan, simpanan tidak berubah: rekaman bisa diputar ulang.
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.chapter, 2);
  assert.equal(b.game.state.roomId, 'ruang_arsip');
  assert.equal(b.game.flag('buku_tamu_dibaca'), true);
  assert.equal(b.game.flag('rekaman_diputar'), undefined);
  assert.equal(b.game.state.evidence.found.includes('ev_rekaman_pertama'), false);
  assert.equal(b.game.objective().id, 'o_lukisan');
  b.game.interact('h_pemutar');
  assert.equal(b.game.busy, true, 'rekaman bisa diputar lagi setelah muat');

  // Setelah keputusan diambil dan adegan selesai, simpanan baru memuat hasilnya.
  playDialogue(game, ['Biarkan pitanya']);
  sched.advance(15000);
  const c = makeGame({ storage });
  assert.equal(c.game.loadGame().ok, true);
  assert.equal(c.game.flag('keputusan_rekaman'), 'biarkan');
  assert.equal(c.game.flag('lorong_memanjang'), true);
  assert.equal(c.game.state.time, '03.44');
  assert.ok(c.game.state.evidence.found.includes('ev_ujung_pita'));
  c.game.interact('h_pintu_keluar');
  c.game.interact('h_tangga');
  assert.equal(c.game.roomView().artState.longer, true);
});

// ---------- Model linimasa ----------

test('moveTimelineItem menukar tetangga, tidak mengubah daftar asli, dan diam di ujung', () => {
  const ids = ['a', 'b', 'c'];
  assert.deepEqual(moveTimelineItem(ids, 'b', -1), ['b', 'a', 'c']);
  assert.deepEqual(moveTimelineItem(ids, 'b', 1), ['a', 'c', 'b']);
  assert.deepEqual(moveTimelineItem(ids, 'a', -1), ['a', 'b', 'c']);
  assert.deepEqual(moveTimelineItem(ids, 'c', 1), ['a', 'b', 'c']);
  assert.deepEqual(moveTimelineItem(ids, 'x', 1), ['a', 'b', 'c']);
  assert.deepEqual(ids, ['a', 'b', 'c']);
});

test('kondisi {timeline}: lengkap, berurutan, dan jumlah minimal', () => {
  const api = (r) => ({ timeline: () => r });
  const c = { timeline: { complete: true, ordered: true, min: 5 } };
  assert.equal(check(c, api({ complete: true, ordered: true, placed: 7 })), true);
  assert.equal(check(c, api({ complete: true, ordered: true, placed: 3 })), false, 'kurang dari min');
  assert.equal(check(c, api({ complete: false, ordered: true, placed: 7 })), false);
  assert.equal(check(c, api({ complete: true, ordered: false, placed: 7 })), false);
  assert.equal(check({ timeline: { ordered: true } }, api({ complete: false, ordered: true, placed: 1 })), true);
});

test('timelineView: peristiwa terbuka mengikuti bukti, dan ringkasan tidak membocorkan urutan benar', () => {
  const { game } = makeGame();
  game.newGame();
  let v = game.timelineView();
  assert.equal(v.total, 0);
  assert.match(timelineSummary(v), /Belum ada peristiwa/);

  for (const id of ['ev_buku_tamu', 'ev_rekaman_pertama', 'ev_catatan_checkout']) game.addEvidence(id);
  v = game.timelineView();
  assert.equal(v.total, 6);
  assert.equal(v.placed.length, 0);
  assert.match(timelineSummary(v), /0 dari 6/);

  game.placeOnTimeline('t_hilang_wiryo');
  game.placeOnTimeline('t_hilang_pertama');
  v = game.timelineView();
  assert.equal(v.ordered, false);
  assert.equal(v.conflicts.length, 1);
  const kalimat = timelineSummary(v);
  assert.match(kalimat, /keliru/);
  assert.match(kalimat, /2014/);
  assert.match(kalimat, /2006/);
  assert.equal(v.available.length, 4);
  assert.deepEqual(v.placed.map((e) => e.sourceTitle), ['Buku Tamu Hotel Aruna', 'Buku Tamu Hotel Aruna']);

  game.moveOnTimeline('t_hilang_pertama', -1);
  v = game.timelineView();
  assert.equal(v.ordered, true);
  assert.match(timelineSummary(v), /masuk akal/);
  assert.equal(checkTimeline(game.state.casebook, game.state.evidence, game.content.timeline).complete, false);
  assert.equal(game.setTimeline(['t_jam_berhenti']).ok, false, 'peristiwa yang belum terbuka ditolak');
});

test('linimasa: urutan benar menurut data, tanpa dua peristiwa dengan urutan sama', () => {
  const { game } = makeGame();
  const orders = game.content.timeline.map((e) => e.order);
  assert.equal(new Set(orders).size, orders.length);
  const sorted = [...game.content.timeline].sort((a, b) => a.order - b.order);
  assert.deepEqual(sorted.map((e) => e.id), [
    't_maya_bangun',
    't_maya_rekam',
    't_hadi_dipaksa',
    't_ratna_menelepon',
    't_nara_membuka_pintu',
    't_ratna_dimakamkan',
    't_hilang_pertama',
    't_hilang_wiryo',
    't_hilang_ketujuh',
    't_surat_dimas',
    't_arya_meninggal',
    't_pesan_bima',
    't_bima_masuk',
    't_teh_bima',
    't_bima_keluar_register',
    't_jam_berhenti',
    't_bima_dipindah',
  ]);
  for (const e of game.content.timeline) assert.ok(game.registry.get(e.source), `${e.id}: bukti sumber ada`);
});
