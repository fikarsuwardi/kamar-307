/*
 * Epilog layar ending (Bab 6 Tahap B). Fungsi murni: tidak menyentuh Game, DOM, atau penyimpanan, jadi bisa diuji langsung
 * di Node. Semua teksnya USULAN (keputusan 66 di docs/story-bible.md).
 *
 * buildEpilog({ ending, flags, accusation, suspectName, inti, intiTotal }) -> { paragraphs: [string], summary: [{ label, value }] }
 *   ending       id ending (data/ending.js)
 *   flags        flag permainan (state.flags): keputusan_akhir, keputusan_bima, keputusan_salinan, keputusan_ingatan,
 *                bima_tahu_masa_lalu, bima_curiga, twist3_pembebasan, twist3_tuduhan, m5_banding, ending_lemah, ungkap_gagal
 *   accusation   tuduhan terakhir untuk misteri Maya (casebook.accusations: { suspect, strength, correct }) atau null
 *   suspectName  nama tampilan tersangka itu
 *   inti, intiTotal  jumlah bukti inti Terverifikasi dan jumlah seluruh bukti inti
 *
 * Susunan paragraf: (1) inti ending, (2) akibat bagi Bima, (3) tuduhan terakhir dan akibatnya, (4) bacaan Twist 3.
 * Hanya Ending Rahasia yang boleh menyebut Bu Ratna adalah Maya (dijaga tes). Tidak ada kematian yang digambarkan.
 */
import { ENDING, KEPUTUSAN_LABEL, bimaAman } from './ending.js';

const NAMA_KEKUATAN = { lemah: 'lemah', sedang: 'sedang', kuat: 'kuat', rapuh: 'rapuh' };

// ---------------------------------------------------------------------------------------------
// 1. Inti ending
// ---------------------------------------------------------------------------------------------

function kebenaranTerbuka(f) {
  const naik = f.keputusan_bima === 'bawa_naik';
  const sebar = f.keputusan_akhir === 'sebar_bukti' || f.ungkap_gagal;
  const out = [];
  out.push(
    'Pukul sembilan pagi, Hotel Aruna sudah dikelilingi garis polisi. Penyidik dari kota membawa pergi buku besar Pak Arya, kaset-kaset dari ruang rekam, dan buku tamu yang halamannya tidak berubah dalam dua puluh dua tahun. Izin usahanya dicabut sebelum minggu itu berakhir, dan pintu depannya dirantai lagi, kali ini oleh polisi.',
  );
  if (sebar) {
    out.push(
      'Petugas piket yang menerima panggilan tiga belas menitmu menjadi saksi pertama. Ia mencatat tiap nama, tahun, dan bukti yang kamu bacakan, lengkap dengan status yang kamu sebut, dan catatannya sudah masuk berkas sebelum satu mobil pun sampai di hotel.',
    );
  } else {
    out.push('Kamu menyerahkan tas buktimu langsung di teras, dengan Bima di sampingmu. Penyidik membukanya satu per satu di kap mobil, dan hampir semuanya bisa mereka periksa tanpa bertanya lagi kepadamu.');
  }
  if (f.ungkap_gagal) {
    out.push('Kamu juga menyebut dua puluh dua tahun lalu, pintu di lantai tiga itu, dan siapa yang membukanya. Kalimat itu menjadi baris pertama kesaksianmu, dan tidak ada yang memintamu menghapusnya.');
  }
  out.push(
    'Tetapi jaringan Pak Arya tidak habis. Dua nama di buku besar sudah meninggal, satu pindah negara, dan "Kantor P" tidak pernah ditemukan alamatnya. Kamar-kamar di bawah tanah digali, dan apa yang ditemukan memberi nama pada beberapa keluarga tanpa mengembalikan siapa pun. Bu Ratna ditahan sebagai saksi kunci. Ia menjawab semua pertanyaan dengan tenang dan tidak menyebut satu nama pun yang belum lebih dulu tertulis di buku besar.',
  );
  out.push(
    naik
      ? 'Bima dirawat sebelas hari, lalu pulang bersamamu. Kamu tidak melepaskan tangannya di lorong rumah sakit.'
      : 'Bima dirawat hampir tiga minggu, dan baru bisa berdiri sendiri di minggu keempat. Dokter menyebut dua minggu terakhirnya "kekurangan cahaya" dan tidak bertanya lebih jauh, karena kamu juga tidak.',
  );
  return out;
}

function keadilanPahit(f) {
  const lemah = Boolean(f.ending_lemah);
  const out = [];
  out.push(
    'Pukul 08.14, Dimas dan dua polisi memotong rantai dari luar. Kamu keluar sendirian, membawa semua yang sempat kamu bacakan lewat telepon di arsip bawah, dan di belakangmu poros di bawah ruang rekam masih tertutup palka baja yang terkunci.',
  );
  out.push(
    'Penyidik membongkar palka itu sebelum siang. Selnya ada, lengkap dengan tikar, ember, dan tiga goresan pendek di dinding semen yang kamu tahu artinya. Tetapi Bima tidak ada. Jalur besi di bawahnya basah sampai ujung yang buntu di dinding beton, dan tidak ada jejak, tidak ada apa pun yang bisa dituliskan selain satu kata di laporan: "hilang".',
  );
  if (lemah) {
    out.push(
      'Bukti yang kamu kirim lewat telepon hanya cukup untuk membuat hotel diperiksa, bukan ditutup. Terlalu banyak yang kamu bacakan dengan kata "belum bisa saya pastikan", dan penyidik memperlakukan semua itu seperti desas-desus dari seorang detektif yang kehilangan adiknya.',
    );
  } else {
    out.push(
      'Hotel Aruna ditutup dan jaringan Pak Arya diperiksa sampai ke ujungnya, karena catatan tiga belas menit itu sudah ada di meja polisi sebelum siapa pun sempat menghapusnya. Bu Ratna ditahan, dan Prosedur yang ia pegang berhenti dijalankan.',
    );
  }
  if (f.ungkap_gagal) {
    out.push('Kalimat yang kamu ucapkan di lobi, bahwa kamu yang membuka pintu itu, masuk berita acara di baris pertama. Kamu tidak menyesal mengatakannya. Kamu hanya tidak menyangka harganya.');
  }
  out.push(
    'Pencarian Bima dibuka dan ditutup dua kali dalam setahun. Kamu tetap membeli dua cangkir tiap kali melewati warung di dekat hotel itu, dan hanya memakai satu. Keadilan datang, utuh dan tepat waktu, dan tidak ada yang bisa kamu bagi dengannya.',
  );
  return out;
}

function hotelMenang(f) {
  const hapus = f.keputusan_akhir === 'hapus_rekaman';
  const out = [];
  if (hapus) {
    out.push(
      'Kamu keluar dari pintu depan Hotel Aruna sedikit lewat pukul delapan, tanpa dirantai dan tanpa dihentikan, dengan Bima di sampingmu. Itu kemenangan yang bisa kamu hitung: ia hidup, ia berjalan, ia memegang lenganmu. Hanya itu yang bisa kamu hitung.',
    );
    out.push(
      'Rekamannya sudah tidak ada. Kamu menghapusnya sendiri, satu per satu, sampai pita terakhir habis, di depan orang yang mengawasi desisnya. Polisi menerima laporanmu dan mencatat semuanya sebagai keterangan seorang perempuan yang kehilangan adiknya selama dua pekan. Dimas menulis kesaksiannya sendiri dan polisi menaruhnya di map. Map itu tidak pernah dibuka lagi.',
    );
  } else {
    out.push(
      'Kamu keluar dari pintu depan Hotel Aruna bersama Bima, dengan tasmu penuh bukti. Penyidik membukanya satu per satu, dan di tiap lembar mereka menemukan sesuatu yang tidak bisa dipastikan: yang belum dibandingkan, yang belum dikonfirmasi, yang hanya kamu yakini. Berkasnya ditutup dengan dua kata: "tidak cukup".',
    );
    out.push(
      `Kamu hanya sempat memverifikasi ${f.ending_inti ?? 0} bukti inti, dan itu tidak cukup untuk menutup sebuah hotel yang membayar pajaknya tepat waktu. Pak Arya sudah meninggal, dan tidak ada orang hidup yang bisa disebut namanya di pengadilan.`,
    );
  }
  out.push(
    hapus
      ? 'Hotel Aruna tidak ditutup. Papan namanya masih menyala tiap malam, dan satu kamar di lantai tiga tetap bisa dipesan. Tamu yang turun dari taksi pagi itu check-in di Kamar 307 sebelum kamu sampai di ujung jalan. Jam dinding di lobi sudah berdetak lagi, dan Bu Ratna menyambutnya dengan suara yang sama persis seperti saat menyambutmu.'
      : 'Hotel Aruna tidak ditutup. Papan namanya masih menyala tiap malam, dan satu kamar di lantai tiga tetap bisa dipesan. Sore itu juga, seorang tamu baru check-in, membawa koper beroda dan tersenyum di meja resepsionis. Jam dinding di lobi sudah berdetak lagi, dan Bu Ratna menyambutnya dengan suara yang sama persis seperti saat menyambutmu.',
  );
  out.push('Dimas sudah menulisnya di catatannya: jangan percaya yang bilang pintu itu bisa dibuka dari dalam. Pintu itu memang terbuka, dan harganya persis seperti yang ia tulis.');
  return out;
}

function rahasia(f) {
  const out = [];
  out.push(
    'Kamu keluar membawa semuanya: kaset, buku besar, dan catatanmu, persis seperti yang ia minta. Polisi menerima semua itu dengan kening berkerut, karena yang tertulis di sana hampir seluruhnya pekerjaan satu orang yang sudah meninggal, dan berkas Pak Arya ditutup dengan namanya di baris pertama.',
  );
  out.push(
    'Hotel Aruna tidak ditutup. Perempuan yang dikenal semua orang sebagai Bu Ratna terus bekerja di balik meja resepsionis, mengisi buku register dengan tulisan g berekor panjang yang sama, dan tiap beberapa bulan sebuah nama yang pernah disentuh jaringan ayahnya tertulis sebagai tersangka, dari kertas-kertas di rak yang ia sendiri biarkan ditemukan. Ia tidak pernah menyebut Maya kepada siapa pun, dan kamu juga tidak.',
  );
  out.push(
    'Tujuh orang tidak kembali, dan ia tidak pernah berjanji akan mengembalikan mereka. Kamar 307 tetap kosong, dan semua pesanan atasnya ditolak oleh satu orang yang memegang daftarnya. Kamu tidak tahu apakah itu penebusan atau kelanjutan, dan kamu tidak yakin ia tahu. Tiap kali kamu lewat di depan hotel itu, lampu meja resepsionis menyala.',
  );
  out.push(f.keputusan_bima === 'bawa_naik' ? 'Bima keluar bersamamu dan tidak bertanya apa pun tentang perempuan di meja itu.' : 'Bima keluar dari palka itu dengan kedua kakinya sendiri, dan tidak bertanya apa pun tentang perempuan yang membukakan jalan.');
  return out;
}

// ---------------------------------------------------------------------------------------------
// 2. Bima dan ingatan
// ---------------------------------------------------------------------------------------------

function paragrafBima(f) {
  const aman = bimaAman(f);
  const tahu = Boolean(f.bima_tahu_masa_lalu);
  const curiga = Boolean(f.bima_curiga) && !tahu;
  const dariLobi = f.keputusan_akhir === 'ungkap_masa_lalu' && f.keputusan_ingatan === 'simpan' && tahu;
  if (aman) {
    if (dariLobi) {
      return 'Bima mengetahui siapa yang membuka pintu itu dari mulutmu sendiri, di lobi, di depan orang yang bukan kamu pilih. Ia tidak pernah membahasnya sesudah itu, dan ia menunggu tiap kali kamu mau.';
    }
    if (tahu) {
      return 'Bima tahu siapa yang membuka pintu itu, dan ia tetap duduk di sampingmu di ruang tunggu rumah sakit. Ia tidak mengatakan apa-apa tentang itu, dan itu cukup.';
    }
    if (curiga) {
      return 'Bima tidak pernah menanyakan apa yang kamu simpan darinya. Ia curiga, dan kamu tahu ia curiga. Kalian hidup berdua di sekitar satu pintu yang tidak ada yang membukanya lagi.';
    }
    return '';
  }
  if (tahu) return 'Satu hal yang kamu yakini: Bima tahu semuanya tentangmu, dari mulutmu sendiri, sebelum ia hilang. Ia tidak sempat menghakimimu.';
  if (curiga) return 'Bima hilang dengan satu pertanyaan yang tidak sempat kamu jawab. Kamu menyimpannya darinya, dan sekarang tidak ada yang bisa kamu ceritakan.';
  return '';
}

// ---------------------------------------------------------------------------------------------
// 3. Tuduhan terakhir
// ---------------------------------------------------------------------------------------------

const AKIBAT_ARYA = {
  kuat: 'Tuduhanmu terhadap Pak Arya bertahan di berkas. Ia sudah meninggal, jadi tidak ada sidang, tetapi namanya tertulis sebagai pelaku di putusan, dan keluarga para tamu mendapat satu kalimat tertulis yang tidak pernah ada selama dua puluh dua tahun.',
  sedang: 'Tuduhanmu terhadap Pak Arya benar dan diterima, tetapi hanya berdiri di atas satu bukti yang kuat. Penyidik mencari penguatnya sendiri, dan itu memakan waktu berbulan-bulan.',
  lemah: 'Tuduhanmu terhadap Pak Arya benar, tetapi bukti yang kamu lampirkan tipis. Yang membuat namanya masuk berkas adalah buku besar, bukan catatanmu.',
  rapuh: 'Tuduhanmu terhadap Pak Arya benar, tetapi salah satu bukti yang kamu lampirkan ternyata palsu. Pembela hotel memakainya untuk meragukan semuanya, dan putusannya memakai kata "diduga" di tiap barisnya.',
};

const AKIBAT_ARYA_PRIBADI = {
  kuat: 'Kamu menuduh Pak Arya di Catatan Kasusmu, dengan bukti yang cukup kuat untuk berdiri di pengadilan mana pun. Tidak ada pengadilan yang pernah membukanya.',
  sedang: 'Kamu menuduh Pak Arya di Catatan Kasusmu, dengan satu bukti yang kuat. Tuduhan itu benar, dan tidak ada yang membacanya selain kamu.',
  lemah: 'Kamu menuduh Pak Arya di Catatan Kasusmu, dengan bukti yang tipis. Tuduhan itu benar, dan tidak ada yang membacanya selain kamu.',
  rapuh: 'Kamu menuduh Pak Arya di Catatan Kasusmu, dengan satu bukti yang ternyata palsu. Tuduhan itu benar, dan mungkin lebih baik tidak ada yang membacanya selain kamu.',
};

function paragrafTuduhan(ending, f, acc, nama) {
  const pribadi = ending === ENDING.hotel_menang.id;
  if (!acc) {
    return pribadi
      ? 'Kamu tidak menulis tuduhan untuk siapa pun, dan tidak ada yang menanyakannya.'
      : 'Kamu tidak pernah menuduh siapa pun secara resmi. Penyidik menyusun sendiri siapa yang harus dituduh, dari buku besar dan kaset yang kamu bawa, dan mereka sampai pada Pak Arya.';
  }
  const kekuatan = NAMA_KEKUATAN[acc.strength] || 'lemah';
  const rapuhCatatan = acc.strength === 'rapuh' ? ' Satu bukti palsu di dalamnya membuat tuduhan itu mudah dipatahkan.' : '';
  if (acc.suspect === 'arya') {
    return (pribadi ? AKIBAT_ARYA_PRIBADI : AKIBAT_ARYA)[kekuatan] || AKIBAT_ARYA.lemah;
  }
  if (pribadi) {
    return `Kamu menuduh ${nama} di Catatan Kasusmu, dan tuduhan itu tidak pernah keluar dari sana.${rapuhCatatan} Tuduhan itu keliru, dan hanya kamu yang tahu itu.`;
  }
  if (acc.suspect === 'ratna') {
    if (ending === ENDING.rahasia.id) {
      return `Kamu menuduh Bu Ratna sebagai pembunuh Maya, dan sekarang kamu tahu betapa ganjilnya tuduhan itu. Ia bukan pembunuh. Ia perempuan yang malam itu ditinggalkan hidup-hidup oleh ayahnya. Ia tidak pernah membaca tuduhanmu, dan ia tidak perlu.${rapuhCatatan}`;
    }
    return `Kamu menuduh Bu Ratna sebagai pembunuh Maya. Ia diperiksa dua minggu, dan ia menjawab semua pertanyaan dengan tenang. Yang terbukti hanya yang ia biarkan, bukan yang ia lakukan, dan putusan tidak pernah memuat namanya sebagai pelaku. Orang yang bertanggung jawab atas kematian Maya sudah meninggal sebelum kamu sampai di pintu itu.${rapuhCatatan}`;
  }
  if (acc.suspect === 'dimas') {
    return `Kamu menuduh Dimas. Ia diperiksa sebelas jam, padahal dialah yang turun lewat tangga darurat yang runtuh untuk mencari cara membuka pintu itu dari luar. Ia tidak marah, dan itu yang membuatmu malu. Polisi baru mau mendengar tentang Pak Arya sesudah ia dilepas.${rapuhCatatan}`;
  }
  if (acc.suspect === 'hadi') {
    return `Kamu menuduh Pak Hadi. Ia ditahan lebih dulu daripada siapa pun, dan ia tidak membela diri. Ia mengaku semua yang ia lakukan, termasuk teh yang ia tukar dan gerendel yang dulu ia suruh kamu buka, dan tidak satu pun dari itu pembunuhan Maya. Penyidik harus memisahkan dua hal yang kamu satukan.${rapuhCatatan}`;
  }
  return '';
}

// ---------------------------------------------------------------------------------------------
// 4. Twist 3
// ---------------------------------------------------------------------------------------------

function paragrafTwist3(f) {
  if (f.twist3_pembebasan) {
    return 'Kaset yang kamu dengar sampai habis berkata dua hal sekaligus: kamu yang membuka pintu itu, dan itu bukan salahmu. Kamu belum yakin kamu percaya yang kedua, tetapi kalimat itu ada, dan kamu membawanya keluar.';
  }
  if (f.twist3_tuduhan) {
    return f.m5_banding
      ? 'Kamu mendengar kedua kaset, dan masih menyimpan kalimat yang dipotong itu. Kamu yang membuka pintu itu, dan tidak ada yang bisa kamu tanyakan tentang bagian yang hilang.'
      : 'Kamu hanya sempat mendengar kaset yang berhenti di kata "itu", dan tidak pernah membandingkannya dengan yang satu lagi. "Kamu yang membuka pintu" tidak pernah dijawab. Kamu membawanya ke tiap kesaksian dan tiap malam sesudahnya.';
  }
  return '';
}

// ---------------------------------------------------------------------------------------------
// Ringkasan
// ---------------------------------------------------------------------------------------------

function ringkasan({ ending, flags: f, accusation, suspectName, inti, intiTotal }) {
  const baris = [
    { label: 'Keputusan', value: KEPUTUSAN_LABEL[f.keputusan_akhir] || '' },
    { label: 'Bukti inti Terverifikasi', value: `${inti} dari ${intiTotal}` },
  ];
  if (accusation) {
    const hasil = accusation.correct === true ? 'sesuai kebenaran' : accusation.correct === false ? 'tidak sesuai kebenaran' : 'belum dinilai';
    baris.push({ label: 'Tuduhan terakhir', value: `${suspectName || accusation.suspect}, bukti ${NAMA_KEKUATAN[accusation.strength] || accusation.strength}, ${hasil}` });
  } else {
    baris.push({ label: 'Tuduhan terakhir', value: 'tidak ada' });
  }
  baris.push({ label: 'Nasib Bima', value: bimaAman(f) ? 'selamat' : 'hilang lagi, tidak ditemukan' });
  return baris;
}

const INTI = {
  kebenaran_terbuka: kebenaranTerbuka,
  keadilan_pahit: keadilanPahit,
  hotel_menang: hotelMenang,
  rahasia,
};

export function buildEpilog({ ending, flags = {}, accusation = null, suspectName = '', inti = 0, intiTotal = 0 }) {
  const susun = INTI[ending];
  if (!susun) return { paragraphs: [], summary: [] };
  const paragraphs = [
    ...susun(flags),
    paragrafBima(flags),
    paragrafTuduhan(ending, flags, accusation, suspectName),
    paragrafTwist3(flags),
  ].filter(Boolean);
  return { paragraphs, summary: ringkasan({ ending, flags, accusation, suspectName, inti, intiTotal }) };
}
