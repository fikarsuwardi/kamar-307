/*
 * Dialog Bab 5. Bentuk data: lihat src/core/dialogue.js.
 *
 * ratna_buka_pintu  Bu Ratna di pintu besi ke bawah (jalur `keputusan_percaya = ratna`, flag `ratna_beri_akses`): ia membuka
 *                   gembok baru dengan kunci induknya, ikut turun, dan menunggu di lorong. Ia tidak menyebut siapa yang
 *                   memerintahkan gembok itu (keputusan 3: hanya petunjuk).
 * hadi_bab5         Pak Hadi di tangga servis. Tidak menjawab keputusan 2 (siapa dia bagi Nara kecil) dan tidak menyebut
 *                   siapa yang menukar teh (keputusan 5): hanya cemas dan tidak banyak bicara.
 * dimas_bab5        Dimas di meja resepsi. Membuka twist opsional 2 (kakeknya Wiryo bukan hanya korban, ia kurir kecil
 *                   jaringan yang ingin keluar), dengan nada berbeda menurut `keputusan_percaya` (terbuka bila percaya
 *                   Dimas, dingin bila percaya Bu Ratna).
 * bima_bab5         Bima di sel ketujuh. Menolak menjelaskan mengapa ia ada di hotel, mengucapkan "Aku datang karena kamu
 *                   yang memintaku.", menunjukkan pesan di ponselnya, dan memuat keputusan `keputusan_bima`. Pesan
 *                   terakhir Bima ("Jangan percaya yang mengaku menyelamatkanmu.") disimpan untuk Bab 6.
 * bima_lobi         Bima di lobi (jalur `bawa_naik`): tetap tidak menjelaskan, menahan kunci laci sampai mereka di luar.
 * ratna_bawah       Bu Ratna di lorong bawah (jalur ratna): satu petunjuk halus tentang twist opsional 1 (ia pernah
 *                   berlari menuruni tangga ini, dan terlambat). Tidak menyebut siapa pun sebagai pelaku.
 *
 * Yang sengaja tidak dijawab (keputusan 1, 2, 3, 8, 13 di docs/story-bible.md): siapa pembunuh Maya, siapa yang dipercaya
 * Nara kecil, siapa pengirim pesan palsu, siapa penyunting kaset, suara Nara dewasa atau kecil.
 */

const jalurRatna = { flag: 'keputusan_percaya', is: 'ratna' };
const jalurDimas = { flag: 'keputusan_percaya', is: 'dimas' };

export const ratnaBukaPintu = {
  id: 'ratna_buka_pintu',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Bu Ratna berdiri di anak tangga terbawah dengan kardigan abu-abunya, satu tangan di sabuk tempat kunci-kunci tergantung. Ia menatap pintu besi itu seperti menatap orang yang sudah lama tidak ia ajak bicara.',
          when: { not: { flag: 'gembok_baru_terbuka' } },
        },
        {
          who: 'ratna',
          text: 'Kunci induk ini hanya membuka gembok yang baru, Bu. Gembok tua di badan pintu itu bukan kunci saya.',
          when: { not: { flag: 'gembok_tua_terbuka' } },
        },
        {
          who: 'ratna',
          text: 'Gembok tua sudah terbuka. Tinggal yang ini.',
          when: { all: [{ flag: 'gembok_tua_terbuka' }, { not: { flag: 'gembok_baru_terbuka' } }] },
        },
        {
          who: 'ratna',
          text: 'Gembok baru sudah terbuka, Bu. Tinggal Ibu yang menarik pintunya.',
          when: { flag: 'gembok_baru_terbuka' },
        },
        {
          who: 'narator',
          text: 'Isi tas kainmu masih di brankas Bu Ratna. Ia tidak menyebutnya, dan kamu tidak bertanya.',
          when: { flag: 'keputusan_salinan', is: 'serahkan' },
        },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        {
          id: 'buka',
          text: 'Bu Ratna, tolong buka gembok barunya.',
          when: { not: { flag: 'gembok_baru_terbuka' } },
          goto: 'buka',
        },
        { id: 'kenapa', text: 'Mengapa gembok baru itu dipasang?', goto: 'kenapa', once: true },
        { id: 'ikut', text: 'Ibu akan ikut turun?', goto: 'ikut', once: true },
        { id: 'selesai', text: 'Nanti saja.', goto: 'selesai' },
      ],
    },
    buka: {
      effects: [{ audio: 'gembok_terbuka_klik' }, { set: 'gembok_baru_terbuka' }, { set: 'ratna_ikut' }, { note: 'note_dua_gembok' }],
      lines: [
        {
          who: 'narator',
          text: 'Kunci induk itu masuk tanpa ditekan. Bu Ratna memutarnya setengah putaran, dan gembok mengilap itu membuka mulutnya dengan satu klik berat. Rantainya tergelincir turun dan berdenting di lantai beton.',
        },
        { who: 'ratna', text: 'Saya ikut sampai kaki tangga di bawah, Bu. Saya tidak akan masuk ke ruangan mana pun. Tetapi saya akan di sana kalau Ibu perlu.' },
      ],
      end: true,
    },
    kenapa: {
      lines: [
        { who: 'ratna', text: 'Saya memasangnya dua minggu lalu, Bu. Atas perintah tertulis yang saya pegang sejak Pak Arya masih ada.' },
        { who: 'ratna', text: 'Saya tidak pernah menanyakan alasannya. Sampai malam ini.' },
        { who: 'narator', text: 'Ia tidak menyebut siapa yang menandatangani perintah itu, dan kamu tidak yakin ia ingat.' },
      ],
      next: 'tanya',
    },
    ikut: {
      lines: [
        { who: 'ratna', text: 'Ibu pasti ingin turun sendiri. Tetapi saya yang memegang kunci induk, dan saya yang akan ditanya bila ada yang hilang.' },
        { who: 'ratna', text: 'Saya hanya akan menunggu di lorong. Ibu tidak perlu mengajak saya bicara.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'ratna', text: 'Saya di sini, Bu.' }],
      end: true,
    },
  },
};

export const hadiBab5 = {
  id: 'hadi_bab5',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Pak Hadi masih menyapu tangga yang bersih. Sapunya berhenti waktu kamu mendekat, dan kali ini tidak bergerak lagi.',
        },
        { who: 'hadi', text: 'Lampu lobi mati, Bu. Pintu depan juga. Saya sudah dengar.', when: { not: { flag: 'bima_ditemukan' } } },
        { who: 'hadi', text: 'Ibu sudah turun.', when: { flag: 'bima_ditemukan' } },
        { who: 'hadi', text: 'Soal kunci tadi, Bu. Saya masih belum bisa menjawabnya lebih dari yang sudah saya katakan.', when: { all: [{ flag: 'hadi_ditanya_kunci' }, { not: { flag: 'bima_ditemukan' } }] } },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'pintu', text: 'Pintu bawah itu ada dua gembok.', goto: 'pintu', once: true, when: { not: { flag: 'bima_ditemukan' } } },
        {
          id: 'kunci',
          text: 'Saya menemukan kunci tua berbenang merah itu, Pak.',
          goto: 'kunci',
          once: true,
          when: { all: [{ has: 'ev_kunci_cadangan_bima' }, { not: { flag: 'bima_ditemukan' } }, { not: { flag: 'hadi_ditanya_kunci' } }] },
        },
        {
          id: 'adik',
          text: 'Adik saya ada di bawah, Pak. Dia hidup.',
          goto: 'adik',
          once: true,
          when: { flag: 'bima_ditemukan' },
        },
        { id: 'selesai', text: 'Tidak apa-apa, Pak.', goto: 'selesai' },
      ],
    },
    pintu: {
      lines: [
        { who: 'hadi', text: 'Yang tua kuncinya sudah lama tidak ada di tangan siapa pun yang mau bicara. Yang baru dipasang orang lain, Bu. Saya tidak pernah diberi kuncinya.' },
        { who: 'hadi', text: 'Di bawah dingin. Lantainya licin. Kalau Ibu turun, jangan terburu-buru.' },
      ],
      next: 'tanya',
    },
    kunci: {
      effects: [{ set: 'hadi_ditanya_kunci' }],
      lines: [
        { who: 'narator', text: 'Ia memejamkan mata sebentar, seperti orang yang baru diberi tahu ia boleh berhenti menahan napas.' },
        { who: 'hadi', text: 'Itu kunci pintu bawah, Bu. Berarti masih ada yang ingat di mana menyimpannya.' },
      ],
      next: 'tanya',
    },
    adik: {
      lines: [
        { who: 'narator', text: 'Sapu itu jatuh pelan ke anak tangga. Ia tidak memungutnya.' },
        { who: 'hadi', text: 'Alhamdulillah.' },
        { who: 'hadi', text: 'Kalau dia bisa berjalan, bawa naik, Bu. Tangga ini licin. Pegangan sebelah kiri yang kuat.' },
        { who: 'narator', text: 'Ia tidak bertanya apa pun lagi, dan kamu tidak tahu mengapa ia tidak bertanya.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'hadi', text: 'Hati-hati, Bu.' }],
      end: true,
    },
  },
};

export const dimasBab5 = {
  id: 'dimas_bab5',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Dimas duduk di balik meja yang gelap, tangannya di atas register yang tidak bisa ia baca tanpa lampu. Ia tidak mengangkat kepala.',
        },
        { who: 'dimas', text: 'Kunci yang saya beri itu bukan punya saya, Bu. Punya Kakek. Ia menyalinnya sebelum ia berhenti pulang.', when: jalurDimas },
        { who: 'dimas', text: 'Ibu sudah memilih. Sekarang pintu depan terkunci dan lampu mati. Itu bukan salah saya.', when: jalurRatna },
        {
          who: 'dimas',
          text: 'Ibu pernah menekan saya di malam pertama, dan saya masih ingat. Tetapi malam ini kita menghadap pintu yang sama.',
          when: { all: [jalurDimas, { flag: 'keputusan_dimas', is: 'ancam' }] },
        },
        {
          who: 'dimas',
          text: 'Dulu Ibu sabar pada saya, dan saya ingat itu. Rasanya sulit menyalahkan Ibu karena memilih jalan lain.',
          when: { all: [jalurRatna, { flag: 'keputusan_dimas', is: 'sabar' }] },
        },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        {
          id: 'barang',
          text: 'Barang apa yang kakekmu antar ke bawah?',
          goto: 'barang',
          once: true,
          when: jalurDimas,
        },
        {
          id: 'buku',
          text: 'Dimas, kakekmu tercatat di buku besar Pak Arya. Sebagai kurir kecil.',
          goto: 'buku_terbuka',
          once: true,
          when: { all: [{ flag: 'tahu_kusnadi_kurir' }, jalurDimas] },
        },
        {
          id: 'buku_dingin',
          text: 'Aku harus memberi tahu satu hal tentang kakekmu.',
          goto: 'buku_dingin',
          once: true,
          when: { all: [{ flag: 'tahu_kusnadi_kurir' }, jalurRatna] },
        },
        { id: 'selesai', text: 'Tidak apa-apa.', goto: 'selesai' },
      ],
    },
    barang: {
      lines: [
        { who: 'dimas', text: 'Saya tidak pernah bertanya, Bu. Waktu kecil saya kira barang hotel. Handuk. Sabun.' },
        { who: 'dimas', text: 'Sekarang saya tidak yakin saya mau jawabannya.' },
      ],
      next: 'tanya',
    },
    buku_terbuka: {
      lines: [
        { who: 'narator', text: 'Dimas diam sangat lama. Lampu meja yang padam tidak memberi apa pun di wajahnya untuk dibaca.' },
        { who: 'dimas', text: 'Saya tahu. Atau saya takut tahu. Kakek tidak pernah bilang mengapa ia bisa menyalin kunci itu.' },
        { who: 'nara', text: 'Menurut buku itu ia ingin keluar. Dan tidak diizinkan.' },
        { who: 'dimas', text: 'Jadi ia bukan hanya korban.' },
        { who: 'nara', text: 'Ia korban yang juga ikut. Dua-duanya benar.' },
        { who: 'dimas', text: 'Saya akan tetap duduk di meja ini tiap malam, Bu. Kakek tidak lari pada akhirnya. Saya juga tidak akan.' },
      ],
      next: 'tanya',
    },
    buku_dingin: {
      lines: [
        { who: 'dimas', text: 'Ibu mempercayai dia, bukan saya. Sekarang Ibu mau bicara soal Kakek?' },
        { who: 'nara', text: 'Buku besar Pak Arya mencatatnya sebagai kurir kecil jaringan. Ia ingin keluar, dan tidak diizinkan.' },
        { who: 'narator', text: 'Dimas tidak bergerak. Hanya jarinya yang menutup di atas tepi register.' },
        { who: 'dimas', text: 'Terima kasih sudah bilang. Saya tidak akan berterima kasih untuk hal lain.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'dimas', text: 'Kalau Ibu perlu apa-apa dari meja ini, saya ada.' }],
      end: true,
    },
  },
};

export const bimaBab5 = {
  id: 'bima_bab5',
  start: 'awal',
  nodes: {
    awal: {
      effects: [{ set: 'bima_dilihat' }, { set: 'bima_bicara_awal' }],
      lines: [
        {
          who: 'narator',
          text: 'Bima duduk di tepi ranjang lipat dengan kedua tangan di antara lutut. Lebih kurus. Kemejanya kusut, pipinya kelabu seperti orang yang terlalu lama tidak melihat cahaya sungguhan. Ia mengangkat kepala bukan karena terkejut, tetapi karena sudah mengenali langkahmu.',
          when: { not: { flag: 'bima_bicara_awal' } },
        },
        { who: 'bima', text: 'Nara.', when: { not: { flag: 'bima_bicara_awal' } } },
        { who: 'nara', text: 'Bima. Kamu hidup.', when: { not: { flag: 'bima_bicara_awal' } } },
        { who: 'bima', text: 'Kamu tidak seharusnya ada di sini.', when: { not: { flag: 'bima_bicara_awal' } } },
        {
          who: 'narator',
          text: 'Dari lorong, langkah Bu Ratna berhenti di dekat ambang. Bima menatap ke arah itu lebih lama dari yang wajar, lalu menurunkan suaranya sampai hampir tidak terdengar.',
          when: { all: [{ flag: 'ratna_ikut' }, { not: { flag: 'bima_bicara_awal' } }] },
        },
        { who: 'bima', text: 'Sudah?', when: { all: [{ flag: 'bima_bicara_awal' }, { not: { flag: 'keputusan_bima' } }] } },
        {
          who: 'bima',
          text: 'Laci kelima, Nara. Pergilah sekarang, lalu kembali.',
          when: { flag: 'keputusan_bima', is: 'cari_rekaman' },
        },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'kenapa', text: 'Kenapa kamu ada di hotel ini, Bima?', goto: 'kenapa', once: true },
        { id: 'ponsel', text: 'Tunjukkan pesan itu.', goto: 'ponsel', once: true, when: { flag: 'pesan_disebut' } },
        { id: 'teh', text: 'Apa yang terjadi malam kamu check-in? Tehnya.', goto: 'teh', once: true },
        { id: 'jam', text: 'Aku menemukan jam tanganmu di kolong ranjang Kamar 307.', goto: 'jam', once: true, when: { has: 'ev_jam_bima' } },
        {
          id: 'kunci',
          text: 'Kunci cadangan di kotak sekering ruang utilitas. Kamu yang menaruhnya?',
          goto: 'kunci',
          once: true,
          when: { has: 'ev_kunci_cadangan_bima' },
        },
        {
          id: 'rekaman',
          text: 'Ada apa lagi di bawah sini selain kamu?',
          goto: 'rekaman',
          once: true,
          when: { flag: 'bima_bicara' },
        },
        {
          id: 'putuskan',
          text: 'Aku harus memutuskan sekarang.',
          goto: 'putuskan',
          when: { all: [{ flag: 'rekaman_disebut' }, { flag: 'bima_bicara' }, { flag: 'teh_diceritakan' }, { not: { flag: 'keputusan_bima' } }] },
        },
        { id: 'selesai', text: 'Aku akan kembali sebentar.', goto: 'selesai' },
      ],
    },
    kenapa: {
      lines: [
        { who: 'bima', text: 'Jangan tanya itu dulu.' },
        { who: 'nara', text: 'Bima.' },
        { who: 'bima', text: 'Belum, Nara. Kalau kita sudah di atas. Kalau pintu depan itu terbuka. Aku akan bilang semuanya, aku janji.' },
        { who: 'narator', text: 'Ia menolak menatapmu waktu mengatakannya. Itu cara Bima menyembunyikan sesuatu sejak kecil: bukan dengan berbohong, tetapi dengan berhenti menjawab.' },
        { who: 'bima', text: 'Yang bisa kukatakan hanya satu hal. Aku datang karena kamu yang memintaku.' },
        { who: 'nara', text: 'Aku tidak pernah memintamu.' },
        { who: 'bima', text: 'Pesannya ada di ponselku.' },
      ],
      effects: [{ set: 'pesan_disebut' }],
      next: 'tanya',
    },
    ponsel: {
      effects: [{ evidence: 'ev_pesan_bima' }, { evidence: 'ev_riwayat_nara' }, { note: 'note_pesan_bukan_nara' }, { set: 'bima_bicara' }],
      lines: [
        {
          who: 'narator',
          text: 'Bima menarik sebuah ponsel dari bawah bantal. Layarnya retak, dan ia menyalakannya seperti orang yang menghitung uang terakhir: sepuluh detik sehari, tidak lebih, supaya baterainya cukup untuk esok.',
        },
        {
          who: 'narator',
          text: 'Satu pesan, dari kontak bernama "Nara (lama)". Nomor yang kamu putus dua tahun lalu. Isinya memintanya datang, mengambil Kamar 307, jangan bilang siapa-siapa. Ditutup dengan satu huruf: N.',
        },
        { who: 'narator', text: 'Sebentar, kamu ragu pada dirimu sendiri. Tiga belas menit yang hilang, dua tahun yang buram. Lalu kamu membuka riwayat ponselmu sendiri di bawah lampu sel, dan keraguan itu punya sesuatu untuk dipegang.', when: { flag: 'nara_goyah' } },
        { who: 'narator', text: 'Kamu membuka riwayat ponselmu sendiri di bawah lampu sel. Tidak ada pesan ke Bima. Tidak ada satu pun, sejak nomor lama itu kamu putus. Hanya empat belas panggilan keluar setelah tanggal 9, tidak satu pun dijawab.', when: { not: { flag: 'nara_goyah' } } },
        { who: 'nara', text: 'Aku tidak menulis ini. Nomor ini sudah mati dua tahun.' },
        { who: 'bima', text: 'Nomornya nomormu yang dulu. N. di akhir. Cara kalimatnya berhenti, seperti kamu.' },
        { who: 'nara', text: 'Kamu percaya begitu saja?' },
        { who: 'bima', text: 'Tidak sepenuhnya.' },
        { who: 'narator', text: 'Ia menatap lantai. Kamu mengenali jenis diam itu: Bima berhenti tepat di tempat jawabannya akan mulai.' },
        { who: 'nara', text: 'Seseorang menulisnya atas namaku. Seseorang yang tahu nomorku yang dulu, dan tahu kamu akan datang.' },
        { who: 'bima', text: 'Aku akan menjelaskan sisanya di atas, Nara. Bukan di sini.' },
      ],
      next: 'tanya',
    },
    teh: {
      effects: [{ evidence: 'ev_kesaksian_bima' }, { note: 'note_teh_biasa' }, { set: 'teh_diceritakan' }],
      lines: [
        {
          who: 'narator',
          text: 'Bima bercerita pelan, tidak menatapmu di bagian-bagian tertentu. Ia bicara dengan suara orang yang sudah menyusun ceritanya berkali-kali supaya tidak keliru kalau suatu hari ada yang bertanya.',
        },
        { who: 'bima', text: 'Aku check-in pukul sembilan lewat sepuluh. Tehnya diantar ke kamar. Rasanya biasa. Aku sudah siap jatuh tertidur, dan tidak.' },
        { who: 'nara', text: 'Kamu tidak pingsan.' },
        { who: 'bima', text: 'Tidak. Pukul tiga lewat, sesuatu bergeser di dinding. Dua orang masuk. Aku pura-pura tidur. Satu dari mereka menahan kepalaku waktu aku dibawa turun, supaya tidak terbentur anak tangga.' },
        { who: 'nara', text: 'Siapa mereka?' },
        { who: 'bima', text: 'Aku tidak pernah melihat wajahnya. Sejak itu, tiap pagi, seseorang meninggalkan makanan di nampan. Selalu hangat. Ia tidak pernah bicara.' },
        { who: 'narator', text: 'Ia menurunkan suaranya lagi, sampai kamu harus mencondongkan badan. Ia tidak mau suaranya terbawa sampai ke lorong.', when: { flag: 'ratna_ikut' } },
        { who: 'narator', text: 'Seseorang menjaganya tetap hidup dua minggu. Kamu belum tahu mengapa, dan belum tahu apakah itu kebaikan atau perhitungan.' },
      ],
      next: 'tanya',
    },
    jam: {
      lines: [
        { who: 'bima', text: 'Berhenti jam berapa?' },
        { who: 'nara', text: 'Tiga lewat tiga belas.' },
        { who: 'bima', text: 'Simpan saja. Aku tidak butuh jam di sini. Aku butuh yang di atas sana.' },
      ],
      next: 'tanya',
    },
    kunci: {
      lines: [
        { who: 'bima', text: 'Itu kunciku. Aku menaruhnya malam itu, sebelum aku masuk kamar. Aku tidak mau menyimpannya di saku.' },
        { who: 'nara', text: 'Kamu tahu kunci itu akan dibutuhkan.' },
        { who: 'bima', text: 'Aku tahu pintu mana yang akan dikunci. Jangan tanya bagaimana, Nara. Belum.' },
        { who: 'nara', text: 'Siapa yang memberimu kunci itu?' },
        { who: 'bima', text: 'Aku sudah berjanji tidak menyebut namanya.' },
      ],
      next: 'tanya',
    },
    rekaman: {
      effects: [{ set: 'rekaman_disebut' }, { note: 'note_kunci_laci' }],
      lines: [
        {
          who: 'bima',
          text: 'Ada ruang arsip di ujung lorong. Di lemari kasetnya, laci kelima, ada sesuatu yang mereka jaga lebih dari aku. Salinan kaset terakhir Maya.',
        },
        { who: 'narator', text: 'Ia mengangkat seutas tali dari balik kerah kemejanya. Di ujungnya, satu kunci kecil.' },
        {
          who: 'bima',
          text: 'Kunci laci itu ada padaku. Kalau aku naik sekarang, mereka tahu kita menemukan lorong ini, dan lemari itu dikosongkan sebelum kamu sempat. Kalau kamu ambil sekarang, kamu mengambilnya sebelum mereka bergerak.',
        },
        { who: 'bima', text: 'Kakiku masih lemah, Nara. Aku tidak akan jauh. Tetapi aku bisa menunggu.' },
        { who: 'narator', text: 'Ia terdengar seperti orang yang sudah memikirkan kalimat itu berulang kali, sendirian, dengan lampu yang tidak pernah dimatikan.' },
      ],
      next: 'tanya',
    },
    putuskan: {
      lines: [
        {
          who: 'narator',
          text: 'Kamu menimbang dua hal yang tidak bisa kamu bawa sekaligus: seseorang yang hidup di depanmu, dan satu suara yang sudah dua puluh dua tahun menunggu di dalam laci.',
        },
      ],
      options: [
        {
          id: 'naik',
          text: 'Kita naik sekarang. Rekaman itu bisa menunggu.',
          effects: [{ set: 'keputusan_bima', to: 'bawa_naik' }, { note: 'note_keputusan_naik' }, { sequence: 'bawa_bima_naik' }],
          end: true,
        },
        {
          id: 'rekaman',
          text: 'Berikan kuncinya. Aku ambil rekaman itu, lalu aku kembali untukmu.',
          effects: [{ set: 'keputusan_bima', to: 'cari_rekaman' }, { set: 'punya_kunci_laci' }, { note: 'note_keputusan_rekaman' }, { sequence: 'bima_beri_kunci' }],
          end: true,
        },
        { id: 'nanti', text: 'Aku belum memutuskan.', goto: 'tanya' },
      ],
    },
    selesai: {
      lines: [{ who: 'bima', text: 'Jangan lama-lama.' }],
      end: true,
    },
  },
};

export const bimaLobi = {
  id: 'bima_lobi',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Bima duduk di sofa lobi yang gelap dengan jaket Dimas di bahunya. Ia memandang pintu depan dengan mata orang yang sudah menghitung berapa langkah ke sana.',
        },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'kenapa', text: 'Sekarang kamu bisa bilang kenapa kamu datang ke hotel ini?', goto: 'kenapa', once: true },
        { id: 'kunci', text: 'Kunci laci kelima itu.', goto: 'kunci', once: true },
        { id: 'selesai', text: 'Istirahatlah.', goto: 'selesai' },
      ],
    },
    kenapa: {
      lines: [
        { who: 'bima', text: 'Belum. Di luar. Kalau pintu itu terbuka, aku akan bilang semuanya.' },
        { who: 'narator', text: 'Ia menggeser jaket di bahunya. Kamu mengenali gerakan itu: ia sedang memutuskan seberapa banyak yang bisa ia berikan tanpa kehilangan seluruhnya.' },
      ],
      next: 'tanya',
    },
    kunci: {
      lines: [
        { who: 'bima', text: 'Tetap di leherku, Nara. Aku tidak mau kamu turun sendirian lagi, ke tempat yang sama, dengan orang-orang yang sama menunggumu.' },
        { who: 'bima', text: 'Kita akan ke sana bersama, kalau memang harus. Bukan sekarang.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'bima', text: 'Aku akan di sini.' }],
      end: true,
    },
  },
};

export const ratnaBawah = {
  id: 'ratna_bawah',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Bu Ratna berdiri tegak di ujung tangga, tidak bersandar pada dinding yang lembap. Ia tidak mendekat ke pintu mana pun di lorong itu.',
        },
        { who: 'ratna', text: 'Saya di sini, Bu.' },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'pernah', text: 'Ibu pernah turun ke sini?', goto: 'pernah', once: true },
        { id: 'tahu', text: 'Ibu tahu ada orang di sel itu?', goto: 'tahu', once: true },
        { id: 'lewat', text: 'Ada yang lewat di lorong ini barusan?', goto: 'lewat', once: true, when: { flag: 'bima_hilang' } },
        { id: 'selesai', text: 'Tidak apa-apa.', goto: 'selesai' },
      ],
    },
    lewat: {
      lines: [
        { who: 'ratna', text: 'Tidak ada, Bu. Saya berdiri di sini sepanjang waktu, dan tidak ada yang lewat.' },
        { who: 'narator', text: 'Kamu percaya, dan itu yang membuatmu gelisah. Orang yang dibawa pergi tidak harus lewat di depan matanya.' },
      ],
      next: 'tanya',
    },
    pernah: {
      lines: [
        { who: 'ratna', text: 'Satu kali, Bu. Dua puluh dua tahun lalu. Saya berlari menuruni tangga ini malam itu, dan pintu di atas belum dikunci.' },
        { who: 'ratna', text: 'Sudah terlambat.' },
        { who: 'narator', text: 'Ia tidak menjelaskan terlambat untuk siapa, dan kamu tidak bertanya.' },
      ],
      next: 'tanya',
    },
    tahu: {
      lines: [
        { who: 'ratna', text: 'Saya tahu gembok itu dipasang untuk menahan seseorang turun, Bu. Saya tidak pernah diberi tahu siapa yang di bawah.' },
        { who: 'narator', text: 'Ia menjawab terlalu cepat, dan terlalu rapi, seperti kalimat yang sudah ia siapkan jauh sebelum kamu bertanya.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'ratna', text: 'Silakan, Bu.' }],
      end: true,
    },
  },
};

export const bab5Dialogues = {
  ratna_buka_pintu: ratnaBukaPintu,
  hadi_bab5: hadiBab5,
  dimas_bab5: dimasBab5,
  bima_bab5: bimaBab5,
  bima_lobi: bimaLobi,
  ratna_bawah: ratnaBawah,
};
