import { bab5Rooms } from './rooms.js';
import { bab5Dialogues } from './dialogues.js';
import { bab5Evidence } from './evidence.js';
import { bab5Notes } from './notes.js';
import { bab5Sequences } from './sequences.js';

// Bab 5 menambah lima ruangan baru (pintu besi ke bawah, lorong bawah, pintu sel dengan teka-teki pelat nama, sel Bima, dan
// ruang arsip bawah), dan mengubah lobi serta Kamar 307 (story/bab1/rooms.js) lalu tangga servis dan kantor Bu Ratna
// (story/bab4/rooms.js) lewat cabang `chapter >= 5` (satu ruangan, satu berkas).
export const bab5 = {
  rooms: bab5Rooms,
  dialogues: bab5Dialogues,
  evidence: bab5Evidence,
  notes: bab5Notes,
  sequences: bab5Sequences,
};
