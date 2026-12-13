import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAVE_VERSION } from '../src/core/save.js';
import { content } from '../story/index.js';
import {
  makeGame,
  loadFixture,
  mainkanBab3,
  mainkanBab4,
  mainkanBab5,
  selesaikanBab2,
  playDialogue,
  URUTAN_LINIMASA_BAB4,
} from './_helpers.js';

// Kompatibilitas simpanan untuk Bab 5. Lima simpanan Bab 4 sungguhan, direkam dari HEAD 0b8925d (sebelum Bab 5 ada),
// harus terbaca tanpa migrasi dan bisa diteruskan sampai akhir Bab 5. Simpanan yang lebih tua (Bab 1 sampai 3) juga
// harus tetap bisa dimainkan sampai akhir Bab 5.

const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');
const SELESAI = {
  'save-v1-bab4-selesai-ratna.json': { dimas: 'sabar', salinan: 'salin', rekaman: 'hentikan', percaya: 'ratna', akses: 'ratna_beri_akses', dingin: 'dimas_dingin' },
  'save-v1-bab4-selesai-ratna-serahkan.json': { dimas: 'ancam', salinan: 'serahkan', rekaman: 'hentikan', percaya: 'ratna', akses: 'ratna_beri_akses', dingin: 'dimas_dingin' },
  'save-v1-bab4-selesai-dimas.json': { dimas: 'ancam', salinan: 'serahkan', rekaman: 'biarkan', percaya: 'dimas', akses: 'dimas_beri_kunci', dingin: 'ratna_dingin' },
  'save-v1-bab4-selesai-dimas-salin.json': { dimas: 'sabar', salinan: 'salin', rekaman: 'biarkan', percaya: 'dimas', akses: 'dimas_beri_kunci', dingin: 'ratna_dingin' },
};

const baca = (f) => JSON.parse(readFileSync(join(fixtureDir, f), 'utf8'));

test('versi simpanan tetap 1: Bab 5 hanya menambah flag, bukti, dan catatan, bentuk state tidak berubah', () => {
  assert.equal(SAVE_VERSION, 1);
  const fresh = makeGame();
  fresh.game.newGame();
  const baru = Object.keys(fresh.game.state).sort();
  for (const f of [...Object.keys(SELESAI), 'save-v1-bab4-tengah.json']) {
    const d = baca(f);
    assert.equal(d.v, 1, f);
    assert.deepEqual(Object.keys(d.state).sort(), baru, `${f}: bentuk state sama dengan permainan baru`);
  }
});

test('semua bukti dan catatan di simpanan lama masih dikenal isi cerita Bab 5', () => {
  const ids = new Set(content.evidence.map((e) => e.id));
  const notes = new Set(Object.keys(content.notes));
  const daftar = [...Object.keys(SELESAI), 'save-v1-bab4-tengah.json', 'save-v1-bab3-selesai-salin.json', 'save-v1-bab2-selesai-hentikan.json', 'save-v1-bab1-selesai.json'];
  for (const f of daftar) {
    const d = baca(f);
    for (const id of d.state.evidence.found) assert.ok(ids.has(id), `${f}: bukti ${id}`);
    for (const e of d.state.casebook.entries) if (e.ref) assert.ok(notes.has(e.ref) || ids.has(e.ref), `${f}: catatan ${e.ref}`);
    for (const t of d.state.casebook.timeline) assert.ok(content.timeline.some((x) => x.id === t), `${f}: peristiwa ${t}`);
  }
});

for (const [berkas, awal] of Object.entries(SELESAI)) {
  for (const keputusan of ['bawa_naik', 'cari_rekaman']) {
    test(`simpanan akhir Bab 4 (${awal.percaya}, ${awal.dimas}, ${awal.salinan}) terbaca, Bab 5 ditawarkan, dan tuntas dengan ${keputusan}`, () => {
      const ctx = loadFixture(berkas);
      const { game, res, ofType } = ctx;
      assert.equal(res.ok, true);
      assert.equal(game.state.chapter, 4);
      assert.equal(game.flag('tuntas_bab4'), true);
      assert.equal(game.flag('keputusan_percaya'), awal.percaya);
      assert.equal(game.flag(awal.akses), true, 'flag akses lama dari Bab 4 masih ada');
      assert.equal(game.flag(awal.dingin), true, 'flag dingin lama dari Bab 4 masih ada');
      assert.deepEqual(game.pendingChapter(), { n: 5, label: 'Bab 5: Malam Ketujuh', title: 'Malam Ketujuh' });
      assert.equal(ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
      assert.equal(game.objective(), null);
      const lama = { ...game.state.evidence.status };

      mainkanBab5(ctx, { keputusan });
      assert.equal(game.flag('tuntas_bab5'), true);
      assert.equal(game.flag('keputusan_bima'), keputusan);
      // Keputusan lama tidak tertimpa.
      assert.equal(game.flag('keputusan_dimas'), awal.dimas);
      assert.equal(game.flag('keputusan_rekaman'), awal.rekaman);
      assert.equal(game.flag('keputusan_salinan'), awal.salinan);
      assert.equal(game.flag('keputusan_percaya'), awal.percaya);
      // Bukti lama tidak berubah status karena Bab 5.
      for (const [id, st] of Object.entries(lama)) assert.equal(game.state.evidence.status[id], st, `${id} tetap ${st}`);
      assert.deepEqual(ofType('chapter:complete').map((c) => c.chapter), [5]);
      assert.equal(ctx.bus.errors.length, 0);

      // Simpanan akhir Bab 5 tetap v1, tidak menambah kunci state, dan bisa dimuat ulang.
      const raw = JSON.parse(ctx.storage.getItem('k307:save'));
      assert.equal(raw.v, 1);
      assert.deepEqual(Object.keys(raw.state).sort(), Object.keys(baca(berkas).state).sort());
      const b = makeGame({ storage: ctx.storage });
      assert.equal(b.game.loadGame().ok, true);
      assert.equal(b.game.state.chapter, 5);
      assert.equal(b.game.flag('tuntas_bab5'), true);
      assert.equal(b.game.flag('keputusan_bima'), keputusan);
      assert.deepEqual(b.game.pendingChapter(), { n: 6, label: 'Bab 6: Check-out', title: 'Check-out' }, 'Bab 6 (Tahap A) ditawarkan sesudah Bab 5 tuntas');
      assert.equal(b.game.objective(), null);
      assert.equal(b.ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
    });
  }
}

test('simpanan di tengah Bab 4 (di tengah teka-teki gembok) bisa dituntaskan, lalu Bab 5 sampai tuntas', () => {
  const ctx = loadFixture('save-v1-bab4-tengah.json');
  const { game, sched, res } = ctx;
  assert.equal(res.ok, true);
  assert.equal(game.state.chapter, 4);
  assert.equal(game.state.roomId, 'gembok_utilitas');
  assert.equal(game.pendingChapter(), null, 'Bab 4 belum tuntas');
  assert.equal(game.beginNextChapter().reason, 'belum_tuntas');
  game.interact('h_tombol_1');
  game.interact('h_tombol_3');
  sched.advance(2500);
  game.interact('h_papan_pabx');
  game.interact('h_log_pabx');
  game.interact('h_dek_pita');
  sched.advance(14000);
  game.interact('h_kotak_sekering');
  game.interact('h_keluar_utilitas');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['Ada yang lain', 'Itu cukup']);
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_ratna');
  playDialogue(game, ['Itu cukup']);
  game.interact('h_lemari_arsip');
  game.interact('h_rak_berkas');
  game.interact('h_meja_kantor');
  game.interact('h_keluar_kantor');
  for (const [a, b] of [
    ['ev_surat_ancaman_dimas', 'ev_buku_tamu'],
    ['ev_surat_ancaman_dimas', 'ev_pelat_nama'],
    ['ev_laporan_2004', 'ev_log_panggilan'],
    ['ev_log_panggilan', 'ev_rekaman_panggilan'],
    ['ev_log_panggilan', 'ev_kesaksian_ratna'],
    ['ev_rekaman_panggilan', 'ev_kesaksian_ratna'],
    ['ev_kesaksian_dimas', 'ev_kesaksian_ratna'],
  ]) {
    game.compareEvidence(a, b);
  }
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['sudah memutuskan', 'versi Bu Ratna']);
  sched.advance(7000);
  game.setTimeline(URUTAN_LINIMASA_BAB4);
  assert.equal(game.flag('tuntas_bab4'), true);
  assert.equal(game.pendingChapter().n, 5);
  mainkanBab5(ctx, { keputusan: 'cari_rekaman', opsional: true });
  assert.equal(game.flag('tuntas_bab5'), true);
  assert.equal(game.timelineView().total, 15);
  assert.equal(ctx.bus.errors.length, 0);
});

test('simpanan di tengah Bab 5 dimuat ulang di ruangan yang sama dengan kemajuan yang sama, lalu dituntaskan', () => {
  const ctx = loadFixture('save-v1-bab4-selesai-dimas.json');
  const { game, sched, storage } = ctx;
  game.beginNextChapter();
  sched.advance(9500);
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  game.interact('h_gembok_tua');
  game.interact('h_gembok_baru');
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.chapter, 5);
  assert.equal(b.game.state.roomId, 'pintu_bawah');
  assert.equal(b.game.flag('gembok_tua_terbuka'), true);
  assert.equal(b.game.flag('salinan_coba'), 1);
  assert.equal(b.game.roomView().artState.oldOpen, true);
  assert.equal(b.game.objective().id, 'o_gembok');
  b.game.interact('h_gembok_baru');
  b.game.interact('h_gembok_baru');
  assert.equal(b.game.flag('gembok_baru_terbuka'), true);
  mainkanBab5(b, { keputusan: 'bawa_naik' });
  assert.equal(b.game.flag('tuntas_bab5'), true);
  assert.equal(b.bus.errors.length, 0);
});

test('simpanan akhir Bab 3, Bab 2, dan Bab 1 yang lebih tua tetap bisa dimainkan sampai akhir Bab 5', () => {
  for (const [berkas, pilih, salin, percaya, keputusan] of [
    ['save-v1-bab3-selesai-salin.json', null, true, 'ratna', 'bawa_naik'],
    ['save-v1-bab3-selesai-serahkan.json', null, false, 'dimas', 'cari_rekaman'],
    ['save-v1-bab2-selesai-hentikan.json', null, true, 'ratna', 'cari_rekaman'],
    ['save-v1-bab2-selesai-biarkan.json', null, false, 'dimas', 'bawa_naik'],
    ['save-v1-bab1-selesai.json', 'Biarkan pitanya', true, 'ratna', 'bawa_naik'],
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
    if (game.state.chapter < 3 || !game.flag('tuntas_bab3')) mainkanBab3(ctx, { salin });
    assert.equal(game.flag('tuntas_bab3'), true, berkas);
    mainkanBab4(ctx, { percaya });
    assert.equal(game.flag('tuntas_bab4'), true, berkas);
    mainkanBab5(ctx, { keputusan });
    assert.equal(game.flag('tuntas_bab5'), true, berkas);
    assert.equal(game.state.chapter, 5);
    assert.equal(game.flag('keputusan_bima'), keputusan, berkas);
    assert.equal(ctx.bus.errors.length, 0, berkas);
  }
});

test('simpanan lama tidak berubah oleh tes: berkas fixture dibaca ulang tiap kali', () => {
  const sebelum = readFileSync(join(fixtureDir, 'save-v1-bab4-selesai-ratna.json'), 'utf8');
  const ctx = loadFixture('save-v1-bab4-selesai-ratna.json');
  mainkanBab5(ctx, { keputusan: 'bawa_naik' });
  assert.equal(readFileSync(join(fixtureDir, 'save-v1-bab4-selesai-ratna.json'), 'utf8'), sebelum);
});
