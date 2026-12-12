/*
 * Panel Catatan Kasus: empat misteri tetap, tiap misteri berisi temuan otomatis dan kesimpulan pemain
 * yang bisa diubah kapan saja, ditambah ringkasan bab. Linimasa dan tuduhan baru ada sebagai API
 * (Game.timelineEvents, setTimeline, accuse) dan belum punya antarmuka di tahap ini.
 */
import { h, statusChip } from './dom.js';
import { statusClass, healthText, CHAPTER_STATE_TEXT } from './model.js';

const KIND_LABEL = { temuan: 'Temuan', catatan: 'Catatan', perubahan: 'Perubahan status' };
const REASON_TEXT = {
  hipotesis_tidak_tersedia: 'Pilihan itu belum tersedia di bab ini.',
  bukti_belum_dimiliki: 'Salah satu bukti itu belum kamu miliki.',
  misteri_tidak_ada: 'Misteri tidak dikenal.',
};

export function createCasebookPanel({ game }) {
  let tab = 'maya';
  let dirty = false;
  let message = '';
  const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Isi catatan kasus' });
  const body = h('div', { class: 'tab-body', role: 'tabpanel', tabindex: '-1' });
  const dialog = h(
    'dialog',
    { class: 'panel panel-wide', 'aria-labelledby': 'cb-title' },
    h(
      'header',
      { class: 'panel-head' },
      h('h2', { id: 'cb-title' }, 'Catatan Kasus'),
      h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => dialog.close() }, 'Tutup'),
    ),
    h('p', { class: 'panel-hint' }, 'Empat pertanyaan yang harus kamu jawab. Temuan tercatat sendiri. Kesimpulanmu boleh kamu ubah kapan saja, dan akan ditandai bila bukti yang kamu andalkan berubah.'),
    tabs,
    body,
  );

  function tabButton(id, label, reviewFlag) {
    const sel = tab === id;
    return h(
      'button',
      {
        type: 'button',
        role: 'tab',
        class: `tab${sel ? ' selected' : ''}`,
        'aria-selected': sel ? 'true' : 'false',
        tabindex: sel ? '0' : '-1',
        dataset: { tab: id },
        onclick: () => switchTab(id),
        onkeydown: (e) => arrowNav(e, id),
      },
      label,
      reviewFlag ? h('span', { class: 'tab-flag' }, ' (tinjau)') : null,
    );
  }

  function arrowNav(e, id) {
    const order = [...tabs.querySelectorAll('[role="tab"]')].map((b) => b.dataset.tab);
    const i = order.indexOf(id);
    let next = null;
    if (e.key === 'ArrowRight') next = order[(i + 1) % order.length];
    else if (e.key === 'ArrowLeft') next = order[(i - 1 + order.length) % order.length];
    else if (e.key === 'Home') next = order[0];
    else if (e.key === 'End') next = order[order.length - 1];
    if (next) {
      e.preventDefault();
      switchTab(next);
      tabs.querySelector(`[data-tab="${next}"]`).focus();
    }
  }

  function switchTab(id) {
    tab = id;
    dirty = false;
    message = '';
    render();
  }

  function mysteryBody(m) {
    const held = game.evidenceList();
    const nodes = [];
    nodes.push(h('h3', null, `${m.no}. ${m.question}`));

    nodes.push(h('h4', null, 'Temuan'));
    if (m.entries.length === 0) nodes.push(h('p', { class: 'muted' }, 'Belum ada temuan untuk pertanyaan ini.'));
    else {
      nodes.push(
        h(
          'ol',
          { class: 'entries' },
          m.entries.map((e) => h('li', { class: `entry kind-${e.kind}` }, h('span', { class: 'entry-kind' }, `${KIND_LABEL[e.kind] || e.kind}. `), e.text)),
        ),
      );
    }

    nodes.push(h('h4', null, 'Kesimpulanmu'));
    const c = m.conclusion;
    const health = healthText(m.health.level);
    nodes.push(
      h(
        'p',
        { class: 'conclusion-status' },
        c && c.hypothesis ? `Revisi ke-${c.revision}. ` : '',
        h('strong', null, `Kekuatan: ${health.label}. `),
        health.hint,
      ),
    );
    if (c && c.needsReview) {
      nodes.push(
        h(
          'div',
          { class: 'review-note', role: 'alert' },
          h('p', null, 'Perlu ditinjau. Bukti yang kamu andalkan berubah:'),
          h(
            'ul',
            null,
            m.health.issues.map((i) => {
              const ev = game.evidenceView(i.id);
              return h('li', null, `${ev.title}: kini `, statusChip(ev.statusLabel, statusClass(ev.status)));
            }),
          ),
        ),
      );
    }

    const hypothesisRadios = [
      h(
        'label',
        { class: 'choice' },
        h('input', { type: 'radio', name: 'hyp', value: '', checked: !(c && c.hypothesis) }),
        h('span', null, 'Belum menyimpulkan'),
      ),
      ...m.hypotheses.map((hy) =>
        h(
          'label',
          { class: 'choice' },
          h('input', { type: 'radio', name: 'hyp', value: hy.id, checked: Boolean(c && c.hypothesis === hy.id) }),
          h('span', null, hy.text),
        ),
      ),
    ];
    const cited = new Set(c ? c.evidence : []);
    const evidenceBoxes =
      held.length === 0
        ? [h('p', { class: 'muted' }, 'Belum ada bukti yang bisa dikutip.')]
        : held.map((ev) =>
            h(
              'label',
              { class: 'choice' },
              h('input', { type: 'checkbox', name: 'ev', value: ev.id, checked: cited.has(ev.id) }),
              h('span', null, ev.title, ' ', statusChip(ev.statusLabel, statusClass(ev.status))),
            ),
          );
    const status = h('p', { class: 'save-msg', role: 'status', 'aria-live': 'polite' }, message);
    const form = h(
      'form',
      {
        class: 'conclusion-form',
        onsubmit: (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const hyp = fd.get('hyp');
          const res = game.setConclusion(m.id, { hypothesis: hyp ? String(hyp) : null, evidence: fd.getAll('ev').map(String) });
          dirty = false;
          message = res.ok ? `Kesimpulan disimpan (revisi ke-${res.revision}).` : REASON_TEXT[res.reason] || 'Kesimpulan tidak bisa disimpan.';
          render();
          const live = body.querySelector('.save-msg');
          if (live) live.textContent = message;
        },
        oninput: () => {
          dirty = true;
        },
      },
      h('fieldset', null, h('legend', null, 'Dugaanmu'), hypothesisRadios),
      h('fieldset', null, h('legend', null, 'Bukti yang kamu andalkan'), evidenceBoxes),
      h('button', { type: 'submit', class: 'btn btn-primary' }, 'Simpan kesimpulan'),
      status,
    );
    nodes.push(form);

    if (c && c.history && c.history.length) {
      const lookup = new Map(m.hypotheses.map((hy) => [hy.id, hy.text]));
      nodes.push(
        h('h4', null, 'Riwayat kesimpulan'),
        h(
          'ol',
          { class: 'history' },
          c.history.map((hv) => h('li', null, `Revisi ke-${hv.revision}: ${hv.hypothesis ? lookup.get(hv.hypothesis) || hv.hypothesis : 'belum menyimpulkan'}`)),
        ),
      );
    }
    return nodes;
  }

  function chapterBody(chapters) {
    return [
      h('h3', null, 'Perjalanan'),
      h(
        'ol',
        { class: 'chapters' },
        chapters.map((c) =>
          h('li', { class: `chapter st-${c.state}` }, h('span', { class: 'ch-label' }, c.label), h('span', { class: 'ch-state' }, CHAPTER_STATE_TEXT[c.state] || c.state)),
        ),
      ),
    ];
  }

  function render() {
    const view = game.casebookView();
    tabs.replaceChildren(
      ...view.mysteries.map((m) => tabButton(m.id, m.short, m.conclusion && m.conclusion.needsReview)),
      tabButton('bab', 'Bab', false),
    );
    body.replaceChildren();
    if (tab === 'bab') {
      body.append(...chapterBody(view.chapters));
    } else {
      const m = view.mysteries.find((x) => x.id === tab) || view.mysteries[0];
      tab = m.id;
      body.append(...mysteryBody(m));
    }
  }

  return {
    dialog,
    open(initialTab) {
      if (initialTab) tab = initialTab;
      dirty = false;
      message = '';
      render();
      if (!dialog.open) dialog.showModal();
    },
    // Dipanggil saat ada entri atau status baru. Tidak menimpa pilihan yang sedang diubah.
    refresh() {
      if (dialog.open && !dirty) render();
    },
    isOpen: () => dialog.open,
  };
}
