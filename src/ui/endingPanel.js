/*
 * Layar ending (Bab 6 Tahap B): lobi pagi dengan pintu depan terbuka, judul ending, epilog, ringkasan, daftar ending yang sudah
 * ditemukan, dan dua tombol: "Coba keputusan lain" (kembali ke lobi sebelum keputusan akhir) serta "Kembali ke judul".
 *
 * Dialog modal. Fokus pindah ke judul supaya pembaca layar mulai dari atas, Escape tidak menutupnya (tidak ada jalan keluar
 * selain dua tombol itu), dan semua gerak ditiadakan lewat kelas .reduce-motion di #app. Isinya diambil dari Game.endingView().
 */
import { h } from './dom.js';
import { renderEndingArt } from './art.js';

export function createEndingPanel({ game }) {
  const dialog = h('dialog', { class: 'panel panel-ending', 'aria-labelledby': 'ending-title', 'aria-describedby': 'ending-epilog' });
  // Tidak ada jalan keluar kecuali dua tombol: Escape tidak menutup layar ending.
  dialog.addEventListener('cancel', (e) => e.preventDefault());
  let current = null;

  function listItem(e) {
    const text = e.found ? e.label : 'Belum ditemukan';
    return h('li', { class: `ending-item${e.found ? ' found' : ''}${e.current ? ' current' : ''}` }, h('span', { class: 'ending-no' }, `${e.no}.`), ' ', text, e.current ? h('span', { class: 'chip ending-now' }, 'ending ini') : null);
  }

  function render(view) {
    const art = h('div', { class: 'ending-art', 'aria-hidden': 'true' });
    art.innerHTML = renderEndingArt(view.id);
    const heading = h('h2', { id: 'ending-title', tabindex: '-1' }, view.label);
    const found = view.endings.filter((e) => e.found).length;
    const actions = h(
      'div',
      { class: 'dlg-actions ending-actions' },
      view.canRewind
        ? h(
            'button',
            {
              type: 'button',
              class: 'btn btn-primary',
              onclick: () => {
                const res = game.rewindDecision();
                if (!res.ok) btnRewindFailed();
              },
            },
            'Coba keputusan lain',
          )
        : null,
      h(
        'button',
        {
          type: 'button',
          class: `btn${view.canRewind ? '' : ' btn-primary'}`,
          onclick: () => game.leave(),
        },
        'Kembali ke judul',
      ),
    );
    dialog.replaceChildren(
      art,
      h('header', { class: 'ending-head' }, h('p', { class: 'ending-kicker' }, `Ending ${view.no} dari ${view.endings.length}`), heading),
      h('div', { id: 'ending-epilog', class: 'ending-epilog' }, view.paragraphs.map((t) => h('p', null, t))),
      h('h3', null, 'Ringkasan'),
      h('dl', { class: 'ending-summary' }, view.summary.map((r) => [h('dt', null, r.label), h('dd', null, r.value)])),
      h('h3', null, `Ending yang sudah kamu temukan (${found} dari ${view.endings.length})`),
      h('ul', { class: 'ending-list' }, view.endings.map(listItem)),
      view.canRewind ? h('p', { class: 'muted ending-hint' }, 'Coba keputusan lain membawamu kembali ke lobi tepat sebelum kamu menjawab Bu Ratna. Ending yang sudah ditemukan tetap tercatat.') : null,
      actions,
    );
    return heading;
  }

  // Salinan "sebelum keputusan akhir" tidak terbaca (simpanan dihapus dari Pengaturan, atau penyimpanan penuh).
  function btnRewindFailed() {
    const note = dialog.querySelector('.ending-hint');
    if (note) note.textContent = 'Salinan sebelum keputusan itu tidak ditemukan lagi. Kembali ke judul, lalu lanjutkan dari simpanan yang ada atau mulai baru.';
  }

  function open(view) {
    current = view;
    const heading = render(view);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    heading.focus();
  }

  function close() {
    current = null;
    if (dialog.open) dialog.close();
  }

  return { dialog, open, close, isOpen: () => dialog.open, current: () => current };
}
