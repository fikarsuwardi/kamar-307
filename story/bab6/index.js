import { bab6Dialogues } from './dialogues.js';
import { bab6Evidence } from './evidence.js';
import { bab6Notes } from './notes.js';
import { bab6Sequences } from './sequences.js';
import { keputusanDialogues, keputusanSequences } from './keputusan.js';

// Bab 6, Tahap A (bagian pertama): jalan ke rekaman terakhir Maya, Twist 3, pesan terakhir Bima, dua bukti Ratna-Maya yang
// tersisa, dan antarmuka tuduhan. Tidak ada ruangan baru: Bab 6 memakai ulang ruang rekam (story/bab3/rooms.js, palka
// dan dek), tangga servis dan ruang utilitas (story/bab4/rooms.js), lobi dan lorong lantai 3 (story/bab1/rooms.js), dan
// ruang arsip bawah (story/bab5/rooms.js) lewat cabang `chapter >= 6` (satu ruangan, satu berkas).
// Tahap B (story/bab6/keputusan.js): keputusan akhir di lobi, empat ending, dan pintu depan. Layar ending ada di UI
// (src/ui/endingPanel.js), epilognya di data/epilog.js, pemetaan keputusan ke ending di data/ending.js.
export const bab6 = {
  dialogues: { ...bab6Dialogues, ...keputusanDialogues },
  evidence: bab6Evidence,
  notes: bab6Notes,
  sequences: { ...bab6Sequences, ...keputusanSequences },
};
