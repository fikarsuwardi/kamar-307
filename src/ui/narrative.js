/*
 * Panel di bawah panggung: deskripsi ruangan, catatan narasi (log), kotak dialog, dan tombol
 * "Lewati" saat urutan cerita berjalan. Saat dialog aktif, log disembunyikan supaya layar kecil tidak penuh.
 */
import { h, append } from './dom.js';
import { speakerName } from '../../data/characters.js';

const LOG_LIMIT = 14;

export function createNarrative({ onAdvance, onChoose, onSkip }) {
  const desc = h('p', { class: 'room-desc' });
  const log = h('div', { class: 'log', role: 'log', 'aria-live': 'polite', 'aria-relevant': 'additions', 'aria-label': 'Catatan perjalanan' });
  const dialogue = h('div', { class: 'dialogue', hidden: true });
  const busyBar = h(
    'div',
    { class: 'busy-bar', hidden: true },
    h('p', { class: 'busy-text' }, 'Waktu berjalan. Dengarkan.'),
    h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => onSkip() }, 'Lewati adegan ini'),
  );
  const el = h('section', { class: 'narrative', 'aria-label': 'Cerita' }, desc, busyBar, dialogue, log);

  function addLine({ text, kind = 'aksi' }) {
    log.append(h('p', { class: `line k-${kind}` }, text));
    while (log.children.length > LOG_LIMIT) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  function renderDialogue(view, { focus = true } = {}) {
    el.classList.toggle('in-dialogue', Boolean(view));
    if (!view || view.done) {
      dialogue.hidden = true;
      dialogue.replaceChildren();
      return;
    }
    dialogue.hidden = false;
    const name = view.who ? speakerName(view.who) : '';
    const body = [
      name ? h('p', { class: 'speaker' }, name) : null,
      h('p', { class: `dlg-text${view.who === 'narator' ? ' narator' : ''}` }, view.text),
    ];
    let actions;
    let first;
    if (view.kind === 'line') {
      first = h('button', { type: 'button', class: 'btn btn-primary', onclick: () => onAdvance() }, 'Lanjut');
      actions = h('div', { class: 'dlg-actions' }, first);
    } else {
      const items = view.options.map((o) =>
        h(
          'button',
          { type: 'button', class: 'btn btn-option', 'aria-keyshortcuts': String(o.index + 1), onclick: () => onChoose(o.index) },
          h('span', { class: 'opt-no', 'aria-hidden': 'true' }, `${o.index + 1}`),
          h('span', { class: 'opt-text' }, o.text),
        ),
      );
      first = items[0];
      actions = h('div', { class: 'dlg-options', role: 'group', 'aria-label': 'Pilihan jawabanmu' }, items);
    }
    // append() melewati null; replaceChildren bawaan akan menulisnya sebagai teks "null".
    dialogue.replaceChildren();
    append(dialogue, [body, actions]);
    if (focus && first) first.focus({ preventScroll: true });
  }

  return {
    el,
    addLine,
    renderDialogue,
    setDescription(lines) {
      desc.textContent = lines.join(' ');
    },
    clearLog() {
      log.replaceChildren();
    },
    setBusy(busy, skippable) {
      busyBar.hidden = !busy;
      busyBar.querySelector('button').hidden = !skippable;
    },
    optionCount() {
      return dialogue.hidden ? 0 : dialogue.querySelectorAll('.btn-option').length;
    },
    chooseByIndex(i) {
      const b = dialogue.querySelectorAll('.btn-option')[i];
      if (b) b.click();
    },
  };
}
