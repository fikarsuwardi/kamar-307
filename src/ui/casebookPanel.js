/*
 * Panel Catatan Kasus: empat misteri tetap, tiap misteri berisi temuan otomatis dan kesimpulan pemain
 * yang bisa diubah kapan saja, ditambah tab Linimasa dan ringkasan bab. Mulai Bab 6 pertanyaan "Siapa yang membunuh
 * Maya" punya bagian Tuduhan: pilih tersangka dan bukti yang diandalkan, lihat kekuatannya, ubah sampai keputusan terakhir di
 * lobi (sesudah itu terkunci). Tuduhan tersimpan di casebook.accusations dan tidak menentukan ending, hanya epilognya.
 *
 * Linimasa disusun dengan tombol, bukan seret: "Tambahkan ke linimasa" menaruh peristiwa di akhir susunan,
 * lalu "Naik", "Turun", dan "Lepas" mengaturnya. Semuanya tombol biasa (44 px), jadi jalan di layar
 * sentuh, keyboard, dan pembaca layar tanpa gestur khusus.
 */
import { h, statusChip } from './dom.js';
import { statusClass, healthText, timelineSummary, CHAPTER_STATE_TEXT, accusationText, accusationSummary, accusationReason } from './model.js';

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
  let accMessage = '';
  // Pilihan di form tuduhan yang belum berhasil dicatat. Dipertahankan saat tuduhan ditolak supaya pemain tidak memilih ulang.
  let accDraft = null;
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
    accMessage = '';
    accDraft = null;
    render();
  }

  // ---------- Tuduhan ----------

  function accusationSection(m) {
    const a = m.accusation;
    const held = game.evidenceList();
    const latest = a.latest;
    const nameOf = (id) => (a.suspects.find((s) => s.id === id) || { name: id }).name;
    const pickedSuspect = accDraft ? accDraft.suspect : latest ? latest.suspect : '';
    const cited = new Set(accDraft ? accDraft.evidence : latest ? latest.evidence : []);
    const result = latest
      ? h(
          'div',
          { class: 'accusation-result' },
          h('p', null, accusationSummary(latest, nameOf(latest.suspect))),
          h(
            'ul',
            null,
            latest.evidence.map((id) => {
              const ev = game.evidenceView(id);
              return h('li', null, `${ev.title}: `, statusChip(ev.statusLabel, statusClass(ev.status)));
            }),
          ),
        )
      : h('p', { class: 'muted' }, 'Kamu belum menuduh siapa pun. Kamu boleh menuduh begitu bukti yang kamu pegang terasa cukup, dan boleh mengubahnya sampai kamu mengambil keputusan terakhir di lobi.');
    const status = h('p', { class: 'save-msg', role: 'status', 'aria-live': 'polite' }, accMessage);
    const form = h(
      'form',
      {
        class: 'conclusion-form accusation-form',
        onsubmit: (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const suspect = fd.get('tersangka');
          const res = game.accuse(m.id, { suspect: suspect ? String(suspect) : '', evidence: fd.getAll('bukti').map(String) });
          dirty = false;
          accDraft = res.ok ? null : { suspect: suspect ? String(suspect) : '', evidence: fd.getAll('bukti').map(String) };
          accMessage = res.ok ? `Tuduhan dicatat: ${nameOf(res.record.suspect)}. Kamu boleh mengubahnya sampai keputusan terakhir.` : accusationReason(res.reason, res.needed || a.minEvidence);
          render();
          const live = body.querySelector('.accusation-form .save-msg');
          if (live) live.textContent = accMessage;
          // render() menggambar ulang panel; fokus dikembalikan ke tombol supaya keyboard dan pembaca layar tidak kehilangan tempat.
          const again = body.querySelector('.accusation-form button[type="submit"]');
          if (again) again.focus();
        },
        oninput: () => {
          dirty = true;
          const fd = new FormData(form);
          const suspect = fd.get('tersangka');
          accDraft = { suspect: suspect ? String(suspect) : '', evidence: fd.getAll('bukti').map(String) };
        },
      },
      h(
        'fieldset',
        null,
        h('legend', null, 'Siapa yang kamu tuduh'),
        a.suspects.map((s) =>
          h(
            'label',
            { class: 'choice' },
            h('input', { type: 'radio', name: 'tersangka', value: s.id, checked: pickedSuspect === s.id }),
            h('span', null, s.name),
          ),
        ),
      ),
      h(
        'fieldset',
        null,
        h('legend', null, `Bukti yang kamu andalkan (sedikitnya ${a.minEvidence})`),
        held.length === 0
          ? [h('p', { class: 'muted' }, 'Belum ada bukti yang bisa dikutip.')]
          : held.map((ev) =>
              h(
                'label',
                { class: 'choice' },
                h('input', { type: 'checkbox', name: 'bukti', value: ev.id, checked: cited.has(ev.id) }),
                h('span', null, ev.title, ' ', statusChip(ev.statusLabel, statusClass(ev.status))),
              ),
            ),
      ),
      h('button', { type: 'submit', class: 'btn btn-primary' }, latest ? 'Ubah tuduhan' : 'Catat tuduhan'),
      status,
    );
    const history =
      a.history.length > 1
        ? [
            h('h4', null, 'Riwayat tuduhan'),
            h(
              'ol',
              { class: 'history' },
              a.history.map((r) => h('li', null, `${nameOf(r.suspect)}, kekuatan ${accusationText(r.strength).label.toLowerCase()}, ${r.evidence.length} bukti`)),
            ),
          ]
        : [];
    return [
      h('h4', null, 'Tuduhan'),
      h('p', { class: 'muted' }, 'Tuduhan tidak mengakhiri apa pun. Ia hanya dicatat, dan kekuatannya dinilai dari status bukti yang kamu pilih. Kamu boleh menggantinya sampai kamu mengambil keputusan terakhir di lobi, sesudah itu tuduhan terkunci.'),
      result,
      a.locked ? h('p', { class: 'muted accusation-locked', role: 'status' }, 'Tuduhan ini terkunci karena kamu sudah mengambil keputusan terakhir. Ia dinilai apa adanya.') : form,
      ...history,
    ];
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
    if (m.accusation) nodes.push(h('section', { class: 'accusation', 'aria-label': 'Tuduhan' }, accusationSection(m)));
    return nodes;
  }

  // ---------- Linimasa ----------

  // Setelah tombol ditekan, panel digambar ulang dan fokus dikembalikan ke peristiwa yang sama.
  function focusItem(id, prefer) {
    const item = body.querySelector(`[data-item="${id}"]`);
    const pick = item && ([...item.querySelectorAll('button:not([disabled])')].find((b) => b.dataset.act === prefer) || item.querySelector('button:not([disabled])'));
    if (pick) return pick.focus();
    const st = body.querySelector('.tl-status');
    if (st) {
      st.setAttribute('tabindex', '-1');
      st.focus();
    }
  }

  function timelineAct(id, act) {
    if (act === 'tambah') game.placeOnTimeline(id);
    else if (act === 'naik') game.moveOnTimeline(id, -1);
    else if (act === 'turun') game.moveOnTimeline(id, 1);
    else if (act === 'lepas') game.removeFromTimeline(id);
    render();
    focusItem(id, act === 'tambah' ? 'turun' : act);
  }

  function timelineItem(e, actions) {
    const src = e.sourceStatus
      ? h(
          'span',
          { class: 'tl-source' },
          `Sumber: ${e.sourceTitle} `,
          statusChip(e.sourceStatusLabel, statusClass(e.sourceStatus)),
          e.unreliable ? h('span', { class: 'tl-doubt' }, ' (sumbernya meragukan)') : null,
        )
      : null;
    return h(
      'li',
      { class: 'tl-item', dataset: { item: e.id } },
      h('div', { class: 'tl-text' }, h('span', { class: 'tl-label' }, e.label), src),
      h(
        'div',
        { class: 'tl-actions' },
        actions.map(({ act, text, disabled }) =>
          h(
            'button',
            {
              type: 'button',
              class: 'btn tl-btn',
              disabled,
              dataset: { act },
              'aria-label': `${text}: ${e.label}`,
              onclick: () => timelineAct(e.id, act),
            },
            text,
          ),
        ),
      ),
    );
  }

  function timelineBody() {
    const v = game.timelineView();
    const last = v.placed.length - 1;
    return [
      h('h3', null, 'Linimasa'),
      h('p', { class: 'muted' }, 'Susun peristiwa dari yang paling lama sampai yang paling baru. Tambahkan peristiwa, lalu geser dengan tombol Naik dan Turun. Peristiwa baru muncul saat bukti yang mendasarinya sudah kamu temukan.'),
      h('p', { class: 'tl-status', role: 'status', 'aria-live': 'polite' }, timelineSummary(v)),
      h('h4', null, 'Susunanmu (paling lama di atas)'),
      v.placed.length === 0
        ? h('p', { class: 'muted' }, 'Belum ada yang ditaruh.')
        : h(
            'ol',
            { class: 'tl-list' },
            v.placed.map((e, i) =>
              timelineItem(e, [
                { act: 'naik', text: 'Naik', disabled: i === 0 },
                { act: 'turun', text: 'Turun', disabled: i === last },
                { act: 'lepas', text: 'Lepas', disabled: false },
              ]),
            ),
          ),
      h('h4', null, 'Belum ditaruh'),
      v.available.length === 0
        ? h('p', { class: 'muted' }, v.total === 0 ? 'Belum ada peristiwa.' : 'Semua peristiwa sudah ditaruh.')
        : h('ul', { class: 'tl-list' }, v.available.map((e) => timelineItem(e, [{ act: 'tambah', text: 'Tambahkan ke linimasa', disabled: false }]))),
    ];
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
      tabButton('linimasa', 'Linimasa', false),
      tabButton('bab', 'Bab', false),
    );
    body.replaceChildren();
    if (tab === 'bab') {
      body.append(...chapterBody(view.chapters));
    } else if (tab === 'linimasa') {
      body.append(...timelineBody());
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
      accDraft = null;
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
