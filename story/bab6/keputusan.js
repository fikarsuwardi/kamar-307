/*
 * Bab 6, Tahap B: keputusan akhir di lobi, empat ending, dan pintu depan. Semua isi ceritanya usulan, bisa diubah
 * (keputusan 57 sampai 69 di docs/story-bible.md). Pemetaan keputusan ke ending ada di data/ending.js (fungsi `endingFor`).
 *
 * Alur:
 *   akhir_pembuka   urutan yang dijalankan efek `finale` Bab 6 (tombol HUD atau kartu akhir bab): Nara turun ke lobi, Bu Ratna
 *                   menunggu dengan kunci induk, lalu dialog `ratna_keputusan`.
 *   ratna_keputusan tawaran Bu Ratna dan empat keputusan akhir yang selalu tersedia. Memilih salah satunya menjalankan
 *                   efek `decide` (menghitung ending dan memasang flag) lalu satu urutan ending sesuai jalur Bima:
 *
 *                     selamatkan_bima    akhir_selamatkan_{naik,rekaman}
 *                     sebar_bukti        akhir_sebar_{naik,rekaman}
 *                     hapus_rekaman      akhir_hapus_{naik,rekaman}
 *                     ungkap_masa_lalu   akhir_ungkap_rahasia_{naik,rekaman}   bila lima bukti Ratna-Maya Terverifikasi
 *                                        akhir_ungkap_gagal_{naik,rekaman}     bila tidak (lalu sama seperti sebar_bukti)
 *
 * Tiap urutan berujung di pintu depan: Nara hampir melangkah keluar, `nara_hampir_keluar` (hening total, ambience ikut mati),
 * lalu `ending_maya` ("Sekarang kamu tahu."), lalu efek `{ ending: 'tampil' }`. Kalimat itu hanya ada di berkas ini.
 * Siapa yang membuka pintu: Dimas dari luar bersama polisi (Kebenaran Terbuka, Keadilan Pahit), Bu Ratna dari dalam (Hotel
 * Menang lewat `hapus_rekaman`), Maya dalam rupa Bu Ratna dari dalam (Ending Rahasia).
 *
 * Yang hanya boleh ada di Ending Rahasia: pernyataan bahwa Bu Ratna adalah Maya. Di tiga ending lain Bu Ratna tetap Bu Ratna
 * (dijaga tes, test/bab6b.flow.test.js).
 *
 * Urutan berwaktu dirakit dari "adegan" (daftar beat dengan jeda sendiri, dihitung dari panjang teksnya) supaya satu bagian
 * cerita tidak ditulis dua kali. Urutan tidak bisa menyambung urutan lain, jadi tiap kombinasi jalur punya urutannya sendiri.
 */

const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

const NAIK = { flag: 'keputusan_bima', is: 'bawa_naik' };
const REKAMAN = { flag: 'keputusan_bima', is: 'cari_rekaman' };
const SERAHKAN = { flag: 'keputusan_salinan', is: 'serahkan' };
const SALIN = { flag: 'keputusan_salinan', is: 'salin' };
const END = (id) => ({ flag: 'ending', is: id });
const LEMAH = { flag: 'ending_lemah' };

// ---------------------------------------------------------------------------------------------
// Perakit adegan
// ---------------------------------------------------------------------------------------------
// beat(efek, jeda?): jeda (ms) sebelum beat berikutnya. Tanpa jeda dihitung dari panjang narasi terpanjang di beat itu.
const beat = (effects, gap) => ({ effects: [].concat(effects), gap });
// Beat yang tidak ikut dilewati tombol "Lewati adegan": mulai dari sini adegan pintu depan berjalan utuh (hening total dan
// suara Maya adalah inti ending, lihat Game.skipSequence).
const kunci = (b) => ({ ...b, keep: true });

function hitungJeda(b) {
  if (b.gap !== undefined) return b.gap;
  const panjang = Math.max(0, ...b.effects.filter((e) => typeof e.narrate === 'string').map((e) => e.narrate.length));
  return Math.min(7600, Math.max(2600, 1200 + panjang * 17));
}

function rakit(id, beats) {
  const steps = [];
  let at = 0;
  for (const b of beats) {
    steps.push(b.keep ? { at, keep: true, do: b.effects } : { at, do: b.effects });
    at += hitungJeda(b);
  }
  return { id, steps };
}

// ---------------------------------------------------------------------------------------------
// Dialog tawaran Bu Ratna
// ---------------------------------------------------------------------------------------------
const AKHIR_PILIHAN = (id, text, urutan, pertama) => ({
  id,
  text,
  effects: [{ decide: pertama }, ...urutan],
  end: true,
});

const ratnaKeputusan = {
  id: 'ratna_keputusan',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        { who: 'ratna', text: 'Selamat pagi, Bu. Sudah hampir pukul delapan, dan Ibu belum tidur sama sekali.', when: { not: { flag: 'akhir_tawaran' } } },
        {
          who: 'ratna',
          text: 'Pintu depan itu bisa saya buka sekarang. Kunci induk ini cocok dengan gemboknya, dan lengan saya cukup panjang untuk menjangkaunya lewat celah di antara kedua daun pintu.',
          when: { not: { flag: 'akhir_tawaran' } },
        },
        {
          who: 'ratna',
          text: 'Adik Ibu sudah di sofa itu. Ia boleh berjalan keluar bersama Ibu, pagi ini juga.',
          when: { all: [NAIK, { not: { flag: 'akhir_tawaran' } }] },
        },
        {
          who: 'ratna',
          text: 'Adik Ibu juga akan keluar. Palka di lantai ruang rekam itu bisa dibuka, dan Pak Hadi yang memegang kuncinya akan membukanya bila saya minta. Pagi ini hari keempat belas sejak ia check-in. Prosedur mengosongkan sel itu pukul delapan, waktu check-out, dan saya yang bisa menahannya.',
          when: { all: [REKAMAN, { not: { flag: 'akhir_tawaran' } }] },
        },
        {
          who: 'ratna',
          text: 'Syaratnya satu. Semua kaset yang Ibu bawa dan semua yang masih ada di dek dihapus di depan saya. Kaset Maya juga. Sesudah itu tidak ada yang menahan Ibu atau Adik Ibu, ke mana pun.',
          when: { not: { flag: 'akhir_tawaran' } },
        },
        {
          who: 'narator',
          text: 'Dua lembar kertas ada di sakumu, dua tulisan tangan, satu kalimat yang sama dari dua arah. "Jangan percaya yang mengaku menyelamatkanmu." "Jangan percaya yang bilang pintu ini bisa dibuka dari dalam." Perempuan di depanmu baru saja memenuhi keduanya sekaligus.',
          kind: 'pikiran',
          when: { not: { flag: 'akhir_tawaran' } },
        },
        {
          who: 'narator',
          text: 'Ia tidak membujuk. Ia menunggu seperti orang yang sudah menunggu dua puluh dua tahun dan tidak keberatan menunggu satu jam lagi. Kamu masih bisa mengubah tuduhanmu di Catatan Kasus sebelum menjawab. Begitu kamu menjawab, tuduhan itu terkunci.',
          when: { not: { flag: 'akhir_tawaran' } },
        },
        { who: 'ratna', text: 'Saya masih di sini, Bu. Pintunya juga.', when: { flag: 'akhir_tawaran' } },
      ],
      effects: [{ set: 'akhir_tawaran' }],
      next: 'pilih',
    },
    pilih: {
      lines: [],
      options: [
        AKHIR_PILIHAN(
          'selamatkan',
          'Saya tidak menghapus apa pun. Bima keluar lebih dulu, dan bukti ini ikut keluar bersama kami.',
          [
            { sequence: 'akhir_selamatkan_naik', when: NAIK },
            { sequence: 'akhir_selamatkan_rekaman', when: REKAMAN },
          ],
          'selamatkan_bima',
        ),
        AKHIR_PILIHAN(
          'sebar',
          'Rekaman ini keluar dari hotel sekarang juga, lewat jalur tiga. Saya tidak memerlukan pintu Ibu.',
          [
            { sequence: 'akhir_sebar_naik', when: NAIK },
            { sequence: 'akhir_sebar_rekaman', when: REKAMAN },
          ],
          'sebar_bukti',
        ),
        AKHIR_PILIHAN(
          'hapus',
          'Hapus semuanya. Keluarkan adik saya dari sini.',
          [
            { sequence: 'akhir_hapus_naik', when: NAIK },
            { sequence: 'akhir_hapus_rekaman', when: REKAMAN },
          ],
          'hapus_rekaman',
        ),
        AKHIR_PILIHAN(
          'ungkap',
          'Saya yang membuka pintu itu, Bu. Sekarang giliran Ibu menjelaskan siapa Ibu.',
          [
            { sequence: 'akhir_ungkap_rahasia_naik', when: { all: [END('rahasia'), NAIK] } },
            { sequence: 'akhir_ungkap_rahasia_rekaman', when: { all: [END('rahasia'), REKAMAN] } },
            { sequence: 'akhir_ungkap_gagal_naik', when: { all: [{ not: END('rahasia') }, NAIK] } },
            { sequence: 'akhir_ungkap_gagal_rekaman', when: { all: [{ not: END('rahasia') }, REKAMAN] } },
          ],
          'ungkap_masa_lalu',
        ),
        { id: 'dimas', text: 'Ke mana Dimas pergi?', goto: 'dimas', once: true },
        { id: 'kaca', text: 'Saya bisa memecahkan kaca pintu itu.', goto: 'kaca', once: true },
        { id: 'periksa', text: 'Beri saya waktu. Saya mau memeriksa catatan saya dulu.', goto: 'periksa' },
      ],
    },
    dimas: {
      effects: [{ note: 'note_tangga_darurat' }],
      lines: [
        { who: 'ratna', text: 'Lewat tangga darurat lama di lantai dua, Bu, di belakang ruang linen. Anak tangga paling bawahnya runtuh waktu ia turun. Tidak ada yang bisa naik lewat situ lagi, Ibu juga tidak.' },
        { who: 'ratna', text: 'Ia sudah di luar. Saya mendengarnya memanggil dari bawah jendela waktu subuh. Rantai itu bukan pekerjaan satu orang tanpa alat.' },
        { who: 'narator', text: 'Ia mengatakannya tanpa bangga dan tanpa menyesal, seolah tangga itu juga satu baris dalam daftar yang sudah ia periksa.' },
      ],
      next: 'pilih',
    },
    kaca: {
      lines: [
        { who: 'narator', text: 'Kaca pintu itu berlapis kawat, setebal dua ruas jari. Dari dalam kamu hanya bisa menggoyang daun pintunya sejengkal, seperti saat pertama kali kamu mencoba. Tidak ada kursi di lobi ini yang cukup berat untuk mengubah itu.' },
        { who: 'ratna', text: 'Ibu boleh mencoba, Bu. Saya tidak akan menghentikan Ibu.' },
      ],
      next: 'pilih',
    },
    periksa: {
      lines: [
        { who: 'ratna', text: 'Silakan, Bu. Saya tidak ke mana-mana.' },
        { who: 'narator', text: 'Kamu masih bisa membuka Bukti (B) dan Catatan Kasus (C), dan mengubah tuduhanmu di sana. Bu Ratna menunggu di depan meja resepsionis. Bicara dengannya lagi bila kamu siap.' },
      ],
      end: true,
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Potongan adegan bersama
// ---------------------------------------------------------------------------------------------

// Jalur `cari_rekaman`: Pak Hadi menyerahkan kunci palka, Nara membuka palka, Bima naik, lalu kembali ke lobi.
// `pembuka` = beat pertama (siapa yang menyuruh Nara ke Pak Hadi, berbeda per keputusan).
function bimaDariPalka(pembuka, jam = ['07.54', '07.58', '08.06']) {
  return [
    beat([{ time: jam[0] }, { goto: 'tangga_servis' }, ...pembuka]),
    beat(
      n('Pak Hadi menunggu di anak tangga yang sama, tanpa sapu, tanpa topi. Tangannya sudah terulur sebelum kamu berkata apa pun, terbuka, dengan satu kunci kecil di telapaknya yang gelap dan mengilap karena terlalu lama digenggam.'),
    ),
    beat(
      n('"Kunci palka, Bu. Saya yang memasang gemboknya, dan saya yang memindahkan Adik Ibu ke atas." Suaranya rata. "Prosedur bilang sel itu dikosongkan hari keempat belas, pukul delapan, waktu check-out. Saya tidak sanggup mengosongkannya dengan orang di dalam. Tehnya juga saya yang menukar, dari awal. Tidak ada yang menyuruh saya. Ini bukan menyelamatkan, Bu. Saya hanya tidak melakukannya lagi."'),
    ),
    beat([
      { goto: 'ruang_rekam' },
      { time: jam[1] },
      { audio: 'palka_diketuk' },
      n('Gembok itu terbuka dengan satu putaran, dan palka baja itu begitu berat sampai kamu butuh kedua tangan untuk mengangkatnya. Dari bawah naik bau dingin yang kamu kenal, bau poros sempit dan besi lembap. Lalu satu tangan kurus memegang tepi lubang.'),
    ]),
    beat(
      n('"Aku mendengar kamu dari tadi," kata Bima, serak, dengan senyum yang terlambat setengah detik. Kamu menariknya naik. Berat tubuhnya hampir tidak ada, dan ia tertawa kecil waktu kakinya menyentuh lantai ruang rekam. "Jangan lihat aku begitu, Nara. Aku baik-baik saja."'),
    ),
    beat([
      { goto: 'lobi' },
      { time: jam[2] },
      n('Kalian turun lewat tangga servis, pelan, Bima bersandar di bahumu dan menolak dipapah dengan cara yang membuatmu ingin menangis. Pak Hadi mengikuti sampai ujung tangga di lobi, lalu berhenti di sana, tidak lebih jauh.'),
    ]),
  ];
}

// Menunggu di depan pintu kaca (selamatkan_bima): tidak ada yang membukakan, selain yang datang dari luar.
function menungguDiPintu(naik) {
  return [
    beat(
      n(
        naik
          ? 'Kalian menunggu di depan pintu kaca itu, berdua, dengan semua bukti di tasmu dan jaket Dimas di bahu adikmu. Di luar jalan masih kosong sampai ujung, dan hujan tinggal genangan yang memantulkan langit. Di belakang kalian Bu Ratna tidak bergerak dari depan meja resepsionis. Ia tidak menghalangimu. Ia hanya menonton, seperti ia selalu menonton.'
          : 'Kalian menunggu di depan pintu kaca itu, berdua, dengan semua bukti di tasmu dan Bima bersandar di bahumu, menolak duduk. Di luar jalan masih kosong sampai ujung, dan hujan tinggal genangan yang memantulkan langit. Di belakang kalian Bu Ratna tidak bergerak dari depan meja resepsionis. Ia tidak menghalangimu. Ia hanya menonton, seperti ia selalu menonton.',
      ),
    ),
    beat([{ time: '08.12' }, n('Delapan menit. Sepuluh. Bima menyandarkan dahi ke kaca dan menutup mata, dan kamu menghitung napasnya supaya tidak menghitung yang lain.')]),
  ];
}

// Transmisi lewat jalur 3: tiga belas menit di telepon dengan petugas piket 110.
function modemBeats() {
  return [
    beat([
      { goto: 'arsip_bawah' },
      { time: '07.55' },
      n('Telepon dinding bertanda 3 masih tergantung dari kabelnya, terlepas dari dua sekrup. Modem di rongga di belakangnya berkedip hijau, pelan, seperti selama ini ia berkedip untuk orang yang tidak pernah kamu lihat.'),
    ]),
    beat([
      { audio: 'akhir_modem' },
      n('Kamu mengangkat gagang yang tersambung ke modem itu. Nada sambung menyahut lebih panjang dari yang seharusnya, lalu berubah menjadi desis dan lengkingan yang naik turun, suara dua mesin yang berkenalan. Kamu menekan 1, 1, 0.', 'suara'),
    ], 5200),
    beat(
      n('Yang menjawab seorang petugas piket, perempuan, mengantuk dan sopan. "Layanan darurat, ada yang bisa dibantu?" Kamu tidak sempat menyiapkan kalimat. "Nama saya Nara Prameswari. Saya detektif. Saya di Hotel Aruna, dan ada tujuh orang yang tidak pernah check-out. Tolong catat semuanya, dan jangan putus."'),
    ),
    beat(
      [
        n('Kamu membacakan segalanya: tujuh nama dan tahunnya dari buku tamu, nomor kamar yang selalu sama, kutipan buku besar, panggilan pukul tiga yang diputus, pengakuan Pak Hadi, dan jalur tiga yang sedang kamu pakai. Di setiap bukti kamu menyebut statusnya, karena orang di seberang akan bertanya dan kamu tidak mau menyebut apa pun yang belum kamu pastikan.'),
        { ...n('Di seberang, pena bergerak tanpa jeda. Suara itu tidak lagi mengantuk.'), when: { not: LEMAH } },
        { ...n('Di seberang, suara itu menanyakan sumber demi sumber, dan jawabanmu terlalu sering "belum bisa saya pastikan". Kamu mendengar pena berhenti, lalu bergerak lagi, lebih pelan.'), when: LEMAH },
      ],
      6200,
    ),
    beat([{ time: '08.07' }, n('Tiga belas menit. Kamu baru menyadarinya setelah gagang kamu letakkan, dan tidak ada yang bisa kamu lakukan dengan kebetulan itu selain menyimpannya.')]),
  ];
}

// Pintu depan. `luar` = Dimas dan polisi memotong rantai dari luar (Kebenaran Terbuka, Keadilan Pahit). `ratna` = Bu Ratna
// membukanya dari dalam (Hotel Menang). `maya` = Maya membukanya dari dalam (Ending Rahasia).
function hampirKeluar(narasiHening, { suara = 'ending_maya', narasiSuara }) {
  return [
    // Hening total 6,5 detik. Suara Maya sengaja menunggu sampai hening selesai (suara di dalam hening total tidak terdengar).
    beat([{ audio: 'nara_hampir_keluar' }, n(narasiHening, 'suara')], 6700),
    beat([{ audio: suara }, n(narasiSuara, 'suara')], 4200),
    beat([{ ending: 'tampil' }], 1200),
  ];
}

function pintuLuar() {
  return [
    beat([
      { time: '08.14' },
      { audio: 'akhir_sirene' },
      n('Pukul 08.14. Dari kejauhan, dari arah jalan besar, terdengar sirene yang mendekat lalu melambat. Satu mobil berhenti di depan hotel, lalu satu lagi. Pintu dibanting. Langkah di aspal basah.', 'suara'),
    ], 5200),
    beat([
      n('Wajah Dimas muncul di balik kaca berkawat, napasnya mengembun di sana. Di belakangnya berdiri dua polisi dan seorang pria dengan gunting baja sepanjang lengan. "Mundur dari pintu, Bu," katanya, suaranya teredam kaca. "Mundur sedikit."'),
      { ...n('Bima berdiri di sampingmu, dan Dimas melihatnya lebih dulu daripada melihatmu. Bahunya turun sedikit, seolah ada sesuatu yang akhirnya boleh ia letakkan.'), when: END('kebenaran_terbuka') },
      { ...n('Dimas mencari sosok kedua di belakangmu, lalu berhenti mencari. Ia tidak bertanya.'), when: END('keadilan_pahit') },
      { ...n('Bima berdiri di sampingmu, dan Dimas melihatnya lebih dulu daripada melihatmu. Bahunya turun sedikit, seolah ada sesuatu yang akhirnya boleh ia letakkan.'), when: END('hotel_menang') },
    ]),
    beat([
      { audio: 'rantai_dipotong' },
      { set: 'akhir_pintu' },
      n('Gunting itu menggigit rantai. Sekali, dua kali, lalu rantai itu jatuh ke ubin teras dengan bunyi yang terasa di gigimu. Daun pintu bergeser ke luar, dan udara pagi masuk: dingin, basah, sangat biasa.'),
    ], 4800),
    kunci(
      beat([
        { time: '08.16' },
        n('Kamu melangkah ke ambang. Satu kaki masih di lantai lobi, satu kaki di teras. Cahaya di teras jatuh di punggung sepatumu seperti sesuatu yang bisa kamu injak.'),
        { ...n('Di belakangmu, jauh di dalam, ada yang tidak ikut melangkah.', 'pikiran'), when: END('keadilan_pahit') },
      ]),
    ),
    ...hampirKeluar('Lalu semuanya berhenti. Mobil di jalan, angin di pintu, napas di sampingmu, jam dinding di belakangmu yang tadi berdetak. Hotel itu sendiri berhenti. Tidak ada bunyi apa pun, dan kamu tidak yakin sejak kapan kamu menahan napas.', {
      narasiSuara: 'Satu suara perempuan, sangat dekat, tanpa arah dan tanpa sumber, dengan nada orang yang menyelesaikan kalimat yang sudah lama ia siapkan: "Sekarang kamu tahu."',
    }),
  ];
}

function pintuRatna() {
  return [
    beat([
      { time: '08.19' },
      n('Bu Ratna berjalan di depanmu ke pintu depan, tanpa tergesa, kunci induk di tangannya. Ia mengulurkan lengan kanannya lewat celah sejengkal di antara kedua daun pintu, meraba sisi luar rantai itu seperti meraba pegangan tangga yang sudah ia kenal.'),
    ]),
    beat([
      { audio: 'rantai_dilepas' },
      { set: 'akhir_pintu' },
      n('Satu putaran, satu klik berat. Gembok itu terbuka dari dalam, dan rantainya melorot lalu jatuh ke ubin teras. "Silakan, Bu," katanya, dan ia tidak menatapmu.'),
    ], 4600),
    beat(
      n('Pintu terbuka lebar. Udara pagi masuk dengan bau aspal basah. Di jalan, sebuah taksi berhenti dan seorang laki-laki muda berjaket hujan turun sambil menarik koper beroda. Ia melihat hotel, melihatmu, dan tersenyum seperti orang yang bertemu tamu yang check-out pagi.'),
    ),
    beat(
      n('Bu Ratna sudah kembali di belakang meja resepsionis sebelum tamu itu sampai di teras. "Selamat pagi. Selamat datang di Hotel Aruna. Kamar 307 tersedia." Suaranya hangat dan terlatih, tanpa satu retak pun.'),
    ),
    beat([
      { time: '08.22' },
      n('Dari seberang jalan Dimas berlari dengan gunting rantai di tangan, lalu berhenti ketika melihat pintu itu sudah terbuka dan siapa yang berdiri di baliknya. Ia melihat tanganmu yang kosong. Ia tidak perlu bertanya apa yang kamu setujui. "Saya sudah menulisnya, Bu," katanya, nyaris tanpa suara.'),
    ]),
    kunci(
      beat(
        n('Kamu melangkah ke ambang, satu kaki di lobi dan satu di teras. Tamu itu lewat di sampingmu, menarik kopernya melewati ambang yang sama dengan sopan, dan mengangguk.'),
      ),
    ),
    ...hampirKeluar('Lalu semuanya berhenti. Roda koper di ubin, taksi yang menunggu, napas di sampingmu, jam dinding di belakangmu. Hotel itu sendiri berhenti. Tidak ada bunyi apa pun, dan kamu tidak yakin sejak kapan kamu menahan napas.', {
      narasiSuara: 'Satu suara perempuan, sangat dekat, tanpa arah dan tanpa sumber, dengan nada orang yang menyelesaikan kalimat yang sudah lama ia siapkan: "Sekarang kamu tahu."',
    }),
  ];
}

function pintuMaya() {
  return [
    beat([
      { time: '08.09' },
      { audio: 'rantai_dilepas' },
      { set: 'akhir_pintu' },
      n('Ia berjalan ke pintu depan dengan langkah yang sekarang kamu kenali: langkah orang yang sudah menghitung semua anak tangga hotel ini sepanjang hidupnya. Ia mengulurkan lengan lewat celah di antara kedua daun pintu, dan gembok di sisi luar rantai itu terbuka tanpa ia perlu melihatnya.'),
    ], 5400),
    beat(
      n('"Aku tidak menyelamatkanmu," katanya. "Aku berhenti menahanmu. Adikmu menulis yang benar." Pintu bergeser ke luar dan cahaya pagi jatuh di wajahnya, di garis tipis dari pelipis sampai rahang yang selama ini selalu ia simpan dari lampu.'),
    ),
    kunci(
      beat([
        { time: '08.13' },
        n('Kamu melangkah ke ambang, satu kaki di lobi dan satu di teras. Di belakangmu ia tidak mengikuti. Kamu menoleh.'),
        { ...n('Bima menunggu di teras, satu tangan di tiang, tidak menoleh. Ia memberimu waktu.'), when: { not: { flag: 'keputusan_ingatan', is: 'simpan' } } },
        { ...n('Bima menunggu di teras, satu tangan di tiang. Ia menoleh sekali, lalu memandang jalan. Ada banyak hal yang belum kamu ceritakan kepadanya, dan ia tidak bertanya.'), when: { flag: 'keputusan_ingatan', is: 'simpan' } },
      ]),
    ),
    ...hampirKeluar('Ia berdiri di tengah lobi, kardigan abu-abu, kunci induk di tangannya, cahaya dari pintu di sisi wajahnya. Lalu semuanya berhenti. Angin di pintu, napas adikmu, jam dinding. Hotel itu sendiri berhenti. Tidak ada bunyi apa pun, dan hanya ada ia, sangat dekat, menatapmu.', {
      suara: 'ending_maya_rahasia',
      narasiSuara: 'Ia membuka mulut, dan yang keluar adalah suara Bu Ratna yang sudah kamu dengar sepanjang malam, tetapi sekarang kamu tahu siapa pemilik sebenarnya: "Sekarang kamu tahu."',
    }),
  ];
}

// ---------------------------------------------------------------------------------------------
// Empat keputusan, per jalur
// ---------------------------------------------------------------------------------------------
const REAKSI_TOLAK = '"Baik," kata Bu Ratna. Ia menurunkan tangan yang memegang kunci induk sepelan ia mengangkatnya, tanpa marah dan tanpa terkejut.';

function selamatkanNaikBeats() {
  return [
    beat([{ time: '07.53' }, n(`${REAKSI_TOLAK} "Kalau begitu pintu itu bukan pintu saya lagi, Bu. Ibu tahu siapa lagi yang mungkin membukanya."`)]),
    beat(
      n('Bima sudah berdiri sebelum kamu memanggilnya, satu tangan di sandaran sofa dan satu lagi di tali kunci di lehernya. "Kita tidak menunggu apa pun yang ia tawarkan," katanya pelan. "Kita menunggu yang datang dari luar."'),
    ),
    ...menungguDiPintu(true),
    ...pintuLuar(),
  ];
}

function selamatkanRekamanBeats() {
  return [
    beat(n(`${REAKSI_TOLAK} "Kalau begitu palka itu bukan urusan saya lagi, Bu. Kuncinya ada pada Pak Hadi, di tangga servis. Ibu boleh memintanya langsung. Sebelum pukul delapan, kalau Ibu mau."`)),
    ...bimaDariPalka([n('Kamu berlari. Kamu tidak ingat menaiki separuh tangga servis itu.')]),
    ...menungguDiPintu(false),
    ...pintuLuar(),
  ];
}

function sebarNaikBeats() {
  return [
    beat([
      { time: '07.53' },
      n('"Jalur tiga ada di arsip bawah, Bu, dan hanya bisa dipakai dari bawah," kata Bu Ratna, seolah menjawab pertanyaan tentang kamar mandi. "Saya tidak akan menghalangi Ibu. Saya tidak pernah menghalangi apa pun yang tidak bisa saya hentikan."'),
    ]),
    beat(
      n('Bima tetap di sofa. Ia memegang pergelangan tanganmu sebentar, lalu melepasnya. "Pergi," katanya. "Aku tidak ke mana-mana. Sudah cukup lama aku berada di tempat yang bukan pilihanku. Kali ini aku memilih duduk di sini."'),
    ),
    ...modemBeats(),
    beat([
      { goto: 'lobi' },
      n('Kamu naik. Bima masih di sofa, tegak, matanya terbuka. "Sudah?" "Sudah." "Berapa lama?" "Tiga belas menit." Ia tidak tertawa. Ia berdiri, dan kalian pergi ke pintu kaca itu bersama. Bu Ratna di meja resepsionis tidak mengangkat kepalanya.'),
    ]),
    ...pintuLuar(),
  ];
}

function sebarRekamanBeats() {
  return [
    beat([
      { time: '07.53' },
      n('"Jalur tiga ada di arsip bawah, Bu, dan hanya bisa dipakai dari bawah," kata Bu Ratna. "Saya tidak akan menghalangi Ibu. Tetapi Ibu harus tahu: sel itu dikosongkan pukul delapan, dan Prosedur tidak menunggu siapa pun."'),
    ]),
    beat(
      n('Kamu tahu siapa yang memegang kunci palka, dan kamu tahu apa arti pukul delapan. Kamu memilih jalur tiga lebih dulu. Kamu mengatakan pada dirimu bahwa kamu akan kembali sebelum jam itu, dan kamu tidak yakin kamu percaya.', 'pikiran'),
    ),
    ...modemBeats(),
    beat([
      { goto: 'ruang_rekam' },
      { time: '08.09' },
      n('Kamu berlari naik ke ruang rekam dengan napas habis. Palka baja itu masih terkunci di kaitnya. Kamu berlutut dan menempelkan telinga ke celah. "Bim?" Tidak ada jawaban, tidak ada tiga ketukan, tidak ada napas. Hanya dingin, dan di kedalaman poros itu, sangat jauh, bunyi besi yang diseret sekali lalu berhenti.'),
    ]),
    beat(
      n('Kamu memukul palka itu dengan telapak tangan sampai telapakmu mati rasa. Gembok itu tidak peduli. Dari bawah jendela, dari jalan, sirene datang dan melambat. Kamu tidak tahu apakah kamu harus turun menyambut mereka, atau tetap di sini, di atas lubang yang tidak menjawab.'),
    ),
    beat([{ goto: 'lobi' }, n('Kamu turun, karena hanya mereka yang punya kunci, dan karena tidak ada jalan lain yang tersisa.')]),
    ...pintuLuar(),
  ];
}

// Hapus rekaman: dek di ruang utilitas yang masih bisa menghapus pita.
function hapusAwal() {
  return [
    beat([
      { time: '07.54' },
      n('"Pilihan yang masuk akal, Bu," kata Bu Ratna, dan untuk pertama kali kamu mendengar sesuatu yang mendekati kelegaan di suaranya. "Di ruang utilitas ada dek yang masih bisa menghapus. Kita ke sana."'),
    ]),
  ];
}

function hapusUtilitas() {
  return [
    beat([
      { goto: 'ruang_utilitas' },
      { time: '07.58' },
      n('Ruang utilitas berbau minyak dan debu. Dek perekam di rak masih tersambung ke papan PABX. Bu Ratna berdiri di pintu, tidak masuk, kedua tangan di belakang punggung. "Satu per satu, Bu. Saya akan melihat."'),
    ]),
    beat([
      { audio: 'pita_berputar_mundur' },
      n('Kamu memasukkan kaset pertama. M.W. 1, M.W. 2, M.W. 3 dan 4 yang tidak pernah kamu putar, M.W. 5 dari tasmu atau salinan rusak dari laci, semuanya. Pita berputar dan menghapus dirinya sendiri dengan desis rata yang sama, dan di tiap kaset kamu menunggu sampai pita habis, karena ia memeriksa.', 'suara'),
    ], 6400),
    beat(
      n('Tiga belas menit adalah panjang pita terakhir. Kamu berdiri di sana sampai habis, dan selama itu kamu mengira kamu akan menangis, dan ternyata tidak. Yang terasa hanya telapak tanganmu, yang mengingat bentuk kunci linen yang pernah ia pegang.'),
    ),
    beat([
      { set: 'rekaman_dihapus' },
      { time: '08.13' },
      { ...n('Pukul delapan lewat saat pita terakhir berputar. Tidak ada yang naik lewat poros di bawah ruang rekam. Bu Ratna menahannya, dan kamu tidak bisa tidak mencatat bahwa ia bisa.', 'pikiran'), when: REKAMAN },
      n('Bu Ratna mengangguk satu kali, kecil, seperti petugas yang memeriksa tiket. "Terima kasih, Bu." Ia melangkah mundur dan membukakan jalan. Untuk pertama kali jalan itu terbuka untukmu dan bukan menuju dirimu, dan kamu tidak tahu mana yang lebih buruk.'),
    ]),
  ];
}

const BIMA_BICARA_HAPUS = beat(
  n('"Kamu menghapusnya," kata Bima. Itu bukan pertanyaan. Ia tidak marah, dan itu yang paling sulit ditanggung. "Aku bilang jangan percaya." "Aku percaya padamu," katamu. "Aku hanya tidak punya cara lain." Ia memegang lenganmu erat, dan tidak melepasnya sampai pintu.'),
);

function hapusNaikBeats() {
  return [
    ...hapusAwal(),
    beat(n('Bima menatapmu dari sofa. Wajahnya memuat kalimat yang sama yang tertulis di kertas di sakumu. "Nara," katanya, hanya itu, tanpa nada tuduhan dan tanpa nada izin, lalu ia kembali menatap lantai.')),
    ...hapusUtilitas(),
    beat([{ goto: 'lobi' }, { time: '08.15' }, n('Kamu turun ke lobi. Bima berdiri di ujung tangga, jaket Dimas di bahunya. Ia sudah tahu apa yang kamu lakukan di bawah, dari desis pita yang terdengar sampai ke atas.')]),
    BIMA_BICARA_HAPUS,
    ...pintuRatna(),
  ];
}

function hapusRekamanBeats() {
  return [
    ...hapusAwal(),
    ...hapusUtilitas(),
    beat([
      { goto: 'ruang_rekam' },
      { time: '08.15' },
      n('Pak Hadi sudah menunggu di ruang rekam waktu kalian sampai, dipanggil entah lewat apa. Ia menatap Bu Ratna. Bu Ratna mengangguk. Ia membuka gembok palka tanpa bicara dan mengangkat tutupnya, dan Bima naik dari bawah, pucat, dengan satu tangan yang masih mencari pegangan.'),
    ]),
    BIMA_BICARA_HAPUS,
    beat([{ goto: 'lobi' }, { time: '08.18' }, n('Kalian turun ke lobi bertiga. Pak Hadi tidak ikut. Ia tinggal di ruang rekam, menatap lubang palka yang sudah kosong.')]),
    ...pintuRatna(),
  ];
}

// Ungkap masa lalu. Awal yang sama untuk Ending Rahasia dan untuk yang gagal.
function ungkapAwal(naik) {
  return [
    beat([
      { time: '07.53' },
      n('"Saya yang membuka pintu itu, Bu," katamu. "Dua puluh dua tahun lalu, di lantai tiga, untuk orang yang saya percaya. Saya tahu itu sekarang. Sekarang giliran Ibu menjelaskan siapa Ibu."'),
      ...(naik
        ? [
            { set: 'bima_tahu_masa_lalu', when: { flag: 'keputusan_ingatan', is: 'simpan' } },
            { ...n('Di sofa, Bima mendengarnya. Ia tidak menyela, dan ia tidak bergerak.'), when: { not: { flag: 'keputusan_ingatan', is: 'simpan' } } },
            { ...n('Di sofa, Bima mendengarnya. Kamu belum pernah mengatakannya kepadanya, dan sekarang ia mengetahuinya dengan cara yang tidak kamu pilih. Ia tidak menyela.'), when: { flag: 'keputusan_ingatan', is: 'simpan' } },
          ]
        : []),
    ]),
  ];
}

function ungkapGagalBeats(naik) {
  return [
    ...ungkapAwal(naik),
    beat(
      n('Kamu menaruh apa yang kamu punya tentangnya di meja resepsionis, satu demi satu, sambil menyebut mana yang sudah kamu pastikan dan mana yang belum. Bu Ratna melihat semuanya. Ia tidak menyentuh satu pun. "Itu dugaan, Bu," katanya, tidak keras dan tidak kejam. "Belum ada yang berdiri sendiri. Silakan bawa ke polisi. Saya akan menjawab semua pertanyaan mereka. Tetapi mereka akan menanyakan sumbernya, dan Ibu tahu jawabannya belum cukup."'),
    ),
    beat(
      n('Kamu tidak berhasil membuatnya mengatakan apa pun yang tidak ia putuskan sendiri. Tetapi kamu sudah mengatakan satu hal yang selama dua puluh dua tahun tidak pernah dikatakan siapa pun di hotel ini: siapa yang membuka pintu itu, dan bahwa kamu tidak berhenti mengingatnya. Itu akan ikut ke mana pun kamu bersaksi.'),
    ),
    beat(n('Kamu tidak menunggu jawabannya. "Kalau begitu saya akan bicara kepada orang yang akan bertanya," katamu.')),
    ...(naik ? sebarNaikBeats() : sebarRekamanBeats()),
  ];
}

function ungkapRahasiaBeats(naik) {
  const konfirmasi = [
    beat(
      n('Kamu menaruh kelimanya di meja resepsionis, satu demi satu, seperti menaruh kartu: huruf g berekor panjang di bloknotnya, sama dengan buku catatan Maya. Garis tipis dari pelipis sampai rahang, yang tidak ada di foto kartu pegawainya tahun 2003. Buku besar Pak Arya: pemakaman "Ratna" Maret 2004, gaji "Ratna" sejak Mei, dengan tanda terima bertulisan tangan yang sama. Suaranya di kaset sapaan malam, senada dengan Maya di pita terakhir. Dan seorang tukang kebun yang memanggilnya "Nona".'),
    ),
    beat(
      n('Bu Ratna melihat kelimanya, lama. Lalu ia melakukan sesuatu yang tidak pernah kamu lihat ia lakukan sepanjang malam: ia duduk, di kursi resepsionis yang selama ini kosong, dan meletakkan kunci induk di meja di depannya, pelan, seperti meletakkan sesuatu yang berat yang sudah terlalu lama ia bawa.'),
    ),
    beat(
      n('"Dua puluh dua tahun tidak ada yang menghitung selengkap itu," katanya. Suaranya sama, tetapi untuk pertama kalinya ia tidak memanggilmu Ibu. "Kamu menghitung lebih baik daripada semua polisi yang pernah dibayar ayahku."'),
    ),
    beat(
      n('"Namaku Maya Wijayakusuma. Perempuan yang meninggal di tangga servis malam itu Ratna. Ratna yang asli, resepsionis, yang menelepon polisi dan diputus. Ia naik sesudahnya, melihat wajahku robek dan ayahku mematung di lorong, lalu menukar mantelnya dengan mantelku dan turun lewat tangga servis di depan orang-orang yang mencariku. Mereka mengira ia aku."'),
    ),
    beat(
      n('"Ayahku tidak bisa membunuh anaknya dua kali. Kamu mendengarnya di pita itu: ia memanggil namaku dan aku menjawab, dan sesudah itu ia tidak bisa lagi. Ia membayar perawat Sulastri menjahit wajahku, membayar pemakaman perempuan yang mati memakai mantelku, dan sejak Mei aku menerima gaji atas nama Ratna. Ia menyimpanku di bawah matanya, di balik nama orang mati. Aku menerimanya, supaya mikrofon di dinding terus merekam."'),
    ),
    beat(
      n('Sisanya ia katakan tanpa membela diri. Tujuh orang naik ke Kamar 307 selama ayahnya masih hidup, dan ia tahu tiap nama sebelum mereka check-in. "Aku bisa memperingatkan sebagian dari mereka. Aku tidak melakukannya, karena resepsionis yang memperingatkan tamu akan hilang lebih dulu, dan sesudah itu tidak ada lagi yang merekam. Satu hal saja yang kujaga sampai habis: tidak ada lagi anak di hotel ini. Tidak ada anak pegawai di paviliun, tidak ada anak yang disuruh membuka pintu, tidak ada yang tumbuh di bawah mata ayahku seperti aku, dan seperti kamu." Ia diam sebentar. "Ada yang menyebutku penjaga. Kamu boleh memakai kata yang lebih jujur."'),
    ),
    beat(
      n('"Pesan untuk Bima itu aku yang mengirimnya, dengan nomor lamamu. Aku butuh satu orang yang ada di lorong malam itu untuk membenarkan kaset terakhir, dan hanya adikmu yang bisa membawamu pulang. Aku memakainya sebagai umpan, dan aku tahu ia akan dibawa turun. Pak Hadi menukar tehnya sendiri. Aku tidak menyuruhnya, dan aku tidak menghentikannya." Ia menatap kunci di mejanya. "Adikmu menulis yang benar. Aku bukan yang menyelamatkan."'),
    ),
    beat(
      [
        n('Beberapa hal kamu tanyakan, dan ia menjawab tiap hal dengan satu atau dua kalimat. "Buku catatan kakek Dimas benar: Ratna turun memakai mantelku. Yang keliru semua orang sesudahnya, yang mengira perempuan di dasar tangga itu aku." "Jalur empat yang memutus panggilan pukul tiga memang kantor Pemilik. Kantor ayahku." "Laporan polisi 2004 dan berita acara 1998 dibuat orang ayahku. Aku membiarkannya di rak, karena orang yang tidak mencari akan percaya pada kertas." "Perintah tertulis untuk gembok baru itu Prosedur 03.13. Ayahku menulisnya sebelum ia meninggal, dan sejak itu hanya aku yang memegangnya." "Label di kaset yang terhapus itu bukan tulisanku. Soal itu aku tidak berbohong."'),
        { ...n('Kaset M.W. 5 yang asli ada di brankasnya sejak kamu menyerahkannya. "Ambil," katanya. "Itu bukan milikku."'), when: SERAHKAN },
      ],
      7600,
    ),
  ];
  const bima = naik
    ? [beat(n('"Bawa adikmu keluar," katanya. "Ia sudah terlalu lama menunggu di sofa yang bukan miliknya."'))]
    : bimaDariPalka([n('"Kunci palka ada pada Pak Hadi, di tangga servis," katanya. "Prosedur tidak akan menyentuh adikmu, aku menahannya sejak kamu menyebut kalimat pertamamu. Ambil dia. Aku tidak akan menahannya satu menit pun lagi." Kamu pergi tanpa menoleh, dan tidak ia hentikan.')], ['08.01', '08.04', '08.07']);
  const penutup = [
    beat(
      n('"Bawa semuanya keluar," katanya, ketika kamu kembali. "Kaset, buku besar, catatanmu. Jaringan ayahku hidup sebagai kertas di rak dan sebagai Prosedur di kepalaku, dan aku sudah lelah menjadi satu-satunya orang yang bisa menghentikannya." Ia berdiri. "Satu hal. Hotel ini harus tetap dijaga, supaya tidak ada anak lain yang disuruh membuka pintunya. Aku tidak akan ke mana-mana."'),
    ),
  ];
  return [...ungkapAwal(naik), ...konfirmasi, ...bima, ...penutup, ...pintuMaya()];
}

export const keputusanDialogues = {
  ratna_keputusan: ratnaKeputusan,
};

export const keputusanSequences = (() => {
  const out = {
    akhir_pembuka: {
      id: 'akhir_pembuka',
      steps: [
        {
          at: 0,
          do: [
            { set: 'akhir_dimulai' },
            { time: '07.52' },
            { goto: 'lobi', when: { not: { room: 'lobi' } } },
            { note: 'note_ratna_menunggu' },
            n('Pukul 07.52. Kamu turun ke lobi, dan lobi sudah tidak sendirian.'),
          ],
        },
        {
          at: 3000,
          do: [
            n('Hujan sudah berhenti sejak lama, dan di balik kaca pintu depan langit berwarna kertas. Lampu meja resepsionis menyala lagi, satu-satunya. Di depannya berdiri Bu Ratna, dalam kardigan abu-abu, tangan kanannya menggenggam gantungan kunci yang lebih besar daripada yang selama ini tergantung di sabuknya.'),
          ],
        },
        {
          at: 8000,
          do: [n('Itu kunci induk. Ia tidak mengangkatnya untuk memamerkan apa pun. Ia hanya memegangnya, seperti orang yang tahu bahwa semua yang ada di lobi ini sudah diatur sampai kamu datang.', 'pikiran')],
        },
        { at: 11500, do: [{ say: 'ratna_keputusan' }] },
      ],
    },
  };
  const daftar = {
    akhir_selamatkan_naik: selamatkanNaikBeats(),
    akhir_selamatkan_rekaman: selamatkanRekamanBeats(),
    akhir_sebar_naik: sebarNaikBeats(),
    akhir_sebar_rekaman: sebarRekamanBeats(),
    akhir_hapus_naik: hapusNaikBeats(),
    akhir_hapus_rekaman: hapusRekamanBeats(),
    akhir_ungkap_rahasia_naik: ungkapRahasiaBeats(true),
    akhir_ungkap_rahasia_rekaman: ungkapRahasiaBeats(false),
    akhir_ungkap_gagal_naik: ungkapGagalBeats(true),
    akhir_ungkap_gagal_rekaman: ungkapGagalBeats(false),
  };
  for (const [id, beats] of Object.entries(daftar)) out[id] = rakit(id, beats);
  return out;
})();
