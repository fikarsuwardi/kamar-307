import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAVE_VERSION } from '../src/core/save.js';
import { content } from '../story/index.js';
import { BUKTI_INTI, BUKTI_RATNA_MAYA, hitungBuktiInti, kelimaBuktiTerverifikasi, endingFor } from '../data/ending.js';
import {
  makeGame,
  loadFixture,
  mainkanBab3,
  mainkanBab4,
  mainkanBab5,
  mainkanBab6,
  selesaikanBab2,
  playDialogue,
  pergiKe,
} from './_helpers.js';

// Kompatibilitas simpanan untuk Bab 6 Tahap A. Empat simpanan akhir Bab 5 sungguhan, direkam dari HEAD df71186 (sebelum
// Bab 6 ada), harus terbaca tanpa migrasi dan bisa diteruskan sampai akhir Tahap A. Simpanan yang lebih tua (di tengah
// Bab 5, dan akhir Bab 4 sampai Bab 1) juga harus tetap bisa dimainkan sampai akhir Tahap A.

const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');
const SELESAI = {
  'save-v1-bab5-selesai-naik-salin.json': { bima: 'bawa_naik', salinan: 'salin' },
  'save-v1-bab5-selesai-naik-serahkan.json': { bima: 'bawa_naik', salinan: 'serahkan' },
  'save-v1-bab5-selesai-rekaman-salin.json': { bima: 'cari_rekaman', salinan: 'salin' },
  'save-v1-bab5-selesai-rekaman-serahkan.json': { bima: 'cari_rekaman', salinan: 'serahkan' },
};

const baca = (f) => JSON.parse(readFileSync(join(fixtureDir, f), 'utf8'));
const status = (game, id) => game.state.evidence.status[id];

test('versi simpanan tetap 1: Bab 6 hanya menambah flag, bukti, dan catatan, bentuk state tidak berubah', () => {
  assert.equal(SAVE_VERSION, 1);
  const fresh = makeGame();
  fresh.game.newGame();
  const baru = Object.keys(fresh.game.state).sort();
  for (const f of [...Object.keys(SELESAI), 'save-v1-bab5-tengah.json']) {
    const d = baca(f);
    assert.equal(d.v, 1, f);
    assert.deepEqual(Object.keys(d.state).sort(), baru, `${f}: bentuk state sama dengan permainan baru`);
  }
});

test('semua bukti, catatan, dan peristiwa linimasa di simpanan lama masih dikenal isi cerita Bab 6', () => {
  const ids = new Set(content.evidence.map((e) => e.id));
  const notes = new Set(Object.keys(content.notes));
  const daftar = [
    ...Object.keys(SELESAI),
    'save-v1-bab5-tengah.json',
    'save-v1-bab4-selesai-ratna.json',
    'save-v1-bab3-selesai-salin.json',
    'save-v1-bab2-selesai-hentikan.json',
    'save-v1-bab1-selesai.json',
  ];
  for (const f of daftar) {
    const d = baca(f);
    for (const id of d.state.evidence.found) assert.ok(ids.has(id), `${f}: bukti ${id}`);
    for (const e of d.state.casebook.entries) if (e.ref) assert.ok(notes.has(e.ref) || ids.has(e.ref), `${f}: catatan ${e.ref}`);
    for (const t of d.state.casebook.timeline) assert.ok(content.timeline.some((x) => x.id === t), `${f}: peristiwa ${t}`);
    // Simpanan lama tidak mengandung bukti atau catatan Bab 6 (baru ada sesudah Bab 6 dimulai).
    for (const id of d.state.evidence.found) assert.ok(!content.evidence.find((e) => e.id === id && e.chapter === 6), `${f}: ${id}`);
  }
});

for (const [berkas, awal] of Object.entries(SELESAI)) {
  for (const ingatan of ['cerita', 'simpan']) {
    test(`simpanan akhir Bab 5 (${awal.bima}, ${awal.salinan}) terbaca, Bab 6 ditawarkan, dan Tahap A tuntas dengan ingatan ${ingatan}`, () => {
      const ctx = loadFixture(berkas);
      const { game, res, ofType } = ctx;
      assert.equal(res.ok, true);
      assert.equal(game.state.chapter, 5);
      assert.equal(game.flag('tuntas_bab5'), true);
      assert.equal(game.flag('keputusan_bima'), awal.bima);
      assert.equal(game.flag('keputusan_salinan'), awal.salinan);
      assert.equal(game.flag('bima_naik') === true, awal.bima === 'bawa_naik');
      assert.equal(game.flag('bima_hilang') === true, awal.bima === 'cari_rekaman');
      assert.deepEqual(game.pendingChapter(), { n: 6, label: 'Bab 6: Check-out', title: 'Check-out' });
      assert.equal(ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
      assert.equal(game.objective(), null);
      const lama = { ...game.state.evidence.status };
      const flagLama = { ...game.state.flags };

      mainkanBab6(ctx, { ingatan });
      assert.equal(game.flag('tuntas_bab6'), true);
      assert.equal(game.flag('keputusan_ingatan'), ingatan);
      assert.equal(game.state.chapter, 6);
      // Semua keputusan lama tidak tertimpa.
      for (const k of ['keputusan_dimas', 'keputusan_rekaman', 'keputusan_salinan', 'keputusan_percaya', 'keputusan_bima']) {
        assert.equal(game.flag(k), flagLama[k], k);
      }
      // Bukti lama yang Terverifikasi tetap Terverifikasi (Bab 6 hanya menguatkan, kecuali salinan rusak yang dibongkar).
      for (const [id, st] of Object.entries(lama)) {
        if (st === 'terverifikasi') assert.equal(status(game, id), 'terverifikasi', `${id} tetap terverifikasi`);
      }
      assert.deepEqual(ofType('chapter:complete').filter((c) => c.chapter === 6).map((c) => c.finale), [true], 'kartu akhir membuka keputusan akhir');
      assert.equal(ctx.bus.errors.length, 0);

      // Bahan Tahap B: delapan bukti inti Terverifikasi, lima bukti Ratna-Maya Terverifikasi, tuduhan tersimpan.
      assert.equal(hitungBuktiInti(game.state.evidence.status), BUKTI_INTI.length, 'semua bukti inti terverifikasi');
      assert.equal(kelimaBuktiTerverifikasi(game.state.evidence.status), true, 'lima bukti Ratna-Maya terverifikasi');
      for (const id of Object.values(BUKTI_RATNA_MAYA)) assert.equal(status(game, id), 'terverifikasi', id);
      assert.equal(game.state.casebook.accusations.at(-1).suspect, 'arya');
      assert.equal(game.state.casebook.accusations.at(-1).correct, true);
      // Jebakan salinan: pada jalur salin salinan rusak terbongkar Palsu, pada jalur serahkan ia lolos sebagai Terverifikasi.
      assert.equal(status(game, 'ev_rekaman_terakhir_rusak'), awal.salinan === 'salin' ? 'palsu' : 'terverifikasi');
      assert.equal(game.state.evidence.found.includes('ev_rekaman_terakhir_asli'), awal.salinan === 'salin');
      // Tidak ada keputusan akhir, ending, atau flag Tahap B yang terpasang.
      for (const k of ['keputusan_akhir', 'ending', 'ending_dicapai', 'nara_keluar']) assert.ok(!game.flag(k), k);
      // Pemetaan ending usulan menghasilkan hasil sah di keempat jalur (belum dipakai UI).
      for (const k of ['selamatkan_bima', 'sebar_bukti', 'hapus_rekaman', 'ungkap_masa_lalu']) {
        const e = endingFor({ keputusan_akhir: k, keputusan_bima: awal.bima, status: game.state.evidence.status });
        assert.ok(['kebenaran_terbuka', 'keadilan_pahit', 'hotel_menang', 'rahasia'].includes(e), `${k} -> ${e}`);
      }

      // Simpanan akhir Tahap A tetap v1, tidak menambah kunci state, dan bisa dimuat ulang tanpa mengumumkan ulang.
      const raw = JSON.parse(ctx.storage.getItem('k307:save'));
      assert.equal(raw.v, 1);
      assert.deepEqual(Object.keys(raw.state).sort(), Object.keys(baca(berkas).state).sort());
      const b = makeGame({ storage: ctx.storage });
      assert.equal(b.game.loadGame().ok, true);
      assert.equal(b.game.state.chapter, 6);
      assert.equal(b.game.flag('tuntas_bab6'), true);
      assert.equal(b.game.flag('keputusan_ingatan'), ingatan);
      assert.equal(b.game.pendingChapter(), null, 'tidak ada bab sesudah Bab 6');
      assert.equal(b.game.objective().id, 'o_temui_ratna', 'Tahap A tuntas: tujuan berikutnya menemui Bu Ratna');
      assert.ok(b.game.pendingFinale(), 'keputusan akhir masih menunggu sesudah muat ulang');
      assert.equal(b.ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
      assert.deepEqual(b.game.state.evidence.status, game.state.evidence.status);
    });
  }
}

test('simpanan di tengah Bab 6 dimuat ulang di ruangan yang sama dengan kemajuan yang sama, lalu dituntaskan', () => {
  const ctx = loadFixture('save-v1-bab5-selesai-naik-salin.json');
  const { game, sched, storage } = ctx;
  game.beginNextChapter();
  sched.advance(9000);
  pergiKe(ctx, 'lobi');
  game.interact('h_bima_lobi');
  playDialogue(game, ['kamu bisa bilang kenapa', 'Istirahatlah']);
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['dari tasmu']);
  sched.advance(30000);
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.chapter, 6);
  assert.equal(b.game.state.roomId, 'ruang_rekam');
  assert.equal(b.game.flag('m5_terputar'), true);
  assert.equal(b.game.flag('twist3_pembebasan'), true);
  assert.ok(b.game.state.evidence.found.includes('ev_rekaman_terakhir_asli'));
  assert.equal(b.game.objective().id, 'o_putuskan');
  mainkanBab6(b);
  assert.equal(b.game.flag('tuntas_bab6'), true);
  assert.equal(b.bus.errors.length, 0);
});

test('simpanan di tengah urutan rekaman (kaset berputar, belum selesai) bisa dimuat dan kaset diputar ulang sampai selesai', () => {
  const ctx = loadFixture('save-v1-bab5-selesai-rekaman-salin.json');
  const { game, sched, storage } = ctx;
  game.beginNextChapter();
  sched.advance(9000);
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['dari tasmu']);
  sched.advance(5000);
  assert.equal(game.busy, true);
  assert.ok(!game.flag('m5_terputar'));
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.roomId, 'ruang_rekam');
  assert.ok(!b.game.flag('m5_terputar'), 'urutan yang belum selesai tidak dihitung selesai');
  b.game.interact('h_meja_kerja');
  playDialogue(b.game, ['dari tasmu']);
  b.sched.advance(30000);
  assert.equal(b.game.flag('m5_terputar'), true);
  assert.ok(b.game.state.evidence.found.includes('ev_rekaman_terakhir_asli'));
  mainkanBab6(b);
  assert.equal(b.game.flag('tuntas_bab6'), true);
  assert.equal(b.bus.errors.length, 0);
});

test('simpanan di tengah Bab 5 (Bima sudah bicara, keputusan belum diambil) dituntaskan sampai akhir Tahap A Bab 6', () => {
  for (const keputusan of ['Kita naik', 'Berikan kuncinya']) {
    const ctx = loadFixture('save-v1-bab5-tengah.json');
    const { game, sched, res } = ctx;
    assert.equal(res.ok, true);
    assert.equal(game.state.chapter, 5);
    assert.equal(game.state.roomId, 'sel_bima');
    assert.equal(game.flag('tuntas_bab5'), undefined);
    game.interact('h_bima');
    playDialogue(game, ['harus memutuskan', keputusan]);
    sched.advance(7500);
    if (keputusan === 'Berikan kuncinya') {
      game.interact('h_keluar_sel');
      game.interact('h_pintu_arsip');
      game.interact('h_lemari_tape');
      sched.advance(5500);
    }
    game.compareEvidence('ev_pesan_bima', 'ev_riwayat_nara');
    mainkanBab5(ctx, { keputusan: keputusan === 'Kita naik' ? 'bawa_naik' : 'cari_rekaman' });
    assert.equal(game.flag('tuntas_bab5'), true, keputusan);
    mainkanBab6(ctx);
    assert.equal(game.flag('tuntas_bab6'), true, keputusan);
    assert.equal(ctx.bus.errors.length, 0, keputusan);
  }
});

test('simpanan akhir Bab 4, Bab 3, Bab 2, dan Bab 1 yang lebih tua tetap bisa dimainkan sampai akhir Tahap A', () => {
  for (const [berkas, pilih, salin, percaya, keputusan] of [
    ['save-v1-bab4-selesai-ratna.json', null, true, 'ratna', 'bawa_naik'],
    ['save-v1-bab4-selesai-dimas.json', null, false, 'dimas', 'cari_rekaman'],
    ['save-v1-bab3-selesai-salin.json', null, true, 'ratna', 'cari_rekaman'],
    ['save-v1-bab3-selesai-serahkan.json', null, false, 'dimas', 'bawa_naik'],
    ['save-v1-bab2-selesai-hentikan.json', null, true, 'ratna', 'bawa_naik'],
    ['save-v1-bab1-selesai.json', 'Biarkan pitanya', true, 'ratna', 'cari_rekaman'],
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
    if (!game.flag('tuntas_bab4')) mainkanBab4(ctx, { percaya });
    mainkanBab5(ctx, { keputusan });
    assert.equal(game.flag('tuntas_bab5'), true, berkas);
    mainkanBab6(ctx);
    assert.equal(game.flag('tuntas_bab6'), true, berkas);
    assert.equal(game.state.chapter, 6, berkas);
    assert.equal(game.flag('keputusan_bima'), keputusan, berkas);
    assert.equal(ctx.bus.errors.length, 0, berkas);
  }
});

test('simpanan lama tidak berubah oleh tes: berkas fixture dibaca ulang tiap kali', () => {
  const nama = 'save-v1-bab5-selesai-naik-salin.json';
  const sebelum = readFileSync(join(fixtureDir, nama), 'utf8');
  const ctx = loadFixture(nama);
  mainkanBab6(ctx);
  assert.equal(readFileSync(join(fixtureDir, nama), 'utf8'), sebelum);
});
