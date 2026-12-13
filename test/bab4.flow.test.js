import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../story/index.js';
import { AUDIO_EVENTS } from '../audio/events.js';
import { speechPlan } from '../audio/synth.js';
import { KODE_GEMBOK } from '../story/bab4/rooms.js';
import { makeGame, loadFixture, mainkanBab4, bukaGembok, playDialogue, URUTAN_LINIMASA_BAB4 } from './_helpers.js';

// Bab 4 dimulai dari simpanan sungguhan akhir Bab 3 (direkam dari HEAD 37f6940), jadi jalur
// "muat simpanan, lanjut ke Bab 4" ikut teruji di setiap tes. Empat simpanan menutupi dua rute wawancara
// (keputusan Dimas di Bab 1: sabar atau ancam) dan dua keputusan Bab 3 (serahkan atau salin).
const SIMPANAN = {
  salinSabar: 'save-v1-bab3-selesai-salin.json', // sabar, hentikan, salin
  serahkanAncam: 'save-v1-bab3-selesai-serahkan.json', // ancam, biarkan, serahkan
  serahkanSabar: 'save-v1-bab3-selesai-serahkan-sabar.json', // sabar, biarkan, serahkan
  salinAncam: 'save-v1-bab3-selesai-salin-ancam.json', // ancam, hentikan, salin
};

function mulaiBab4(nama = 'salinSabar') {
  const ctx = loadFixture(SIMPANAN[nama]);
  assert.equal(ctx.res.ok, true);
  assert.equal(ctx.game.beginNextChapter().ok, true);
  ctx.sched.advance(9000);
  return ctx;
}

const audioIds = (ctx) => ctx.ofType('audio:event').map((e) => e.id);
const status = (game, id) => game.state.evidence.status[id];
const lastLog = (game, n = 8) => game.log.slice(-n).map((l) => l.text).join('\n');
const eviIds = (game) => game.state.evidence.found;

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
const semuaLog = (game) => game.log.map((l) => l.text).join('\n');

// Sampai keputusan siap diambil (semua temuan di tangan), tanpa mengambil keputusan.
function sampaiKeputusan(ctx) {
  const { game, sched } = ctx;
  const terbuka = game.flag('keputusan_dimas') !== 'ancam';
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, terbuka ? ['Ada yang lain', 'Itu cukup'] : ['pertanyaan lain', 'Itu cukup']);
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_ratna');
  playDialogue(game, ['Itu cukup']);
  game.interact('h_lemari_arsip');
  game.interact('h_keluar_kantor');
  game.interact('h_ke_lorong');
  bukaGembok(ctx);
  game.interact('h_log_pabx');
  game.interact('h_dek_pita');
  sched.advance(14000);
  game.interact('h_keluar_utilitas');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
}

test('Bab 4 bisa dimainkan dan ditawarkan dari akhir Bab 3', () => {
  const ctx = loadFixture(SIMPANAN.salinSabar);
  const { game } = ctx;
  assert.equal(content.chapters[3].playable, true);
  assert.equal(game.pendingChapter().n, 4);
  assert.equal(game.objective(), null, 'tujuan Bab 4 belum ada sebelum bab dimulai');
  assert.equal(ctx.ofType('chapter:complete').length, 0, 'tidak diumumkan ulang saat muat');
  assert.equal(game.beginNextChapter().ok, true);
  assert.equal(game.state.chapter, 4);
  assert.equal(game.state.time, '05.06');
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.beginNextChapter().reason, 'sibuk', 'urutan pembuka sedang berjalan');
});

test('pembuka: telepon berdering dan terputus (peristiwa khas Bab 4), hening 2,2 detik, lift berhenti total', () => {
  const ctx = loadFixture(SIMPANAN.salinSabar);
  const { game, sched } = ctx;
  game.beginNextChapter();
  assert.equal(game.busy, true);
  sched.advance(0);
  assert.deepEqual(audioIds(ctx), ['panggilan_terputus']);
  assert.equal(game.interact('h_pintu_keluar').reason, 'sibuk');
  sched.advance(5700);
  assert.deepEqual(audioIds(ctx), ['panggilan_terputus'], 'hening belum mulai');
  sched.advance(100);
  assert.deepEqual(audioIds(ctx), ['panggilan_terputus', 'hening_sambungan']);
  assert.equal(AUDIO_EVENTS.hening_sambungan.steps[0].silence, 2200);
  // Peristiwa dikunci seperti yang sudah ada: dering lalu nada putus 3,6 detik kemudian.
  assert.equal(AUDIO_EVENTS.panggilan_terputus.steps.length, 2);
  assert.equal(AUDIO_EVENTS.panggilan_terputus.steps[1].at, 3600);
  assert.equal(game.flag('bab4_dimulai'), undefined);
  sched.advance(2700);
  assert.equal(game.flag('bab4_dimulai'), true);
  assert.equal(game.busy, false);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_lift_mati'));
  assert.equal(game.objective().id, 'o_turun');
  assert.equal(ctx.bus.errors.length, 0);
});

test('pembuka dilewati: flag dan catatan tetap terpasang, suara berhenti', () => {
  const ctx = loadFixture(SIMPANAN.salinSabar);
  const { game } = ctx;
  game.beginNextChapter();
  game.skipSequence();
  assert.equal(game.busy, false);
  assert.equal(game.flag('bab4_dimulai'), true);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_lift_mati'));
});

test('lift mati: tangga utama gelap, naik dan turun lewat tangga servis, dan Dimas selalu di meja', () => {
  const ctx = mulaiBab4('serahkanAncam');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  assert.equal(game.state.roomId, 'lorong_3');
  assert.equal(game.roomView().hotspots.find((h) => h.id === 'h_turun').label, 'Pintu servis ke tangga (di belakangmu)');
  game.interact('h_turun');
  assert.equal(game.state.roomId, 'tangga_servis');
  assert.equal(game.flag('gerendel_dikenal'), true, 'gerendel dikenali tangan Nara, tanpa penjelasan');
  assert.match(lastLog(game, 10), /tahu persis berapa kuat/);
  assert.ok(audioIds(ctx).includes('tangis_jauh'), 'suara yang tidak pernah dijelaskan');
  game.interact('h_ke_lobi');
  assert.equal(game.state.roomId, 'lobi');
  const lobi = game.roomView();
  assert.equal(lobi.artState.stairsDark, true);
  assert.equal(lobi.artState.liftDead, true);
  assert.equal(lobi.artState.receptionist, true, 'Dimas selalu di meja pada Bab 4');
  assert.equal(lobi.hotspots.find((h) => h.id === 'h_tangga').label, 'Pintu servis (tangga utama gelap)');
  assert.equal(lobi.hotspots.some((h) => h.id === 'h_laci_meja'), false, 'laci sudah tidak relevan');
  game.interact('h_lift');
  assert.match(lastLog(game, 1), /berhenti sepenuhnya/);
  game.interact('h_tangga');
  assert.equal(game.state.roomId, 'tangga_servis', 'tangga utama tidak bisa dipakai lagi');
  game.interact('h_ke_lorong');
  assert.equal(game.state.roomId, 'lorong_3');
  game.interact('h_turun');
  assert.equal(game.state.roomId, 'tangga_servis');
  assert.equal(ctx.bus.errors.length, 0);
});

test('Pak Hadi: perkenalan netral, kunci bertag benang merah, tidak ada yang mengunci keputusan 2', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_hadi');
  playDialogue(game, ['Anda siapa', 'Kunci-kunci itu', 'Pintu di bawah itu', 'Lift dan tangga utama', 'Tidak apa-apa']);
  assert.equal(game.flag('hadi_bicara'), true);
  assert.equal(game.flag('tahu_pintu_bawah'), true);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_hadi'));
  const teks = JSON.stringify(content.dialogues.hadi_tangga);
  assert.doesNotMatch(teks, /Nara kecil|permen|nama tanaman|dipaksa|anak saya/, 'siapa Pak Hadi bagi Nara kecil belum dijawab');
  game.interact('h_hadi');
  assert.match(lastLog(game, 1), /menyapu/, 'setelah bicara cukup satu baris');
  game.interact('h_pintu_bawah');
  assert.match(lastLog(game, 1), /rantai/);
  assert.equal(game.state.roomId, 'tangga_servis', 'pintu bawah tidak bisa dibuka di Bab 4');
  assert.ok(!eviIds(game).includes('ev_kunci_cadangan_bima'));
});

test('wawancara Dimas, rute sabar: ia terbuka, bercerita versinya, dan menyerahkan salinan suratnya', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  assert.equal(game.dialogue.id, 'dimas_bab4');
  const teks = bicara(game, ['Ada yang lain', 'Soal isi ruang', 'Bagaimana Pak Arya meninggal', 'Itu cukup']);
  assert.equal(game.flag('dimas_wawancara'), true);
  assert.equal(game.flag('surat_dari_dimas'), true);
  assert.ok(eviIds(game).includes('ev_surat_ancaman_dimas'));
  assert.ok(eviIds(game).includes('ev_kesaksian_dimas'));
  assert.equal(status(game, 'ev_kesaksian_dimas'), 'terkontaminasi');
  assert.match(teks, /Hati-hati dengan siapa Ibu membaginya/, 'salinan Nara membuat Dimas waspada');
  assert.match(teks, /PABX/, 'ia menunjuk ke catatan telepon');
  assert.equal(ctx.bus.errors.length, 0);
});

test('wawancara Dimas, rute ancam: tertutup, satu hal saja, surat harus dicari di lemari Bu Ratna', () => {
  const ctx = mulaiBab4('serahkanAncam');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  const teks = bicara(game, ['pertanyaan lain', 'Nama Wiryo Kusnadi', 'Soal isi ruang', 'Itu cukup']);
  assert.equal(game.flag('dimas_wawancara'), true);
  assert.equal(game.flag('surat_dari_dimas'), undefined);
  assert.ok(!eviIds(game).includes('ev_surat_ancaman_dimas'), 'tidak diserahkan');
  assert.equal(game.flag('lead_lemari_dimas'), true, 'petunjuk ke lemari arsip Bu Ratna');
  assert.ok(eviIds(game).includes('ev_kesaksian_dimas'), 'versinya tetap didapat');
  assert.match(teks, /Saya dengar Ibu menyerahkan semuanya/, 'keputusan serahkan membuat Dimas bertanya');
});

test('wawancara Bu Ratna, rute ancam: ia terbuka, menyebut panggilan dan PABX, dan membuka lemari yang berisi surat', () => {
  const ctx = mulaiBab4('serahkanAncam');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_pintu_kantor');
  assert.equal(game.state.roomId, 'kantor_ratna');
  game.interact('h_lemari_arsip');
  assert.match(lastLog(game, 1), /Kuncinya tidak ada padamu/, 'lemari terkunci sebelum Bu Ratna terbuka');
  game.interact('h_ratna');
  assert.equal(game.dialogue.id, 'ratna_bab4');
  const teks = bicara(game, ['Dimas bilang', 'Soal tas', 'Itu cukup']);
  assert.equal(game.flag('ratna_wawancara'), true);
  assert.equal(game.flag('lemari_dibuka'), true);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_ratna_menelepon'), 'ia sendiri menyebut telepon ke polisi');
  assert.ok(eviIds(game).includes('ev_kesaksian_ratna'));
  assert.equal(status(game, 'ev_kesaksian_ratna'), 'tidak_stabil');
  assert.match(teks, /Teleponnya mati di tengah kalimat saya/);
  assert.match(teks, /Tas Ibu ada di brankas/);
  assert.equal(game.roomView().artState.drawerOpen, true);
  game.interact('h_lemari_arsip');
  assert.ok(eviIds(game).includes('ev_surat_ancaman_dimas'));
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_surat_dimas'));
  assert.equal(ctx.bus.errors.length, 0);
});

test('wawancara Bu Ratna, rute sabar: tertutup, tidak menyebut panggilan, lemari tidak dibuka', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_pintu_kantor');
  game.interact('h_ratna');
  const teks = bicara(game, ['Dimas bilang', 'Soal salinan', 'Itu cukup']);
  assert.equal(game.flag('ratna_wawancara'), true);
  assert.equal(game.flag('lemari_dibuka'), undefined);
  assert.ok(!game.state.casebook.entries.some((e) => e.id === 'note:note_ratna_menelepon'));
  assert.doesNotMatch(teks + semuaLog(game), /menelepon polisi|PABX/, 'ia sengaja tidak menyebut panggilan');
  assert.match(teks, /Salinan itu sekarang masalah Ibu juga/);
  game.interact('h_lemari_arsip');
  assert.ok(!eviIds(game).includes('ev_surat_ancaman_dimas'));
  assert.ok(eviIds(game).includes('ev_kesaksian_ratna'));
});

test('dua versi malam yang sama: kesaksian Dimas dan Bu Ratna bertentangan, tetapi pembunuh Maya tidak disebut', () => {
  const ctx = mulaiBab4('salinSabar');
  sampaiKeputusan(ctx);
  const { game } = ctx;
  const r = game.compareEvidence('ev_kesaksian_dimas', 'ev_kesaksian_ratna');
  assert.equal(r.type, 'contradicts');
  const teks = JSON.stringify([content.dialogues.dimas_bab4, content.dialogues.ratna_bab4, content.dialogues.percaya_dialog, content.evidence.filter((e) => e.id.startsWith('ev_') && ['ev_kesaksian_dimas', 'ev_kesaksian_ratna'].includes(e.id))]);
  assert.doesNotMatch(teks, /membunuh Maya|pembunuh Maya adalah|Pak Hadi membantu|Pak Hadi dipaksa/, 'keputusan 1 tetap terbuka');
  assert.doesNotMatch(JSON.stringify(content.evidence.filter((e) => e.id.includes('ratna'))), /Ratna adalah Maya|Maya menyamar|menyamar sebagai/, 'twist opsional 3 hanya petunjuk');
  assert.equal(status(game, 'ev_kesaksian_dimas'), 'terkontaminasi');
});

test('gembok: empat angka dinilai sekaligus, salah mengembalikan semuanya, tidak ada umpan balik per angka', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game, sched } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_utilitas');
  assert.equal(game.state.roomId, 'gembok_utilitas');
  assert.deepEqual(KODE_GEMBOK, [0, 3, 1, 3]);
  // Setiap tombol bisa disentuh dan diraih keyboard (hotspot dengan label), ukurannya cukup besar.
  const view = game.roomView();
  for (const h of view.hotspots.filter((x) => x.id.startsWith('h_tombol_'))) {
    assert.ok(h.w >= 12 && h.h >= 18, `${h.id} cukup besar untuk disentuh`);
    assert.match(h.label, /^Tombol \d$/);
  }
  assert.equal(view.hotspots.filter((x) => x.id.startsWith('h_tombol_')).length, 10);
  const klik = audioIds(ctx).length;
  game.interact('h_tombol_5');
  game.interact('h_tombol_5');
  game.interact('h_tombol_5');
  assert.equal(game.roomView().artState.entered, 3);
  assert.equal(game.flag('gk_salah'), undefined, 'belum dinilai sebelum angka keempat');
  game.interact('h_tombol_5');
  assert.equal(game.flag('gk_salah'), 1);
  assert.equal(game.flag('gk_n'), 0, 'semua kembali ke awal');
  assert.equal(game.roomView().artState.entered, undefined);
  assert.equal(game.flag('utilitas_terbuka'), undefined);
  assert.ok(audioIds(ctx).slice(klik).includes('gembok_salah'));
  // Angka benar tetapi urutan salah tetap salah.
  for (const d of [3, 0, 1, 3]) game.interact(`h_tombol_${d}`);
  assert.equal(game.flag('gk_salah'), 2);
  // Tiga angka pertama benar dan angka keempat salah tetap salah.
  for (const d of [0, 3, 1, 1]) game.interact(`h_tombol_${d}`);
  assert.equal(game.flag('gk_salah'), 3);
  for (const d of [0, 3, 1, 3]) game.interact(`h_tombol_${d}`);
  assert.equal(game.busy, true);
  sched.advance(0);
  assert.ok(audioIds(ctx).includes('gembok_terbuka_klik'));
  sched.advance(1900);
  assert.equal(game.flag('utilitas_terbuka'), true);
  assert.equal(game.state.roomId, 'ruang_utilitas');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_gembok_utilitas'));
  game.interact('h_keluar_utilitas');
  game.interact('h_utilitas');
  assert.equal(game.state.roomId, 'ruang_utilitas', 'sekali terbuka, langsung masuk');
  assert.equal(ctx.bus.errors.length, 0);
});

test('gembok: tiga petunjuk bertingkat (samar, lebih jelas, jawaban) tanpa mengubah kemajuan', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_utilitas');
  game.interact('h_tombol_0');
  game.interact('h_periksa_tombol');
  assert.equal(game.flag('gk_petunjuk'), 1);
  const t1 = lastLog(game, 1);
  assert.match(t1, /mengilap/);
  assert.doesNotMatch(t1, /0, 3, 1, 3|03\.13/, 'tingkat satu tidak membocorkan jawaban');
  game.interact('h_periksa_tombol');
  const t2 = lastLog(game, 1);
  assert.match(t2, /0, 1, dan 3/);
  assert.doesNotMatch(t2, /0, 3, 1, 3/);
  game.interact('h_periksa_tombol');
  assert.equal(game.flag('gk_petunjuk'), 3);
  assert.match(lastLog(game, 1), /0, 3, 1, 3/);
  game.interact('h_periksa_tombol');
  assert.equal(game.flag('gk_petunjuk'), 3, 'petunjuk berhenti di jawaban');
  assert.equal(game.flag('gk_n'), 1, 'petunjuk tidak menyentuh kemajuan');
  assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_mundur_gembok'), true);
  game.interact('h_mundur_gembok');
  assert.equal(game.state.roomId, 'lorong_3');
});

test('ruang utilitas: kabel mikrofon berujung di PABX, log, pita jalur 1, kunci cadangan Bima', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game, sched } = ctx;
  game.interact('h_pintu_keluar');
  bukaGembok(ctx);
  game.interact('h_papan_pabx');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_kabel_utilitas'));
  game.interact('h_log_pabx');
  assert.ok(eviIds(game).includes('ev_log_panggilan'));
  assert.equal(status(game, 'ev_log_panggilan'), 'tidak_stabil');
  assert.equal(game.roomView().artState.logTaken, true);
  assert.deepEqual(audioIds(ctx).filter((i) => i === 'rekaman_telepon_2004'), []);
  game.interact('h_dek_pita');
  assert.equal(game.busy, true);
  sched.advance(2400);
  assert.ok(audioIds(ctx).includes('rekaman_telepon_2004'));
  assert.ok(!eviIds(game).includes('ev_rekaman_panggilan'), 'bukti masuk setelah pita selesai');
  sched.advance(10700);
  assert.ok(eviIds(game).includes('ev_rekaman_panggilan'));
  assert.equal(game.roomView().artState.deckEmpty, true);
  game.interact('h_kotak_sekering');
  assert.ok(eviIds(game).includes('ev_kunci_cadangan_bima'));
  assert.equal(status(game, 'ev_kunci_cadangan_bima'), 'tidak_stabil');
  // Pintu bawah tidak dibuka di Bab 4, dan pesan terakhir Bima tidak disentuh.
  const semuaTeks = JSON.stringify([content.rooms.ruang_utilitas, content.rooms.tangga_servis, content.evidence.find((e) => e.id === 'ev_kunci_cadangan_bima')]);
  assert.doesNotMatch(semuaTeks, /Jangan percaya yang mengaku menyelamatkanmu/);
  game.interact('h_keluar_utilitas');
  game.interact('h_turun');
  game.interact('h_pintu_bawah');
  assert.equal(game.state.roomId, 'tangga_servis');
  assert.equal(ctx.bus.errors.length, 0);
});

test('pita jalur 1: suara perempuan muda terputus tepat sesudah kalimatnya, dengan waktu yang dikunci', () => {
  const ev = AUDIO_EVENTS.rekaman_telepon_2004;
  const bicara = ev.steps.find((s) => s.cue === 'suara_ratna_rekaman');
  const total = speechPlan('suara_ratna_rekaman', bicara.phrases).total * 1000;
  const potong = ev.steps.find((s) => s.cue === 'pita_stop');
  const putus = ev.steps.find((s) => s.cue === 'nada_putus');
  assert.equal(bicara.at, 1200);
  assert.ok(bicara.at + total <= potong.at, 'ucapan selesai sebelum klik pemotong');
  assert.ok(potong.at - (bicara.at + total) < 400, 'terpotong tepat di akhir, bukan menggantung');
  assert.equal(putus.at - potong.at, 60);
  assert.equal(bicara.phrases[1].endsWith('ada yang'), true, 'kalimatnya tidak selesai');
  // Urutan pemutaran: hening, pita, lalu bukti masuk setelah seluruh peristiwa selesai.
  const seq = content.sequences.putar_pita_pabx;
  assert.deepEqual(seq.steps.map((s) => s.at), [0, 2400, 13000]);
  assert.ok(2400 + putus.at + 1500 < 13000, 'bukti masuk setelah nada putus berakhir');
  assert.equal(seq.steps[1].do[0].audio, 'rekaman_telepon_2004');
});

test('pita jalur 1 dilewati: bukti dan catatan tetap masuk, suara berhenti', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  bukaGembok(ctx);
  game.interact('h_dek_pita');
  game.skipSequence();
  assert.equal(game.busy, false);
  assert.ok(eviIds(game).includes('ev_rekaman_panggilan'));
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_pita_panggilan'));
});

test('bukti: surat Dimas Terverifikasi lewat dua sumber, laporan 2004 Palsu setelah dibandingkan dengan log', () => {
  const ctx = mulaiBab4('serahkanAncam');
  sampaiKeputusan(ctx);
  const { game } = ctx;
  game.interact('h_turun');
  assert.equal(status(game, 'ev_surat_ancaman_dimas'), 'tidak_stabil');
  // Laporan 2004 ada di rak kantor, dan sebelum diperiksa tampak biasa.
  game.interact('h_ke_lobi');
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_rak_berkas');
  assert.equal(status(game, 'ev_laporan_2004'), 'tidak_stabil', 'jebakan belum terbongkar tampak biasa');
  const srt = game.compareEvidence('ev_surat_ancaman_dimas', 'ev_buku_tamu');
  assert.equal(srt.type, 'supports');
  assert.equal(status(game, 'ev_surat_ancaman_dimas'), 'tidak_stabil', 'satu sumber belum cukup');
  game.compareEvidence('ev_surat_ancaman_dimas', 'ev_pelat_nama');
  assert.equal(status(game, 'ev_surat_ancaman_dimas'), 'terverifikasi', 'dua sumber yang tidak saling mengenal');
  // Log: Terverifikasi hanya setelah dua pembanding yang berbeda sumber.
  game.compareEvidence('ev_log_panggilan', 'ev_rekaman_panggilan');
  assert.equal(status(game, 'ev_log_panggilan'), 'tidak_stabil');
  game.compareEvidence('ev_log_panggilan', 'ev_kesaksian_ratna');
  assert.equal(status(game, 'ev_log_panggilan'), 'terverifikasi');
  assert.equal(status(game, 'ev_laporan_2004'), 'tidak_stabil', 'belum dibandingkan');
  const r = game.compareEvidence('ev_laporan_2004', 'ev_log_panggilan');
  assert.equal(r.type, 'contradicts');
  assert.equal(status(game, 'ev_laporan_2004'), 'palsu');
  game.compareEvidence('ev_rekaman_panggilan', 'ev_kesaksian_ratna');
  assert.equal(status(game, 'ev_kesaksian_ratna'), 'terverifikasi');
  assert.equal(status(game, 'ev_kesaksian_dimas'), 'terkontaminasi', 'kesaksian Dimas tetap tidak bisa dipegang');
  assert.equal(ctx.bus.errors.length, 0);
});

test('bukti opsional: tulisan Bu Ratna mendekati tulisan Maya tetapi tidak bisa Terverifikasi di bab ini', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_pintu_kantor');
  game.interact('h_meja_kantor');
  assert.ok(eviIds(game).includes('ev_tulisan_ratna'));
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_tulisan_ratna'));
  const r = game.compareEvidence('ev_tulisan_ratna', 'ev_catatan_maya');
  assert.equal(r.type, 'supports');
  game.compareEvidence('ev_tulisan_ratna', 'ev_foto_maya_nara');
  assert.equal(status(game, 'ev_tulisan_ratna'), 'tidak_stabil', 'hanya satu sumber pendukung, tak peduli berapa kali dibandingkan');
  const ev = content.evidence.find((e) => e.id === 'ev_tulisan_ratna');
  assert.match(ev.detail, /g/);
  assert.doesNotMatch(JSON.stringify(ev), /Maya menyamar|Ratna adalah Maya/);
  // Tidak dibutuhkan untuk menuntaskan bab.
  assert.ok(!JSON.stringify(content.chapters[3].completeWhen).includes('ev_tulisan_ratna'));
  assert.ok(!JSON.stringify(content.chapters[3].objectives).includes('ev_tulisan_ratna'));
});

test('kunci cadangan Bima mendukung dua bukti Bab 2 dan 3 tanpa membuka pintu mana pun', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game } = ctx;
  game.interact('h_pintu_keluar');
  bukaGembok(ctx);
  game.interact('h_kotak_sekering');
  assert.equal(game.compareEvidence('ev_kunci_cadangan_bima', 'ev_kertas_lukisan').type, 'supports');
  assert.equal(status(game, 'ev_kunci_cadangan_bima'), 'tidak_stabil', 'satu pendukung belum cukup');
  assert.equal(game.compareEvidence('ev_kunci_cadangan_bima', 'ev_potongan_pita').type, 'supports');
  assert.equal(status(game, 'ev_kunci_cadangan_bima'), 'terverifikasi', 'dua sumber lama yang tidak saling mengenal');
});

test('keputusan hanya terbuka setelah kedua wawancara selesai dan surat, log, serta pita dipegang', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game, sched } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['Ada yang lain', 'Itu cukup']);
  game.interact('h_resepsionis');
  assert.equal(game.dialogue, null, 'belum siap: hanya satu baris');
  assert.match(lastLog(game, 1), /Sudah, Bu\?/);
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_ratna');
  playDialogue(game, ['Itu cukup']);
  game.interact('h_keluar_kantor');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  assert.equal(game.dialogue, null, 'log dan pita belum dipegang');
  game.interact('h_tangga');
  game.interact('h_ke_lorong');
  bukaGembok(ctx);
  game.interact('h_log_pabx');
  game.interact('h_keluar_utilitas');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  assert.equal(game.dialogue, null, 'pita belum dipegang');
  game.interact('h_tangga');
  game.interact('h_ke_lorong');
  game.interact('h_utilitas');
  game.interact('h_dek_pita');
  sched.advance(14000);
  game.interact('h_keluar_utilitas');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  assert.equal(game.dialogue.id, 'percaya_dialog');
  assert.equal(game.flag('keputusan_percaya'), undefined);
});

test('keputusan: percaya Bu Ratna, Dimas jadi dingin dan Bu Ratna memberi akses, dengan perubahan nyata di hotel', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game, sched } = ctx;
  sampaiKeputusan(ctx);
  game.interact('h_resepsionis');
  playDialogue(game, ['panggilan pukul 03.00', 'surat itu', 'Soal rekaman', 'sudah memutuskan', 'versi Bu Ratna']);
  assert.equal(game.flag('keputusan_percaya'), 'ratna');
  assert.equal(game.busy, true);
  sched.advance(7000);
  assert.equal(game.flag('dimas_dingin'), true);
  assert.equal(game.flag('ratna_beri_akses'), true);
  assert.equal(game.flag('ratna_dingin'), undefined);
  assert.equal(game.flag('dimas_beri_kunci'), undefined);
  assert.equal(game.state.time, '05.41');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_percaya_ratna'));
  game.interact('h_resepsionis');
  assert.match(lastLog(game, 1), /Ada yang bisa saya bantu/);
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_ratna');
  assert.match(lastLog(game, 1), /tidak akan saya kunci untuk Ibu/);
  assert.equal(ctx.bus.errors.length, 0);
});

test('keputusan: percaya Dimas, Bu Ratna jadi dingin dan Dimas memberi kunci, kantornya tetap bisa dimasuki', () => {
  const ctx = mulaiBab4('serahkanAncam');
  const { game, sched } = ctx;
  sampaiKeputusan(ctx);
  game.interact('h_resepsionis');
  playDialogue(game, ['sudah memutuskan', 'versi Dimas']);
  assert.equal(game.flag('keputusan_percaya'), 'dimas');
  sched.advance(7000);
  assert.equal(game.flag('ratna_dingin'), true);
  assert.equal(game.flag('dimas_beri_kunci'), true);
  assert.equal(game.flag('dimas_dingin'), undefined);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_percaya_dimas'));
  game.interact('h_resepsionis');
  assert.match(lastLog(game, 1), /Pintu servis, tangga, apa pun/);
  // Kantor tidak dikunci: berkas dan meja masih bisa diperiksa, hanya Bu Ratna yang tak mau bicara.
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  assert.equal(game.state.roomId, 'kantor_ratna');
  assert.equal(game.roomView().artState.turned, true);
  game.interact('h_ratna');
  assert.match(lastLog(game, 1), /Ia tidak menoleh/);
  game.interact('h_rak_berkas');
  assert.ok(eviIds(game).includes('ev_laporan_2004'), 'jalan menuju jebakan tetap terbuka setelah keputusan');
  game.interact('h_meja_kantor');
  assert.ok(eviIds(game).includes('ev_tulisan_ratna'));
});

test('Bab 4 tuntas hanya setelah keputusan, surat terverifikasi, laporan terbongkar, dan sebelas peristiwa tersusun benar', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game, sched } = ctx;
  sampaiKeputusan(ctx);
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_rak_berkas');
  assert.equal(game.objective().id, 'o_bandingkan');
  game.compareEvidence('ev_surat_ancaman_dimas', 'ev_buku_tamu');
  game.compareEvidence('ev_surat_ancaman_dimas', 'ev_pelat_nama');
  game.compareEvidence('ev_laporan_2004', 'ev_log_panggilan');
  assert.equal(game.objective().id, 'o_putuskan');
  assert.equal(game.flag('tuntas_bab4'), undefined);
  game.interact('h_keluar_kantor');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['sudah memutuskan', 'versi Dimas']);
  sched.advance(7000);
  assert.equal(game.objective().id, 'o_linimasa');
  assert.equal(game.flag('tuntas_bab4'), undefined, 'linimasa belum lengkap');
  assert.equal(game.timelineView().total, 11);
  // Susunan lama dari Bab 3 tetap, tiga peristiwa baru menunggu di bawahnya dan harus dinaikkan.
  const placedLama = game.timelineView().placed.length;
  assert.equal(placedLama, 8);
  for (const id of ['t_ratna_menelepon', 't_surat_dimas', 't_arya_meninggal']) game.placeOnTimeline(id);
  assert.equal(game.timelineView().ordered, false);
  assert.equal(game.flag('tuntas_bab4'), undefined, 'lengkap tetapi salah urutan');
  assert.equal(game.timelineView().conflicts.length > 0, true);
  game.setTimeline(URUTAN_LINIMASA_BAB4);
  assert.equal(game.flag('tuntas_bab4'), true);
  const done = ctx.ofType('chapter:complete').filter((c) => c.chapter === 4);
  assert.equal(done.length, 1);
  assert.deepEqual(done[0].next, { n: 5, label: 'Bab 5: Malam Ketujuh', playable: true });
  assert.match(done[0].endText, /Dua orang bercerita tentang malam yang sama/);
  assert.equal(game.pendingChapter().n, 5, 'Bab 5 bisa dimulai dari akhir Bab 4');
  assert.equal(game.objective(), null);
  game.moveOnTimeline('t_surat_dimas', 1);
  game.moveOnTimeline('t_surat_dimas', -1);
  assert.equal(ctx.ofType('chapter:complete').filter((c) => c.chapter === 4).length, 1, 'tidak diumumkan dua kali');
  assert.equal(ctx.bus.errors.length, 0);
});

test('Bab 4 tuntas untuk semua kombinasi: dua rute wawancara, dua keputusan Bab 3, dua keputusan Bab 4', () => {
  const hasil = [];
  for (const nama of Object.keys(SIMPANAN)) {
    for (const percaya of ['ratna', 'dimas']) {
      const ctx = loadFixture(SIMPANAN[nama]);
      mainkanBab4(ctx, { percaya });
      const { game } = ctx;
      assert.equal(game.flag('tuntas_bab4'), true, `${nama} ${percaya}`);
      assert.equal(game.flag('keputusan_percaya'), percaya);
      assert.equal(status(game, 'ev_surat_ancaman_dimas'), 'terverifikasi', `${nama} ${percaya}`);
      assert.equal(status(game, 'ev_laporan_2004'), 'palsu');
      assert.equal(status(game, 'ev_kesaksian_ratna'), 'terverifikasi');
      assert.equal(ctx.bus.errors.length, 0);
      // Keputusan lama tidak tertimpa dan flag baru siap dipakai Bab 5.
      assert.ok(['sabar', 'ancam'].includes(game.flag('keputusan_dimas')));
      assert.ok(['serahkan', 'salin'].includes(game.flag('keputusan_salinan')));
      hasil.push(`${game.flag('keputusan_dimas')}/${game.flag('keputusan_salinan')}/${percaya}`);
    }
  }
  assert.equal(new Set(hasil).size, 8, 'delapan kombinasi berbeda semuanya sampai akhir');
});

test('keputusan lama tetap terbuka: Bab 4 tidak menjawab keputusan 1, 2, 3, 8, 12, dan 13', () => {
  const semua = JSON.stringify([
    content.rooms.tangga_servis,
    content.rooms.kantor_ratna,
    content.rooms.gembok_utilitas,
    content.rooms.ruang_utilitas,
    content.dialogues.dimas_bab4,
    content.dialogues.ratna_bab4,
    content.dialogues.hadi_tangga,
    content.dialogues.percaya_dialog,
    content.sequences.bab4_pembuka,
    content.sequences.putar_pita_pabx,
    content.sequences.percaya_ratna,
    content.sequences.percaya_dimas,
    content.notes,
  ]);
  // Hanya catatan Bab 4 yang diperiksa dari notes: ambil yang bab 4.
  assert.doesNotMatch(semua, /Pak Arya membunuh|Arya membunuh|Hadi membunuh|Ratna membunuh|Dimas membunuh/);
  assert.doesNotMatch(semua, /Ratna adalah Maya|Maya menyamar|menyamar sebagai Ratna|Ratna yang asli/);
  assert.doesNotMatch(semua, /yang menyunting|penyunting pita|menaruh berita acara|menggores pelat/, 'tidak menjawab siapa penyunting, penaruh, penggores');
  assert.doesNotMatch(semua, /Hadi (menukar|membius)|tehnya ditukar|dibius/);
  assert.equal(content.mysteries.find((m) => m.id === 'maya').truth.suspect, 'arya', 'kebenaran usulan tidak berubah');
});

test('kantor, tangga, gembok, dan ruang utilitas: hotspot masuk panggung, cukup besar, punya label, tanpa tumpang tindih', () => {
  for (const id of ['tangga_servis', 'kantor_ratna', 'gembok_utilitas', 'ruang_utilitas']) {
    const room = content.rooms[id];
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

test('audio Bab 4: tiap ruangan baru punya campuran suara, dan peristiwa khas bab semuanya terpakai cerita', () => {
  const used = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (typeof o.audio === 'string') used.add(o.audio);
      Object.values(o).forEach(walk);
    }
  };
  walk([content.rooms, content.sequences, content.dialogues]);
  for (const id of ['panggilan_terputus', 'hening_sambungan', 'tangis_jauh', 'rekaman_telepon_2004', 'gembok_ditekan', 'gembok_salah', 'gembok_terbuka_klik']) {
    assert.ok(used.has(id), `${id} dipicu oleh cerita`);
    assert.equal(AUDIO_EVENTS[id].chapter, 4);
  }
  assert.equal(AUDIO_EVENTS.hening_sambungan.steps[0].silence, 2200);
});

test('simpanan di tengah Bab 4 (di tengah teka-teki gembok) dimuat ulang dan bisa diteruskan sampai tuntas', () => {
  const ctx = mulaiBab4('salinSabar');
  const { game, storage } = ctx;
  game.interact('h_pintu_keluar');
  game.interact('h_utilitas');
  game.interact('h_tombol_0');
  game.interact('h_tombol_3');
  game.interact('h_periksa_tombol');
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.chapter, 4);
  assert.equal(b.game.state.roomId, 'gembok_utilitas');
  assert.equal(b.game.flag('gk_n'), 2);
  assert.equal(b.game.roomView().artState.entered, 2);
  b.game.interact('h_tombol_1');
  b.game.interact('h_tombol_3');
  b.sched.advance(2500);
  assert.equal(b.game.state.roomId, 'ruang_utilitas');
  assert.equal(b.bus.errors.length, 0);
});
