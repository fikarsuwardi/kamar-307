import { bab4Rooms } from './rooms.js';
import { bab4Dialogues } from './dialogues.js';
import { bab4Evidence } from './evidence.js';
import { bab4Notes } from './notes.js';
import { bab4Sequences } from './sequences.js';

// Bab 4 menambah empat ruangan baru (tangga servis, kantor Bu Ratna, gembok dan ruang utilitas), dan mengubah lobi,
// lorong lantai 3, serta Kamar 307 lewat cabang `chapter >= 4` yang ditulis langsung di story/bab1/rooms.js
// (satu ruangan, satu berkas).
export const bab4 = {
  rooms: bab4Rooms,
  dialogues: bab4Dialogues,
  evidence: bab4Evidence,
  notes: bab4Notes,
  sequences: bab4Sequences,
};
