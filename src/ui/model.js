/*
 * Logika tampilan yang murni (tanpa DOM) supaya bisa diuji dengan `node --test`:
 * pemilihan dua bukti untuk dibandingkan, teks suara, sudut jam, kotak hotspot, pintasan keyboard.
 */

export const STATUS_CLASS = Object.freeze({
  terverifikasi: 's-verif',
  tidak_stabil: 's-tidak',
  terkontaminasi: 's-kontam',
  palsu: 's-palsu',
});

export function statusClass(status) {
  return STATUS_CLASS[status] || 's-tidak';
}

// Kekuatan kesimpulan (casebook.conclusionHealth) dalam bahasa pemain.
export const HEALTH_TEXT = Object.freeze({
  kosong: { label: 'Belum ada kesimpulan', hint: 'Pilih satu jawaban bila kamu sudah punya dugaan.' },
  tanpa_bukti: { label: 'Tanpa bukti', hint: 'Dugaan ini belum bersandar pada bukti apa pun.' },
  rapuh: { label: 'Rapuh', hint: 'Ada bukti palsu di dalamnya. Ganti bukti pendukungnya.' },
  lemah: { label: 'Lemah', hint: 'Belum ada bukti terverifikasi di dalamnya.' },
  cukup: { label: 'Cukup', hint: 'Ada satu bukti terverifikasi. Satu lagi akan menguatkannya.' },
  kuat: { label: 'Kuat', hint: 'Bersandar pada dua bukti terverifikasi atau lebih.' },
});

export function healthText(level) {
  return HEALTH_TEXT[level] || HEALTH_TEXT.kosong;
}

// Kekuatan tuduhan (casebook.accuse) dalam bahasa pemain. Sengaja tidak menyebut benar atau salahnya tuduhan:
// penilaian itu disimpan (`correct`) untuk epilog di Tahap B dan tidak menentukan ending.
export const ACCUSATION_TEXT = Object.freeze({
  lemah: { label: 'Lemah', hint: 'Belum ada bukti terverifikasi di dalamnya.' },
  sedang: { label: 'Sedang', hint: 'Ada satu bukti terverifikasi. Satu lagi akan menguatkannya.' },
  kuat: { label: 'Kuat', hint: 'Bersandar pada dua bukti terverifikasi atau lebih.' },
  rapuh: { label: 'Rapuh', hint: 'Ada bukti palsu di dalamnya. Ganti bukti pendukungnya.' },
});

export function accusationText(strength) {
  return ACCUSATION_TEXT[strength] || ACCUSATION_TEXT.lemah;
}

// Satu kalimat hasil tuduhan untuk wilayah aria-live. `record` = satu entri casebook.accusations.
export function accusationSummary(record, suspectName) {
  if (!record) return 'Kamu belum menuduh siapa pun.';
  const t = accusationText(record.strength);
  return `Tuduhanmu: ${suspectName}. Kekuatan: ${t.label}. ${t.hint}`;
}

// Alasan penolakan Game.accuse dalam bahasa pemain.
export function accusationReason(reason, needed) {
  if (reason === 'bukti_kurang') return `Pilih sedikitnya ${needed} bukti yang kamu andalkan.`;
  if (reason === 'tersangka_tidak_sah') return 'Pilih satu tersangka dulu.';
  if (reason === 'bukti_belum_dimiliki') return 'Salah satu bukti itu belum kamu miliki.';
  if (reason === 'belum_terbuka') return 'Tuduhan belum terbuka di bab ini.';
  if (reason === 'terkunci') return 'Tuduhanmu sudah terkunci karena keputusan terakhir sudah diambil.';
  return 'Tuduhan tidak bisa dicatat.';
}

// Memilih maksimal dua bukti: yang terlama dilepas bila memilih yang ketiga.
export function toggleSelection(selected, id, max = 2) {
  if (selected.includes(id)) return selected.filter((x) => x !== id);
  const next = [...selected, id];
  while (next.length > max) next.shift();
  return next;
}

// Hanya bukti yang masih dimiliki yang boleh tetap terpilih.
export function pruneSelection(selected, heldIds) {
  const held = new Set(heldIds);
  return selected.filter((id) => held.has(id));
}

// Teks yang tampil di bar teks suara.
export function captionLine(c) {
  if (c.kind === 'bicara' && c.speaker) return `${c.speaker}: "${c.text}"`;
  return c.text;
}

// "23.40" -> sudut jarum jam dan menit dalam derajat searah jarum jam dari atas.
export function clockAngles(time) {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(String(time || ''));
  const hour = m ? Number(m[1]) % 12 : 0;
  const minute = m ? Number(m[2]) : 0;
  return { hour: (hour + minute / 60) * 30, minute: minute * 6 };
}

// Titik tengah dan ukuran hotspot (persen panggung) menjadi aturan posisi CSS.
export function hotspotBox(h) {
  const clamp = (v) => Math.min(100, Math.max(0, v));
  return {
    left: `${clamp(h.x)}%`,
    top: `${clamp(h.y)}%`,
    width: `${clamp(h.w)}%`,
    height: `${clamp(h.h)}%`,
  };
}

// Tanda tangan tampilan panggung: bila sama, panggung tidak digambar ulang (fokus keyboard terjaga).
export function stageSignature(view) {
  return JSON.stringify([view.id, view.art, view.artState, view.hotspots.map((h) => [h.id, h.label, h.x, h.y, h.w, h.h])]);
}

// Pintasan keyboard global. `ctx`: { inGame, typing, modalOpen, options }.
export function shortcutFor(e, ctx) {
  if (!ctx.inGame || ctx.typing || ctx.modalOpen) return null;
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const key = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === 'b') return { type: 'panel', id: 'bukti' };
  if (key === 'c') return { type: 'panel', id: 'catatan' };
  if (/^[1-9]$/.test(key) && ctx.options > 0 && Number(key) <= ctx.options) return { type: 'option', index: Number(key) - 1 };
  return null;
}

// Label bahasa pemain untuk keadaan bab.
export const CHAPTER_STATE_TEXT = Object.freeze({
  selesai: 'Selesai',
  berjalan: 'Sedang berjalan',
  terkunci: 'Terkunci',
  belum_tersedia: 'Belum tersedia',
});

// Satu kalimat status untuk tab Linimasa, dibaca pembaca layar lewat wilayah aria-live.
// `view` = Game.timelineView(). Mengungkap satu pasangan yang keliru, tidak menyebut urutan yang benar.
export function timelineSummary(view) {
  if (view.total === 0) return 'Belum ada peristiwa yang bisa disusun. Kumpulkan bukti lebih banyak dulu.';
  const placed = view.placed.length;
  const head = `${placed} dari ${view.total} peristiwa sudah kamu taruh.`;
  if (placed === 0) return `${head} Tambahkan peristiwa dari daftar "Belum ditaruh".`;
  if (!view.ordered) {
    const c = view.conflicts[0];
    const at = (id) => {
      const e = view.placed.find((x) => x.id === id);
      return e ? e.at : id;
    };
    return `${head} Ada urutan yang keliru, misalnya peristiwa ${at(c.first)} ditaruh sebelum peristiwa ${at(c.second)}, padahal terjadi sesudahnya (${view.conflicts.length} pasangan keliru).`;
  }
  if (view.complete) return `${head} Urutannya masuk akal dari yang paling lama sampai yang paling baru.`;
  return `${head} Urutan sejauh ini masuk akal. Masih ada peristiwa yang belum ditaruh.`;
}
