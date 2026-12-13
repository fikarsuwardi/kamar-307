import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { content } from '../story/index.js';
import { chapters } from '../story/chapters.js';
import { AUDIO_EVENTS } from '../audio/events.js';
import { CHAPTER_AUDIO, ROOM_MIX } from '../audio/ambience.js';
import { RECIPES, isSpeechCue, speechPlan } from '../audio/synth.js';
import { bab6Evidence } from '../story/bab6/evidence.js';
import { bab6Sequences } from '../story/bab6/sequences.js';
import { createRegistry } from '../src/core/evidence.js';
import { MYSTERIES } from '../data/mysteries.js';
import { accusationText, accusationSummary, accusationReason, ACCUSATION_TEXT } from '../src/ui/model.js';
import { loadFixture, makeGame, mainkanBab6, pergiKe, playDialogue, bandingkanSemua, susunLinimasaBenar } from './_helpers.js';

// Bab 6 Tahap A dimulai dari empat simpanan sungguhan akhir Bab 5 (direkam dari HEAD df71186, sebelum Bab 6 ada),
// satu per kombinasi keputusan_bima x keputusan_salinan.
const SIMPANAN = {
  'naik+salin': 'save-v1-bab5-selesai-naik-salin.json',
  'naik+serahkan': 'save-v1-bab5-selesai-naik-serahkan.json',
  'rekaman+salin': 'save-v1-bab5-selesai-rekaman-salin.json',
  'rekaman+serahkan': 'save-v1-bab5-selesai-rekaman-serahkan.json',
};
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');

function mulaiBab6(nama) {
  const ctx = loadFixture(SIMPANAN[nama]);
  assert.equal(ctx.res.ok, true, nama);
  assert.equal(ctx.game.beginNextChapter().ok, true);
  ctx.sched.advance(9000);
  return ctx;
}

const audioIds = (ctx) => ctx.ofType('audio:event').map((e) => e.id);
const status = (game, id) => game.state.evidence.status[id];
const held = (game, id) => game.state.evidence.found.includes(id);
const notes = (game) => game.state.casebook.entries.map((e) => e.ref);

// Seperti playDialogue, tetapi mengembalikan semua teks yang tampil. Dengan { tahan: true } berhenti begitu pilihan
// habis dan dialog menawarkan opsi lagi (dialog tetap terbuka).
function bicara(game, picks, { tahan = false } = {}) {
  const seen = [];
  let guard = 0;
  while (game.dialogue && guard++ < 200) {
    const v = game.dialogueView();
    if (v.kind === 'line') {
      seen.push(v.text);
      game.advanceDialogue();
      continue;
    }
    if (!picks.length && tahan) break;
    const pick = picks.shift();
    if (pick === undefined) throw new Error('Dialog meminta pilihan tetapi daftar pilihan habis: ' + v.options.map((o) => o.text).join(' | '));
    const opt = v.options.find((o) => o.text.includes(pick));
    if (!opt) throw new Error(`Opsi "${pick}" tidak ada di: ` + v.options.map((o) => o.text).join(' | '));
    seen.push('> ' + opt.text);
    game.chooseOption(opt.index);
  }
  return seen.join('\n');
}

// Opsi yang sedang atau akan ditawarkan dialog: baris dilewati sampai opsi muncul (tanpa memilih).
function opsi(game) {
  let guard = 0;
  while (game.dialogue && guard++ < 50) {
    const v = game.dialogueView();
    if (v.kind !== 'line') return v.options.map((o) => o.text);
    game.advanceDialogue();
  }
  return [];
}

// Memilih opsi yang sedang tampil (dialog sudah di bagian opsi).
function pilih(game, sebagian) {
  const v = game.dialogueView();
  const opt = v.options.find((o) => o.text.includes(sebagian));
  if (!opt) throw new Error(`Opsi "${sebagian}" tidak ada di: ` + v.options.map((o) => o.text).join(' | '));
  game.chooseOption(opt.index);
}

// Seluruh teks cerita yang tampil ke pemain atau tersimpan sebagai catatan, tanpa data pembanding seperti id.
function semuaTeksBab6() {
  const out = [];
  const jelajah = (o) => {
    if (typeof o === 'string') out.push(o);
    else if (Array.isArray(o)) o.forEach(jelajah);
    else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => (['text', 'narrate', 'entry', 'summary', 'detail', 'note', 'fakeReason', 'unstableReason', 'label', 'caption', 'endText'].includes(k) || typeof v === 'object' ? jelajah(v) : null));
  };
  jelajah([content.dialogues.bima_lobi6, content.dialogues.bima_palka, content.dialogues.dek_putar, content.dialogues.hadi_bab6, content.dialogues.ratna_bab6]);
  jelajah(Object.values(bab6Sequences));
  jelajah(bab6Evidence);
  jelajah(Object.values(content.notes).filter((n) => n.chapter === 6));
  jelajah(chapters[5]);
  return out.join('\n');
}

// ---------------------------------------------------------------------------------------------
// Bentuk bab
// ---------------------------------------------------------------------------------------------

test('Bab 6 bisa dimainkan: tujuan berurutan, syarat selesai Tahap A, keputusan akhir (finale), tanpa bab sesudahnya', () => {
  const c6 = chapters[5];
  assert.equal(c6.n, 6);
  assert.equal(c6.label, 'Bab 6: Check-out');
  assert.equal(c6.playable, true);
  assert.equal(c6.partial, undefined, 'Tahap B ada: Bab 6 bukan lagi bagian pertama');
  assert.ok(Array.isArray(c6.finale) && c6.finale.length >= 2, 'efek finale membuka keputusan akhir');
  assert.ok(content.dialogues.ratna_keputusan, 'dialog keputusan akhir ada');
  assert.ok(c6.objectives.length >= 8);
  const ids = c6.objectives.map((o) => o.id);
  assert.equal(new Set(ids).size, ids.length, 'id tujuan unik');
  assert.ok(c6.endText.includes('Bu Ratna menunggumu di lobi'));
  assert.deepEqual(c6.enter.map((e) => Object.keys(e)[0]), ['chapter', 'time', 'goto', 'sequence']);
  assert.ok(content.sequences[c6.enter[3].sequence], 'urutan pembuka ada');
  // Satu penemuan besar, satu peristiwa audio, satu keputusan, satu perubahan hotel (brief tiap bab).
  for (const f of ['discovery', 'audioEvent', 'decision', 'hotelChange']) assert.ok(c6[f], f);
  assert.equal(c6.audioEvent, 'nara_temukan_rekaman_kecil');
  // Bab 5 menunjuk ke Bab 6.
  assert.match(chapters[4].endText, /hotel ini mulai mengosongkan dirinya/);
});

test('Bab 6 dimulai dari akhir Bab 5, jalur mana pun: lobi pukul 07.05 dengan pembuka berwaktu', () => {
  for (const nama of Object.keys(SIMPANAN)) {
    const ctx = loadFixture(SIMPANAN[nama]);
    const { game, sched } = ctx;
    assert.deepEqual(game.pendingChapter(), { n: 6, label: 'Bab 6: Check-out', title: 'Check-out' }, nama);
    assert.equal(game.objective(), null, 'tujuan Bab 6 belum ada sebelum bab dimulai');
    assert.equal(game.beginNextChapter().ok, true);
    assert.equal(game.state.chapter, 6);
    assert.equal(game.state.time, '07.05');
    assert.equal(game.state.roomId, 'lobi');
    assert.equal(game.beginNextChapter().reason, 'sibuk', 'urutan pembuka sedang berjalan');
    sched.advance(9000);
    assert.equal(game.flag('bab6_dimulai'), true, nama);
    assert.ok(notes(game).includes('note_hotel_kosong') && notes(game).includes('note_dimas_pergi'));
    assert.equal(game.objective().id, 'o_bima');
    assert.equal(ctx.bus.errors.length, 0, nama);
  }
});

test('perubahan nyata hotel: Dimas pergi dan meja resepsi kosong, jam dinding berhenti sampai rekaman terakhir didengar', () => {
  const ctx = mulaiBab6('naik+salin');
  const { game, sched } = ctx;
  const lobi = game.roomView();
  assert.equal(lobi.artState.receptionist, false, 'Dimas tidak di meja');
  assert.equal(lobi.artState.clock, '03.13');
  assert.equal(lobi.artState.clockSweep, undefined, 'jam masih berhenti');
  assert.ok(lobi.description.some((d) => d.includes('Jam dinding masih berhenti di 03.13')));
  assert.equal(lobi.hotspots.find((h) => h.id === 'h_resepsionis').label, 'Meja resepsionis (ditinggalkan)');
  const log0 = game.log.length;
  game.interact('h_resepsionis');
  assert.equal(game.dialogue, null, 'tidak ada dialog Dimas lagi');
  assert.ok(game.log.slice(log0).some((l) => l.text.includes('Maaf soal kakek saya') || l.text.includes('catatannya')), 'catatan Dimas terbaca');
  // Sesudah rekaman terakhir didengar jam itu berdetak lagi.
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['dari tasmu']);
  sched.advance(30000);
  assert.equal(game.flag('jam_berdetak'), true);
  const sesudah = game.roomView();
  pergiKe(ctx, 'lobi');
  const lobi2 = game.roomView();
  assert.equal(lobi2.artState.clock, '03.14');
  assert.equal(lobi2.artState.clockSweep, true);
  assert.ok(lobi2.description.some((d) => d.includes('berdetak lagi')));
  assert.equal(sesudah.id, 'ruang_rekam');
  assert.ok(audioIds(ctx).includes('jam_berdetak_lagi'));
  assert.ok(notes(game).includes('note_jam_berdetak'));
  // Hanya sekali, walau kaset diputar ulang.
  const sebelum = audioIds(ctx).filter((a) => a === 'jam_berdetak_lagi').length;
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['lagi kaset M.W. 5 asli']);
  sched.advance(30000);
  assert.equal(audioIds(ctx).filter((a) => a === 'jam_berdetak_lagi').length, sebelum);
});

// ---------------------------------------------------------------------------------------------
// Bima di dua jalur
// ---------------------------------------------------------------------------------------------

test('jalur bawa_naik: Bima di sofa menjelaskan, menyerahkan pesan, turun bersama ke laci kelima, tidak ada yang menghilang', () => {
  const ctx = mulaiBab6('naik+serahkan');
  const { game, sched } = ctx;
  assert.equal(game.roomView().artState.bimaSofa, true);
  game.interact('h_bima_lobi');
  assert.equal(game.dialogueView().id, 'bima_lobi6');
  assert.ok(opsi(game).some((t) => t.includes('kamu bisa bilang kenapa')));
  assert.ok(!opsi(game).some((t) => t.includes('Ayo turun bersama')), 'ajakan turun menunggu penjelasan');
  const teks = bicara(game, ['kamu bisa bilang kenapa'], { tahan: true });
  assert.match(teks, /Tadi aku bilang aku akan bilang semuanya di luar/);
  assert.match(teks, /masih menyembunyikan sesuatu dari masa kecil kita/);
  assert.match(teks, /Jangan percaya yang mengaku menyelamatkanmu/);
  assert.equal(game.flag('bima_cerita'), true);
  assert.ok(held(game, 'ev_pesan_terakhir_bima'));
  assert.ok(notes(game).includes('note_bima_menjelaskan') && notes(game).includes('note_pesan_terakhir'));
  assert.ok(opsi(game).some((t) => t.includes('Ayo turun bersama')), 'ajakan turun terbuka');
  pilih(game, 'Ayo turun bersama');
  while (game.dialogue) game.advanceDialogue();
  sched.advance(100);
  assert.equal(game.flag('punya_kunci_laci'), true);
  sched.advance(4000);
  assert.equal(game.state.roomId, 'arsip_bawah');
  assert.equal(game.state.time, '07.20');
  assert.ok(!game.flag('bima_hilang'), 'tidak ada yang menghilang di jalur ini');
  game.interact('h_lemari_tape');
  assert.equal(game.flag('m5_diambil'), true);
  assert.ok(held(game, 'ev_kaset_m5_rusak'));
  assert.ok(!game.flag('bima_hilang'));
  sched.advance(8000);
  assert.equal(game.state.roomId, 'lobi');
  assert.equal(game.state.time, '07.38');
  assert.equal(game.flag('bima_naik'), true, 'Bima tetap di sofa');
  assert.equal(ctx.bus.errors.length, 0);
});

test('jalur bawa_naik tanpa turun: Bima menyerahkan pesan, kaset asli dari tas tetap bisa diputar', () => {
  const ctx = mulaiBab6('naik+salin');
  const { game } = ctx;
  game.interact('h_bima_lobi');
  bicara(game, ['kamu bisa bilang kenapa', 'Istirahatlah']);
  assert.ok(held(game, 'ev_pesan_terakhir_bima'));
  assert.equal(game.objective().id, 'o_putar', 'kaset asli di tas sudah cukup untuk diputar');
});

test('jalur cari_rekaman: ketukan dari bawah lantai, Bima hidup di balik palka yang digembok dari atas dan tidak dibebaskan di Tahap A', () => {
  const ctx = mulaiBab6('rekaman+salin');
  const { game, sched } = ctx;
  assert.equal(game.flag('bima_hilang'), true);
  assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_bima_lobi'), false, 'tidak ada Bima di lobi');
  pergiKe(ctx, 'ruang_rekam');
  assert.equal(game.flag('palka_didengar'), true);
  assert.ok(audioIds(ctx).includes('palka_diketuk'), 'tiga ketukan dari bawah lantai');
  const rv = game.roomView();
  assert.equal(rv.artState.hatch, true);
  assert.ok(rv.hotspots.some((h) => h.id === 'h_palka_lantai'));
  assert.equal(AUDIO_EVENTS.palka_diketuk.steps[0].count, 3);
  game.interact('h_palka_lantai');
  assert.equal(game.dialogueView().id, 'bima_palka');
  const teks = bicara(game, ['kenapa kamu datang', 'membukakan palkanya', 'Aku kembali']);
  assert.match(teks, /Gembok besar tergantung/);
  assert.match(teks, /Jangan dobrak/);
  assert.equal(game.flag('palka_dicoba'), true);
  assert.ok(held(game, 'ev_pesan_terakhir_bima'), 'pesan terakhir Bima bisa didapat di jalur ini juga');
  assert.ok(audioIds(ctx).includes('pesan_bima_diselipkan'));
  // Tidak ada cara membebaskannya di Tahap A: tidak ada flag bebas, tidak ada pergerakan Bima.
  const efek = [];
  const jelajahEfek = (o) => {
    if (Array.isArray(o)) o.forEach(jelajahEfek);
    else if (o && typeof o === 'object') {
      for (const k of ['set', 'clear']) if (typeof o[k] === 'string') efek.push(o[k]);
      if (typeof o.goto === 'string' && o.goto !== undefined && !('lines' in o)) efek.push('goto:' + o.goto);
      Object.values(o).forEach(jelajahEfek);
    }
  };
  jelajahEfek(content.dialogues.bima_palka);
  assert.ok(efek.length > 0);
  for (const f of efek) assert.doesNotMatch(f, /^(bima_naik|bima_bebas|bima_keluar|bima_hilang|punya_kunci_palka)$/, 'palka tidak membebaskan Bima');
  assert.ok(!game.flag('bima_naik'));
  assert.equal(game.flag('bima_hilang'), true);
  game.interact('h_palka_lantai');
  assert.equal(game.dialogueView().id, 'bima_palka', 'palka bisa diajak bicara lagi');
  assert.ok(sched);
});

// ---------------------------------------------------------------------------------------------
// Rekaman terakhir Maya dan Twist 3
// ---------------------------------------------------------------------------------------------

test('jalur salin: kaset asli bersambung ("Bukan salahmu. Pulanglah ke ibumu."), twist 3 sebagai pembebasan', () => {
  const ctx = mulaiBab6('naik+salin');
  const { game, sched } = ctx;
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  assert.equal(game.dialogueView().id, 'dek_putar');
  const pilihan = opsi(game);
  assert.ok(pilihan.some((t) => t.includes('M.W. 5 asli dari tasmu')));
  assert.ok(!pilihan.some((t) => t.includes('SAPAAN MALAM')), 'kaset sapaan hanya di ruang utilitas');
  pilih(game, 'dari tasmu');
  sched.advance(100);
  assert.deepEqual(audioIds(ctx), ['hening_sebelum_rekaman_terakhir']);
  assert.equal(game.busy, true);
  sched.advance(3000);
  assert.ok(audioIds(ctx).includes('rekaman_terakhir_pembuka'));
  sched.advance(12500);
  assert.ok(audioIds(ctx).includes('rekaman_terakhir_asli_lanjut'));
  assert.ok(!game.flag('m5_terputar'), 'belum selesai');
  sched.advance(15000);
  assert.equal(game.flag('m5_terputar'), true);
  assert.equal(game.flag('m5_asli_didengar'), true);
  assert.equal(game.flag('twist3_pembebasan'), true);
  assert.ok(!game.flag('twist3_tuduhan'));
  assert.ok(held(game, 'ev_rekaman_terakhir_asli'));
  assert.ok(notes(game).includes('note_kaset_diputar') && notes(game).includes('note_twist_pembebasan'));
  assert.ok(game.log.some((l) => l.text.includes('Kamu yang membuka pintu itu.')));
  assert.ok(!audioIds(ctx).includes('nara_temukan_rekaman_kecil'), 'suara anak tidak ada di kaset asli');
  assert.equal(ctx.bus.errors.length, 0);
});

test('jalur serahkan: hanya salinan rusak yang bisa diputar, kalimat Maya terpotong dan disambung suara anak, twist 3 sebagai tuduhan', () => {
  const ctx = mulaiBab6('naik+serahkan');
  const { game, sched } = ctx;
  game.interact('h_bima_lobi');
  bicara(game, ['kamu bisa bilang kenapa', 'Ayo turun bersama']);
  sched.advance(8000);
  game.interact('h_lemari_tape');
  sched.advance(8000);
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  const pilihan = opsi(game);
  assert.ok(!pilihan.some((t) => t.includes('dari tasmu')), 'kaset asli ada di brankas Bu Ratna dan tidak bisa diambil');
  assert.ok(pilihan.some((t) => t.includes('salinan rusak')));
  pilih(game, 'salinan rusak');
  sched.advance(25000);
  const ids = audioIds(ctx);
  const dari = ids.indexOf('hening_sebelum_rekaman_terakhir');
  assert.deepEqual(ids.slice(dari, dari + 6), ['hening_sebelum_rekaman_terakhir', 'rekaman_terakhir_pembuka', 'rekaman_terakhir_rusak_potong', 'nara_temukan_rekaman_kecil', 'rekaman_terakhir_rusak_habis', 'jam_berdetak_lagi']);
  assert.equal(game.flag('twist3_tuduhan'), true);
  assert.ok(!game.flag('twist3_pembebasan'), 'tidak ada jalan ke kalimat yang membebaskan');
  assert.ok(!game.flag('m5_banding'), 'tidak ada pembanding');
  assert.ok(held(game, 'ev_rekaman_terakhir_rusak'));
  assert.ok(!held(game, 'ev_rekaman_terakhir_asli'));
  assert.ok(notes(game).includes('note_twist_tuduhan'));
  assert.ok(!notes(game).includes('note_twist_pembebasan'));
  // Peristiwa suara anak memakai kalimat tanpa kata "itu", seperti di brief.
  assert.equal(AUDIO_EVENTS.nara_temukan_rekaman_kecil.steps[0].phrases[0], 'Kamu yang membuka pintu.');
  assert.equal(AUDIO_EVENTS.rekaman_terakhir_pembuka.steps.at(-1).phrases[0], 'Kamu yang membuka pintu itu.');
  // Kaset asli tidak bisa didapat: tidak ada cara ke ev_rekaman_terakhir_asli kecuali memutarnya dari tas jalur salin.
  assert.equal(ctx.game.flag('keputusan_salinan'), 'serahkan');
});

test('jalur salin, kedua kaset diputar: dibandingkan, salinan rusak terbongkar Palsu (telah disunting), kaset asli terverifikasi', () => {
  const ctx = mulaiBab6('rekaman+salin');
  const { game, sched } = ctx;
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['salinan rusak']);
  sched.advance(30000);
  assert.equal(game.flag('twist3_tuduhan'), true);
  assert.ok(notes(game).includes('note_twist_tuduhan'));
  assert.ok(!game.flag('m5_banding'));
  game.interact('h_meja_kerja');
  playDialogue(game, ['dari tasmu']);
  sched.advance(30000);
  assert.equal(game.flag('m5_banding'), true, 'mendengar kedua versi memicu perbandingan');
  assert.ok(notes(game).includes('note_dua_kaset'));
  assert.equal(game.flag('twist3_pembebasan'), true);
  assert.equal(status(game, 'ev_rekaman_terakhir_rusak'), 'tidak_stabil', 'belum dibandingkan di panel Bukti');
  const r = game.compareEvidence('ev_rekaman_terakhir_rusak', 'ev_rekaman_terakhir_asli');
  assert.equal(r.type, 'contradicts');
  assert.equal(status(game, 'ev_rekaman_terakhir_rusak'), 'palsu');
  assert.match(game.evidenceView('ev_rekaman_terakhir_rusak').explanation || JSON.stringify(game.evidenceView('ev_rekaman_terakhir_rusak')), /disunting|dipotong/);
  // Memutar lagi tidak mengubah apa pun selain mendengar.
  const bukti = [...game.state.evidence.found];
  game.interact('h_meja_kerja');
  assert.ok(opsi(game).some((t) => t.includes('Putar lagi salinan rusak')));
  playDialogue(game, ['Putar lagi salinan rusak']);
  sched.advance(30000);
  assert.deepEqual(game.state.evidence.found, bukti);
});

test('dek putar: kaset sapaan malam hanya di ruang utilitas, sekali putar, menjadi bukti suara', () => {
  const ctx = mulaiBab6('naik+salin');
  const { game, sched } = ctx;
  pergiKe(ctx, 'ruang_utilitas');
  assert.equal(game.roomView().hotspots.find((h) => h.id === 'h_dek_pita').label, 'Dek perekam kaset');
  game.interact('h_dek_pita');
  assert.equal(game.dialogueView().id, 'dek_putar');
  assert.ok(opsi(game).some((t) => t.includes('SAPAAN MALAM')));
  playDialogue(game, ['SAPAAN MALAM']);
  sched.advance(12000);
  assert.ok(audioIds(ctx).includes('sapaan_malam_diputar'));
  assert.ok(held(game, 'ev_suara_ratna_sekarang'));
  game.interact('h_dek_pita');
  assert.ok(!opsi(game).some((t) => t.includes('SAPAAN MALAM')), 'sudah diputar');
  playDialogue(game, ['Nanti saja']);
  // Dek di ruang rekam tanpa kaset M.W. 5 yang bisa diputar tidak membuka dialog (jalur serahkan, belum punya salinan).
  const lain = mulaiBab6('naik+serahkan');
  pergiKe(lain, 'ruang_rekam');
  lain.game.interact('h_meja_kerja');
  assert.equal(lain.game.dialogue, null);
  assert.ok(lain.game.log.at(-1).text.includes('belum punya kaset M.W. 5 yang bisa diputar'));
});

// ---------------------------------------------------------------------------------------------
// Keputusan ingatan, Pak Hadi, gerendel, jalur 3, Bu Ratna
// ---------------------------------------------------------------------------------------------

test('keputusan_ingatan: cerita atau simpan, keduanya menutup jalan dengan akibat berbeda dan bisa dipilih sekali', () => {
  for (const [pilihan, kunci, lain] of [['Aku yang membuka pintu', 'cerita', 'simpan'], ['Belum, Bim', 'simpan', 'cerita']]) {
    const ctx = mulaiBab6('naik+salin');
    const { game, sched } = ctx;
    game.interact('h_bima_lobi');
    assert.ok(!opsi(game).some((t) => t.includes('rekaman terakhir Maya')), 'belum mendengar rekaman');
    bicara(game, ['kamu bisa bilang kenapa', 'Istirahatlah']);
    pergiKe(ctx, 'ruang_rekam');
    game.interact('h_meja_kerja');
    playDialogue(game, ['dari tasmu']);
    sched.advance(30000);
    pergiKe(ctx, 'lobi');
    game.interact('h_bima_lobi');
    const teks = bicara(game, ['sudah mendengar rekaman terakhir', pilihan, 'Istirahatlah']);
    assert.equal(game.flag('keputusan_ingatan'), kunci);
    assert.equal(game.flag(kunci === 'cerita' ? 'bima_tahu_masa_lalu' : 'bima_curiga'), true);
    assert.ok(!game.flag(kunci === 'cerita' ? 'bima_curiga' : 'bima_tahu_masa_lalu'));
    assert.ok(notes(game).includes(kunci === 'cerita' ? 'note_ingatan_cerita' : 'note_ingatan_simpan'));
    assert.ok(!notes(game).includes(lain === 'cerita' ? 'note_ingatan_cerita' : 'note_ingatan_simpan'));
    assert.match(teks, kunci === 'cerita' ? /Kamu sembilan tahun/ : /Aku tidak akan memaksa/);
    game.interact('h_bima_lobi');
    assert.ok(!opsi(game).some((t) => t.includes('rekaman terakhir Maya')), 'keputusan hanya sekali');
    playDialogue(game, ['Istirahatlah']);
    // Keputusan ini hanya mengubah dialog dan catatan, bukan keadaan Bima (keputusan akhir ada di Tahap B).
    assert.equal(game.flag('bima_naik'), true);
    assert.ok(!game.flag('keputusan_akhir'));
  }
});

test('Pak Hadi: diam sebelum rekaman terakhir, mengaku sesudahnya, salah sebut "Nona" untuk Bu Ratna hanya satu kali', () => {
  const ctx = mulaiBab6('rekaman+serahkan');
  const { game, sched } = ctx;
  pergiKe(ctx, 'tangga_servis');
  game.interact('h_hadi');
  assert.equal(game.dialogue, null, 'belum ada yang dibicarakan');
  assert.ok(game.log.at(-1).text.includes('Pak Hadi menyapu'));
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['salinan rusak']);
  sched.advance(30000);
  pergiKe(ctx, 'tangga_servis');
  game.interact('h_hadi');
  assert.equal(game.dialogueView().id, 'hadi_bab6');
  assert.ok(!opsi(game).some((t) => t.includes('Bu Ratna tahu')), 'pertanyaan soal Bu Ratna menunggu pengakuan');
  const teks = bicara(game, ['sudah mendengar rekaman terakhir', 'Apakah Bu Ratna tahu', 'Tidak apa-apa']);
  assert.equal(game.flag('hadi_mengaku'), true);
  assert.ok(held(game, 'ev_pengakuan_hadi') && held(game, 'ev_ucapan_hadi'));
  assert.match(teks, /kunci linen ibu Ibu/);
  assert.match(teks, /anak saya tidak pulang/);
  assert.match(teks, /Bu Ratna, maksud saya/);
  assert.doesNotMatch(teks, /Maya masih hidup|Ratna adalah Maya|Nona Maya adalah/);
  assert.ok(notes(game).includes('note_pengakuan_hadi'));
  // Pertanyaan soal Bu Ratna hanya sekali.
  game.interact('h_hadi');
  assert.ok(!opsi(game).some((t) => t.includes('Bu Ratna tahu')));
  playDialogue(game, ['Tidak apa-apa']);
});

test('gerendel pintu servis: hanya sesudah pengakuan Pak Hadi, bukti benda dengan satu pendukung (Tidak stabil)', () => {
  const ctx = mulaiBab6('naik+salin');
  const { game, sched } = ctx;
  pergiKe(ctx, 'lorong_3');
  game.interact('h_turun');
  assert.ok(!held(game, 'ev_gerendel_servis'), 'belum mengaku, jadi hanya lewat');
  assert.equal(game.state.roomId, 'tangga_servis');
  pergiKe(ctx, 'ruang_rekam');
  game.interact('h_meja_kerja');
  playDialogue(game, ['dari tasmu']);
  sched.advance(30000);
  pergiKe(ctx, 'tangga_servis');
  game.interact('h_hadi');
  bicara(game, ['sudah mendengar rekaman terakhir', 'Tidak apa-apa']);
  assert.equal(game.flag('hadi_mengaku'), true);
  pergiKe(ctx, 'lorong_3');
  game.interact('h_turun');
  assert.ok(held(game, 'ev_gerendel_servis'));
  assert.equal(game.state.roomId, 'tangga_servis', 'pemeriksaan tetap membawa turun');
  assert.equal(status(game, 'ev_gerendel_servis'), 'tidak_stabil');
  bandingkanSemua(game);
  assert.equal(status(game, 'ev_pengakuan_hadi'), 'terverifikasi', 'rekaman asli dan gerendel: dua sumber');
});

test('modem di balik telepon dinding bertanda 3: bukti baru, Bu Ratna mengakui jalur 3 hanya bila diperlihatkan, tanpa alasan terdalamnya', () => {
  const ctx = mulaiBab6('rekaman+salin');
  const { game } = ctx;
  pergiKe(ctx, 'kantor_ratna');
  game.interact('h_ratna');
  assert.equal(game.dialogueView().id, 'ratna_bab6');
  assert.ok(!opsi(game).some((t) => t.includes('Telepon dinding bertanda 3')));
  playDialogue(game, ['Ke mana semua orang pergi', 'Tidak apa-apa']);
  assert.ok(!game.flag('ratna_mengaku_jalur3'));
  pergiKe(ctx, 'arsip_bawah');
  game.interact('h_telepon_dinding');
  assert.ok(held(game, 'ev_jalur_tiga'));
  assert.ok(notes(game).includes('note_jalur_tiga'));
  game.interact('h_telepon_dinding');
  assert.ok(game.log.at(-1).text.includes('lampu kecilnya berkedip hijau'));
  pergiKe(ctx, 'kantor_ratna');
  game.interact('h_ratna');
  const teks = bicara(game, ['Telepon dinding bertanda 3', 'Tidak apa-apa']);
  assert.equal(game.flag('ratna_mengaku_jalur3'), true);
  assert.match(teks, /supaya Ibu pulang/);
  assert.match(teks, /Saya tidak menyuruh siapa pun menukar teh itu/);
  assert.ok(notes(game).includes('note_ratna_jalur_tiga'));
  // Alasan terdalam tidak disebut di Tahap A.
  assert.doesNotMatch(teks, /Maya|masa lalu|dua puluh dua tahun lalu aku/i);
});

// ---------------------------------------------------------------------------------------------
// Bukti
// ---------------------------------------------------------------------------------------------

test('bukti Bab 6: delapan bukti, satu jebakan yang bisa dibongkar, satu yang terverifikasi, kelompok sumber disengaja', () => {
  assert.equal(bab6Evidence.length, 8);
  const reg = createRegistry(content.evidence);
  assert.deepEqual(reg.validate(), []);
  const palsu = bab6Evidence.filter((e) => e.nature === 'fake');
  assert.equal(palsu.length, 1);
  assert.equal(palsu[0].id, 'ev_rekaman_terakhir_rusak');
  assert.ok(palsu[0].fakeReason.length > 40);
  assert.ok(palsu[0].links.some((l) => l.type === 'contradicts' && l.to === 'ev_rekaman_terakhir_asli'));
  const sumber = bab6Evidence.map((e) => e.source);
  // Satu-satunya kelompok yang dibagi: kaset M.W. 5 rusak yang sama (Bab 5 dan Bab 6).
  const semua = {};
  for (const e of content.evidence) semua[e.source] = (semua[e.source] || 0) + 1;
  assert.deepEqual(Object.entries(semua).filter(([, n]) => n > 1).map(([s]) => s).sort(), ['kaset_arsip', 'salinan_jaringan']);
  assert.equal(new Set(sumber).size, sumber.length);
  for (const e of bab6Evidence) {
    assert.ok(e.entry && e.summary && e.detail && e.unstableReason, e.id);
    for (const l of e.links) assert.ok(l.note.length > 30, `${e.id} -> ${l.to}: catatan hubungan`);
  }
  // Bukti baru tidak memakai kata yang menyatakan siapa Bu Ratna sebenarnya (dijaga lagi di tes penjaga).
  assert.ok(bab6Evidence.find((e) => e.id === 'ev_suara_ratna_sekarang').links.every((l) => l.type === 'supports'));
});

test('lima bukti Ratna-Maya: tiga lama, suara dan ucapan baru, masing-masing Terverifikasi dengan dua sumber di keempat kombinasi', () => {
  for (const nama of Object.keys(SIMPANAN)) {
    const ctx = loadFixture(SIMPANAN[nama]);
    mainkanBab6(ctx, { tuduh: false, linimasa: false });
    const { game } = ctx;
    for (const id of ['ev_tulisan_ratna', 'ev_bekas_luka', 'ev_buku_besar', 'ev_suara_ratna_sekarang', 'ev_ucapan_hadi']) {
      assert.equal(status(game, id), 'terverifikasi', `${nama}: ${id}`);
      assert.ok(game.evidenceView(id), id);
    }
  }
});

// ---------------------------------------------------------------------------------------------
// Antarmuka tuduhan (logika)
// ---------------------------------------------------------------------------------------------

test('tuduhan: terbuka di Bab 6, bisa diubah kapan saja, kekuatan menurut status bukti, benar-salah disimpan', () => {
  const ctx = loadFixture(SIMPANAN['rekaman+salin']);
  mainkanBab6(ctx, { tuduh: false, linimasa: false });
  const { game } = ctx;
  const maya = () => game.casebookView().mysteries.find((m) => m.id === 'maya');
  assert.ok(maya().canAccuse);
  const a = maya().accusation;
  assert.deepEqual(a.suspects.map((s) => s.name), ['Pak Arya', 'Bu Ratna', 'Dimas', 'Pak Hadi']);
  assert.equal(a.minEvidence, 3);
  assert.equal(a.latest, null);
  assert.ok(held(game, 'ev_rekaman_terakhir_rusak') && status(game, 'ev_rekaman_terakhir_rusak') === 'palsu');
  // Mysteri lain tidak punya tuduhan.
  assert.deepEqual(game.casebookView().mysteries.filter((m) => m.accusation).map((m) => m.id), ['maya']);
  assert.equal(game.accuse('maya', { suspect: 'arya', evidence: ['ev_buku_tamu'] }).reason, 'bukti_kurang');
  assert.equal(game.accuse('maya', { suspect: 'bima', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_log_panggilan'] }).reason, 'tersangka_tidak_sah');
  assert.equal(game.accuse('maya', { suspect: 'arya', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_hantu'] }).reason, 'bukti_belum_dimiliki');
  assert.ok(!game.flag('tuduhan_dibuat'), 'tuduhan yang ditolak tidak dihitung');
  const r1 = game.accuse('maya', { suspect: 'arya', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_log_panggilan'] });
  assert.equal(r1.ok, true);
  assert.equal(r1.record.strength, 'kuat');
  assert.equal(r1.record.correct, true, 'penilaian disimpan untuk epilog Tahap B');
  assert.equal(game.flag('tuduhan_dibuat'), true);
  assert.deepEqual(ctx.ofType('casebook:accusation'), [{ mystery: 'maya', suspect: 'arya', strength: 'kuat' }]);
  // Mengubah tuduhan: riwayat bertambah, yang terakhir berlaku.
  const r2 = game.accuse('maya', { suspect: 'ratna', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_rekaman_terakhir_rusak'] });
  assert.equal(r2.ok, true);
  assert.equal(r2.record.strength, 'rapuh', 'bukti palsu yang sudah terbongkar membuatnya rapuh');
  assert.equal(r2.record.correct, false);
  assert.equal(maya().accusation.latest.suspect, 'ratna');
  assert.equal(maya().accusation.history.length, 2);
  const r3 = game.accuse('maya', { suspect: 'arya', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_pengakuan_hadi'] });
  assert.equal(maya().accusation.latest.suspect, 'arya');
  assert.equal(game.state.casebook.accusations.length, 3);
  assert.equal(r3.ok, true);
  // Tuduhan tidak menentukan ending: tidak ada flag ending atau keputusan akhir.
  assert.ok(!game.flag('keputusan_akhir'));
  assert.equal(ctx.bus.errors.length, 0);
});

test('tuduhan sebelum Bab 6 ditolak (belum_terbuka), dan teks hasil tidak membocorkan benar atau salah', () => {
  const ctx = loadFixture(SIMPANAN['naik+salin']);
  assert.equal(ctx.game.accuse('maya', { suspect: 'arya', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_berkas_polisi'] }).reason, 'belum_terbuka');
  assert.equal(ctx.game.casebookView().mysteries.every((m) => m.accusation === null), true, 'tidak ada antarmuka tuduhan di Bab 5');
  for (const k of Object.keys(ACCUSATION_TEXT)) {
    const t = accusationText(k);
    assert.ok(t.label && t.hint);
    assert.doesNotMatch(`${t.label} ${t.hint}`, /benar|salah|tepat|keliru|pembunuh yang sebenarnya/i);
  }
  assert.equal(accusationSummary(null, 'x'), 'Kamu belum menuduh siapa pun.');
  assert.equal(accusationSummary({ strength: 'kuat' }, 'Pak Arya'), 'Tuduhanmu: Pak Arya. Kekuatan: Kuat. Bersandar pada dua bukti terverifikasi atau lebih.');
  assert.equal(accusationReason('bukti_kurang', 3), 'Pilih sedikitnya 3 bukti yang kamu andalkan.');
  assert.equal(accusationReason('apa_saja', 3), 'Tuduhan tidak bisa dicatat.');
  assert.deepEqual(MYSTERIES.find((m) => m.id === 'maya').accusation.suspects, ['arya', 'ratna', 'dimas', 'hadi']);
});

// ---------------------------------------------------------------------------------------------
// Selesai Tahap A
// ---------------------------------------------------------------------------------------------

test('Bab 6 Tahap A tuntas hanya setelah rekaman, keputusan, pengakuan, gerendel, jalur 3, linimasa, dan tuduhan; kartu akhir membuka keputusan akhir', () => {
  const ctx = loadFixture(SIMPANAN['rekaman+salin']);
  const { game } = ctx;
  mainkanBab6(ctx, { tuduh: false, linimasa: false });
  assert.ok(!game.flag('tuntas_bab6'));
  assert.equal(game.objective().id, 'o_linimasa');
  assert.equal(game.timelineView().total, 17, 'enam belas peristiwa wajib dan satu opsional (buku besar)');
  game.setTimeline(['t_maya_bangun', 't_maya_rekam']);
  assert.ok(!game.flag('tuntas_bab6'));
  // Lengkap tetapi keliru urutannya.
  const urut = game.timelineView();
  assert.equal(urut.complete, false);
  susunLinimasaBenar(game);
  assert.equal(game.timelineView().ordered, true);
  assert.equal(game.objective().id, 'o_tuduh');
  assert.ok(!game.flag('tuntas_bab6'), 'tuduhan belum dicatat');
  game.accuse('maya', { suspect: 'arya', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_berkas_polisi'] });
  assert.equal(game.flag('tuntas_bab6'), true);
  const done = ctx.ofType('chapter:complete').filter((c) => c.chapter === 6);
  assert.equal(done.length, 1);
  assert.equal(done[0].part, '', 'tidak lagi "bagian pertama"');
  assert.equal(done[0].finale, true, 'kartu akhir menawarkan keputusan akhir');
  assert.equal(done[0].next, null, 'tidak ada bab sesudah Bab 6');
  assert.match(done[0].endText, /Bu Ratna menunggumu di lobi/);
  assert.equal(game.pendingChapter(), null);
  assert.deepEqual(game.pendingFinale(), { n: 6, label: 'Bab 6: Check-out', started: false });
  assert.equal(game.objective().id, 'o_temui_ratna');
  // Tidak diumumkan dua kali.
  game.accuse('maya', { suspect: 'hadi', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_berkas_polisi'] });
  assert.equal(ctx.ofType('chapter:complete').filter((c) => c.chapter === 6).length, 1);
  assert.equal(ctx.bus.errors.length, 0);
});

// ---------------------------------------------------------------------------------------------
// Penjaga: yang tidak boleh ada di Tahap A
// ---------------------------------------------------------------------------------------------

test('penjaga: Tahap A tidak pernah menyatakan Bu Ratna adalah Maya dan tidak membuka keputusan 4', () => {
  const teks = semuaTeksBab6();
  assert.ok(teks.length > 5000);
  const terlarang = [
    /Ratna (adalah|itu|sebenarnya|ialah|tak lain) Maya/i,
    /Maya (adalah|itu|sebenarnya|ialah) (Bu )?Ratna/i,
    /Maya (masih hidup|selamat|tidak mati|tidak meninggal|menyamar)/i,
    /menyamar sebagai Ratna|Ratna yang asli|Ratna asli|Ratna palsu/i,
    /Maya hidup sebagai|hidup sebagai Ratna/i,
    /perempuan (yang )?meninggal itu (bukan Maya|adalah Ratna)/i,
    /bukan Maya yang meninggal|yang meninggal (adalah|itu) Ratna/i,
    /jenazah (itu )?(adalah|ialah) Ratna/i,
  ];
  for (const re of terlarang) assert.doesNotMatch(teks, re, String(re));
});

test('penjaga: Tahap A (cerita sebelum lobi akhir) tidak memuat "Sekarang kamu tahu.", teks ending, atau peristiwa audio Tahap B', () => {
  const tahapA = JSON.stringify({ sequences: bab6Sequences, dialogues: Object.fromEntries(['bima_lobi6', 'bima_palka', 'dek_putar', 'hadi_bab6', 'ratna_bab6'].map((k) => [k, content.dialogues[k]])), evidence: bab6Evidence });
  assert.doesNotMatch(tahapA, /Sekarang kamu tahu\./);
  assert.doesNotMatch(tahapA, /keputusan_akhir/);
  assert.doesNotMatch(tahapA, /Kebenaran Terbuka|Keadilan Pahit|Hotel Menang|Ending Rahasia/);
  assert.doesNotMatch(tahapA, /"ending_maya"|"nara_hampir_keluar"/, 'peristiwa audio Tahap B tidak dipicu cerita Tahap A');
  // Ruangan dan bab lain tidak memuat teks ending atau kalimat penutup.
  const lain = JSON.stringify({ rooms: content.rooms, chapters, intro: content.intro });
  assert.doesNotMatch(lain, /Sekarang kamu tahu\./);
  assert.doesNotMatch(lain, /Kebenaran Terbuka|Keadilan Pahit|Hotel Menang|Ending Rahasia/);
  // Standar rilis Ciptasa tidak dipasang (deploy menunggu Fikar).
  const app = readFileSync(join(root, 'src/ui/app.js'), 'utf8');
  assert.doesNotMatch(app, /trakteer|ko-fi|nickname|nama panggilan|visit/i);
});

test('penjaga: pesan terakhir Bima ada di kedua jalur sebelum keputusan akhir, persis kalimat brief', () => {
  for (const nama of Object.keys(SIMPANAN)) {
    const ctx = mulaiBab6(nama);
    const { game } = ctx;
    assert.ok(!held(game, 'ev_pesan_terakhir_bima'));
    if (game.flag('bima_naik')) {
      game.interact('h_bima_lobi');
      bicara(game, ['kamu bisa bilang kenapa', 'Istirahatlah']);
    } else {
      pergiKe(ctx, 'ruang_rekam');
      game.interact('h_palka_lantai');
      bicara(game, ['kenapa kamu datang', 'Aku kembali']);
    }
    assert.ok(held(game, 'ev_pesan_terakhir_bima'), nama);
    assert.match(content.evidence.find((e) => e.id === 'ev_pesan_terakhir_bima').detail, /Jangan percaya yang mengaku menyelamatkanmu\./);
    assert.ok(!game.flag('keputusan_akhir'));
  }
});

// ---------------------------------------------------------------------------------------------
// Audio dan waktu
// ---------------------------------------------------------------------------------------------

test('audio Bab 6: satu ambience, satu suara acak, satu keheningan mendadak sebelum rekaman, satu suara yang tidak dijelaskan', () => {
  const a = CHAPTER_AUDIO[6];
  assert.ok(a.ambience && a.signature && a.random && a.story && a.silence && a.unexplained);
  assert.equal(a.silence, 'hening_sebelum_rekaman_terakhir');
  assert.ok(AUDIO_EVENTS.hening_sebelum_rekaman_terakhir.steps[0].silence >= 2000);
  assert.equal(AUDIO_EVENTS.hening_sebelum_rekaman_terakhir.chapter, 6);
  // Peristiwa khas bab (suara anak) dipicu cerita, tiap peristiwa Bab 6 yang baru juga.
  const dipakai = new Set();
  const jelajah = (o) => {
    if (Array.isArray(o)) o.forEach(jelajah);
    else if (o && typeof o === 'object') {
      if (typeof o.audio === 'string') dipakai.add(o.audio);
      Object.values(o).forEach(jelajah);
    }
  };
  jelajah([content.rooms, content.sequences, content.dialogues]);
  for (const id of ['hening_sebelum_rekaman_terakhir', 'rekaman_terakhir_pembuka', 'rekaman_terakhir_asli_lanjut', 'rekaman_terakhir_rusak_potong', 'rekaman_terakhir_rusak_habis', 'nara_temukan_rekaman_kecil', 'sapaan_malam_diputar', 'jam_berdetak_lagi', 'palka_diketuk', 'pesan_bima_diselipkan']) {
    assert.ok(dipakai.has(id), `${id} dipicu cerita`);
    assert.equal(AUDIO_EVENTS[id].chapter, 6, id);
    for (const s of AUDIO_EVENTS[id].steps) if (s.cue) assert.ok(s.caption || s.phrases, `${id}: langkah suara punya teks pengganti`);
  }
  // Tidak ada ruangan baru, jadi campuran ruangan tidak berubah, dan tiap ruangan Bab 6 punya campuran.
  for (const id of Object.keys(content.rooms)) assert.ok(id in ROOM_MIX, id);
  // Tahap A menambah tiga resep (dua suara dan jam_tik), Tahap B empat lagi (suara_maya_hidup, rantai_jatuh, sirene_jauh, nada_modem).
  assert.equal(Object.keys(RECIPES).length, 35);
  assert.ok(isSpeechCue('suara_hadi_rekaman') && isSpeechCue('suara_ratna_sekarang'));
  // Tanpa jumpscare atau monster: tidak ada suara mendadak keras di peristiwa Bab 6.
  for (const [id, e] of Object.entries(AUDIO_EVENTS)) if (e.chapter === 6) for (const s of e.steps) if (s.cue) assert.ok((s.gain ?? 1) <= 0.95, `${id}: gain wajar`);
});

test('waktu urutan rekaman: bisikan Hadi, kunci, dan kalimat Maya tidak bertumpuk; urutan cerita menunggu audio selesai', () => {
  const durasi = (cue, frasa) => Math.round(speechPlan(cue, frasa).total * 1000);
  const pembuka = AUDIO_EVENTS.rekaman_terakhir_pembuka.steps;
  const hadi = pembuka.find((s) => s.cue === 'suara_hadi_rekaman');
  const maya = pembuka.find((s) => s.cue === 'suara_maya_rekaman');
  const kunci = pembuka.find((s) => s.cue === 'kunci_berputar');
  const hadiSelesai = hadi.at + durasi('suara_hadi_rekaman', hadi.phrases);
  assert.ok(hadiSelesai <= kunci.at, `bisikan Hadi selesai ${hadiSelesai} sebelum kunci ${kunci.at}`);
  assert.ok(kunci.at + 2500 <= maya.at, 'kunci (2,5 detik) selesai sebelum Maya');
  const mayaSelesai = maya.at + durasi('suara_maya_rekaman', maya.phrases);
  const asli = bab6Sequences.putar_m5_asli.steps;
  const rusak = bab6Sequences.putar_m5_rusak.steps;
  const at = (steps, id) => steps.find((s) => s.do.some((e) => e.audio === id)).at;
  // Pembuka mulai setelah keheningan 2,8 detik.
  assert.ok(at(asli, 'rekaman_terakhir_pembuka') >= AUDIO_EVENTS.hening_sebelum_rekaman_terakhir.steps[0].silence);
  assert.ok(at(rusak, 'rekaman_terakhir_pembuka') >= AUDIO_EVENTS.hening_sebelum_rekaman_terakhir.steps[0].silence);
  // Bagian berikutnya mulai setelah kalimat Maya selesai.
  const selesaiPembuka = at(asli, 'rekaman_terakhir_pembuka') + mayaSelesai;
  assert.ok(at(asli, 'rekaman_terakhir_asli_lanjut') >= selesaiPembuka, 'kaset asli bersambung sesudah "itu"');
  assert.ok(at(rusak, 'rekaman_terakhir_rusak_potong') >= selesaiPembuka, 'pita terpotong sesudah "itu"');
  // Suara anak sesudah klik, pita habis sesudah suara anak.
  const anak = AUDIO_EVENTS.nara_temukan_rekaman_kecil.steps[0];
  const anakSelesai = at(rusak, 'nara_temukan_rekaman_kecil') + anak.at + durasi('suara_anak', anak.phrases);
  assert.ok(at(rusak, 'rekaman_terakhir_rusak_potong') + 500 <= at(rusak, 'nara_temukan_rekaman_kecil'));
  assert.ok(anakSelesai <= at(rusak, 'rekaman_terakhir_rusak_habis'), `suara anak selesai ${anakSelesai}`);
  // Kaset asli: bagian lanjutan selesai sebelum catatan akhir.
  const lanjut = AUDIO_EVENTS.rekaman_terakhir_asli_lanjut.steps;
  const lanjutSelesai = Math.max(...lanjut.map((s) => s.at || 0)) + 1000;
  assert.ok(at(asli, 'rekaman_terakhir_asli_lanjut') + lanjutSelesai <= asli.find((s) => s.do.some((e) => e.set === 'm5_terputar')).at);
  // Kaset sapaan: dua kalimat penuh sebelum catatan.
  const sap = AUDIO_EVENTS.sapaan_malam_diputar.steps.find((s) => s.phrases);
  assert.ok(sap.at + durasi('suara_ratna_sekarang', sap.phrases) <= bab6Sequences.putar_sapaan.steps.at(-1).at);
});

// ---------------------------------------------------------------------------------------------
// Tata letak dan teks
// ---------------------------------------------------------------------------------------------

function kotak(h) {
  return { l: h.x - h.w / 2, r: h.x + h.w / 2, t: h.y - h.h / 2, b: h.y + h.h / 2 };
}

test('tata letak Bab 6: hotspot baru di dalam panggung dan tidak bertumpuk (palka di ruang rekam, lobi tanpa Dimas)', () => {
  const ctx = mulaiBab6('rekaman+salin');
  const { game } = ctx;
  for (const id of ['ruang_rekam', 'lobi', 'tangga_servis', 'arsip_bawah', 'kantor_ratna', 'ruang_utilitas', 'lorong_3']) {
    pergiKe(ctx, id);
    const hs = game.roomView().hotspots;
    for (const h of hs) {
      const b = kotak(h);
      assert.ok(b.l >= -1 && b.r <= 101 && b.t >= -1 && b.b <= 101, `${id}: ${h.id} di dalam panggung`);
    }
    // Tumpang tindih lebih dari setengah persen dianggap salah (meja resepsi dan pintu arsip bertemu sejak Bab 3, 0,35 persen).
    for (let i = 0; i < hs.length; i++) {
      for (let j = i + 1; j < hs.length; j++) {
        const a = kotak(hs[i]);
        const c = kotak(hs[j]);
        const lebar = Math.min(a.r, c.r) - Math.max(a.l, c.l);
        const tinggi = Math.min(a.b, c.b) - Math.max(a.t, c.t);
        assert.equal(lebar > 0.5 && tinggi > 0.5, false, `${id}: ${hs[i].id} dan ${hs[j].id} tidak tumpang tindih`);
      }
    }
  }
  pergiKe(ctx, 'ruang_rekam');
  assert.ok(game.roomView().hotspots.some((h) => h.id === 'h_palka_lantai'));
});

test('tidak ada tanda pisah panjang atau pendek di seluruh teks Bab 6 dan berkas barunya', () => {
  const periksa = [semuaTeksBab6(), readFileSync(join(root, 'data/ending.js'), 'utf8'), readFileSync(join(root, 'src/ui/casebookPanel.js'), 'utf8')];
  for (const dir of ['story/bab6']) for (const f of readdirSync(join(root, dir))) periksa.push(readFileSync(join(root, dir, f), 'utf8'));
  for (const t of periksa) assert.equal(/[\u2013\u2014]/.test(t), false);
  assert.ok(statSync(join(root, 'story/bab6')).isDirectory());
});

test('setiap catatan Bab 6 yang dirujuk ada, dan tidak ada catatan Bab 6 yatim', () => {
  const dipakai = new Set();
  const jelajah = (o) => {
    if (Array.isArray(o)) o.forEach(jelajah);
    else if (o && typeof o === 'object') {
      if (typeof o.note === 'string') dipakai.add(o.note);
      Object.values(o).forEach(jelajah);
    }
  };
  jelajah([content.rooms, content.sequences, content.dialogues]);
  const bab6 = Object.entries(content.notes).filter(([, v]) => v.chapter === 6).map(([id]) => id);
  assert.ok(bab6.length >= 15);
  for (const id of bab6) assert.ok(dipakai.has(id), `${id} dipakai cerita`);
  for (const id of dipakai) assert.ok(content.notes[id], `${id} ada`);
});

test('makeGame dan loadFixture tetap utuh untuk permainan baru (tidak ada efek samping Bab 6 di Bab 1)', () => {
  const { game } = makeGame();
  game.newGame();
  assert.equal(game.state.chapter, 1);
  assert.equal(game.casebookView().mysteries.every((m) => m.accusation === null), true);
  assert.equal(game.roomView().artState.clockSweep, undefined);
});
