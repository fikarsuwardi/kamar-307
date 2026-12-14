/*
 * Ruangan Bab 1: lobi, lorong lantai 3, dan Kamar 307.
 * Bentuk data: lihat src/core/scene.js. Koordinat hotspot dalam persen panggung (x, y = titik tengah).
 * Gambar ruangan ada di src/ui/art.js dan membaca `artState` dari varian di bawah.
 *
 * Lobi dan lorong lantai 3 juga dipakai Bab 2. Cabang untuk Bab 2 memakai kondisi `chapter >= 2` atau flag
 * Bab 2 supaya perilaku Bab 1 tidak berubah. Ruang arsip (ruangan baru Bab 2) ada di story/bab2/rooms.js.
 * Kamar 307 dan lorong lantai 3 juga dipakai Bab 3 (cabang `chapter >= 3`). Pelat di dinding dan ruang rekam
 * (ruangan baru Bab 3) ada di story/bab3/rooms.js.
 * Lobi, lorong lantai 3, dan Kamar 307 juga dipakai Bab 4 (cabang `chapter >= 4`): lift mati dan tangga utama gelap, jadi
 * naik dan turun lewat tangga servis. Ruangan baru Bab 4 (tangga servis, kantor Bu Ratna, gembok dan ruang utilitas)
 * ada di story/bab4/rooms.js.
 * Lobi dan Kamar 307 juga dipakai Bab 5 (cabang `chapter >= 5`): lobi gelap dan pintu depan terkunci dari luar, Kamar 307
 * kosong dan dingin. Ruangan baru Bab 5 (pintu besi ke bawah, lorong bawah, pintu sel, sel Bima, arsip bawah) ada di
 * story/bab5/rooms.js.
 * Lobi, lorong lantai 3, dan tangga servis (story/bab4/rooms.js) juga dipakai Bab 6 (cabang `chapter >= 6`): Dimas sudah
 * pergi dan meninggalkan catatan, jam dinding berdetak lagi sesudah rekaman terakhir didengar, Bima di sofa memakai dialog
 * baru, dan gerendel pintu servis lantai 3 bisa diperiksa. Tidak ada ruangan baru di Bab 6.
 * Bab 6, Tahap B: lobi memuat keputusan akhir (flag `akhir_dimulai`: Bu Ratna berdiri di depan meja resepsionis dengan kunci
 * induk) dan satu keadaan gambar per ending (flag `akhir_pintu` ditambah `ending`: pintu depan terbuka). Lihat
 * story/bab6/keputusan.js.
 */
import { KEPUTUSAN_SIAP } from '../bab4/objectives.js';

const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

// Bab 2: Dimas kembali ke mejanya (dan menghindar) sampai ia pergi lagi setelah dialog.
// Bab 4: ia sudah kembali bekerja sepanjang sisa malam, jadi selalu di meja.
// Bab 6: Dimas sudah pergi dari hotel, meja resepsi kosong lagi.
const DIMAS_DI_MEJA = {
  all: [
    { any: [{ all: [{ flag: 'dimas_kembali' }, { not: { flag: 'dimas_pergi' } }] }, { chapter: { gte: 4 } }] },
    { not: { chapter: { gte: 6 } } },
  ],
};

// ---------------------------------------------------------------------------------------------
// Lobi
// ---------------------------------------------------------------------------------------------
const lobi = {
  id: 'lobi',
  title: 'Lobi Hotel Aruna',
  art: 'lobi',
  variants: [
    { when: { flag: 'malam1_selesai' }, state: { receptionist: false, clock: '03.13', dim: true } },
    { when: { any: [{ not: { flag: 'punya_kunci_307' } }, { flag: 'masuk_307' }] }, state: { key307: true } },
    { when: { chapter: { gte: 2 } }, state: { arsipDoor: true, drawer: true } },
    { when: DIMAS_DI_MEJA, state: { receptionist: true } },
    // Bab 4: lift mati total dan tangga utama gelap (satu aliran listrik).
    { when: { chapter: { gte: 4 } }, state: { liftDead: true, stairsDark: true } },
    // Bab 5: semua lampu lobi padam dan pintu depan terkunci dari luar.
    { when: { chapter: { gte: 5 } }, state: { dark: true, frontDoor: true } },
    // Bab 5, jalur bawa_naik: Bima duduk di sofa lobi dengan jaket Dimas.
    { when: { flag: 'bima_naik' }, state: { bimaSofa: true } },
    // Bab 6: jam dinding berdetak lagi sesudah rekaman terakhir didengar. Jarum detik berputar, jam tetap 03.14 (detik diam bila gerak dikurangi).
    { when: { flag: 'jam_berdetak' }, state: { clock: '03.14', clockSweep: true } },
    // Bab 6, Tahap B: Bu Ratna menunggu di depan meja resepsionis dengan kunci induk (keputusan akhir).
    { when: { flag: 'akhir_dimulai' }, state: { finale: true, receptionist: false } },
    // Pintu depan terbuka sesudah keputusan akhir: pagi di luar, rantai jatuh. Satu keadaan gambar per ending.
    { when: { flag: 'akhir_pintu' }, state: { dark: false, dim: false, frontDoor: false, doorOpen: true, finale: false } },
    // Bima sudah keluar dari sofa di semua ending. Hanya Hotel Menang yang punya resepsionis di meja lagi.
    { when: { all: [{ flag: 'akhir_pintu' }, { flag: 'ending', is: 'kebenaran_terbuka' }] }, state: { ending: 'kebenaran_terbuka', bimaSofa: false } },
    { when: { all: [{ flag: 'akhir_pintu' }, { flag: 'ending', is: 'keadilan_pahit' }] }, state: { ending: 'keadilan_pahit', bimaSofa: false } },
    { when: { all: [{ flag: 'akhir_pintu' }, { flag: 'ending', is: 'hotel_menang' }] }, state: { ending: 'hotel_menang', bimaSofa: false, receptionist: true } },
    { when: { all: [{ flag: 'akhir_pintu' }, { flag: 'ending', is: 'rahasia' }] }, state: { ending: 'rahasia', bimaSofa: false } },
  ],
  description: [
    {
      when: { not: { flag: 'malam1_selesai' } },
      text: 'Lobi Hotel Aruna. Hujan memukul kaca jendela. Lampu meja resepsionis satu-satunya yang menyala.',
    },
    {
      when: { all: [{ flag: 'malam1_selesai' }, { not: DIMAS_DI_MEJA }, { not: { chapter: { gte: 6 } } }] },
      text: 'Lobi yang sama, tetapi lebih sunyi. Meja resepsionis kosong dan lampunya padam. Jam dinding berhenti.',
    },
    {
      when: DIMAS_DI_MEJA,
      text: 'Lobi yang sama, masih sunyi. Dimas sudah kembali ke mejanya dan tidak mengangkat kepala. Jam dinding masih berhenti.',
    },
    {
      when: { chapter: { gte: 4 } },
      text: 'Lift dan tangga utama mati. Sebilah cahaya kuning keluar dari pintu servis yang terbuka sedikit di samping tangga.',
    },
    {
      when: { all: [{ chapter: { gte: 5 } }, { not: { flag: 'akhir_pintu' } }] },
      text: 'Semua lampu padam. Hanya cahaya kelabu dari kaca yang masih sampai ke lantai. Pintu depan terkunci dari luar.',
    },
    {
      when: { all: [{ chapter: { gte: 6 } }, { not: { flag: 'jam_berdetak' } }, { not: { flag: 'akhir_dimulai' } }] },
      text: 'Pagi, dan lobi benar-benar kosong. Meja resepsionis ditinggalkan, cangkirnya dingin. Jam dinding masih berhenti di 03.13.',
    },
    {
      when: { all: [{ chapter: { gte: 6 } }, { flag: 'jam_berdetak' }, { not: { flag: 'akhir_dimulai' } }] },
      text: 'Pagi, dan lobi benar-benar kosong. Meja resepsionis ditinggalkan, cangkirnya dingin. Jam dinding berdetak lagi, pelan, dari 03.14.',
    },
    {
      when: { all: [{ flag: 'akhir_dimulai' }, { not: { flag: 'akhir_pintu' } }] },
      text: 'Pagi kelabu di balik kaca pintu depan. Bu Ratna berdiri di depan meja resepsionis, kunci induk di tangannya. Pintu itu masih dirantai dari luar. Jam dinding berdetak.',
    },
    {
      when: { flag: 'akhir_pintu' },
      text: 'Pintu depan terbuka. Udara pagi masuk, dan cahaya pucat jatuh di ubin lobi.',
    },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_lobi' } },
      do: [
        { set: 'intro_lobi' },
        n('Hotel Aruna. Pukul 23.40.'),
        n('Hujan masih menempel di bahu mantelmu. Lobi ini terlalu tenang untuk hotel yang menurut catatan selalu penuh.'),
        n('Tujuh orang menginap di Kamar 307 lalu hilang. Adikmu menginap di kamar yang sama dua minggu lalu, dan sejak itu tidak pernah menjawab teleponmu.'),
      ],
    },
    {
      when: { all: [{ flag: 'malam1_selesai' }, { not: { flag: 'lobi_sepi_dilihat' } }] },
      do: [
        { set: 'lobi_sepi_dilihat' },
        n('Kamu turun ke lobi. Dimas tidak ada di mejanya. Cangkir tehnya masih mengepul.'),
      ],
    },
    {
      when: { all: [{ chapter: { gte: 2 } }, { not: { flag: 'intro_lobi_bab2' } }] },
      do: [
        { set: 'intro_lobi_bab2' },
        n('03.14. Kamu turun lagi ke lobi sambil menggenggam kertas kuning itu. Meja resepsionis masih kosong, dan teh Dimas sudah berhenti mengepul.'),
        n('Suara itu membacakan enam nama sebelum namamu. Hotel mana pun mencatat tamunya di suatu tempat, dan nama-nama itu pasti tertulis.'),
        n('Di dinding sebelah papan kunci ada pintu kecil dengan pelat kuningan: ARSIP. Tadi bayangan lampu menutupinya.'),
      ],
    },
    {
      when: { all: [{ chapter: { gte: 4 } }, { not: { flag: 'intro_lobi_bab4' } }] },
      do: [
        { set: 'intro_lobi_bab4' },
        n('Pukul lima lewat. Kamu turun ke lobi lewat jalan lain, dan lobi ini sekarang terdengar seperti ruangan yang kehilangan jantungnya: tidak ada dengung lift, tidak ada kabel yang mengeluh.'),
        n('Dimas ada di mejanya, dengan lampu meja satu-satunya yang menyala. Ia sudah mendengar langkahmu sejak tangga servis, dan tidak menoleh.'),
      ],
    },
    {
      when: { all: [{ flag: 'buku_tamu_dibaca' }, { not: { flag: 'dimas_kembali' } }] },
      do: [
        { set: 'dimas_kembali' },
        { set: 'dimas_menghindar' },
        n('Dimas sudah kembali di mejanya. Ia melihatmu keluar dari pintu arsip, lalu menunduk ke register seolah ada yang harus ditulis.'),
        {
          ...n('Tangannya gemetar sedikit. Orang yang pernah kamu ancam tidak lupa siapa yang mengancamnya.'),
          when: { flag: 'keputusan_dimas', is: 'ancam' },
        },
        {
          ...n('Ia mengangguk terlalu cepat. Orang yang pernah kamu bujuk dengan sabar pun memilih tidak menatap matamu.'),
          when: { not: { flag: 'keputusan_dimas', is: 'ancam' } },
        },
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_resepsionis',
      when: { not: { flag: 'akhir_dimulai' } },
      labels: [
        { when: DIMAS_DI_MEJA, text: 'Dimas, resepsionis malam' },
        { when: { chapter: { gte: 6 } }, text: 'Meja resepsionis (ditinggalkan)' },
        { when: { flag: 'malam1_selesai' }, text: 'Kursi resepsionis (kosong)' },
        { text: 'Dimas, resepsionis malam' },
      ],
      x: 60.6,
      y: 42,
      w: 27,
      h: 20,
      on: [
        // Bab 6: Dimas pergi. Yang tersisa catatannya di bawah cangkir.
        {
          when: { chapter: { gte: 6 } },
          do: [
            { note: 'note_dimas_pergi' },
            n('Meja itu kosong sejak Dimas pergi. Cangkirnya dingin, buku register tertutup, dan catatannya masih terselip di bawah cangkir: ia pergi mencari cara membuka pintu depan dari luar, dan minta maaf soal kakeknya. Tidak ada tanda tangan.'),
          ],
        },
        // Bab 5: Dimas di meja yang gelap. Jalur percaya menentukan seberapa terbuka ia, dan twist opsional 2 dibuka di sini.
        { when: { chapter: { gte: 5 } }, do: [{ say: 'dimas_bab5' }] },
        // Bab 4: setelah keputusan Dimas hanya bicara seperlunya, sebelum itu wawancara lalu keputusan.
        {
          when: { all: [{ chapter: { gte: 4 } }, { flag: 'keputusan_percaya', is: 'ratna' }] },
          do: [n('Dimas tidak mengangkat kepala dari register. "Ada yang bisa saya bantu, Bu." Nadanya sama seperti nada orang yang menjawab pertanyaan tamu yang tidak ia kenal.')],
        },
        {
          when: { all: [{ chapter: { gte: 4 } }, { flag: 'keputusan_percaya', is: 'dimas' }] },
          do: [n('Dimas mengangguk padamu sebelum kamu sempat bertanya. "Kalau Ibu perlu apa-apa, bilang saja. Pintu servis, tangga, apa pun." Untuk pertama kalinya matanya tidak lari darimu.')],
        },
        {
          when: { all: [{ chapter: { gte: 4 } }, KEPUTUSAN_SIAP, { not: { flag: 'keputusan_percaya' } }] },
          do: [{ say: 'percaya_dialog' }],
        },
        {
          when: { all: [{ chapter: { gte: 4 } }, { not: { flag: 'dimas_wawancara' } }] },
          do: [{ say: 'dimas_bab4' }],
        },
        {
          when: { chapter: { gte: 4 } },
          do: [n('Dimas mengangkat wajah sebentar. "Sudah, Bu?" Ia menunggu Ibu memutuskan sesuatu, dan kamu belum selesai mengumpulkan yang ingin kamu putuskan.')],
        },
        { when: DIMAS_DI_MEJA, do: [{ say: 'dimas_menghindar' }] },
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Kursi itu kosong. Cangkir teh di meja masih hangat, tetapi tidak ada langkah kaki yang menjauh. Dimas seperti tidak pernah di sana.')],
        },
        { when: { flag: 'dialog_dimas_selesai' }, do: [{ say: 'dimas_lagi' }] },
        { do: [{ say: 'dimas_checkin' }] },
      ],
    },
    {
      id: 'h_register',
      label: 'Buku register',
      x: 67.5,
      y: 60,
      w: 12,
      h: 12,
      on: [
        {
          when: {
            all: [{ any: [{ flag: 'dimas_tahu_bima' }, { flag: 'dialog_dimas_selesai' }] }, { not: { has: 'ev_catatan_checkout' } }],
          },
          do: [
            n('Kamu membalik halaman register ke tanggal 9. Baris ke-4: Bima Prameswari, Kamar 307, masuk 21.10, keluar 02.40.'),
            n('Tulisan tangan resepsionis, rapi. Tinta di kolom "keluar" sedikit lebih hitam dari baris-baris lain.'),
            { evidence: 'ev_catatan_checkout' },
          ],
        },
        {
          when: { has: 'ev_catatan_checkout' },
          do: [n('Register tanggal 9. Nama adikmu masih di sana, bersama jam keluar yang rapi dan terlalu tenang.')],
        },
        {
          do: [n('Dimas menutup buku register sebelum kamu sempat membaca halamannya. "Itu data tamu, Bu."')],
        },
      ],
    },
    {
      id: 'h_papan_kunci',
      label: 'Papan kunci',
      x: 60.6,
      y: 23,
      w: 26,
      h: 18,
      on: [
        {
          when: { all: [{ flag: 'masuk_307' }, { not: { has: 'ev_kunci_kembali' } }] },
          do: [
            n('Kamu mengangkat kuncimu ke arah papan. Kait nomor 307 terisi lagi: kunci kuningan, tag yang sama, berdebu.'),
            n('Kuncimu sendiri masih di genggamanmu. Dua kunci. Satu kamar.'),
            { evidence: 'ev_kunci_kembali' },
          ],
        },
        {
          when: { flag: 'masuk_307' },
          do: [n('Dua kunci 307. Satu di tanganmu, satu di papan. Tidak ada yang mengembalikannya.')],
        },
        {
          when: { flag: 'punya_kunci_307' },
          do: [n('Kait nomor 307 kosong sekarang. Kunci yang tadi tergantung di sana ada di sakumu.')],
        },
        {
          do: [n('Kunci-kunci tergantung rapi menurut nomor. Kunci 307 tepat di tengah, tagnya lebih mengilap dari yang lain. Yang paling sering disentuh.')],
        },
      ],
    },
    {
      id: 'h_jam_lobi',
      label: 'Jam dinding',
      x: 84.4,
      y: 22,
      w: 11.5,
      h: 18,
      on: [
        {
          when: { all: [{ chapter: { gte: 6 } }, { flag: 'jam_berdetak' }] },
          do: [n('Jam dinding itu berdetak lagi. Jarum detiknya berputar pelan, dan jarum menitnya sudah berpindah dari 03.13 ke 03.14. Seseorang atau sesuatu baru melepasnya setelah dua puluh dua tahun.', 'suara')],
        },
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Jam dinding berhenti di 03.13. Jarumnya tidak bergerak, tetapi kamu masih mendengar bunyi tik, entah dari mana.', 'suara')],
        },
        { do: [n('23.40. Detik jam terdengar sangat keras di lobi yang kosong.')] },
      ],
    },
    {
      id: 'h_lift',
      label: 'Lift',
      x: 35,
      y: 47,
      w: 12.5,
      h: 42,
      on: [
        {
          when: { chapter: { gte: 5 } },
          do: [
            n('Pintu lift tertutup rapat seperti tadi. Waktu telapak tanganmu menempel ke logamnya, logam itu dingin sekali dan bergetar halus, seperti ada yang besar baru saja berhenti di bawahnya. Tidak ada lantai di bawah lobi.'),
          ],
        },
        {
          when: { chapter: { gte: 4 } },
          do: [n('Papan RUSAK masih di tempatnya, dan lampu indikator di atas pintu padam. Kamu menekan tombolnya sekali. Tidak ada kabel yang mengeluh lagi. Lift ini sudah berhenti sepenuhnya.')],
        },
        {
          when: { flag: 'lift_ditekan' },
          do: [
            n('Lift tetap diam. Di dalam dindingnya, kabel baja mengeluh sebentar, lalu hening.'),
            { audio: 'lift_jauh_tak_dijelaskan' },
          ],
        },
        {
          do: [
            { set: 'lift_ditekan' },
            n('Papan kecil di pintu lift: RUSAK. Kamu tetap menekan tombolnya. Tidak ada yang bergerak, tetapi jauh di atas sana sesuatu yang besar mulai turun perlahan.', 'suara'),
            { audio: 'lift_jauh_tak_dijelaskan' },
          ],
        },
      ],
    },
    {
      id: 'h_tangga',
      labels: [{ when: { chapter: { gte: 4 } }, text: 'Pintu servis (tangga utama gelap)' }, { text: 'Tangga ke lantai 3' }],
      x: 89.4,
      y: 54,
      w: 14,
      h: 32,
      on: [
        { when: { chapter: { gte: 4 } }, do: [{ goto: 'tangga_servis' }] },
        { when: { flag: 'izin_naik' }, do: [{ goto: 'lorong_3' }] },
        {
          do: [n('Dimas mengangkat wajah dari bukunya. "Maaf, Bu. Tamu yang belum terdaftar tidak boleh naik."')],
        },
      ],
    },
    {
      id: 'h_pintu_arsip',
      labels: [{ when: { flag: 'punya_kunci_arsip' }, text: 'Pintu arsip' }, { text: 'Pintu arsip (terkunci)' }],
      when: { chapter: { gte: 2 } },
      x: 77,
      y: 45,
      w: 6.5,
      h: 26,
      on: [
        { when: { flag: 'punya_kunci_arsip' }, do: [{ goto: 'ruang_arsip' }] },
        { do: [n('Pintu kecil dengan pelat kuningan: ARSIP. Terkunci. Kuncinya pasti ada di dekat orang yang biasa menjaga meja ini.')] },
      ],
    },
    {
      id: 'h_laci_meja',
      label: 'Laci meja resepsionis',
      when: { all: [{ chapter: { gte: 2 } }, { not: DIMAS_DI_MEJA }] },
      x: 53.5,
      y: 70,
      w: 7.5,
      h: 8,
      on: [
        {
          when: { flag: 'punya_kunci_arsip' },
          do: [n('Laci yang tadi kamu buka. Tinggal papan nama kecil di dalamnya: D. KUSNADI.')],
        },
        {
          do: [
            { set: 'punya_kunci_arsip' },
            { set: 'lihat_papan_nama_dimas' },
            n('Laci tidak dikunci. Dimas pergi begitu tergesa-gesa sampai lupa. Di dalamnya: pena, sebungkus permen jahe, papan nama cadangan bertuliskan D. KUSNADI, dan sebuah kunci kuningan dengan tag kertas: ARSIP.'),
            n('Kamu mengambil kuncinya.'),
          ],
        },
      ],
    },
    {
      id: 'h_pintu_depan',
      label: 'Pintu depan (terkunci dari luar)',
      // Sesudah pintu dibuka di adegan ending (akhir_pintu) pintu tidak lagi terkunci: hotspot ikut hilang.
      when: { all: [{ chapter: { gte: 5 } }, { not: { flag: 'akhir_pintu' } }] },
      x: 12.5,
      y: 31,
      w: 19,
      h: 40,
      on: [
        {
          when: { flag: 'pintu_depan_dicoba' },
          do: [n('Pintu kaca dan rantai di sisi luarnya. Tidak ada lubang kunci di sisi ini, dan tidak ada yang akan datang membukakannya.')],
        },
        {
          do: [
            { set: 'pintu_depan_dicoba' },
            n('Kamu menarik pegangan pintu kaca dengan kedua tangan. Pintu itu bergeser sejengkal dan tertahan, lalu bergetar di engselnya. Tidak ada lubang kunci di sisi dalam. Hanya di sisi luar.'),
            n('Di luar kaca, hujan, dan sebuah rantai tebal yang dilingkarkan di antara dua pegangan, digembok dari luar. Jalanan di balik rantai itu kosong sampai ujung.', 'suara'),
            n('Siapa pun yang mengunci ini tidak berniat membiarkanmu pergi sebelum sesuatu selesai.', 'pikiran'),
            { note: 'note_pintu_depan' },
          ],
        },
      ],
    },
    {
      id: 'h_bima_lobi',
      label: 'Bima, di sofa lobi',
      when: { flag: 'bima_naik' },
      x: 15,
      y: 66,
      w: 19,
      h: 22,
      on: [
        // Bab 6: Bima menjelaskan alasannya, menyerahkan pesan terakhirnya, dan mengajak turun mengambil salinan kaset.
        { when: { chapter: { gte: 6 } }, do: [{ say: 'bima_lobi6' }] },
        { do: [{ say: 'bima_lobi' }] },
      ],
    },
    {
      id: 'h_ratna_lobi',
      label: 'Bu Ratna, di depan meja resepsionis',
      when: { all: [{ flag: 'akhir_dimulai' }, { not: { flag: 'keputusan_akhir' } }] },
      x: 60.6,
      y: 42,
      w: 27,
      h: 20,
      on: [{ do: [{ say: 'ratna_keputusan' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Lorong lantai 3
// ---------------------------------------------------------------------------------------------
const lorong3 = {
  id: 'lorong_3',
  title: 'Lorong Lantai 3',
  art: 'lorong_3',
  variants: [
    { when: { flag: 'malam1_selesai' }, state: { flicker: true, door307Ajar: true } },
    { when: { flag: 'lorong_memanjang' }, state: { longer: true } },
    // Bab 3: dinding Kamar 307 terbuka permanen, lampu lorong berkedip lebih gelisah dan tidak teratur lagi.
    { when: { flag: 'dinding_terbuka' }, state: { flickerHard: true } },
  ],
  description: [
    {
      when: { not: { flag: 'malam1_selesai' } },
      text: 'Lorong lantai 3. Karpet merah yang menelan langkah, lampu dinding yang berdengung pelan.',
    },
    {
      when: { flag: 'malam1_selesai' },
      text: 'Lorong lantai 3. Lampu dinding berkedip tidak beraturan. Pintu 307 terbuka sedikit, padahal kamu yakin menutupnya.',
    },
    {
      when: { flag: 'lorong_memanjang' },
      text: 'Lorong ini lebih panjang dari yang kamu ingat, dengan pintu-pintu di dindingnya yang tadi tidak ada.',
    },
    {
      when: { flag: 'dinding_terbuka' },
      text: 'Lampu-lampu dinding berkedip gelisah, tidak berurutan, seolah lorong ini tahu ada yang terbuka di ujungnya.',
    },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_lorong' } },
      do: [
        { set: 'intro_lorong' },
        n('Lantai 3. Lorongnya lebih panjang dari yang kamu bayangkan dari bawah, dan seluruhnya menghadap satu ujung.'),
      ],
    },
    {
      when: { all: [{ flag: 'lorong_memanjang' }, { not: { flag: 'lorong_diperiksa_ulang' } }] },
      do: [
        { set: 'lorong_diperiksa_ulang' },
        { note: 'note_lorong_memanjang' },
        n('Kamu menaiki tangga yang sama, dan lorongnya bukan lorong yang sama. Pintu 307 masih di tempatnya, tetapi ujung lorong menjauh, seperti jalan yang diam-diam diperpanjang selagi kamu tidak melihat.'),
        n('Dari tangga sampai ujung ada pintu-pintu baru dengan nomor yang menurun: 305, 303, 301 di kiri, 304 dan 302 di kanan. Tadi tidak ada satu pun.'),
        {
          ...n('Hitunganmu kacau karena tiga belas menit yang hilang. Atau lorong ini memang tidak peduli pada hitunganmu.', 'pikiran'),
          when: { flag: 'keputusan_rekaman', is: 'biarkan' },
        },
        {
          ...n('Kamu menghentikan pita itu tepat pada waktunya. Kamu masih yakin soal itu. Lorong ini tidak peduli.', 'pikiran'),
          when: { flag: 'keputusan_rekaman', is: 'hentikan' },
        },
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_pintu_307',
      labels: [{ when: { flag: 'masuk_307' }, text: 'Pintu 307' }, { text: 'Pintu 307 (terkunci)' }],
      x: 21.3,
      y: 51,
      w: 8,
      h: 56,
      on: [
        { when: { flag: 'masuk_307' }, do: [{ goto: 'kamar_307' }] },
        {
          when: { flag: 'punya_kunci_307' },
          do: [
            { audio: 'nara_masuk_307' },
            { set: 'masuk_307' },
            n('Kuncimu masuk ke lubang dengan mudah, seolah lubang itu sudah menunggu. Kamu memutarnya pelan. Setiap pegas di dalam kunci terdengar jelas.', 'suara'),
            { goto: 'kamar_307' },
          ],
        },
        { do: [n('Pintu kayu gelap dengan angka kuningan: 307. Terkunci. Kuncinya ada di meja resepsionis.')] },
      ],
    },
    {
      id: 'h_pintu_lain',
      label: 'Pintu 306',
      x: 90.6,
      y: 53,
      w: 8.75,
      h: 66,
      on: [
        {
          do: [n('Kamar 306. Dari celah di bawah pintunya tidak ada cahaya. Tidak ada suara. Terlalu tidak ada.')],
        },
      ],
    },
    {
      id: 'h_lukisan',
      label: 'Lukisan kabut',
      x: 77.5,
      y: 41,
      w: 8,
      h: 17,
      on: [
        {
          when: { all: [{ chapter: { gte: 2 } }, { not: { has: 'ev_kertas_lukisan' } }] },
          do: [
            { set: 'lukisan_miring_dilihat' },
            n('Kamu mengangkat lukisan pegunungan itu dari kaitnya. Gesekan di dinding bawahnya tadi bukan kebetulan.'),
            n('Di belakangnya, terselip di antara bingkai dan dinding: secarik kertas sobek dengan tepi bergerigi. Tulisan tangan yang kamu kenal, ditekan terlalu keras: "Jangan jawab ketukannya."'),
            n('Di sisi sebaliknya, satu baris lagi, lebih kecil: 307 > 300. Tepi sobekannya jelas bekas halaman sebuah buku.'),
            { evidence: 'ev_kertas_lukisan' },
          ],
        },
        {
          when: { has: 'ev_kertas_lukisan' },
          do: [n('Lukisan itu kembali lurus di kaitnya. Di baliknya hanya dinding kosong dan bekas gesekan yang sama.')],
        },
        {
          do: [
            { set: 'lukisan_miring_dilihat' },
            n('Lukisan pegunungan berkabut. Bingkainya miring sedikit ke kiri, sementara semua bingkai lain di lorong ini lurus.'),
            n('Di dinding di bawahnya ada gesekan halus, seperti seseorang sering menurunkan lukisan ini.'),
          ],
        },
      ],
    },
    {
      id: 'h_utilitas',
      label: 'Pintu ruang utilitas',
      x: 50,
      y: 50,
      w: 7.5,
      h: 24,
      on: [
        // Bab 4: gembok sandi baru (teka-teki), lalu ruang PABX di baliknya.
        { when: { flag: 'utilitas_terbuka' }, do: [{ goto: 'ruang_utilitas' }] },
        { when: { chapter: { gte: 4 } }, do: [{ goto: 'gembok_utilitas' }] },
        {
          when: { all: [{ has: 'ev_kertas_lukisan' }, { not: { flag: 'utilitas_300_dilihat' } }] },
          do: [
            { set: 'utilitas_dilihat' },
            { set: 'utilitas_300_dilihat' },
            { note: 'note_utilitas_300' },
            n('Tidak ada nomor di pintu besi ini. Kamu menatapnya lama: 307 > 300. Pintu terakhir di lorong ini tidak pernah diberi nomor, atau nomornya dicabut.'),
            n('Gembok barunya masih terkunci.'),
          ],
        },
        {
          do: [
            { set: 'utilitas_dilihat' },
            n('Pintu besi abu-abu di ujung lorong. Gembok baru, karat lama. Terlalu bersih untuk gembok yang katanya tidak pernah dibuka.'),
          ],
        },
      ],
    },
    {
      id: 'h_turun',
      labels: [{ when: { chapter: { gte: 4 } }, text: 'Pintu servis ke tangga (di belakangmu)' }, { text: 'Tangga turun ke lobi (di belakangmu)' }],
      x: 50,
      y: 91,
      w: 26,
      h: 12,
      on: [
        // Bab 6: sesudah pengakuan Pak Hadi, gerendel pintu servis diperiksa dengan mata orang yang sudah tahu.
        {
          when: { all: [{ chapter: { gte: 6 } }, { flag: 'hadi_mengaku' }, { not: { has: 'ev_gerendel_servis' } }] },
          do: [
            n('Kamu berhenti di depan pintu besi berat itu dan memeriksanya sungguh-sungguh, bukan dengan tanganmu yang tahu tanpa belajar. Tuas gerendel ada di sisi lorong, macet persis di titik yang dikenal telapak tanganmu.'),
            n('Di sisi tangga tidak ada tuas, hanya pelat polos. Pintu ini hanya bisa dibuka tanpa kunci oleh seseorang yang berdiri di lorong. Di dasar pintunya ada goresan sepatu kecil yang sudah menghitam oleh debu.'),
            n('Seseorang di dalam harus membukakannya untuk yang menunggu di tangga. Ia tidak cukup tinggi untuk menarik tuas itu dengan mudah.', 'pikiran'),
            { evidence: 'ev_gerendel_servis' },
            { goto: 'tangga_servis' },
          ],
        },
        // Bab 4: tangga utama gelap bersama lift, hanya pintu servis yang terbuka.
        {
          when: { all: [{ chapter: { gte: 4 } }, { not: { flag: 'gerendel_dikenal' } }] },
          do: [
            { set: 'gerendel_dikenal' },
            n('Di belakangmu, di dinding sebelah tangga utama yang gelap, ada pintu besi berat dengan gerendel tebal. Gerendelnya sudah terbuka.'),
            n('Tanganmu sudah menarik tuasnya sebelum kamu sempat berpikir, tepat di tempat tuas itu paling macet, seolah tahu persis berapa kuat harus menekan. Kamu tidak ingat pernah membuka pintu ini.', 'pikiran'),
            { goto: 'tangga_servis' },
          ],
        },
        { when: { chapter: { gte: 4 } }, do: [{ goto: 'tangga_servis' }] },
        { do: [{ goto: 'lobi' }] },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Kamar 307
// ---------------------------------------------------------------------------------------------
const kamar307 = {
  id: 'kamar_307',
  title: 'Kamar 307',
  art: 'kamar_307',
  variants: [
    { when: { flag: 'malam1_selesai' }, state: { wallTorn: true } },
    { when: { has: 'ev_daftar_tamu_lama' }, state: { gapEmpty: true } },
    // Bab 3: pelat di balik kertas dinding terlihat, lalu dinding terbuka permanen.
    { when: { flag: 'pelat_ditemukan' }, state: { plateFound: true } },
    { when: { flag: 'dinding_terbuka' }, state: { wallOpen: true } },
    // Bab 5: kamar terasa kosong dan dingin, tanpa ketukan dan tanpa napas di balik dinding.
    { when: { chapter: { gte: 5 } }, state: { cold: true } },
  ],
  description: [
    {
      when: { not: { flag: 'malam1_selesai' } },
      text: 'Kamar 307. Bau sabun tua dan debu hangat. Ranjang besi, lemari, jendela yang dibasahi hujan.',
    },
    {
      when: { flag: 'malam1_selesai' },
      text: 'Kamar 307. Dingin yang bukan dari hujan. Kertas dinding di belakang ranjang mengelupas di satu sudut.',
    },
    {
      when: { all: [{ chapter: { gte: 3 } }, { not: { flag: 'pelat_ditemukan' } }] },
      text: 'Kertas dinding di belakang ranjang cekung di satu tempat, seperti ada yang menekannya dari dalam.',
    },
    {
      when: { all: [{ flag: 'pelat_ditemukan' }, { not: { flag: 'dinding_terbuka' } }] },
      text: 'Di balik kertas dinding yang sobek ada pelat kuningan kecil dengan tujuh paku.',
    },
    {
      when: { flag: 'dinding_terbuka' },
      text: 'Dinding di belakang ranjang terbuka: lubang gelap berbingkai cahaya kuning. Di luar pintu, lampu lorong berkedip.',
    },
    {
      when: { chapter: { gte: 5 } },
      text: 'Kamar ini terasa kosong dan dingin, dingin yang bukan dari hujan. Tidak ada yang mengetuk, tidak ada napas di balik dinding.',
    },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_kamar' } },
      do: [
        { set: 'intro_kamar' },
        n('Kamar 307. Kamu menutup pintu dan memutar kunci dari dalam. Dua kali. Tidak ada yang bisa masuk. Seharusnya.'),
        n('Di kamar ini adikmu terakhir kali tidur. Tempat tidurnya sudah dirapikan, rapi sekali, seperti kamar yang tidak pernah dipakai.'),
      ],
    },
    // Bab 3: tiga belas ketukan lambat dari dinding (suara yang tidak pernah dijelaskan).
    {
      when: { all: [{ chapter: { gte: 3 } }, { not: { flag: 'intro_kamar_bab3' } }] },
      do: [
        { set: 'intro_kamar_bab3' },
        n('Pukul 04.02. Kamar yang sama, dan sesuatu di dalam dindingnya sudah tidak mau menunggu lagi.'),
        { audio: 'ketukan_tiga_belas' },
        n('Tiga belas ketukan, lambat, seperti seseorang menghitung. Kamu ikut menghitung tanpa sadar, dan baru ingat pesan Bima setelah ketukan terakhir: jangan jawab ketukannya.', 'suara'),
        n('Kamu tidak menjawab. Tetapi ketukan itu datang dari sudut tempat kertas dinding mengelupas, dan kamu tahu dari mana harus mulai.', 'pikiran'),
        { note: 'note_ketukan_tiga_belas' },
      ],
    },
    // Bab 5: kamar yang sudah selesai menunggu.
    {
      when: { all: [{ chapter: { gte: 5 } }, { not: { flag: 'intro_kamar_bab5' } }] },
      do: [
        { set: 'intro_kamar_bab5' },
        n('Kamar 307 lagi, dan sesuatu yang berbeda tentangnya membuat bulu kudukmu naik sebelum kamu tahu apa.'),
        n('Tidak ada ketukan. Tidak ada mesin ketik, tidak ada napas di balik kertas dinding. Dingin yang bukan dingin hujan, tetapi dingin ruangan yang sudah lama tidak menunggu siapa pun.', 'suara'),
        n('Kamar ini sudah menyelesaikan apa pun yang menahanmu di sini. Sekarang giliranmu menyelesaikan yang tersisa.', 'pikiran'),
        { note: 'note_kamar_kosong' },
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_jendela',
      label: 'Jendela',
      x: 23.1,
      y: 27,
      w: 19,
      h: 30,
      on: [
        {
          do: [n('Hujan di kaca, lampu jalan pecah menjadi garis-garis. Tirai di sisi kiri bergerak sedikit, padahal jendelanya tertutup rapat.')],
        },
      ],
    },
    {
      id: 'h_lemari',
      label: 'Lemari',
      x: 40,
      y: 42,
      w: 10,
      h: 44,
      on: [
        {
          do: [
            n('Lemari kosong. Dua gantungan baju masih bergoyang pelan. Di dasar lemari ada bekas lingkaran, seolah sesuatu yang bundar lama sekali diletakkan di sini.'),
          ],
        },
      ],
    },
    {
      id: 'h_lampu',
      label: 'Meja samping dan lampu',
      x: 49.4,
      y: 58,
      w: 7,
      h: 20,
      on: [
        {
          do: [n('Lampu meja berkap kuning. Saat kamu menyentuh sakelarnya, dengungnya naik satu nada, lalu turun lagi seperti napas.')],
        },
      ],
    },
    {
      id: 'h_ranjang',
      label: 'Ranjang',
      x: 70,
      y: 60,
      w: 32,
      h: 22,
      on: [
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Seprainya dingin. Kamu tidak ingin duduk lagi di sana.')],
        },
        {
          when: { has: 'ev_jam_bima' },
          do: [{ sequence: 'malam_pertama' }],
        },
        {
          do: [n('Ranjang besi dengan seprai putih yang terlalu kencang. Kamu belum selesai memeriksa kamar ini. Kolong ranjang, misalnya.')],
        },
      ],
    },
    {
      id: 'h_kolong',
      label: 'Kolong ranjang',
      x: 70,
      y: 77,
      w: 28,
      h: 10,
      on: [
        {
          when: { has: 'ev_jam_bima' },
          do: [n('Hanya debu dan bekas lingkaran di lantai. Tidak ada lagi.')],
        },
        {
          do: [
            n('Kamu berlutut dan melihat ke bawah. Debu, gumpalan kain, dan di rangka besi, tersangkut: sebuah jam tangan pria.'),
            n('Kamu mengenal tali kulit itu. Kamu yang membelikannya. Di punggungnya terukir B.P.'),
            { evidence: 'ev_jam_bima' },
          ],
        },
      ],
    },
    {
      id: 'h_dinding',
      labels: [
        { when: { flag: 'dinding_terbuka' }, text: 'Lubang di dinding: ruang rekam' },
        { when: { flag: 'pelat_ditemukan' }, text: 'Pelat kuningan di dinding' },
        { text: 'Dinding di belakang ranjang' },
      ],
      x: 65,
      y: 14,
      w: 26,
      h: 22,
      on: [
        // Bab 3: dinding terbuka, pelat teka-teki, atau pelat belum ditemukan.
        { when: { flag: 'dinding_terbuka' }, do: [{ goto: 'ruang_rekam' }] },
        { when: { flag: 'pelat_ditemukan' }, do: [{ goto: 'pelat_dinding' }] },
        {
          when: { all: [{ chapter: { gte: 3 } }, { flag: 'malam1_selesai' }] },
          do: [
            { set: 'pelat_ditemukan' },
            n('Kamu menekan telapak tangan ke kertas dinding di tempat ketukan itu datang. Di bawahnya bukan plester. Sesuatu yang dingin, rata, dan keras.'),
            n('Kertas bunga-bunga itu sobek di bawah kukumu, dan memperlihatkan pelat kuningan sebesar telapak tangan, tertanam rata di dinding. Tujuh paku tekan berkepala bulat. Di samping tiap paku ada sebuah nama yang digores.'),
            n('Kamu mengenali nama-nama itu. Enam di antaranya sudah kamu dengar dibacakan seorang perempuan malam tadi.', 'pikiran'),
            { evidence: 'ev_pelat_nama' },
            { note: 'note_pelat_nama' },
            { goto: 'pelat_dinding' },
          ],
        },
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Dinding itu diam lagi. Terlalu diam.')],
        },
        {
          do: [n('Kertas dinding bunga-bunga yang pudar. Kamu menempelkan telinga. Tidak ada apa-apa. Belum.')],
        },
      ],
    },
    {
      id: 'h_celah',
      label: 'Sudut kertas dinding yang mengelupas',
      when: { flag: 'malam1_selesai' },
      x: 80,
      y: 18,
      w: 8,
      h: 10,
      on: [
        {
          when: { not: { has: 'ev_daftar_tamu_lama' } },
          do: [
            n('Kamu menarik sudut kertas dinding. Di baliknya, terselip selembar kertas kuning yang dilipat kecil.'),
            n('Daftar nama dengan dua kolom. Tulisannya pudar. Di baris paling bawah, kamu membaca sebuah nama dan darahmu terasa lebih dingin: namamu.'),
            { evidence: 'ev_daftar_tamu_lama' },
          ],
        },
        { do: [n('Celah di balik kertas dinding itu kosong sekarang.')] },
      ],
    },
    {
      id: 'h_telepon',
      label: 'Meja dan telepon',
      x: 93.75,
      y: 60,
      w: 12,
      h: 20,
      on: [
        {
          when: { all: [{ chapter: { gte: 4 } }, { flag: 'kabel_utilitas_dilihat' }] },
          do: [
            n('Telepon putar hitam, kembali statis. Sekarang kamu tahu ke mana kabelnya pergi: ke dinding yang sama dengan kabel mikrofon, lalu ke langit-langit, lalu ke papan PABX di ujung lorong.'),
          ],
        },
        {
          when: { chapter: { gte: 4 } },
          do: [
            n('Telepon putar hitam. Kamu mengangkat gagangnya dan tidak ada nada sambung, hanya statis yang tadi sempat berubah menjadi nada putus. Kabelnya masuk ke dinding, dan kamu belum tahu ke mana.'),
          ],
        },
        {
          do: [
            n('Telepon putar hitam. Kamu mengangkat gagangnya. Tidak ada nada sambung. Hanya statis halus, seperti ruangan lain yang sedang menahan napas di ujung sana.'),
          ],
        },
      ],
    },
    {
      id: 'h_pintu_keluar',
      label: 'Pintu ke lorong',
      x: 5.6,
      y: 63,
      w: 9,
      h: 58,
      on: [{ do: [{ goto: 'lorong_3' }] }],
    },
  ],
};

export const bab1Rooms = {
  lobi,
  lorong_3: lorong3,
  kamar_307: kamar307,
};
