import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAVE_VERSION } from '../src/core/save.js';
import { makeGame, loadFixture, mainkanBab3, playDialogue } from './_helpers.js';

// Kompatibilitas simpanan untuk Bab 3. Tiga simpanan Bab 2 sungguhan, direkam dari HEAD bbb6cc8 (sebelum Bab 3
// ada), harus terbaca tanpa migrasi dan bisa diteruskan sampai akhir Bab 3. Dua simpanan Bab 1 yang lebih tua
// juga harus tetap bisa dimainkan sampai akhir Bab 3.

const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');

// Dari lobi Bab 2 sampai akhir potongan (ringkas, memakai API yang sama dengan UI).
function selesaikanBab2(ctx, { pilih }) {
  const { game, sched } = ctx;
  game.interact('h_pemutar');
  sched.advance(31000);
  playDialogue(game, [pilih]);
  sched.advance(15000);
  game.interact('h_pintu_keluar');
  game.interact('h_tangga');
  game.interact('h_lukisan');
  game.compareEvidence('ev_transkrip_rekaman', 'ev_rekaman_pertama');
  game.compareEvidence('ev_buku_tamu', 'ev_berkas_polisi');
  game.compareEvidence('ev_buku_tamu', 'ev_kertas_lukisan');
  for (const id of ['t_maya_rekam', 't_hilang_pertama', 't_hilang_wiryo', 't_hilang_ketujuh', 't_bima_masuk', 't_bima_keluar_register', 't_jam_berhenti']) {
    game.placeOnTimeline(id);
  }
}

test('versi simpanan tetap 1: Bab 3 hanya menambah flag dan bukti, bentuk state tidak berubah', () => {
  assert.equal(SAVE_VERSION, 1);
  const fresh = makeGame();
  fresh.game.newGame();
  const baru = Object.keys(fresh.game.state).sort();
  for (const f of ['save-v1-bab2-tengah.json', 'save-v1-bab2-selesai-hentikan.json', 'save-v1-bab2-selesai-biarkan.json']) {
    const d = JSON.parse(readFileSync(join(fixtureDir, f), 'utf8'));
    assert.equal(d.v, 1, f);
    assert.deepEqual(Object.keys(d.state).sort(), baru, `${f}: bentuk state sama dengan permainan baru`);
  }
});

test('simpanan akhir Bab 2 ("hentikan") terbaca, Bab 3 ditawarkan, dan bisa dimainkan sampai akhir Bab 3', () => {
  const ctx = loadFixture('save-v1-bab2-selesai-hentikan.json');
  const { game, res, ofType } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.state.chapter, 2);
  assert.equal(game.state.roomId, 'lorong_3');
  assert.equal(game.flag('keputusan_rekaman'), 'hentikan');
  assert.equal(game.flag('pita_macet'), true);
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'terverifikasi');
  assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'palsu');
  assert.equal(game.state.evidence.status.ev_suara_berubah, 'terkontaminasi');
  assert.equal(game.pendingChapter().n, 3);
  assert.equal(ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
  assert.equal(game.timelineView().ordered, true);

  mainkanBab3(ctx, { salin: true });
  assert.equal(game.flag('tuntas_bab3'), true);
  assert.equal(game.flag('keputusan_rekaman'), 'hentikan', 'keputusan Bab 2 tidak tertimpa');
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'terverifikasi', 'bukti Bab 1 dan 2 tidak berubah status');
  assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'palsu');
  assert.equal(game.state.evidence.status.ev_suara_berubah, 'tidak_stabil', 'kaset bersih membersihkan kontaminasi');
  assert.deepEqual(ofType('chapter:complete').map((c) => c.chapter), [3]);
  assert.equal(ctx.bus.errors.length, 0);
});

test('simpanan akhir Bab 2 ("biarkan") terbaca, Nara goyah terbawa, dan bisa menyerahkan ke Bu Ratna sampai akhir Bab 3', () => {
  const ctx = loadFixture('save-v1-bab2-selesai-biarkan.json');
  const { game, res } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.state.time, '03.44');
  assert.equal(game.flag('nara_goyah'), true);
  assert.ok(game.state.evidence.found.includes('ev_ujung_pita'));
  mainkanBab3(ctx, { salin: false });
  assert.equal(game.flag('tuntas_bab3'), true);
  assert.equal(game.flag('keputusan_salinan'), 'serahkan');
  assert.equal(game.state.evidence.status.ev_suara_berubah, 'terkontaminasi');
  assert.equal(ctx.bus.errors.length, 0);
});

test('simpanan di tengah Bab 2 terbaca, bisa menuntaskan Bab 2 dengan dua pilihan, lalu terus ke Bab 3', () => {
  for (const [pilih, salin] of [['Tekan STOP', true], ['Biarkan pitanya', false]]) {
    const ctx = loadFixture('save-v1-bab2-tengah.json');
    const { game, res } = ctx;
    assert.equal(res.ok, true);
    assert.equal(game.state.roomId, 'ruang_arsip');
    assert.equal(game.flag('keputusan_rekaman'), undefined);
    assert.equal(game.pendingChapter(), null, 'Bab 2 belum tuntas');
    assert.equal(game.beginNextChapter().reason, 'belum_tuntas');
    selesaikanBab2(ctx, { pilih });
    assert.equal(game.flag('tuntas_bab2'), true);
    assert.equal(game.pendingChapter().n, 3);
    mainkanBab3(ctx, { salin });
    assert.equal(game.flag('tuntas_bab3'), true, pilih);
    assert.equal(ctx.bus.errors.length, 0);
  }
});

test('simpanan Bab 1 yang sudah selesai juga bisa dimainkan lewat Bab 2 sampai akhir Bab 3', () => {
  const ctx = loadFixture('save-v1-bab1-selesai.json');
  const { game, res } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.beginNextChapter().ok, true);
  game.interact('h_laci_meja');
  game.interact('h_pintu_arsip');
  game.interact('h_rak');
  game.interact('h_buku_tamu');
  while (game.dialogue) game.advanceDialogue();
  selesaikanBab2(ctx, { pilih: 'Tekan STOP' });
  assert.equal(game.flag('tuntas_bab2'), true);
  mainkanBab3(ctx, { salin: true });
  assert.equal(game.flag('tuntas_bab3'), true);
  assert.equal(game.state.chapter, 3);
  assert.equal(ctx.bus.errors.length, 0);
});

test('muat simpanan Bab 3 di tengah: kembali ke Kamar 307 dengan pelat yang sudah ditemukan', () => {
  const ctx = loadFixture('save-v1-bab2-selesai-hentikan.json');
  const { game, storage } = ctx;
  game.beginNextChapter();
  game.interact('h_dinding');
  game.interact('h_mundur');
  assert.equal(game.state.roomId, 'kamar_307');
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  const lagi = b.game;
  assert.equal(lagi.state.chapter, 3);
  assert.equal(lagi.flag('pelat_ditemukan'), true);
  assert.equal(lagi.flag('dinding_terbuka'), undefined);
  assert.equal(lagi.objective().id, 'o_pelat');
});
