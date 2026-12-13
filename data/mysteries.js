/*
 * Empat misteri inti Kamar 307. Semua bab harus mengarah ke salah satu dari empat ini,
 * dan tidak boleh ada subplot di luar mereka.
 *
 * hypotheses: pilihan kesimpulan pemain. `from` = bab paling awal pilihan itu tampil.
 * accusation: aturan menuduh tersangka; antarmukanya ada di Catatan Kasus mulai Bab 6 (src/ui/casebookPanel.js).
 *              unlockChapter = bab paling awal tuduhan terbuka. Tuduhan tersimpan dan tidak menentukan ending.
 * truth: jawaban kebenaran untuk menilai tuduhan. Semuanya USULAN yang menunggu keputusan Fikar
 *        (lihat docs/story-bible.md, bagian "Keputusan yang menunggu Fikar").
 */
export const MYSTERIES = [
  {
    id: 'maya',
    no: 1,
    short: 'Pembunuh Maya',
    question: 'Siapa yang membunuh Maya Wijayakusuma?',
    hypotheses: [
      { id: 'arya', text: 'Pak Arya Wijayakusuma, ayahnya sendiri.' },
      { id: 'ratna', text: 'Bu Ratna, manajer hotel.' },
      { id: 'dimas', text: 'Dimas atau orang yang berhubungan dengannya.' },
      { id: 'hadi', text: 'Pak Hadi, tukang kebun.' },
      { id: 'bukan_pembunuhan', text: 'Maya tidak dibunuh. Itu kecelakaan atau ia mengakhiri hidupnya sendiri.' },
    ],
    accusation: { unlockChapter: 6, minEvidence: 3, suspects: ['arya', 'ratna', 'dimas', 'hadi'] },
    truth: { suspect: 'arya' }, // usulan, bisa diubah
  },
  {
    id: 'tamu',
    no: 2,
    short: 'Tujuh tamu',
    question: 'Mengapa tujuh tamu menghilang?',
    hypotheses: [
      { id: 'jaringan', text: 'Mereka disingkirkan karena terlalu dekat dengan rahasia jaringan hotel.' },
      { id: 'kamar_itu', text: 'Ada sesuatu pada Kamar 307 itu sendiri yang menelan mereka.' },
      { id: 'sukarela', text: 'Mereka pergi atas kemauan sendiri dan sengaja menghilang.' },
      { id: 'dendam', text: 'Seseorang di hotel menghabisi mereka karena dendam pribadi.', from: 2 },
    ],
  },
  {
    id: 'bima',
    no: 3,
    short: 'Nasib Bima',
    question: 'Apa yang sebenarnya terjadi pada Bima?',
    hypotheses: [
      { id: 'ditahan', text: 'Bima ditahan di dalam hotel dan mungkin masih hidup.' },
      { id: 'tewas', text: 'Bima sudah meninggal.' },
      { id: 'bersembunyi', text: 'Bima bersembunyi atas kemauannya sendiri.' },
      { id: 'dijebak', text: 'Bima sengaja dipancing ke hotel oleh seseorang.', from: 2 },
    ],
  },
  {
    id: 'nara',
    no: 4,
    short: 'Peran Nara',
    question: 'Apa peran Nara di masa lalu Hotel Aruna?',
    hypotheses: [
      { id: 'korban', text: 'Aku hanya anak yang pernah tinggal di sini dan dilupakan.' },
      { id: 'saksi', text: 'Aku pernah melihat sesuatu yang seharusnya tidak kulihat.', from: 2 },
      { id: 'terlibat', text: 'Aku terlibat dalam kematian Maya.', from: 3 },
      { id: 'pembuka_pintu', text: 'Aku yang membukakan pintu bagi orang yang membunuhnya.', from: 6 },
    ],
  },
];

export function mysteryById(id) {
  return MYSTERIES.find((m) => m.id === id) || null;
}
