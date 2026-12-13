import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAVE_VERSION } from '../src/core/save.js';
import { content } from '../story/index.js';
import { makeGame, loadFixture, mainkanBab3, mainkanBab4, selesaikanBab2, playDialogue } from './_helpers.js';

// Kompatibilitas simpanan untuk Bab 4. Lima simpanan Bab 3 sungguhan, direkam dari HEAD 37f6940 (sebelum Bab 4 ada),
// harus terbaca tanpa migrasi dan bisa diteruskan sampai akhir Bab 4. Simpanan Bab 1 dan Bab 2 yang lebih tua juga
// harus tetap bisa dimainkan sampai akhir Bab 4.

const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');
const SELESAI = {
  'save-v1-bab3-selesai-salin.json': { dimas: 'sabar', salinan: 'salin', rekaman: 'hentikan' },
  'save-v1-bab3-selesai-serahkan.json': { dimas: 'ancam', salinan: 'serahkan', rekaman: 'biarkan' },
  'save-v1-bab3-selesai-serahkan-sabar.json': { dimas: 'sabar', salinan: 'serahkan', rekaman: 'biarkan' },
  'save-v1-bab3-selesai-salin-ancam.json': { dimas: 'ancam', salinan: 'salin', rekaman: 'hentikan' },
};

test('versi simpanan tetap 1: Bab 4 hanya menambah flag dan bukti, bentuk state tidak berubah', () => {
  assert.equal(SAVE_VERSION, 1);
  const fresh = makeGame();
  fresh.game.newGame();
  const baru = Object.keys(fresh.game.state).sort();
  for (const f of [...Object.keys(SELESAI), 'save-v1-bab3-tengah.json']) {
    const d = JSON.parse(readFileSync(join(fixtureDir, f), 'utf8'));
    assert.equal(d.v, 1, f);
    assert.deepEqual(Object.keys(d.state).sort(), baru, `${f}: bentuk state sama dengan permainan baru`);
  }
});

test('semua bukti dan catatan di simpanan lama masih dikenal isi cerita Bab 4', () => {
  const ids = new Set(content.evidence.map((e) => e.id));
  for (const f of [...Object.keys(SELESAI), 'save-v1-bab3-tengah.json', 'save-v1-bab2-selesai-hentikan.json', 'save-v1-bab1-selesai.json']) {
    const d = JSON.parse(readFileSync(join(fixtureDir, f), 'utf8'));
    for (const id of d.state.evidence.found) assert.ok(ids.has(id), `${f}: ${id}`);
  }
});

for (const [berkas, awal] of Object.entries(SELESAI)) {
  for (const percaya of ['ratna', 'dimas']) {
    test(`simpanan akhir Bab 3 (${awal.dimas}, ${awal.rekaman}, ${awal.salinan}) terbaca, Bab 4 ditawarkan, dan tuntas dengan percaya ${percaya}`, () => {
      const ctx = loadFixture(berkas);
      const { game, res, ofType } = ctx;
      assert.equal(res.ok, true);
      assert.equal(game.state.chapter, 3);
      assert.equal(game.flag('tuntas_bab3'), true);
      assert.equal(game.flag('keputusan_dimas'), awal.dimas);
      assert.equal(game.flag('keputusan_rekaman'), awal.rekaman);
      assert.equal(game.flag('keputusan_salinan'), awal.salinan);
      assert.deepEqual(game.pendingChapter(), { n: 4, label: 'Bab 4: Tamu yang Tidak Pernah Keluar', title: 'Tamu yang Tidak Pernah Keluar' });
      assert.equal(ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
      assert.equal(game.objective(), null);

      mainkanBab4(ctx, { percaya });
      assert.equal(game.flag('tuntas_bab4'), true);
      assert.equal(game.flag('keputusan_percaya'), percaya);
      // Keputusan lama dan bukti Bab 1 sampai 3 tidak tertimpa.
      assert.equal(game.flag('keputusan_dimas'), awal.dimas);
      assert.equal(game.flag('keputusan_rekaman'), awal.rekaman);
      assert.equal(game.flag('keputusan_salinan'), awal.salinan);
      assert.equal(game.state.evidence.status.ev_buku_tamu, 'terverifikasi');
      assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'palsu');
      assert.deepEqual(ofType('chapter:complete').map((c) => c.chapter), [4]);
      assert.equal(ctx.bus.errors.length, 0);
    });
  }
}

test('simpanan di tengah Bab 3 terbaca, bisa menuntaskan Bab 3 lalu Bab 4', () => {
  const ctx = loadFixture('save-v1-bab3-tengah.json');
  const { game, res } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.state.chapter, 3);
  assert.equal(game.state.roomId, 'ruang_rekam');
  assert.equal(game.pendingChapter(), null, 'Bab 3 belum tuntas');
  assert.equal(game.beginNextChapter().reason, 'belum_tuntas');
  for (const id of ['h_mikrofon', 'h_rak_kaset', 'h_foto', 'h_meja_kerja', 'h_buku_catatan', 'h_laci_berkas']) game.interact(id);
  game.interact('h_keluar_rekam');
  playDialogue(game, ['Siapa yang membangun', 'Apa yang Anda inginkan', 'menyimpannya sendiri']);
  ctx.sched.advance(20000);
  game.compareEvidence('ev_ruang_rekam', 'ev_catatan_maya');
  game.compareEvidence('ev_ruang_rekam', 'ev_foto_maya_nara');
  game.compareEvidence('ev_surat_izin_ruang', 'ev_catatan_maya');
  game.placeOnTimeline('t_maya_bangun');
  for (let i = 0; i < 8; i++) game.moveOnTimeline('t_maya_bangun', -1);
  assert.equal(game.flag('tuntas_bab3'), true);
  assert.equal(game.pendingChapter().n, 4);
  mainkanBab4(ctx, { percaya: 'ratna' });
  assert.equal(game.flag('tuntas_bab4'), true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('simpanan akhir Bab 2 dan Bab 1 yang lebih tua tetap bisa dimainkan lewat Bab 3 sampai akhir Bab 4', () => {
  for (const [berkas, pilih, salin, percaya] of [
    ['save-v1-bab2-selesai-hentikan.json', null, true, 'ratna'],
    ['save-v1-bab2-selesai-biarkan.json', null, false, 'dimas'],
    ['save-v1-bab2-tengah.json', 'Tekan STOP', false, 'dimas'],
    ['save-v1-bab1-selesai.json', 'Biarkan pitanya', true, 'ratna'],
  ]) {
    const ctx = loadFixture(berkas);
    const { game, res } = ctx;
    assert.equal(res.ok, true, berkas);
    if (berkas.includes('bab1-selesai')) {
      assert.equal(game.beginNextChapter().ok, true);
      game.interact('h_laci_meja');
      game.interact('h_pintu_arsip');
      game.interact('h_rak');
      game.interact('h_buku_tamu');
      while (game.dialogue) game.advanceDialogue();
    }
    if (pilih) selesaikanBab2(ctx, { pilih });
    mainkanBab3(ctx, { salin });
    assert.equal(game.flag('tuntas_bab3'), true, berkas);
    mainkanBab4(ctx, { percaya });
    assert.equal(game.flag('tuntas_bab4'), true, berkas);
    assert.equal(game.state.chapter, 4);
    assert.equal(ctx.bus.errors.length, 0, berkas);
  }
});

test('simpanan di tengah Bab 4 dimuat ulang: kembali ke ruangan dan kemajuan yang sama, keputusan belum diambil', () => {
  const ctx = loadFixture('save-v1-bab3-selesai-serahkan-sabar.json');
  const { game, storage } = ctx;
  game.beginNextChapter();
  ctx.sched.advance(9000);
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['Ada yang lain', 'Itu cukup']);
  assert.ok(game.state.evidence.found.includes('ev_surat_ancaman_dimas'));
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  const lagi = b.game;
  assert.equal(lagi.state.chapter, 4);
  assert.equal(lagi.state.roomId, 'lobi');
  assert.equal(lagi.flag('dimas_wawancara'), true);
  assert.equal(lagi.flag('keputusan_percaya'), undefined);
  assert.ok(lagi.state.evidence.found.includes('ev_surat_ancaman_dimas'));
  assert.equal(lagi.roomView().artState.liftDead, true);
  assert.equal(lagi.objective().id, 'o_ratna');
  assert.equal(b.bus.errors.length, 0);
});
