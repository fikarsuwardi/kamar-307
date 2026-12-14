/*
 * Pembantu tes (bukan tes). Berada di folder test/ jadi ikut dijalankan `node --test`, tetapi tidak
 * berisi tes sehingga tidak melakukan apa-apa.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Game } from '../src/core/game.js';
import { createBus } from '../src/core/eventBus.js';
import { createRng } from '../src/core/rng.js';
import { createMemoryStorage } from '../src/core/save.js';
import { content } from '../story/index.js';
import { PELAT } from '../data/pelat.js';

// Penjadwal palsu: waktu maju hanya saat advance() dipanggil.
export function fakeScheduler() {
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  return {
    set(fn, ms) {
      const id = ++nextId;
      timers.set(id, { id, at: now + ms, fn });
      return id;
    },
    clear(id) {
      timers.delete(id);
    },
    advance(ms) {
      const target = now + ms;
      for (;;) {
        const due = [...timers.values()].filter((t) => t.at <= target).sort((a, b) => a.at - b.at || a.id - b.id)[0];
        if (!due) break;
        timers.delete(due.id);
        now = due.at;
        due.fn();
      }
      now = target;
    },
    pending: () => timers.size,
    now: () => now,
  };
}

export function makeGame({ storage = createMemoryStorage(), seed = 7 } = {}) {
  const bus = createBus();
  const sched = fakeScheduler();
  const game = new Game({ content, storage, bus, rng: createRng(seed), scheduler: sched, now: () => 1234567 });
  const events = [];
  bus.onAny((type, payload) => events.push({ type, payload }));
  return { game, bus, sched, storage, events, ofType: (t) => events.filter((e) => e.type === t).map((e) => e.payload) };
}

// Menjalankan dialog sampai selesai dengan memilih opsi menurut teks (potongan teks cukup).
export function playDialogue(game, picks) {
  let guard = 0;
  while (game.dialogue && guard++ < 200) {
    const v = game.dialogueView();
    if (v.kind === 'line') {
      game.advanceDialogue();
      continue;
    }
    const pick = picks.shift();
    if (pick === undefined) throw new Error('Dialog meminta pilihan tetapi daftar pilihan habis: ' + v.options.map((o) => o.text).join(' | '));
    const opt = v.options.find((o) => o.text.includes(pick));
    if (!opt) throw new Error(`Opsi "${pick}" tidak ada di: ` + v.options.map((o) => o.text).join(' | '));
    game.chooseOption(opt.index);
  }
}

// ---------- Simpanan sungguhan dan jalur Bab 3 (dipakai bab3.flow dan bab3.compat) ----------
const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');

// Memuat simpanan v1 sungguhan dari test/fixtures lewat jalur muat yang sama dengan game.
export function loadFixture(name) {
  const raw = readFileSync(join(fixtureDir, name), 'utf8');
  const storage = createMemoryStorage();
  storage.setItem('k307:save', raw);
  const ctx = makeGame({ storage });
  const res = ctx.game.loadGame();
  return { ...ctx, res, saved: JSON.parse(raw) };
}

// Urutan paku yang benar (id hotspot), dibaca dari data pelat.
export const URUTAN_PAKU = [...PELAT].sort((a, b) => a.urut - b.urut).map((p) => `h_paku_${p.id}`);

// Dari awal Bab 3 sampai dinding terbuka, hanya lewat interaksi yang dipakai UI.
export function bukaDinding({ game, sched }) {
  game.interact('h_dinding');
  for (const id of URUTAN_PAKU) game.interact(id);
  sched.advance(7000);
}

// Periksa seisi ruang rekam sampai Bu Ratna datang. Tidak mengambil keputusan.
export function periksaRuangRekam({ game }) {
  game.interact('h_dinding');
  for (const id of ['h_mikrofon', 'h_rak_kaset', 'h_foto', 'h_meja_kerja', 'h_buku_catatan', 'h_laci_berkas']) game.interact(id);
  game.interact('h_keluar_rekam');
}

// Bab 3 sampai tuntas. `salin`: true = simpan dan salin sendiri, false = serahkan ke Bu Ratna.
// Dipanggil setelah game berada di akhir Bab 2 (pendingChapter = Bab 3) atau sudah di Bab 3.
export function mainkanBab3(ctx, { salin }) {
  const { game, sched } = ctx;
  if (game.state.chapter < 3) game.beginNextChapter();
  bukaDinding(ctx);
  periksaRuangRekam(ctx);
  playDialogue(game, ['Siapa yang membangun', 'Apa yang Anda inginkan', salin ? 'menyimpannya sendiri' : 'Simpan semuanya']);
  sched.advance(20000);
  game.compareEvidence('ev_ruang_rekam', 'ev_catatan_maya');
  game.compareEvidence('ev_ruang_rekam', 'ev_foto_maya_nara');
  game.compareEvidence('ev_surat_izin_ruang', 'ev_catatan_maya');
  game.placeOnTimeline('t_maya_bangun');
  for (let i = 0; i < 8; i++) game.moveOnTimeline('t_maya_bangun', -1);
}

// ---------- Jalur Bab 4 (dipakai bab4.flow dan bab4.compat) ----------
export const URUTAN_LINIMASA_BAB4 = [
  't_maya_bangun',
  't_maya_rekam',
  't_ratna_menelepon',
  't_hilang_pertama',
  't_hilang_wiryo',
  't_hilang_ketujuh',
  't_surat_dimas',
  't_arya_meninggal',
  't_bima_masuk',
  't_bima_keluar_register',
  't_jam_berhenti',
];

// Dari lorong lantai 3 ke ruang utilitas dengan sandi benar (0, 3, 1, 3).
export function bukaGembok({ game, sched }) {
  game.interact('h_utilitas');
  for (const d of [0, 3, 1, 3]) game.interact(`h_tombol_${d}`);
  sched.advance(2500);
}

// Dari awal Bab 4 (Kamar 307) sampai tuntas. Dua rute wawancara menurut `keputusan_dimas` yang sudah ada di simpanan.
// `percaya`: 'ratna' atau 'dimas'. Mengembalikan konteks yang sama supaya tes bisa memeriksa hasilnya.
export function mainkanBab4(ctx, { percaya = 'ratna' } = {}) {
  const { game, sched } = ctx;
  if (game.state.chapter < 4) game.beginNextChapter();
  sched.advance(9000);
  const terbuka = game.flag('keputusan_dimas') !== 'ancam'; // Dimas terbuka bila Bab 1 dijalani dengan `sabar`

  // Turun lewat tangga servis, wawancara Dimas di meja resepsi.
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, terbuka ? ['Ada yang lain', 'Itu cukup'] : ['pertanyaan lain', 'Nama Wiryo Kusnadi', 'Itu cukup']);

  // Wawancara Bu Ratna di kantornya, lalu berkas dan meja.
  game.interact('h_tangga');
  game.interact('h_pintu_kantor');
  game.interact('h_ratna');
  playDialogue(game, ['Itu cukup']);
  game.interact('h_lemari_arsip');
  game.interact('h_rak_berkas');
  game.interact('h_meja_kantor');
  game.interact('h_keluar_kantor');

  // Ruang utilitas: gembok, PABX, log, pita, kunci.
  game.interact('h_ke_lorong');
  bukaGembok(ctx);
  game.interact('h_papan_pabx');
  game.interact('h_log_pabx');
  game.interact('h_dek_pita');
  sched.advance(14000);
  game.interact('h_kotak_sekering');
  game.interact('h_keluar_utilitas');

  // Membandingkan bukti.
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

  // Keputusan di meja resepsi.
  game.interact('h_turun');
  game.interact('h_ke_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['sudah memutuskan', percaya === 'ratna' ? 'versi Bu Ratna' : 'versi Dimas']);
  sched.advance(7000);

  game.setTimeline(URUTAN_LINIMASA_BAB4);
}

// Dari lobi Bab 2 sampai akhir potongan Bab 2 (memakai API yang sama dengan UI). `pilih`: potongan teks opsi keputusan rekaman.
export function selesaikanBab2(ctx, { pilih }) {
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

// ---------- Jalur Bab 5 (dipakai bab5.flow dan bab5.compat) ----------
// Empat belas peristiwa wajib dalam urutan kanonik, dan satu lagi (t_ratna_dimakamkan) bila buku besar dibaca.
export const URUTAN_LINIMASA_BAB5 = [
  't_maya_bangun',
  't_maya_rekam',
  't_ratna_menelepon',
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
];
export const URUTAN_LINIMASA_BAB5_LENGKAP = [
  ...URUTAN_LINIMASA_BAB5.slice(0, 3),
  't_ratna_dimakamkan',
  ...URUTAN_LINIMASA_BAB5.slice(3),
];

// Dari lobi Bab 5 ke pintu besi, membuka kedua gembok (jalur Ratna lewat dialog, jalur Dimas lewat tiga percobaan).
export function bukaPintuBawah(ctx) {
  const { game, sched } = ctx;
  game.interact('h_tangga');
  game.interact('h_pintu_bawah');
  game.interact('h_gembok_tua');
  if (game.flag('keputusan_percaya') === 'ratna') {
    game.interact('h_gembok_baru');
    playDialogue(game, ['tolong buka gembok barunya']);
  } else {
    for (let i = 0; i < 3; i++) game.interact('h_gembok_baru');
  }
  game.interact('h_buka_pintu');
  sched.advance(9000);
}

// Dari awal Bab 5 (akhir Bab 4, atau lobi Bab 5 setelah pembuka) sampai tuntas.
// `keputusan`: 'bawa_naik' atau 'cari_rekaman'. `opsional`: baca buku besar dan kotak foto di arsip bawah sebelum memutuskan.
export function mainkanBab5(ctx, { keputusan = 'bawa_naik', opsional = false } = {}) {
  const { game, sched } = ctx;
  if (game.state.chapter < 5) game.beginNextChapter();
  sched.advance(9500);
  game.interact('h_pintu_depan');
  bukaPintuBawah(ctx);
  game.interact('h_papan_selesai');
  game.interact('h_ceruk_a');
  game.interact('h_ceruk_b');
  if (opsional) {
    game.interact('h_pintu_arsip');
    game.interact('h_buku_besar');
    game.interact('h_kotak_foto');
    game.interact('h_telepon_dinding');
    game.interact('h_keluar_arsip');
  }
  game.interact('h_pintu_sel');
  game.interact('h_pelat_gunawan');
  sched.advance(6500);
  game.interact('h_bima');
  playDialogue(game, ['Kenapa kamu', 'Tunjukkan pesan', 'Tehnya', 'Ada apa lagi', 'harus memutuskan', keputusan === 'bawa_naik' ? 'Kita naik' : 'Berikan kuncinya']);
  sched.advance(7500);
  if (keputusan === 'cari_rekaman') {
    game.interact('h_keluar_sel');
    game.interact('h_pintu_arsip');
    game.interact('h_lemari_tape');
    sched.advance(5500);
  }
  game.compareEvidence('ev_pesan_bima', 'ev_riwayat_nara');
  game.setTimeline(opsional ? URUTAN_LINIMASA_BAB5_LENGKAP : URUTAN_LINIMASA_BAB5);
}

// ---------- Jalur Bab 6, Tahap A (dipakai bab6.flow dan bab6.compat) ----------

// Berjalan ke ruangan lain hanya lewat hotspot yang dipakai UI: mencari rute terpendek dari tepi `goto` di data ruangan
// (tanpa menimbang syarat), menjalankan langkah pertama, lalu merencanakan ulang dari ruangan tempat pemain benar-benar
// berada. Hotspot bercabang yang membawa ke tempat lain dicatat sebagai tepi yang ditolak.
export function pergiKe(ctx, tujuan) {
  const { game, sched } = ctx;
  const tepi = new Map();
  const jelajah = (o, dari, hs) => {
    if (Array.isArray(o)) return o.forEach((x) => jelajah(x, dari, hs));
    if (!o || typeof o !== 'object') return;
    if (typeof o.goto === 'string' && !('lines' in o) && !('options' in o)) {
      if (!tepi.has(dari)) tepi.set(dari, []);
      tepi.get(dari).push({ dari, hs, ke: o.goto });
    }
    for (const v of Object.values(o)) jelajah(v, dari, hs);
  };
  for (const [id, r] of Object.entries(content.rooms)) for (const h of r.hotspots || []) jelajah(h.on, id, h.id);
  const ditolak = new Set();
  for (let putaran = 0; putaran < 40 && game.state.roomId !== tujuan; putaran++) {
    const awal = game.state.roomId;
    const antrean = [[awal, null]];
    const lihat = new Set([awal]);
    let langkah = null;
    while (antrean.length && !langkah) {
      const [ruang, pertama] = antrean.shift();
      for (const e of tepi.get(ruang) || []) {
        if (lihat.has(e.ke) || ditolak.has(`${e.dari}|${e.hs}|${e.ke}`)) continue;
        lihat.add(e.ke);
        const p = pertama || e;
        if (e.ke === tujuan) {
          langkah = p;
          break;
        }
        antrean.push([e.ke, p]);
      }
    }
    if (!langkah) throw new Error(`pergiKe(${tujuan}): tidak ada rute dari ${awal}`);
    game.interact(langkah.hs);
    sched.advance(12000);
    if (game.state.roomId === awal) ditolak.add(`${langkah.dari}|${langkah.hs}|${langkah.ke}`);
    else if (game.state.roomId !== langkah.ke) ditolak.add(`${langkah.dari}|${langkah.hs}|${langkah.ke}`);
  }
  if (game.state.roomId !== tujuan) throw new Error(`pergiKe(${tujuan}): berhenti di ${game.state.roomId}`);
}

// Membandingkan setiap pasangan bukti yang saling terhubung dan sama-sama dimiliki (batas atas yang bisa dicapai pemain).
export function bandingkanSemua(game) {
  for (const e of content.evidence) {
    for (const l of e.links || []) {
      if (game.state.evidence.found.includes(e.id) && game.state.evidence.found.includes(l.to)) game.compareEvidence(e.id, l.to);
    }
  }
}

// Urutan kanonik semua peristiwa linimasa yang sudah terbuka (dipakai bila isi linimasa bergantung pada bukti yang dipegang).
export function susunLinimasaBenar(game) {
  const v = game.timelineView();
  const ids = [...v.placed, ...v.available].map((e) => e.id);
  const urut = content.timeline.filter((e) => ids.includes(e.id)).sort((a, b) => a.order - b.order);
  return game.setTimeline(urut.map((e) => e.id));
}

// Seperti playDialogue, tetapi boleh dilanjutkan dari tengah: pilihan yang tidak lagi ditawarkan dilewati (pilihan berikutnya
// dalam daftar yang dipakai), dan bila tidak ada satu pun yang cocok, opsi penutup ("Nanti saja", "Istirahatlah", dan sejenisnya)
// diambil. Dipakai mainkanBab6 supaya bisa melanjutkan simpanan di tengah Bab 6.
function bicaraLonggar(game, picks) {
  const sisa = [...picks];
  let guard = 0;
  while (game.dialogue && guard++ < 200) {
    const v = game.dialogueView();
    if (v.kind === 'line') {
      game.advanceDialogue();
      continue;
    }
    let opt = null;
    while (sisa.length && !opt) {
      const pick = sisa.shift();
      opt = v.options.find((o) => o.text.includes(pick)) || null;
    }
    if (!opt) opt = v.options.find((o) => /Nanti saja|Istirahatlah|Aku kembali|Tidak apa-apa/.test(o.text)) || null;
    if (!opt) throw new Error('Dialog tidak punya opsi penutup: ' + v.options.map((o) => o.text).join(' | '));
    game.chooseOption(opt.index);
  }
}

// Dari akhir Bab 5 sampai semua tujuan Bab 6 Tahap A selesai, hanya lewat interaksi yang dipakai UI. Opsi:
//   ingatan  'cerita' atau 'simpan'   (keputusan_ingatan)
//   putar    daftar kaset yang diputar menurut urutan: 'asli', 'rusak' (default semua yang bisa)
//   tuduh    false untuk berhenti sebelum tuduhan
//   linimasa false untuk tidak menyusun linimasa
//   opsional baca buku besar, kotak foto, dan ceruk lorong bawah (bukti opsional Bab 5 yang masih bisa diambil di Bab 6)
//   banding  false untuk tidak membandingkan bukti (hasilnya: hampir tidak ada bukti Terverifikasi)
export function mainkanBab6(ctx, { ingatan = 'cerita', putar = null, tuduh = true, linimasa = true, turun = true, opsional = true, banding = true } = {}) {
  const { game, sched } = ctx;
  if (game.state.chapter < 6) game.beginNextChapter();
  sched.advance(9000);
  const naik = Boolean(game.flag('bima_naik'));
  const salin = game.flag('keputusan_salinan') === 'salin';

  // Bima: di sofa lobi (bawa_naik) atau di bawah palka ruang rekam (cari_rekaman).
  if (naik) {
    pergiKe(ctx, 'lobi');
    game.interact('h_bima_lobi');
    if (turun) {
      bicaraLonggar(game, ['kamu bisa bilang kenapa', 'Ayo turun bersama']);
      sched.advance(8000);
      game.interact('h_lemari_tape');
      sched.advance(8000);
    } else {
      bicaraLonggar(game, ['kamu bisa bilang kenapa', 'Istirahatlah']);
    }
  } else {
    pergiKe(ctx, 'ruang_rekam');
    game.interact('h_palka_lantai');
    bicaraLonggar(game, ['kenapa kamu datang', 'Aku kembali']);
  }

  // Rekaman terakhir Maya, di meja kerja ruang rekam.
  const daftar = putar || [
    ...(salin && !game.flag('m5_asli_didengar') ? ['asli'] : []),
    ...(game.state.evidence.found.includes('ev_kaset_m5_rusak') && !game.flag('m5_rusak_didengar') ? ['rusak'] : []),
  ];
  pergiKe(ctx, 'ruang_rekam');
  for (const k of daftar) {
    game.interact('h_meja_kerja');
    bicaraLonggar(game, [k === 'asli' ? 'dari tasmu' : 'salinan rusak M.W. 5']);
    sched.advance(30000);
  }

  // Bicara lagi dengan Bima dan putuskan.
  if (naik) {
    pergiKe(ctx, 'lobi');
    game.interact('h_bima_lobi');
    bicaraLonggar(game, ['sudah mendengar rekaman terakhir', ingatan === 'cerita' ? 'Aku yang membuka pintu' : 'Belum, Bim', 'Istirahatlah']);
  } else {
    pergiKe(ctx, 'ruang_rekam');
    game.interact('h_palka_lantai');
    bicaraLonggar(game, ['sudah mendengar rekaman terakhir', ingatan === 'cerita' ? 'Aku yang membuka pintu' : 'Belum, Bim', 'Aku kembali']);
  }

  // Pak Hadi, lalu gerendel pintu servis.
  pergiKe(ctx, 'tangga_servis');
  game.interact('h_hadi');
  bicaraLonggar(game, ['sudah mendengar rekaman terakhir', 'Apakah Bu Ratna tahu', 'Tidak apa-apa']);
  game.interact('h_ke_lorong');
  game.interact('h_turun');

  if (opsional) {
    pergiKe(ctx, 'lorong_bawah');
    game.interact('h_ceruk_a');
    game.interact('h_ceruk_b');
    pergiKe(ctx, 'arsip_bawah');
    game.interact('h_buku_besar');
    game.interact('h_kotak_foto');
  }

  // Modem di balik telepon dinding bertanda 3.
  pergiKe(ctx, 'arsip_bawah');
  game.interact('h_telepon_dinding');

  // Kaset sapaan malam di ruang utilitas.
  pergiKe(ctx, 'ruang_utilitas');
  game.interact('h_dek_pita');
  bicaraLonggar(game, ['SAPAAN MALAM']);
  sched.advance(12000);

  // Bu Ratna di kantornya mengakui jalur 3.
  pergiKe(ctx, 'kantor_ratna');
  game.interact('h_ratna');
  bicaraLonggar(game, ['Telepon dinding bertanda 3', 'Tidak apa-apa']);

  if (banding) bandingkanSemua(game);
  if (linimasa) susunLinimasaBenar(game);
  if (tuduh) game.accuse('maya', { suspect: 'arya', evidence: ['ev_rekaman_terakhir_rusak', 'ev_pengakuan_hadi', 'ev_buku_tamu'].filter((id) => game.state.evidence.found.includes(id)) });
}

// ---------- Standar rilis Ciptasa (dipakai test/release.*.test.js) ----------

// Lingkungan palsu untuk src/release/env.js: fungsi yang mengembalikan { host, online, debug, rilis, hasGeolocation }.
export function envOf(patch = {}) {
  return () => ({ host: 'kamar-307.pages.dev', online: true, debug: false, rilis: false, hasGeolocation: true, ...patch });
}

// window palsu yang mencatat semua permintaan keluar (fetch dan sendBeacon). Tidak ada jaringan sungguhan.
export function fakeWin({ host = 'kamar-307.pages.dev', search = '', online = true, status = 204, beacon = true, geolocation = null } = {}) {
  const calls = { fetch: [], beacon: [] };
  const win = {
    location: { hostname: host, search },
    navigator: {
      onLine: online,
      userAgent: 'UA-uji',
      platform: 'MacIntel',
      language: 'id-ID',
      hardwareConcurrency: 8,
      deviceMemory: 8,
      maxTouchPoints: 0,
      sendBeacon(url, blob) {
        calls.beacon.push({ url, blob });
        return beacon;
      },
      geolocation,
    },
    screen: { width: 1440, height: 900 },
    innerWidth: 1100,
    innerHeight: 800,
    async fetch(url, init) {
      calls.fetch.push({ url, init });
      return { status };
    },
  };
  if (!geolocation) delete win.navigator.geolocation;
  return { win, calls };
}

// Penyimpanan yang menolak semuanya (mode privat ketat).
export const blockedStorage = {
  getItem() {
    throw new Error('ditolak');
  },
  setItem() {
    throw new Error('ditolak');
  },
  removeItem() {
    throw new Error('ditolak');
  },
};
