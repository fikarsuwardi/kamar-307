import { bab3Rooms } from './rooms.js';
import { bab3Dialogues } from './dialogues.js';
import { bab3Evidence } from './evidence.js';
import { bab3Notes } from './notes.js';
import { bab3Sequences } from './sequences.js';

// Bab 3 menambah dua ruangan baru (pelat di dinding dan ruang rekam), dan mengubah Kamar 307 serta lorong lantai 3
// lewat cabang `chapter >= 3` yang ditulis langsung di story/bab1/rooms.js (satu ruangan, satu berkas).
export const bab3 = {
  rooms: bab3Rooms,
  dialogues: bab3Dialogues,
  evidence: bab3Evidence,
  notes: bab3Notes,
  sequences: bab3Sequences,
};
