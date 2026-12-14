/*
 * Kartu lokasi izin opsional (standar rilis Ciptasa no. 5, logikanya di src/release/location.js).
 *
 * Kartu kecil di bawah layar, bukan dialog: tidak modal, tidak mengambil fokus, dan tidak menahan permainan.
 * Ia baru muncul 15 detik setelah permainan dimulai, dan hanya saat tidak ada yang bisa terhalang olehnya:
 * tersembunyi selama ada dialog cerita, adegan berjalan, panel atau kartu nama terbuka, dan di luar layar
 * bermain. Ia muncul lagi begitu semuanya reda, sampai pemain menjawab. Izin lokasi browser baru diminta
 * setelah pemain menekan Boleh. Ketukan yang jatuh tepat saat kartu muncul (dimaksudkan untuk yang ada di
 * baliknya) diabaikan 350 ms.
 *
 * `canShow()` dari app.js menjawab apakah saat ini aman menampilkannya. `sync()` dipanggil tiap keadaan itu berubah.
 */
import { h } from './dom.js';

const GUARD_MS = 350;

export function createLocationCard({ release, canShow }) {
  let shownAt = 0;
  const answer = (choice) => {
    if (Date.now() - shownAt < GUARD_MS) return;
    release.location.answer(choice);
    sync();
  };
  const btnNo = h('button', { type: 'button', class: 'btn', onclick: () => answer('no') }, 'Tidak');
  const btnYes = h('button', { type: 'button', class: 'btn btn-primary', onclick: () => answer('yes') }, 'Boleh');
  const el = h(
    'div',
    { class: 'loc-card', role: 'group', 'aria-label': 'Izin lokasi', hidden: true },
    h('p', null, 'Boleh tahu kira-kira lokasimu? Hanya untuk statistik pemain, disimpan kasar sekitar 1 km.'),
    h('div', { class: 'loc-actions' }, btnNo, btnYes),
  );

  // Toast bergeser ke atas selama kartu tampil, supaya tidak menumpuk.
  function setReserved(px) {
    document.documentElement.style.setProperty('--lokasi-h', px ? `${px + 10}px` : '0px');
  }

  function sync() {
    const want = release.location.isDue() && canShow();
    if (want && el.hidden) {
      el.hidden = false;
      shownAt = Date.now();
      setReserved(el.offsetHeight);
    } else if (!want && !el.hidden) {
      el.hidden = true;
      setReserved(0);
    }
  }

  // Dipanggil saat permainan dimulai. Sekali per halaman dibuka.
  function arm() {
    release.location.start(sync);
  }

  return { el, sync, arm };
}
