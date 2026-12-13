/*
 * Kerangka enam bab. Bab 1 sampai 5 bisa dimainkan (playable: true); Bab 6 baru bagian pertamanya (Tahap A):
 * jalan ke rekaman terakhir Maya dan antarmuka tuduhan. Keputusan akhir dan empat ending belum ada (Tahap B).
 *
 * Aturan brief untuk setiap bab: satu penemuan besar, satu event audio khas, satu keputusan pemain,
 * satu perubahan nyata pada hotel atau hubungan karakter, dan mengarah ke salah satu empat misteri.
 *
 * Judul bab ditulis dengan titik dua: "Bab 1: Check-in".
 * mystery: id misteri yang dituju (data/mysteries.js), yang pertama adalah fokus utama bab.
 * audio: lihat audio/ambience.js (CHAPTER_AUDIO) untuk ambience, suara acak, dan keheningan bab itu.
 *
 * Bab yang bisa dimainkan juga punya:
 *   objectives, completeWhen   tujuan berurutan dan syarat selesai
 *   endText                    kalimat penutup di kartu "Akhir potongan Bab N"
 *   enter                      efek yang dijalankan Game.beginNextChapter() untuk memulai bab itu dari akhir bab
 *                              sebelumnya (Bab 1 dimulai dari permainan baru, jadi tidak punya `enter`)
 *   partial                    teks pendek bila bab itu baru sebagian dan kartu akhirnya bukan akhir bab sebenarnya
 *                              (Bab 6 Tahap A: "bagian pertama"). Dikirim ikut `chapter:complete` sebagai `part`.
 */
import { bab1Objectives, bab1CompleteWhen } from './bab1/objectives.js';
import { bab2Objectives, bab2CompleteWhen } from './bab2/objectives.js';
import { bab3Objectives, bab3CompleteWhen } from './bab3/objectives.js';
import { bab4Objectives, bab4CompleteWhen } from './bab4/objectives.js';
import { bab5Objectives, bab5CompleteWhen } from './bab5/objectives.js';
import { bab6Objectives, bab6CompleteWhen } from './bab6/objectives.js';

export const chapters = [
  {
    n: 1,
    title: 'Check-in',
    label: 'Bab 1: Check-in',
    playable: true,
    mystery: ['nara', 'tamu'],
    summary:
      'Nara tiba di Hotel Aruna dan meminta Kamar 307. Resepsionis mencoba menolak, tetapi Nara memaksa. Pada malam pertama ia mendengar ketukan dari dalam dinding dan suara perempuan membaca daftar nama.',
    discovery: 'Nara menemukan namanya sendiri dalam daftar tamu lama.',
    audioEvent: 'nara_masuk_307',
    decision: 'Cara menghadapi Dimas: membujuk dengan sabar atau menekan dengan ancaman. Pilihan ini menentukan seberapa terbuka Dimas di Bab 4.',
    hotelChange: 'Setelah malam pertama, Dimas tidak ada di mejanya, jam lobi berhenti pukul 03.13, dan kunci 307 menggantung lagi di papan.',
    objectives: bab1Objectives,
    completeWhen: bab1CompleteWhen,
    endText: 'Kamu sudah mendengar daftar nama itu, dan namamu ada di dalamnya.',
  },
  {
    n: 2,
    title: 'Tiga Belas Menit',
    label: 'Bab 2: Tiga Belas Menit',
    playable: true,
    mystery: ['tamu', 'bima', 'maya'],
    summary:
      'Nara menemukan buku tamu dan tujuh nama yang hilang. Nama kedelapan adalah Bima. Ia memutar rekaman pertama: percakapan Maya dan Pak Arya, lalu suara Maya tiba-tiba berubah menjadi suara Nara.',
    discovery: 'Buku tamu dengan tujuh nama yang hilang dan nama kedelapan, Bima. Rekaman pertama: suara Maya berubah menjadi suara Nara.',
    audioEvent: 'nara_putar_rekaman',
    decision: 'Memutar rekaman sampai habis, atau menghentikannya saat suara berubah. Menghentikan menjaga ketenangan Nara tetapi memotong bukti.',
    hotelChange: 'Lorong lantai 3 terasa lebih panjang dari seharusnya dan Dimas mulai menghindari Nara.',
    objectives: bab2Objectives,
    completeWhen: bab2CompleteWhen,
    endText: 'Delapan nama di buku tamu, satu rekaman, dan satu suara yang menyelesaikan kalimat Maya. Suara itu terdengar seperti suaramu.',
    enter: [{ chapter: 2 }, { time: '03.14' }, { goto: 'lobi' }],
  },
  {
    n: 3,
    title: 'Dinding yang Berbicara',
    label: 'Bab 3: Dinding yang Berbicara',
    playable: true,
    mystery: ['maya', 'nara'],
    summary:
      'Nara membongkar panel dinding dan menemukan kaset, foto, dan dokumen. Kamar itu dipakai untuk merekam, bukan untuk membunuh. Salah satu kaset sengaja dihapus; labelnya: "Jangan biarkan Nara tahu."',
    discovery: 'Ruang rekam di balik panel dinding, dan kaset terhapus berlabel "Jangan biarkan Nara tahu."',
    audioEvent: 'nara_temukan_kaset',
    decision: 'Menyalin isi ruang rekam dan menyimpannya sendiri, atau menyerahkannya kepada Bu Ratna yang menawarkan untuk menjaganya.',
    hotelChange: 'Dinding di belakang ranjang Kamar 307 terbuka permanen dan lampu lorong mulai berkedip tidak teratur.',
    objectives: bab3Objectives,
    completeWhen: bab3CompleteWhen,
    endText: 'Kamar 307 tidak dikutuk. Ia disadap, oleh seseorang yang membangunnya untuk mengumpulkan bukti. Dan satu kaset sengaja dihapus agar kamu tidak tahu.',
    enter: [{ chapter: 3 }, { time: '04.02' }, { goto: 'kamar_307' }],
  },
  {
    n: 4,
    title: 'Tamu yang Tidak Pernah Keluar',
    label: 'Bab 4: Tamu yang Tidak Pernah Keluar',
    playable: true,
    mystery: ['tamu', 'maya'],
    summary:
      'Nara mewawancarai Bu Ratna dan Dimas. Keduanya memberi versi berbeda tentang malam kematian Maya. Dimas pernah mengirim surat ancaman kepada Pak Arya. Bu Ratna pernah menelepon polisi, tetapi panggilannya diputus.',
    discovery: 'Surat ancaman Dimas kepada Pak Arya dan catatan panggilan Bu Ratna ke polisi yang diputus: dua versi malam kematian Maya.',
    audioEvent: 'panggilan_terputus',
    decision: 'Siapa yang dipercaya sebagai saksi utama, versi Bu Ratna atau versi Dimas, dan siapa yang diberi tahu tentang rekaman.',
    hotelChange: 'Lift berhenti total. Dimas dan Bu Ratna mulai memperlakukan Nara secara berbeda, sesuai siapa yang ia percaya.',
    objectives: bab4Objectives,
    completeWhen: bab4CompleteWhen,
    endText: 'Dua orang bercerita tentang malam yang sama, dan tidak satu pun ceritanya cukup. Sebuah panggilan yang terputus dua puluh dua tahun lalu dan sebuah surat yang tidak pernah dibalas masih bisa dibaca hari ini. Di bawah tangga ini ada pintu yang belum terbuka.',
    enter: [{ chapter: 4 }, { time: '05.06' }, { goto: 'kamar_307' }, { sequence: 'bab4_pembuka' }],
  },
  {
    n: 5,
    title: 'Malam Ketujuh',
    label: 'Bab 5: Malam Ketujuh',
    playable: true,
    mystery: ['bima', 'tamu'],
    summary:
      'Nara menemukan ruang bawah tanah. Di sana ada Bima, masih hidup, tetapi tidak mau menjelaskan mengapa ia berada di hotel. Bima berkata: "Aku datang karena kamu yang memintaku." Nara tidak pernah mengirim pesan itu.',
    discovery: 'Ruang bawah tanah dan Bima yang masih hidup. Pesan yang membawa Bima ke hotel bukan dari Nara.',
    audioEvent: 'nara_temukan_bima',
    decision: 'Membawa Bima naik sekarang, atau mencari rekaman terakhir lebih dulu dan membiarkan Bima menunggu.',
    hotelChange: 'Lobi gelap, pintu depan terkunci dari luar, dan Kamar 307 di lantai atas terasa kosong dan dingin.',
    objectives: bab5Objectives,
    completeWhen: bab5CompleteWhen,
    endText: 'Lobi gelap, pintu depan terkunci dari luar, dan Kamar 307 di lantai atas sudah kosong dan dingin. Bima hidup, dan pesan yang membawanya ke sini bukan dari tanganmu. Satu rekaman terakhir masih ada di bawah sana, dan seseorang tahu persis di mana kamu berada. Pagi sudah datang, dan hotel ini mulai mengosongkan dirinya.',
    enter: [{ chapter: 5 }, { time: '05.52' }, { goto: 'lobi' }, { sequence: 'bab5_pembuka' }],
  },
  {
    n: 6,
    title: 'Check-out',
    label: 'Bab 6: Check-out',
    playable: true,
    mystery: ['maya', 'nara', 'bima'],
    summary:
      'Nara menemukan rekaman terakhir Maya: Maya membuka pintu Kamar 307 dan di luar ada Nara kecil. Maya berkata: "Kamu yang membuka pintu itu." Nara harus memilih: menyelamatkan Bima, menyebarkan bukti, menghapus rekaman, atau mengungkap masa lalunya sendiri.',
    discovery: 'Rekaman terakhir Maya: Nara kecil berdiri di luar pintu Kamar 307. Nara pernah ada di hotel pada malam kematian Maya.',
    audioEvent: 'nara_temukan_rekaman_kecil',
    decision: 'Empat pilihan akhir: menyelamatkan Bima, menyebarkan bukti, menghapus rekaman, atau mengungkap masa lalunya sendiri.',
    hotelChange: 'Dimas pergi, jam dinding lobi yang berhenti di 03.13 berdetak lagi sesudah rekaman terakhir didengar, dan pintu depan akhirnya terbuka. Wujud lobi sesudahnya mengikuti ending yang dipilih.',
    objectives: bab6Objectives,
    completeWhen: bab6CompleteWhen,
    endText:
      'Rekaman terakhir sudah kamu dengar sampai habis, dan kamu tahu siapa yang membuka pintu itu. Jam di lobi berdetak lagi, hotel ini hampir kosong, dan Bu Ratna menunggumu di lobi dengan kunci induk di tangannya. Tuduhanmu masih bisa kamu ubah sampai kamu menjawabnya.',
    // Keputusan akhir (Tahap B): dijalankan Game.beginFinale() dari tombol HUD atau kartu akhir bab. Idempoten bila dialog ditutup.
    finale: [
      { sequence: 'akhir_pembuka', when: { not: { flag: 'akhir_dimulai' } } },
      { goto: 'lobi', when: { all: [{ flag: 'akhir_dimulai' }, { not: { room: 'lobi' } }] } },
      { say: 'ratna_keputusan', when: { flag: 'akhir_dimulai' } },
    ],
    finaleLabel: 'Temui Bu Ratna di lobi',
    enter: [{ chapter: 6 }, { time: '07.05' }, { goto: 'lobi' }, { sequence: 'bab6_pembuka' }],
  },
];

export function chapterByN(n) {
  return chapters.find((c) => c.n === n) || null;
}
