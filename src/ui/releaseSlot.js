/*
 * Slot standar rilis Ciptasa di panel Pengaturan: nama panggilan (dengan tombol ubah), dukungan lewat Trakteer
 * dan Ko-fi (selalu berdua, tautan biasa di tab baru), baris Review (hanya sesudah pernah main), dan kalimat
 * pemberitahuan pencatatan. Selama RELEASE.enabled false, slot kosong dan tersembunyi (tanpa tombol palsu).
 * Tidak ada pop-up: semuanya duduk diam di Pengaturan.
 *
 * `ctx`: { release, hasPlayed(), openNickname(), openReview() }
 */
import { h } from './dom.js';

function nicknameGroup(ctx) {
  const current = ctx.release.nickname.load();
  return h(
    'section',
    { class: 'group release-nick' },
    h('h3', null, 'Nama panggilan'),
    h(
      'div',
      { class: 'set-row' },
      h('span', { class: 'nick-current' }, current ? current.name : 'Belum diisi'),
      h('button', { type: 'button', class: 'btn nick-open', onclick: () => ctx.openNickname() }, current ? 'Ubah' : 'Isi'),
    ),
  );
}

// Trakteer dan Ko-fi selalu berdua. Tautan biasa: tab baru, tanpa jendela pop-up.
function supportGroup(ctx) {
  const { links } = ctx.release;
  const link = (href, label) => h('a', { class: 'btn', href, target: '_blank', rel: 'noopener noreferrer' }, label);
  return h(
    'section',
    { class: 'group release-support' },
    h('h3', null, 'Dukung pembuatnya'),
    h('p', { class: 'help' }, 'Game ini gratis. Kalau suka, kamu bisa dukung pembuatnya lewat Trakteer atau Ko-fi.'),
    h('div', { class: 'support-links' }, link(links.trakteer, 'Trakteer'), link(links.kofi, 'Ko-fi')),
  );
}

function reviewGroup(ctx) {
  const wrote = Boolean(ctx.release.review.load());
  return h(
    'section',
    { class: 'group release-review' },
    h('h3', null, 'Review'),
    h('p', { class: 'help' }, 'Bagikan pendapatmu soal game ini. Hanya pembuatnya yang membaca.'),
    h('button', { type: 'button', class: 'btn review-open', onclick: () => ctx.openReview() }, wrote ? 'Ubah review' : 'Tulis review'),
  );
}

function noticeGroup(ctx) {
  const { release } = ctx;
  const notes = [];
  if (release.on('visitLog')) notes.push('Setiap kunjungan dihitung untuk statistik kami: jenis perangkat dan perkiraan kota. Alamat IP tidak disimpan.');
  if (release.on('locationCard')) notes.push('Kalau kamu menjawab Boleh di kartu lokasi, lokasi kasarmu (sekitar 1 km) juga dihitung.');
  if (release.on('nickname')) notes.push('Nama panggilanmu juga ikut tersimpan di statistik ini. Hanya developer yang melihatnya.');
  if (!notes.length) return null;
  return h('section', { class: 'group release-notice' }, h('h3', null, 'Pencatatan'), notes.map((n) => h('p', { class: 'help' }, n)));
}

// Menggambar ulang isi slot. Dipanggil tiap Pengaturan dibuka atau berubah.
export function renderReleaseSlot(slot, ctx) {
  const { release } = ctx;
  slot.replaceChildren();
  if (!release.config.enabled) {
    slot.hidden = true;
    return;
  }
  const parts = [
    release.on('nickname') ? nicknameGroup(ctx) : null,
    release.on('support') ? supportGroup(ctx) : null,
    release.on('review') && ctx.hasPlayed() ? reviewGroup(ctx) : null,
    noticeGroup(ctx),
  ].filter(Boolean);
  slot.hidden = parts.length === 0;
  slot.append(...parts);
}
