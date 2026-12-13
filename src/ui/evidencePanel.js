/*
 * Panel Bukti: daftar bukti yang dimiliki, detail, tanda penting, dan perbandingan dua bukti.
 * Pilih satu bukti untuk melihat detailnya. Pilih dua untuk dibandingkan. Hasil perbandingan baru
 * mengubah status bukti (lihat docs/evidence-system.md), jadi tombolnya benar-benar berpengaruh.
 */
import { h, append, statusChip } from './dom.js';
import { statusClass, toggleSelection, pruneSelection } from './model.js';

const KIND_LABEL = {
  dokumen: 'Dokumen',
  surat: 'Surat',
  benda: 'Benda',
  kunci: 'Benda',
  kesaksian: 'Kesaksian',
  rekaman: 'Rekaman',
  catatan: 'Catatan',
  foto: 'Foto',
  kaset: 'Kaset',
};

export function createEvidencePanel({ game }) {
  let selected = [];
  let result = null; // hasil perbandingan terakhir (untuk pasangan yang sedang dipilih)
  const list = h('ul', { class: 'ev-list' });
  const detail = h('section', { class: 'ev-detail', 'aria-live': 'polite', 'aria-label': 'Detail bukti' });
  const hint = h('p', { class: 'panel-hint' }, 'Pilih satu bukti untuk membaca detailnya. Pilih dua bukti lalu bandingkan untuk melihat apakah keduanya saling menguatkan atau bertentangan.');
  const dialog = h(
    'dialog',
    { class: 'panel', 'aria-labelledby': 'ev-title' },
    h(
      'header',
      { class: 'panel-head' },
      h('h2', { id: 'ev-title' }, 'Bukti'),
      h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => dialog.close() }, 'Tutup'),
    ),
    hint,
    h('div', { class: 'ev-layout' }, list, detail),
  );

  function itemFor(ev) {
    const picked = selected.includes(ev.id);
    const btn = h(
      'button',
      { type: 'button', class: `ev-item${picked ? ' picked' : ''}`, 'aria-pressed': picked ? 'true' : 'false', dataset: { id: ev.id }, onclick: () => pick(ev.id) },
      h('span', { class: 'ev-title' }, ev.title),
      h(
        'span',
        { class: 'ev-meta' },
        statusChip(ev.statusLabel, statusClass(ev.status)),
        h('span', { class: 'ev-kind' }, KIND_LABEL[ev.kind] || ev.kind),
        ev.important ? h('span', { class: 'ev-star' }, 'Penting') : null,
      ),
    );
    return h('li', null, btn);
  }

  function pick(id) {
    selected = toggleSelection(selected, id);
    result = null;
    render();
    const again = list.querySelector(`[data-id="${id}"]`);
    if (again) again.focus();
  }

  function compare() {
    const [a, b] = selected;
    const res = game.compareEvidence(a, b);
    if (!res.ok) {
      result = { error: res.reason === 'sama' ? 'Pilih dua bukti yang berbeda.' : 'Kamu belum memegang kedua bukti itu.' };
    } else {
      result = res;
    }
    render();
    const box = detail.querySelector('.compare-result');
    if (box) box.focus({ preventScroll: false });
  }

  function renderResult() {
    if (!result) return null;
    if (result.error) return h('p', { class: 'compare-result', tabindex: '-1' }, result.error);
    const changes = (result.changes || []).filter((c) => c.from !== null);
    return h(
      'div',
      { class: `compare-result type-${result.type}`, tabindex: '-1' },
      h('h4', null, `Hasil: ${result.typeLabel}`),
      h('p', null, result.note),
      result.already ? h('p', { class: 'muted' }, 'Pasangan ini sudah pernah kamu bandingkan.') : null,
      changes.length
        ? h(
            'ul',
            { class: 'changes' },
            changes.map((c) => {
              const ev = game.evidenceView(c.id);
              return h('li', null, `${ev.title}: kini `, statusChip(ev.statusLabel, statusClass(ev.status)));
            }),
          )
        : h('p', { class: 'muted' }, 'Tidak ada status yang berubah.'),
    );
  }

  function renderDetail(items) {
    detail.replaceChildren();
    if (items.length === 0) {
      detail.append(h('p', { class: 'muted' }, 'Belum ada bukti.'));
      return;
    }
    if (selected.length === 0) {
      detail.append(h('p', { class: 'muted' }, 'Pilih sebuah bukti di daftar.'));
      return;
    }
    const focusId = selected[selected.length - 1];
    const ev = items.find((e) => e.id === focusId);
    if (!ev) return;
    detail.append(
      h('h3', null, ev.title),
      h('p', { class: 'ev-status-line' }, statusChip(ev.statusLabel, statusClass(ev.status)), h('span', { class: 'reason' }, ev.reason)),
      h('p', { class: 'ev-summary' }, ev.summary),
      h('p', { class: 'ev-body' }, ev.detail),
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn-quiet',
          dataset: { role: 'star' },
          'aria-pressed': ev.important ? 'true' : 'false',
          onclick: () => {
            game.toggleImportant(ev.id);
            render();
          },
        },
        ev.important ? 'Hapus tanda penting' : 'Tandai penting',
      ),
    );
    if (ev.links.length) {
      detail.append(
        h('h4', null, 'Hubungan yang sudah kamu ketahui'),
        h(
          'ul',
          { class: 'links' },
          ev.links.map((l) => h('li', null, h('strong', null, `${l.type === 'supports' ? 'Mendukung' : 'Bertentangan dengan'} ${l.title}. `), l.note)),
        ),
      );
    }
    if (selected.length === 2) {
      const other = items.find((e) => e.id === selected[0]);
      // renderResult() bisa null sebelum dibandingkan; append() melewatinya.
      append(detail, [
        h(
          'div',
          { class: 'compare-box' },
          h('h4', null, 'Bandingkan'),
          h('p', null, `${other.title} dan ${ev.title}`),
          h('button', { type: 'button', class: 'btn btn-primary', dataset: { role: 'compare' }, onclick: compare }, 'Bandingkan kedua bukti'),
        ),
        renderResult(),
      ]);
    } else {
      detail.append(h('p', { class: 'muted' }, 'Pilih satu bukti lagi di daftar untuk membandingkannya dengan bukti ini.'));
    }
  }

  function render() {
    const items = game.evidenceList();
    selected = pruneSelection(selected, items.map((e) => e.id));
    // Bangun ulang tanpa melepas fokus keyboard dari tombol yang sedang dipakai.
    const active = document.activeElement;
    const itemId = list.contains(active) ? active.dataset.id : null;
    const role = detail.contains(active) ? active.dataset.role : null;
    list.replaceChildren(...items.map(itemFor));
    renderDetail(items);
    if (itemId) list.querySelector(`[data-id="${itemId}"]`)?.focus();
    else if (role) detail.querySelector(`[data-role="${role}"]`)?.focus();
  }

  dialog.addEventListener('close', () => {
    result = null;
    selected = [];
  });

  return {
    dialog,
    open() {
      render();
      if (!dialog.open) dialog.showModal();
    },
    refresh() {
      if (dialog.open) render();
    },
    isOpen: () => dialog.open,
  };
}
