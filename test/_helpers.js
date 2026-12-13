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
