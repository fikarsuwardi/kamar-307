import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../story/index.js';
import { AUDIO_EVENTS } from '../audio/events.js';
import { ROOM_MIX } from '../audio/ambience.js';
import { RECIPES } from '../audio/synth.js';
import { PELAT_SEL, PELAT_SEL_BENAR } from '../data/pelat_sel.js';
import { bab5Evidence } from '../story/bab5/evidence.js';
import {
  makeGame,
  loadFixture,
  mainkanBab5,
  bukaPintuBawah,
  playDialogue,
  URUTAN_LINIMASA_BAB5,
  URUTAN_LINIMASA_BAB5_LENGKAP,
} from './_helpers.js';

// Bab 5 dimulai dari simpanan sungguhan akhir Bab 4 (direkam dari HEAD 0b8925d, sebelum Bab 5 ada).
// Empat simpanan menutupi dua jalur Bab 4 (percaya Bu Ratna atau Dimas) dan variasi Bab 1 dan Bab 3.
const SIMPANAN = {
  ratna: 'save-v1-bab4-selesai-ratna.json', // sabar, hentikan, salin, percaya Ratna
  ratnaSerahkan: 'save-v1-bab4-selesai-ratna-serahkan.json', // ancam, hentikan, serahkan, percaya Ratna
  dimas: 'save-v1-bab4-selesai-dimas.json', // ancam, biarkan, serahkan, percaya Dimas
  dimasSalin: 'save-v1-bab4-selesai-dimas-salin.json', // sabar, biarkan, salin, percaya Dimas
};

function mulaiBab5(nama = 'ratna') {
  const ctx = loadFixture(SIMPANAN[nama]);
  assert.equal(ctx.res.ok, true);
  assert.equal(ctx.game.beginNextChapter().ok, true);
  ctx.sched.advance(9500);
  return ctx;
}

const audioIds = (ctx) => ctx.ofType('audio:event').map((e) => e.id);
const status = (game, id) => game.state.evidence.status[id];
const eviIds = (game) => game.state.evidence.found;
const notes = (game) => game.state.casebook.entries.map((e) => e.ref);
const BAB5_NOTES = Object.entries(content.notes).filter(([, v]) => v.chapter === 5);
const semuaLog = (game) => game.log.map((l) => l.text).join('\n');

// Seperti playDialogue, tetapi mengembalikan semua teks yang tampil (dialog tidak masuk ke game.log).
function bicara(game, picks) {
  const seen = [];
  let guard = 0;
  while (game.dialogue && guard++ < 200) {
    const v = game.dialogueView();
    if (v.kind === 'line') {
      seen.push(v.text);
      game.advanceDialogue();
      continue;
    }
    const pick = picks.shift();
    if (pick === undefined) throw new Error('Dialog meminta pilihan tetapi daftar pilihan habis: ' + v.options.map((o) => o.text).join(' | '));
    const opt = v.options.find((o) => o.text.includes(pick));
    if (!opt) throw new Error(`Opsi "${pick}" tidak ada di: ` + v.options.map((o) => o.text).join(' | '));
    seen.push('> ' + opt.text);
    game.chooseOption(opt.index);
  }
  return seen.join('\n');
}

// Dari lobi gelap sampai pintu sel ketujuh, tanpa membuka sel.
function sampaiPintuSel(ctx) {
  const { game } = ctx;
  game.interact('h_pintu_depan');
  bukaPintuBawah(ctx);
  game.interact('h_pintu_sel');
  assert.equal(game.state.roomId, 'pintu_sel');
}

function bukaSel(ctx) {
  const { game, sched } = ctx;
  game.interact('h_pelat_gunawan');
  sched.advance(6500);
  assert.equal(game.flag('bima_ditemukan'), true);
}

// Seluruh pembicaraan wajib dengan Bima, sampai opsi memutuskan terbuka.
const PEMBICARAAN = ['Kenapa kamu', 'Tunjukkan pesan', 'Tehnya', 'Ada apa lagi'];

// ---------------------------------------------------------------------------------------------

test('Bab 5 bisa dimainkan dan ditawarkan dari akhir Bab 4, jalur mana pun', () => {
  assert.equal(content.chapters[4].playable, true);
  for (const nama of Object.keys(SIMPANAN)) {
    const ctx = loadFixture(SIMPANAN[nama]);
    const { game } = ctx;
    assert.deepEqual(game.pendingChapter(), { n: 5, label: 'Bab 5: Malam Ketujuh', title: 'Malam Ketujuh' }, nama);
    assert.equal(game.objective(), null, 'tujuan Bab 5 belum ada sebelum bab dimulai');
    assert.equal(ctx.ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
    assert.equal(game.beginNextChapter().ok, true);
    assert.equal(game.state.chapter, 5);
    assert.equal(game.state.time, '05.52');
    assert.equal(game.state.roomId, 'lobi');
    assert.equal(game.beginNextChapter().reason, 'sibuk', 'urutan pembuka sedang berjalan');
  }
});

test('pembuka: lift berhenti di lantai yang tidak ada, lampu lobi mati, pintu depan dikunci dari luar', () => {
  const ctx = loadFixture(SIMPANAN.ratna);
  const { game, sched } = ctx;
  game.beginNextChapter();
  sched.advance(100);
  assert.deepEqual(audioIds(ctx), ['lift_berhenti_lantai_minus']);
  sched.advance(9500);
  assert.deepEqual(audioIds(ctx), ['lift_berhenti_lantai_minus', 'pintu_depan_dikunci']);
  assert.equal(game.flag('bab5_dimulai'), true);
  const lobi = game.roomView();
  assert.equal(lobi.artState.dark, true, 'lobi gelap');
  assert.equal(lobi.artState.frontDoor, true, 'pintu depan bergembok dari luar');
  assert.ok(lobi.hotspots.some((h) => h.id === 'h_pintu_depan'));
  assert.ok(notes(game).includes('note_lobi_gelap'));
  assert.equal(game.objective().id, 'o_pintu_depan');
  assert.equal(ctx.bus.errors.length, 0);
});

test('pembuka dilewati: flag dan catatan tetap terpasang, suara berhenti', () => {
  const ctx = loadFixture(SIMPANAN.ratna);
  const { game, sched } = ctx;
  game.beginNextChapter();
  sched.advance(500);
  assert.equal(game.skipSequence(), true);
  assert.equal(game.flag('bab5_dimulai'), true);
  assert.ok(notes(game).includes('note_lobi_gelap'));
  assert.equal(game.roomView().artState.dark, true);
  assert.equal(game.state.chapter, 5);
});

test('perubahan nyata: lobi gelap, pintu depan terkunci dari luar, Kamar 307 dingin dan kosong, kantor Bu Ratna kosong', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  game.interact('h_pintu_depan');
  assert.equal(game.flag('pintu_depan_dicoba'), true);
  assert.match(semuaLog(game), /dari luar/);
  assert.ok(notes(game).includes('note_pintu_depan'));
  assert.equal(game.objective().id, 'o_gembok', 'kunci cadangan Bima sudah dipegang dari Bab 4');
  // Lift tidak lagi berarti apa-apa.
  game.interact('h_lift');
  assert.match(game.log.slice(-3).map((l) => l.text).join('\n'), /dingin|bergetar|tidak ada lantai/i);
  // Kamar 307.
  game.goTo('kamar_307');
  assert.equal(game.roomView().artState.cold, true, 'Kamar 307 terasa kosong dan dingin');
  assert.ok(notes(game).includes('note_kamar_kosong'));
  // Kantor Bu Ratna: jalur Ratna, ia tidak di mejanya.
  game.goTo('kantor_ratna');
  const kantor = game.roomView();
  assert.notEqual(kantor.artState.ratna, true, 'Bu Ratna tidak di kantornya');
  assert.equal(kantor.hotspots.some((h) => h.id === 'h_ratna'), false);
  assert.equal(game.flag('kantor_kosong_dilihat'), true);
  // Jalur Dimas: Bu Ratna dingin tetapi tetap di kantornya.
  const d = mulaiBab5('dimas');
  d.game.goTo('kantor_ratna');
  assert.equal(d.game.roomView().hotspots.some((h) => h.id === 'h_ratna'), true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('pintu besi: dua gembok, gembok tua butuh kunci cadangan Bima, tanpa kunci itu pintu tidak mau terbuka', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  // Tanpa kunci cadangan Bima, gembok tua menolak dan memberi arah.
  const punya = game.state.evidence.found;
  game.state.evidence.found = punya.filter((id) => id !== 'ev_kunci_cadangan_bima');
  game.interact('h_pintu_depan');
  assert.equal(game.objective().id, 'o_kunci_tua', 'tanpa kunci cadangan, tujuan menunjuk ke ruang utilitas');
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  assert.equal(game.state.roomId, 'pintu_bawah');
  game.interact('h_gembok_tua');
  assert.equal(game.flag('gembok_tua_terbuka'), undefined);
  assert.match(semuaLog(game), /ruang utilitas/);
  game.state.evidence.found = punya;
  game.interact('h_gembok_tua');
  assert.equal(game.flag('gembok_tua_terbuka'), true);
  assert.ok(audioIds(ctx).includes('gembok_terbuka_klik'));
  assert.ok(notes(game).includes('note_dua_gembok'));
  // Satu gembok saja tidak cukup.
  game.interact('h_buka_pintu');
  assert.equal(game.flag('pintu_bawah_terbuka'), undefined);
  assert.equal(game.state.roomId, 'pintu_bawah');
  assert.equal(game.objective().id, 'o_gembok');
});

test('tujuan tidak tertinggal: pemain yang langsung ke pintu besi tanpa mencoba pintu depan tetap mendapat tujuan yang sesuai', () => {
  const ctx = mulaiBab5('dimas');
  const { game } = ctx;
  assert.equal(game.objective().id, 'o_pintu_depan');
  bukaPintuBawah(ctx);
  assert.equal(game.state.roomId, 'lorong_bawah');
  assert.equal(game.objective().id, 'o_sel');
});

test('gembok baru, jalur Ratna: ia membuka dengan kunci induknya, ikut turun, dan menunggu di lorong', () => {
  const ctx = mulaiBab5('ratna');
  const { game, sched } = ctx;
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  game.interact('h_gembok_tua');
  game.interact('h_gembok_baru');
  const teks = bicara(game, ['tolong buka gembok barunya']);
  assert.match(teks, /kunci induk/i);
  assert.equal(game.flag('gembok_baru_terbuka'), true);
  assert.equal(game.flag('ratna_ikut'), true);
  game.interact('h_buka_pintu');
  sched.advance(9000);
  assert.equal(game.state.roomId, 'lorong_bawah');
  assert.equal(game.state.time, '06.05');
  assert.ok(game.roomView().hotspots.some((h) => h.id === 'h_ratna_bawah'));
  assert.equal(game.roomView().artState.ratna, true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('gembok baru, jalur Dimas: tiga percobaan dengan salinan kunci kakeknya, waktu berjalan, tanpa pendamping', () => {
  const ctx = mulaiBab5('dimas');
  const { game, sched } = ctx;
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  game.interact('h_gembok_tua');
  assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_ratna_pintu'), false);
  game.interact('h_gembok_baru');
  assert.equal(game.flag('gembok_baru_terbuka'), undefined);
  assert.equal(game.state.time, '06.04');
  game.interact('h_gembok_baru');
  assert.equal(game.flag('gembok_baru_terbuka'), undefined);
  assert.equal(game.state.time, '06.11');
  game.interact('h_gembok_baru');
  assert.equal(game.flag('gembok_baru_terbuka'), true);
  assert.equal(game.state.time, '06.17');
  game.interact('h_buka_pintu');
  sched.advance(9000);
  assert.equal(game.state.roomId, 'lorong_bawah');
  assert.equal(game.state.time, '06.19', 'jalur Dimas lebih lambat dua belas menit dari jalur Ratna');
  assert.equal(game.flag('ratna_ikut'), undefined);
  assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_ratna_bawah'), false);
});

test('jalur masuk lewat tangga: pintu bawah terbuka sekali, berikutnya langsung ke lorong', () => {
  const ctx = mulaiBab5('dimas');
  const { game } = ctx;
  bukaPintuBawah(ctx);
  assert.equal(game.state.roomId, 'lorong_bawah');
  assert.equal(game.flag('pintu_bawah_terbuka'), true);
  assert.equal(game.flag('masuk_lorong_bawah'), true);
  game.interact('h_ke_atas');
  assert.equal(game.state.roomId, 'tangga_servis');
  assert.equal(game.roomView().artState.doorOpen, true);
  game.interact('h_pintu_bawah');
  assert.equal(game.state.roomId, 'lorong_bawah', 'pintu yang sudah terbuka langsung turun');
});

test('turun ke bawah: hening 3 detik, lalu napas berat di belakang Nara, tanpa kejutan keras', () => {
  const ctx = mulaiBab5('ratna');
  const { game, sched } = ctx;
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  game.interact('h_gembok_tua');
  game.interact('h_gembok_baru');
  playDialogue(game, ['tolong buka gembok barunya']);
  const sebelum = audioIds(ctx).length;
  game.interact('h_buka_pintu');
  sched.advance(100);
  assert.equal(audioIds(ctx)[sebelum], 'hening_sebelum_pintu_bawah');
  assert.equal(AUDIO_EVENTS.hening_sebelum_pintu_bawah.steps[0].silence, 3000);
  assert.equal(game.state.roomId, 'pintu_bawah', 'masih di tangga selama hening');
  sched.advance(3500);
  assert.equal(game.state.roomId, 'lorong_bawah');
  sched.advance(2000);
  assert.equal(audioIds(ctx).at(-1), 'nara_dekati_bawah_tanah');
  assert.equal(game.flag('napas_didengar'), true);
  assert.equal(AUDIO_EVENTS.nara_dekati_bawah_tanah.steps[0].cue, 'napas_berat');
  sched.advance(4000);
  assert.ok(notes(game).includes('note_lorong_bawah'));
  assert.equal(game.objective().id, 'o_sel');
});

test('lorong: papan SELESAI dibaca dan jadi bukti, ceruk menyimpan barang enam tamu tanpa kekerasan', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  bukaPintuBawah(ctx);
  game.interact('h_papan_selesai');
  assert.ok(eviIds(game).includes('ev_daftar_selesai'));
  assert.equal(game.flag('papan_dilihat'), true);
  assert.match(semuaLog(game), /Gunawan Setiadi 2023/);
  const before = eviIds(game).length;
  game.interact('h_papan_selesai');
  assert.equal(eviIds(game).length, before, 'papan tidak memberi bukti dua kali');
  game.interact('h_ceruk_a');
  game.interact('h_ceruk_b');
  assert.ok(eviIds(game).includes('ev_catatan_perawat'));
  assert.ok(notes(game).includes('note_ceruk'));
  assert.ok(notes(game).includes('note_perawat_luka'));
  const teks = semuaLog(game);
  assert.doesNotMatch(teks, /darah|jenazah|mayat|tulang|membusuk/i, 'tanpa gambaran kekerasan');
  // Jalur Ratna: ceruk memantik ingatan akan nama di laci resepsi, jalur Dimas: kunci di saku terasa hangat.
  assert.match(teks, /papan nama cadangan/);
  const d = mulaiBab5('dimas');
  bukaPintuBawah(d);
  d.game.interact('h_ceruk_b');
  assert.match(semuaLog(d.game), /Dimas terasa hangat|dari Dimas/);
  assert.doesNotMatch(semuaLog(d.game), /papan nama cadangan/);
});

// ---------- Teka-teki pelat sel ----------

test('teka-teki pelat: tujuh pelat, satu jawaban yang bisa disimpulkan dari papan, bukan tebakan', () => {
  assert.equal(PELAT_SEL.length, 7);
  assert.equal(new Set(PELAT_SEL.map((p) => p.id)).size, 7);
  assert.equal(PELAT_SEL_BENAR, 'gunawan');
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  const room = game.roomView();
  for (const p of PELAT_SEL) assert.ok(room.hotspots.some((h) => h.id === `h_pelat_${p.id}`), p.id);
  // Papan memuat enam nama bercap dan satu yang tidak: itulah jawabannya.
  const papan = bab5Evidence.find((e) => e.id === 'ev_daftar_selesai');
  assert.match(papan.detail, /Gunawan Setiadi 2023, kosong di kolom capnya/);
  assert.match(papan.summary, /Gunawan Setiadi, tidak bercap/);
  // Tata letaknya tidak berurutan menurut tahun, jadi jawabannya tidak bisa ditebak dari urutan.
  const urut = [...PELAT_SEL].sort((a, b) => a.y - b.y || a.x - b.x).map((p) => p.tahun);
  assert.notDeepEqual(urut, [...urut].sort((a, b) => a - b));
});

test('teka-teki pelat: pelat salah berbunyi buntu dan tidak menghukum, yang benar membuka sel dan Bima ditemukan', () => {
  const ctx = mulaiBab5('ratna');
  const { game, sched } = ctx;
  sampaiPintuSel(ctx);
  game.interact('h_pelat_hendra');
  game.interact('h_pelat_surya');
  assert.equal(game.flag('ps_salah'), 2);
  assert.equal(audioIds(ctx).filter((i) => i === 'pelat_sel_salah').length, 2);
  assert.equal(game.flag('sel_terbuka'), undefined);
  assert.equal(game.state.roomId, 'pintu_sel');
  game.interact('h_pelat_gunawan');
  sched.advance(100);
  assert.equal(audioIds(ctx).at(-1), 'sel_dibuka');
  assert.equal(game.flag('sel_terbuka'), true);
  sched.advance(2000);
  assert.equal(game.state.roomId, 'sel_bima');
  assert.equal(game.flag('bima_ditemukan'), undefined, 'telepon belum berdering');
  sched.advance(1500);
  assert.equal(audioIds(ctx).at(-1), 'nara_temukan_bima');
  assert.equal(AUDIO_EVENTS.nara_temukan_bima.steps[0].cue, 'telepon_sekali');
  assert.equal(game.flag('bima_ditemukan'), true);
  sched.advance(3000);
  assert.ok(notes(game).includes('note_bima_hidup'));
  assert.ok(notes(game).includes('note_pelat_sel'));
  assert.equal(game.objective().id, 'o_bicara');
  assert.equal(ctx.bus.errors.length, 0);
});

test('teka-teki pelat: tiga petunjuk bertingkat (samar, lebih jelas, jawaban) tanpa mengubah kemajuan', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  const awal = { sel: game.flag('sel_terbuka'), salah: game.flag('ps_salah'), papan: game.flag('papan_dilihat') };
  const teks = [];
  for (let i = 0; i < 3; i++) {
    const n = game.log.length;
    game.interact('h_periksa_pelat');
    teks.push(game.log.slice(n).map((l) => l.text).join(' '));
  }
  assert.equal(game.flag('ps_petunjuk'), 3);
  assert.doesNotMatch(teks[0], /Gunawan/, 'petunjuk pertama samar');
  assert.doesNotMatch(teks[1], /Gunawan/, 'petunjuk kedua lebih jelas tetapi belum menyebut jawabannya');
  assert.match(teks[2], /Gunawan Setiadi/, 'petunjuk ketiga menyebut jawabannya');
  assert.notEqual(teks[0], teks[1]);
  assert.notEqual(teks[1], teks[2]);
  // Petunjuk berikutnya mengulang jawaban, tidak menambah hitungan, dan tidak menyentuh kemajuan lain.
  game.interact('h_periksa_pelat');
  assert.equal(game.flag('ps_petunjuk'), 3);
  assert.deepEqual({ sel: game.flag('sel_terbuka'), salah: game.flag('ps_salah'), papan: game.flag('papan_dilihat') }, awal);
});

test('teka-teki pelat: petunjuk kedua beda bila papan belum dibaca (mengarahkan ke papan lebih dulu)', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  assert.equal(game.flag('papan_dilihat'), undefined);
  game.interact('h_periksa_pelat');
  const n = game.log.length;
  game.interact('h_periksa_pelat');
  assert.match(game.log.slice(n).map((l) => l.text).join(' '), /papan di ujung lorong/);
  // Salah berkali-kali tanpa membaca papan juga menunjuk ke papan.
  game.interact('h_pelat_surya');
  game.interact('h_pelat_lestari');
  const m = game.log.length;
  game.interact('h_pelat_hendra');
  assert.match(game.log.slice(m).map((l) => l.text).join(' '), /papan/i);
});

test('teka-teki pelat: simpanan di tengah teka-teki dimuat ulang dan bisa diteruskan', () => {
  const ctx = mulaiBab5('dimas');
  const { game, storage } = ctx;
  sampaiPintuSel(ctx);
  game.interact('h_pelat_hendra');
  game.interact('h_periksa_pelat');
  game.interact('h_periksa_pelat');
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.chapter, 5);
  assert.equal(b.game.state.roomId, 'pintu_sel');
  assert.equal(b.game.flag('ps_salah'), 1);
  assert.equal(b.game.flag('ps_petunjuk'), 2);
  assert.equal(b.game.flag('sel_terbuka'), undefined);
  b.game.interact('h_periksa_pelat');
  assert.equal(b.game.flag('ps_petunjuk'), 3, 'petunjuk berlanjut dari tingkat terakhir');
  b.game.interact('h_pelat_gunawan');
  b.sched.advance(6500);
  assert.equal(b.game.flag('bima_ditemukan'), true);
  assert.equal(b.game.state.roomId, 'sel_bima');
  assert.equal(b.bus.errors.length, 0);
});

test('simpanan di tengah gembok jalur Dimas: jumlah percobaan ikut tersimpan', () => {
  const ctx = mulaiBab5('dimas');
  const { game, storage } = ctx;
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  game.interact('h_gembok_tua');
  game.interact('h_gembok_baru');
  game.interact('h_gembok_baru');
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.flag('salinan_coba'), 2);
  b.game.interact('h_gembok_baru');
  assert.equal(b.game.flag('gembok_baru_terbuka'), true);
});

// ---------- Bima ----------

test('Bima hidup: ia tidak mau menjelaskan mengapa ada di hotel, hanya berkata aku datang karena kamu yang memintaku', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  const teks = bicara(game, ['Kenapa kamu', 'Tunjukkan pesan', 'Tehnya', 'Aku akan kembali sebentar']);
  assert.match(teks, /Bima\. Kamu hidup/);
  assert.match(teks, /Aku datang karena kamu yang memintaku\./);
  assert.match(teks, /Aku tidak pernah memintamu/);
  assert.match(teks, /Belum, Nara\. Kalau kita sudah di atas/, 'menolak menjelaskan di sini');
  assert.match(teks, /Aku akan menjelaskan sisanya di atas/);
  assert.equal(game.flag('bima_bicara'), true);
  assert.ok(eviIds(game).includes('ev_pesan_bima'));
  assert.ok(eviIds(game).includes('ev_riwayat_nara'));
  assert.ok(eviIds(game).includes('ev_kesaksian_bima'));
  assert.ok(notes(game).includes('note_pesan_bukan_nara'));
  assert.ok(notes(game).includes('note_teh_biasa'));
  // Kunjungan kedua tidak mengulang perkenalan pertama.
  game.interact('h_bima');
  const kedua = bicara(game, ['Aku akan kembali sebentar']);
  assert.doesNotMatch(kedua, /Kamu hidup/);
  assert.match(kedua, /Sudah\?/);
});

test('pembicaraan: opsi memutuskan baru muncul setelah pesan, teh, dan laci kelima dibicarakan', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  const dari = (v) => v.options.map((o) => o.text);
  // Lewati narasi awal.
  while (game.dialogueView().kind === 'line') game.advanceDialogue();
  assert.equal(dari(game.dialogueView()).some((t) => /harus memutuskan/.test(t)), false);
  const pilih = (frag) => game.chooseOption(game.dialogueView().options.find((o) => o.text.includes(frag)).index);
  const maju = () => {
    while (game.dialogue && game.dialogueView().kind === 'line') game.advanceDialogue();
  };
  pilih('Kenapa kamu');
  maju();
  pilih('Tunjukkan pesan');
  maju();
  assert.equal(dari(game.dialogueView()).some((t) => /harus memutuskan/.test(t)), false, 'teh dan laci belum');
  pilih('Tehnya');
  maju();
  assert.equal(dari(game.dialogueView()).some((t) => /harus memutuskan/.test(t)), false, 'laci kelima belum');
  pilih('Ada apa lagi');
  maju();
  assert.equal(dari(game.dialogueView()).some((t) => /harus memutuskan/.test(t)), true);
  pilih('Aku akan kembali sebentar');
  maju();
  assert.equal(game.dialogue, null);
  assert.equal(game.flag('keputusan_bima'), undefined, 'tidak ada keputusan yang diambil tanpa sengaja');
});

test('kesaksian Bima menerangkan dua orang membawanya turun dan makanan harian, tanpa menyebut siapa pun, tanpa gore', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  const teks = bicara(game, [...PEMBICARAAN, 'Aku akan kembali sebentar']);
  assert.match(teks, /Dua orang masuk/);
  assert.match(teks, /Aku tidak pernah melihat wajahnya/);
  assert.doesNotMatch(teks, /Hadi (menukar|membius)|tehnya ditukar|dibius/);
  assert.doesNotMatch(teks, /darah|luka robek|disiksa|dipukul/i);
  // Dua kesaksian sekaligus: tehnya biasa saja (ditukar tanpa jejak) dan ia dibawa sesudah 03.13.
  const kes = bab5Evidence.find((e) => e.id === 'ev_kesaksian_bima');
  assert.ok(kes.taint && kes.taint.reason && !kes.taint.clearedBy, 'kesaksian Bima tetap terkontaminasi: ia menyembunyikan sesuatu');
});

// ---------- Bukti ----------

test('bukti: pesan Bima Palsu hanya setelah dibandingkan dengan riwayat ponsel Nara, dan sebelumnya tampak tidak stabil', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  bicara(game, [...PEMBICARAAN, 'Aku akan kembali sebentar']);
  assert.notEqual(status(game, 'ev_pesan_bima'), 'palsu', 'belum dibandingkan');
  assert.equal(status(game, 'ev_pesan_bima'), 'tidak_stabil');
  assert.equal(status(game, 'ev_riwayat_nara'), 'tidak_stabil');
  const sebelum = game.objective().id;
  assert.equal(sebelum, 'o_bandingkan');
  const hasil = game.compareEvidence('ev_pesan_bima', 'ev_riwayat_nara');
  assert.equal(hasil.ok, true);
  assert.equal(hasil.type, 'contradicts');
  assert.equal(status(game, 'ev_pesan_bima'), 'palsu');
  assert.equal(game.objective().id, 'o_putuskan');
  // Pesan itu terbukti bukan dari Nara, bukan siapa pengirimnya.
  const pesan = content.evidence.find((e) => e.id === 'ev_pesan_bima');
  assert.doesNotMatch(JSON.stringify(pesan), /dikirim oleh Ratna|ditulis Ratna|Ratna yang mengirim|Hadi yang mengirim/);
});

test('bukti: kesaksian Bima terkontaminasi, tidak bisa dijadikan sandaran untuk Terverifikasi', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  mainkanBab5(ctx, { keputusan: 'bawa_naik' });
  assert.equal(status(game, 'ev_kesaksian_bima'), 'terkontaminasi');
  assert.equal(status(game, 'ev_pesan_bima'), 'palsu');
});

test('bukti: daftar SELESAI Terverifikasi lewat dua sumber berbeda, dan buku besar mengangkat tulisan Bu Ratna tanpa membuka rahasianya', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  mainkanBab5(ctx, { keputusan: 'bawa_naik', opsional: true });
  assert.equal(status(game, 'ev_daftar_selesai'), 'tidak_stabil');
  game.compareEvidence('ev_daftar_selesai', 'ev_buku_tamu');
  assert.equal(status(game, 'ev_daftar_selesai'), 'tidak_stabil', 'satu pendukung belum cukup');
  game.compareEvidence('ev_daftar_selesai', 'ev_pelat_nama');
  assert.equal(status(game, 'ev_daftar_selesai'), 'terverifikasi', 'dua sumber berbeda');
  // Buku besar dan perawat saling menguatkan, bekas luka ikut naik.
  game.compareEvidence('ev_buku_besar', 'ev_buku_tamu');
  game.compareEvidence('ev_buku_besar', 'ev_pelat_nama');
  assert.equal(status(game, 'ev_buku_besar'), 'terverifikasi');
  game.compareEvidence('ev_catatan_perawat', 'ev_buku_besar');
  assert.equal(status(game, 'ev_catatan_perawat'), 'tidak_stabil', 'satu pendukung belum cukup');
  game.compareEvidence('ev_catatan_perawat', 'ev_buku_tamu');
  assert.equal(status(game, 'ev_catatan_perawat'), 'terverifikasi');
  game.compareEvidence('ev_bekas_luka', 'ev_catatan_perawat');
  game.compareEvidence('ev_bekas_luka', 'ev_buku_besar');
  assert.equal(status(game, 'ev_bekas_luka'), 'terverifikasi');
  // Benang Ratna dan Maya: tulisan Bab 4 naik lewat buku besar, tetapi tidak ada teks yang menyatakan Ratna adalah Maya.
  assert.equal(status(game, 'ev_tulisan_ratna'), 'tidak_stabil', 'Bab 4: baru satu sumber');
  game.compareEvidence('ev_buku_besar', 'ev_tulisan_ratna');
  game.compareEvidence('ev_tulisan_ratna', 'ev_catatan_maya');
  assert.equal(status(game, 'ev_tulisan_ratna'), 'terverifikasi');
  const mereka = content.evidence.filter((e) => ['ev_buku_besar', 'ev_bekas_luka', 'ev_tulisan_ratna', 'ev_catatan_perawat'].includes(e.id));
  assert.doesNotMatch(JSON.stringify(mereka), /Ratna adalah Maya|Maya menyamar|menyamar sebagai Ratna|Ratna yang asli|Maya masih hidup/);
});

test('bukti: tiap bukti Bab 5 punya sumber sendiri, dan keempat tingkat reliabilitas terwakili', () => {
  const bab5 = bab5Evidence;
  assert.equal(bab5.length, 8);
  const sumber = bab5.map((e) => e.source);
  assert.equal(new Set(sumber).size, sumber.length, 'sumber tidak dibagi');
  // Satu pengecualian disengaja: kaset M.W. 5 rusak yang sama diputar di Bab 6 (ev_rekaman_terakhir_rusak), jadi kelompok
  // `salinan_jaringan` dibagi dengan satu bukti Bab 6. Kaset fisik dan isinya bukan dua sumber yang bebas.
  const semuaSumber = content.evidence.filter((e) => !bab5.some((b) => b.id === e.id)).map((e) => e.source);
  for (const s of sumber) assert.equal(semuaSumber.includes(s), s === 'salinan_jaringan', `${s} tidak dibagi dengan bukti bab lain`);
  const palsu = bab5.filter((e) => e.nature === 'fake');
  assert.equal(palsu.length, 1, 'satu jebakan');
  assert.equal(palsu[0].id, 'ev_pesan_bima');
  assert.ok(bab5.some((e) => e.taint), 'satu yang tercemar');
  assert.ok(bab5.some((e) => !e.taint && e.nature !== 'fake'), 'beberapa yang andal');
});

// ---------- Dua keputusan ----------

test('keputusan bawa_naik: Bima di lobi, jam maju sesuai jalur, kunci laci kelima tetap pada Bima, rekaman terakhir menunggu Bab 6', () => {
  for (const [nama, waktu] of [['ratna', '06.31'], ['dimas', '06.46']]) {
    const ctx = mulaiBab5(nama);
    const { game, sched } = ctx;
    sampaiPintuSel(ctx);
    bukaSel(ctx);
    game.interact('h_bima');
    const teks = bicara(game, [...PEMBICARAAN, 'harus memutuskan', 'Kita naik']);
    assert.equal(game.flag('keputusan_bima'), 'bawa_naik');
    assert.ok(notes(game).includes('note_keputusan_naik'));
    sched.advance(7500);
    assert.equal(game.flag('bima_naik'), true);
    assert.equal(game.state.roomId, 'lobi');
    assert.equal(game.state.time, waktu);
    assert.ok(game.roomView().hotspots.some((h) => h.id === 'h_bima_lobi'));
    assert.equal(game.flag('punya_kunci_laci'), undefined, 'kunci laci kelima tetap di leher Bima');
    assert.equal(game.flag('m5_diambil'), undefined);
    assert.equal(eviIds(game).includes('ev_kaset_m5_rusak'), false);
    assert.equal(game.flag('bima_hilang'), undefined);
    assert.match(semuaLog(game), /Pak Hadi sudah berdiri di anak tangga teratas/);
    assert.match(teks, /Kita naik/);
    // Keputusan tidak bisa diulang: opsi memutuskan hilang bila Bima ditemui lagi di lobi.
    game.interact('h_bima_lobi');
    const lobi = bicara(game, ['Sekarang kamu bisa bilang', 'Kunci laci kelima', 'Istirahatlah']);
    assert.match(lobi, /Belum\. Di luar/);
    assert.match(lobi, /Tetap di leherku/);
    assert.doesNotMatch(lobi, /Jangan percaya yang mengaku menyelamatkanmu/, 'pesan terakhir Bima disimpan untuk Bab 6');
    assert.equal(ctx.bus.errors.length, 0);
  }
});

test('keputusan cari_rekaman: kunci laci, kaset M.W. 5 rusak, Bima hilang dari sel tanpa dipastikan nasibnya', () => {
  for (const [nama, waktu] of [['ratna', '06.40'], ['dimas', '06.54']]) {
    const ctx = mulaiBab5(nama);
    const { game, sched } = ctx;
    sampaiPintuSel(ctx);
    bukaSel(ctx);
    game.interact('h_bima');
    bicara(game, [...PEMBICARAAN, 'harus memutuskan', 'Berikan kuncinya']);
    assert.equal(game.flag('keputusan_bima'), 'cari_rekaman');
    sched.advance(7500);
    assert.equal(game.flag('punya_kunci_laci'), true);
    assert.equal(game.flag('bima_naik'), undefined);
    // Laci kelima tidak bisa dibuka tanpa kunci, dan lemari tidak meminjamkan kunci sebelum keputusan.
    game.interact('h_keluar_sel');
    game.interact('h_pintu_arsip');
    game.interact('h_lemari_tape');
    sched.advance(100);
    assert.equal(audioIds(ctx).at(-1), 'bima_dibawa_pergi');
    assert.equal(game.flag('m5_diambil'), true);
    assert.ok(eviIds(game).includes('ev_kaset_m5_rusak'));
    assert.ok(notes(game).includes('note_kaset_m5'));
    // Kaset tidak diputar di Bab 5, dan tidak ada dek di ruangan itu.
    assert.equal(audioIds(ctx).includes('rekaman_terakhir'), false);
    assert.doesNotMatch(semuaLog(game), /Kamu yang membuka pintu itu/);
    sched.advance(5500);
    assert.equal(game.flag('bima_hilang'), true);
    assert.equal(game.state.roomId, 'sel_bima');
    assert.equal(game.state.time, waktu);
    assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_bima'), false, 'sel kosong');
    assert.equal(game.roomView().artState.backDoorAjar, true);
    assert.ok(notes(game).includes('note_bima_hilang'));
    game.interact('h_pintu_belakang_sel');
    assert.equal(game.flag('tahu_poros_belakang'), true);
    // Nasibnya tidak dipastikan: tidak ada teks yang menyatakan ia mati atau selamat.
    const dialogBab5 = JSON.stringify([content.sequences.bima_hilang_seq, content.rooms.sel_bima, content.notes.note_bima_hilang]);
    assert.doesNotMatch(dialogBab5, /Bima (sudah )?(mati|tewas|meninggal)|Bima (pasti )?selamat/);
    assert.equal(ctx.bus.errors.length, 0);
  }
});

test('keputusan cari_rekaman: Bu Ratna tidak melihat siapa pun lewat, dan tidak membantah atau membenarkan', () => {
  const ctx = mulaiBab5('ratna');
  const { game, sched } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  bicara(game, [...PEMBICARAAN, 'harus memutuskan', 'Berikan kuncinya']);
  sched.advance(7500);
  game.interact('h_keluar_sel');
  game.interact('h_pintu_arsip');
  game.interact('h_lemari_tape');
  sched.advance(5500);
  game.interact('h_keluar_sel');
  assert.equal(game.state.roomId, 'lorong_bawah');
  game.interact('h_ratna_bawah');
  const teks = bicara(game, ['barusan', 'Tidak apa-apa']);
  assert.match(teks, /tidak ada|belum ada|tidak melihat/i);
  assert.doesNotMatch(teks, /Ibu salah|saya yang membawanya|saya membawanya/);
});

test('keputusan hanya satu kali: setelah diambil, opsi memutuskan tidak muncul lagi di dialog Bima', () => {
  const ctx = mulaiBab5('dimas');
  const { game } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  bicara(game, [...PEMBICARAAN, 'Aku harus memutuskan', 'belum memutuskan', 'Aku akan kembali sebentar']);
  assert.equal(game.flag('keputusan_bima'), undefined, '"belum memutuskan" tidak memutuskan apa pun');
  game.interact('h_bima');
  bicara(game, ['Aku harus memutuskan', 'Kita naik']);
  assert.equal(game.flag('keputusan_bima'), 'bawa_naik');
});

test('Pak Hadi dan Dimas bereaksi menurut jalur dan keputusan lama, tanpa mengunci keputusan 2 dan 12', () => {
  const r = mulaiBab5('ratna');
  r.game.interact('h_resepsionis');
  const dr = bicara(r.game, ['Tidak apa-apa']);
  assert.match(dr, /Ibu sudah memilih/);
  assert.match(dr, /Dulu Ibu sabar pada saya/, 'sabar di Bab 1 diingat');
  const rs = mulaiBab5('ratnaSerahkan');
  rs.game.interact('h_resepsionis');
  const drs = bicara(rs.game, ['Tidak apa-apa']);
  assert.doesNotMatch(drs, /Dulu Ibu sabar/, 'ancam di Bab 1 tidak membuat Dimas hangat');
  const d = mulaiBab5('dimas');
  d.game.interact('h_resepsionis');
  const dd = bicara(d.game, ['Tidak apa-apa']);
  assert.match(dd, /Punya Kakek/);
  assert.match(dd, /menekan saya di malam pertama/, 'ancam di Bab 1 diingat di jalur Dimas');
  // Pak Hadi netral: tidak menjawab keputusan 2 (siapa orang yang dipercaya Nara waktu kecil).
  d.game.goTo('tangga_servis');
  d.game.interact('h_hadi');
  const dh = bicara(d.game, ['Pintu bawah itu ada dua gembok', 'Tidak apa-apa']);
  assert.match(dh, /Saya tidak pernah diberi kuncinya/);
  assert.doesNotMatch(dh, /kamu kenal saya|sejak kamu kecil|pernah menggendongmu/i);
});

test('benang Dimas: ia terbuka tentang kakeknya sebagai kurir bila buku besar sudah dibaca, dingin bila ia sudah jauh dari Nara', () => {
  const d = mulaiBab5('dimas');
  bukaPintuBawah(d);
  d.game.interact('h_pintu_arsip');
  d.game.interact('h_buku_besar');
  assert.equal(d.game.flag('tahu_kusnadi_kurir'), true);
  assert.ok(notes(d.game).includes('note_kusnadi_kurir'));
  d.game.interact('h_keluar_arsip');
  d.game.interact('h_ke_atas');
  d.game.goTo('lobi');
  d.game.interact('h_resepsionis');
  const teks = bicara(d.game, ['kakekmu tercatat', 'Tidak apa-apa']);
  assert.match(teks, /kurir/);
  // Jalur Ratna: Dimas dingin tetapi tetap menjawab, dengan nada berbeda.
  const r = mulaiBab5('ratna');
  bukaPintuBawah(r);
  r.game.interact('h_pintu_arsip');
  r.game.interact('h_buku_besar');
  r.game.interact('h_keluar_arsip');
  r.game.interact('h_ke_atas');
  r.game.goTo('lobi');
  r.game.interact('h_resepsionis');
  const tr = bicara(r.game, ['satu hal tentang kakekmu', 'Tidak apa-apa']);
  assert.match(tr, /kurir|Kakek/);
  assert.notEqual(tr, teks);
});

test('arsip bawah: buku besar, foto sebelum luka, telepon dinding bertanda 3, laci kelima terkunci tanpa kunci', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  bukaPintuBawah(ctx);
  game.interact('h_pintu_arsip');
  game.interact('h_buku_besar');
  game.interact('h_kotak_foto');
  game.interact('h_telepon_dinding');
  game.interact('h_lemari_tape');
  assert.ok(eviIds(game).includes('ev_buku_besar'));
  assert.ok(eviIds(game).includes('ev_bekas_luka'));
  assert.equal(eviIds(game).includes('ev_kaset_m5_rusak'), false, 'laci kelima terkunci');
  assert.equal(game.flag('telepon_bawah_dicoba'), true);
  assert.ok(notes(game).includes('note_telepon_bawah'));
  assert.ok(notes(game).includes('note_foto_ratna'));
  assert.match(semuaLog(game), /Kamu tidak punya kuncinya/);
  assert.equal(game.roomView().artState.ledgerTaken, true);
  assert.equal(game.roomView().artState.boxTaken, true);
  // Tidak ada yang menjawab siapa Ratna: bukti hanya bahan.
  const catatan = JSON.stringify([content.notes.note_buku_besar, content.notes.note_foto_ratna, content.notes.note_telepon_bawah]);
  assert.doesNotMatch(catatan, /Ratna adalah Maya|Maya menyamar|menyamar sebagai Ratna|Ratna yang asli/);
});

// ---------- Linimasa dan tuntas ----------

test('linimasa: empat belas peristiwa wajib, lima belas bila buku besar dibaca, urutan kanonik menurut data', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  mainkanBab5(ctx, { keputusan: 'bawa_naik' });
  assert.equal(game.timelineView().total, 14);
  assert.equal(game.timelineView().complete, true);
  assert.equal(game.timelineView().ordered, true);
  const b = mulaiBab5('ratna');
  mainkanBab5(b, { keputusan: 'bawa_naik', opsional: true });
  assert.equal(b.game.timelineView().total, 15);
  assert.equal(b.game.timelineView().complete, true);
  assert.deepEqual(b.game.state.casebook.timeline, URUTAN_LINIMASA_BAB5_LENGKAP);
  const urut = [...content.timeline].sort((x, y) => x.order - y.order).map((e) => e.id);
  assert.deepEqual(urut.filter((id) => URUTAN_LINIMASA_BAB5.includes(id)), URUTAN_LINIMASA_BAB5);
});

test('linimasa: pesan Bima tertanda tidak andal bila palsu, teh dan pemindahan Bima mengandalkan kesaksiannya yang tercemar', () => {
  const ctx = mulaiBab5('ratna');
  const { game } = ctx;
  mainkanBab5(ctx, { keputusan: 'bawa_naik' });
  const view = game.timelineView();
  const per = (id) => view.placed.find((e) => e.id === id);
  assert.equal(per('t_pesan_bima').unreliable, true);
  assert.equal(per('t_teh_bima').unreliable, true);
  assert.equal(per('t_bima_dipindah').unreliable, true);
  assert.equal(per('t_bima_dipindah').at, 'Sesudah 03.13');
});

test('Bab 5 tuntas hanya setelah keputusan, pesan Palsu, kesaksian dipegang, dan linimasa tersusun benar', () => {
  const ctx = mulaiBab5('ratna');
  const { game, sched } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  bicara(game, [...PEMBICARAAN, 'harus memutuskan', 'Kita naik']);
  sched.advance(7500);
  assert.equal(game.flag('keputusan_bima'), 'bawa_naik');
  assert.equal(game.flag('tuntas_bab5'), undefined, 'pesan belum dibandingkan, linimasa belum disusun');
  assert.equal(game.objective().id, 'o_bandingkan');
  game.compareEvidence('ev_pesan_bima', 'ev_riwayat_nara');
  assert.equal(game.objective().id, 'o_linimasa');
  assert.equal(game.flag('tuntas_bab5'), undefined);
  assert.equal(game.timelineView().total, 14);
  for (const id of URUTAN_LINIMASA_BAB5.slice(0, 13)) game.placeOnTimeline(id);
  assert.equal(game.flag('tuntas_bab5'), undefined, 'belum lengkap');
  // Salah urutan: lengkap tetapi t_jam_berhenti dan t_bima_dipindah tertukar.
  game.placeOnTimeline('t_bima_dipindah');
  game.moveOnTimeline('t_bima_dipindah', -1);
  assert.equal(game.timelineView().ordered, false);
  assert.equal(game.flag('tuntas_bab5'), undefined, 'lengkap tetapi salah urutan');
  game.setTimeline(URUTAN_LINIMASA_BAB5);
  assert.equal(game.flag('tuntas_bab5'), true);
  const done = ctx.ofType('chapter:complete').filter((c) => c.chapter === 5);
  assert.equal(done.length, 1);
  assert.deepEqual(done[0].next, { n: 6, label: 'Bab 6: Check-out', playable: true });
  assert.match(done[0].endText, /pintu depan terkunci dari luar/);
  assert.deepEqual(game.pendingChapter(), { n: 6, label: 'Bab 6: Check-out', title: 'Check-out' }, 'Bab 6 (Tahap A) ditawarkan');
  assert.equal(game.objective(), null);
  game.moveOnTimeline('t_surat_dimas', 1);
  game.moveOnTimeline('t_surat_dimas', -1);
  assert.equal(ctx.ofType('chapter:complete').filter((c) => c.chapter === 5).length, 1, 'tidak diumumkan dua kali');
  assert.equal(ctx.bus.errors.length, 0);
});

test('Bab 5 tuntas untuk semua kombinasi: dua jalur Bab 4, variasi Bab 1 dan Bab 3, dua keputusan, dengan dan tanpa bahan opsional', () => {
  for (const nama of Object.keys(SIMPANAN)) {
    for (const keputusan of ['bawa_naik', 'cari_rekaman']) {
      for (const opsional of [false, true]) {
        const ctx = loadFixture(SIMPANAN[nama]);
        mainkanBab5(ctx, { keputusan, opsional });
        const { game } = ctx;
        const tag = `${nama}/${keputusan}/${opsional}`;
        assert.equal(game.flag('tuntas_bab5'), true, tag);
        assert.equal(game.flag('keputusan_bima'), keputusan, tag);
        assert.deepEqual(ctx.ofType('chapter:complete').map((c) => c.chapter), [5], tag);
        assert.equal(status(game, 'ev_pesan_bima'), 'palsu', tag);
        assert.equal(ctx.bus.errors.length, 0, tag);
        // Keputusan lama tidak tertimpa.
        assert.equal(game.flag('keputusan_percaya'), nama.startsWith('ratna') ? 'ratna' : 'dimas', tag);
      }
    }
  }
});

test('Bab 5 bisa dituntaskan setelah memuat simpanan di tengah bab, jalur apa pun', () => {
  const ctx = mulaiBab5('dimasSalin');
  const { game, storage } = ctx;
  sampaiPintuSel(ctx);
  bukaSel(ctx);
  game.interact('h_bima');
  bicara(game, [...PEMBICARAAN, 'Aku akan kembali sebentar']);
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.roomId, 'sel_bima');
  assert.equal(b.game.flag('bima_bicara'), true);
  assert.equal(status(b.game, 'ev_pesan_bima'), 'tidak_stabil');
  b.game.interact('h_bima');
  bicara(b.game, ['harus memutuskan', 'Berikan kuncinya']);
  b.sched.advance(7500);
  assert.equal(b.game.flag('punya_kunci_laci'), true);
  b.game.compareEvidence('ev_pesan_bima', 'ev_riwayat_nara');
  b.game.setTimeline(URUTAN_LINIMASA_BAB5);
  assert.equal(b.game.flag('tuntas_bab5'), true);
});

// ---------- Aturan cerita dan teknis ----------

test('keputusan lama tetap terbuka: Bab 5 tidak menjawab siapa pengirim pesan, siapa menukar teh, siapa Ratna, atau siapa pelaku', () => {
  const semua = JSON.stringify([
    ...Object.values(content.rooms).filter((r) => ['pintu_bawah', 'lorong_bawah', 'pintu_sel', 'sel_bima', 'arsip_bawah'].includes(r.id)),
    content.dialogues.ratna_buka_pintu,
    content.dialogues.hadi_bab5,
    content.dialogues.dimas_bab5,
    content.dialogues.bima_bab5,
    content.dialogues.bima_lobi,
    content.dialogues.ratna_bawah,
    ...['bab5_pembuka', 'turun_ke_bawah', 'sel_terbuka_seq', 'bima_beri_kunci', 'bawa_bima_naik', 'bima_hilang_seq'].map((id) => content.sequences[id]),
    bab5Evidence,
    BAB5_NOTES,
  ]);
  assert.doesNotMatch(semua, /Pak Arya membunuh|Arya membunuh|Hadi membunuh|Ratna membunuh|Dimas membunuh/);
  assert.doesNotMatch(semua, /Ratna adalah Maya|Maya menyamar|menyamar sebagai Ratna|Ratna yang asli|Maya masih hidup/);
  assert.doesNotMatch(semua, /Hadi (menukar|membius)|tehnya ditukar|dibius/);
  assert.doesNotMatch(semua, /pesan itu dikirim (oleh )?(Ratna|Hadi|Dimas|Arya)|Ratna mengirim pesan|Hadi mengirim pesan/);
  assert.doesNotMatch(semua, /Jangan percaya yang mengaku menyelamatkanmu/, 'pesan terakhir Bima milik Bab 6');
  assert.doesNotMatch(semua, /Kamu yang membuka pintu itu/, 'rekaman terakhir milik Bab 6');
  assert.equal(content.mysteries.find((m) => m.id === 'maya').truth.suspect, 'arya', 'kebenaran usulan tidak berubah');
});

test('kaset M.W. 5 dan rekaman terakhir tidak pernah diputar di Bab 5', () => {
  for (const nama of ['ratna', 'dimas']) {
    for (const keputusan of ['bawa_naik', 'cari_rekaman']) {
      const ctx = loadFixture(SIMPANAN[nama]);
      mainkanBab5(ctx, { keputusan, opsional: true });
      const diputar = audioIds(ctx).filter((id) => /rekaman_terakhir|m5|mw5|putar_rekaman/.test(id));
      assert.deepEqual(diputar, [], `${nama}/${keputusan}`);
      assert.equal(ctx.game.flag('m5_diputar'), undefined);
    }
  }
});

test('hotspot ruangan Bab 5: di dalam panggung, berlabel, cukup besar, tanpa tumpang tindih', () => {
  for (const id of ['pintu_bawah', 'lorong_bawah', 'pintu_sel', 'sel_bima', 'arsip_bawah']) {
    const room = content.rooms[id];
    assert.ok(room.hotspots.length >= 4, id);
    for (const h of room.hotspots) {
      assert.ok(h.x - h.w / 2 >= -1 && h.x + h.w / 2 <= 101, `${id}.${h.id} masuk lebar`);
      assert.ok(h.y - h.h / 2 >= -1 && h.y + h.h / 2 <= 101, `${id}.${h.id} masuk tinggi`);
      assert.ok(h.label || h.labels, `${id}.${h.id} berlabel`);
    }
    // Kotak minimal 44 px di layar 360 px (lebar 360, tinggi panggung 225): hotspot kecil dinaikkan CSS.
    const box = (h) => ({ l: h.x - Math.max(h.w, 12.2) / 2, r: h.x + Math.max(h.w, 12.2) / 2, t: h.y - Math.max(h.h, 19.6) / 2, b: h.y + Math.max(h.h, 19.6) / 2 });
    const hs = room.hotspots.map((h) => ({ id: h.id, ...box(h) }));
    for (let i = 0; i < hs.length; i++) {
      for (let j = i + 1; j < hs.length; j++) {
        const a = hs[i];
        const b = hs[j];
        const tumpang = a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
        assert.equal(tumpang, false, `${id}: ${a.id} dan ${b.id} tidak tumpang tindih`);
      }
    }
  }
});

test('lobi di Bab 5: hotspot yang tampil tidak tumpang tindih, dengan atau tanpa Bima di sofa', () => {
  for (const bimaNaik of [false, true]) {
    const ctx = mulaiBab5('ratna');
    const { game } = ctx;
    game.setFlag('bab5_dimulai');
    if (bimaNaik) game.setFlag('bima_naik');
    game.goTo('lobi');
    const hs = game.roomView().hotspots;
    const box = (h) => ({ l: h.x - Math.max(h.w, 12.2) / 2, r: h.x + Math.max(h.w, 12.2) / 2, t: h.y - Math.max(h.h, 19.6) / 2, b: h.y + Math.max(h.h, 19.6) / 2 });
    for (const h of hs) {
      assert.ok(h.x - h.w / 2 >= -1 && h.x + h.w / 2 <= 101, `${h.id} masuk lebar`);
      assert.ok(h.y - h.h / 2 >= -1 && h.y + h.h / 2 <= 101, `${h.id} masuk tinggi`);
      assert.ok(h.label, `${h.id} berlabel`);
    }
    // Hotspot lama Bab 1 tidak diperiksa di sini (urusan tes Bab 1); yang baru tidak boleh menimpa yang mana pun.
    const baru = hs.filter((h) => ['h_pintu_depan', 'h_bima_lobi'].includes(h.id));
    assert.ok(baru.length >= 1);
    for (const x of baru) {
      for (const y of hs) {
        if (x.id === y.id) continue;
        const a = box(x);
        const b = box(y);
        assert.equal(a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, false, `lobi: ${x.id} dan ${y.id} tidak tumpang tindih`);
      }
    }
    assert.equal(hs.some((h) => h.id === 'h_bima_lobi'), bimaNaik);
  }
});

test('audio Bab 5: peristiwa khas bab semuanya terpakai cerita, tiap ruangan baru punya campuran, tanpa resep baru', () => {
  const used = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (typeof o.audio === 'string') used.add(o.audio);
      Object.values(o).forEach(walk);
    }
  };
  walk([content.rooms, content.sequences, content.dialogues]);
  for (const id of ['nara_dekati_bawah_tanah', 'nara_temukan_bima', 'hening_sebelum_pintu_bawah', 'lift_berhenti_lantai_minus', 'pintu_depan_dikunci', 'pelat_sel_salah', 'sel_dibuka', 'bima_dibawa_pergi']) {
    assert.ok(used.has(id), `${id} dipicu oleh cerita`);
    assert.equal(AUDIO_EVENTS[id].chapter, 5, id);
    for (const s of AUDIO_EVENTS[id].steps) {
      if (s.cue) assert.ok(s.caption || s.phrases, `${id}: langkah suara punya teks pengganti`);
    }
  }
  for (const id of ['pintu_bawah', 'lorong_bawah', 'pintu_sel', 'sel_bima', 'arsip_bawah']) assert.ok(id in ROOM_MIX, id);
  // Bab 6 menambah tujuh resep (Tahap A: dua suara dan jam_tik; Tahap B: suara_maya_hidup, rantai_jatuh, sirene_jauh, nada_modem),
  // jadi hitungan Bab 5 dikunci sebagai bagian dari 35.
  assert.equal(Object.keys(RECIPES).length, 35, 'tidak ada resep sintesis baru di Bab 5; tujuh tambahan semuanya milik Bab 6');
});

test('semua catatan Bab 5 yang dirujuk ada, dan tidak ada catatan Bab 5 yatim', () => {
  const dipakai = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (typeof o.note === 'string') dipakai.add(o.note);
      Object.values(o).forEach(walk);
    }
  };
  walk([content.rooms, content.sequences, content.dialogues]);
  const bab5 = BAB5_NOTES.map(([id]) => id);
  assert.ok(bab5.length >= 20);
  for (const id of bab5) assert.ok(dipakai.has(id), `${id} dipakai cerita`);
});
