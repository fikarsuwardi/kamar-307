/*
 * Panel Pengaturan: volume, teks suara, kurangi gerakan, petunjuk hotspot, teks besar, hapus simpanan.
 * Bisa dibuka dari layar judul dan saat bermain (standar rilis Ciptasa no. 3).
 *
 * Slot rilis: di bawah ada tempat kosong untuk komponen standar rilis (pemberitahuan pencatat kunjungan,
 * nama panggilan, tombol Trakteer dan Ko-fi, form review). Selama RELEASE.enabled false, slot tidak
 * menggambar apa pun, jadi tidak ada tombol palsu. Lihat docs/roadmap.md bagian "Syarat sebelum rilis".
 */
import { h } from './dom.js';
import { RELEASE, featureOn } from '../../data/release.js';

const SLIDERS = [
  { key: 'master', label: 'Volume utama' },
  { key: 'ambience', label: 'Suasana (hujan, dengung, jam)' },
  { key: 'effects', label: 'Efek suara (ketukan, langkah, suara)' },
];

// Titik sambung standar rilis. Sengaja kosong sampai Fikar meminta rilis pertama.
export function renderReleaseSlot(slot) {
  slot.replaceChildren();
  if (!RELEASE.enabled) {
    slot.hidden = true;
    return;
  }
  slot.hidden = false;
  // Contoh pola saat fitur nanti diaktifkan:
  //   if (featureOn('visitLog')) slot.append(renderVisitNotice());
  //   if (featureOn('support')) slot.append(renderSupportLinks());   // Trakteer dan Ko-fi selalu berdua
  //   if (featureOn('review')) slot.append(renderReviewForm());
  void featureOn;
}

export function createSettingsPanel({ settings, director, game }) {
  const slot = h('div', { class: 'release-slot', hidden: true });
  const deleteBox = h('div', { class: 'delete-box' });
  const form = h('div', { class: 'settings-body' });
  const dialog = h(
    'dialog',
    { class: 'panel', 'aria-labelledby': 'st-title' },
    h(
      'header',
      { class: 'panel-head' },
      h('h2', { id: 'st-title' }, 'Pengaturan'),
      h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => dialog.close() }, 'Tutup'),
    ),
    form,
    slot,
  );
  let confirmingDelete = false;

  function slider(def, value) {
    const id = `vol-${def.key}`;
    const out = h('output', { for: id }, `${Math.round(value * 100)}`);
    const input = h('input', { type: 'range', id, min: '0', max: '100', step: '5', value: String(Math.round(value * 100)), 'aria-label': def.label });
    input.addEventListener('input', () => {
      out.textContent = input.value;
      settings.update({ volume: { [def.key]: Number(input.value) / 100 } });
    });
    return h('div', { class: 'row' }, h('label', { for: id }, def.label), h('div', { class: 'range' }, input, out));
  }

  function checkbox(id, label, checked, onChange, help) {
    const input = h('input', { type: 'checkbox', id, checked });
    input.addEventListener('change', () => onChange(input.checked));
    return h('div', { class: 'row row-check' }, input, h('label', { for: id }, label), help ? h('p', { class: 'help' }, help) : null);
  }

  function deleteSection() {
    deleteBox.replaceChildren();
    const has = game.hasSave();
    if (!confirmingDelete) {
      deleteBox.append(
        h('button', { type: 'button', class: 'btn btn-danger', disabled: !has, onclick: () => ((confirmingDelete = true), deleteSection()) }, 'Hapus simpanan'),
        h('p', { class: 'help' }, has ? 'Progres tersimpan otomatis di peramban ini saja dan tidak dikirim ke mana pun.' : 'Belum ada simpanan.'),
      );
      return;
    }
    const confirm = h(
      'div',
      { class: 'confirm', role: 'alert' },
      h('p', null, 'Semua progres, bukti, dan catatan kasus akan hilang. Pengaturan ini tetap tersimpan.'),
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn-danger',
          onclick: () => {
            game.deleteSave();
            confirmingDelete = false;
            render();
            document.dispatchEvent(new CustomEvent('k307:save-deleted'));
          },
        },
        'Ya, hapus simpanan',
      ),
      h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => ((confirmingDelete = false), deleteSection()) }, 'Batal'),
    );
    deleteBox.append(confirm);
    confirm.querySelector('button').focus();
  }

  function render() {
    const s = settings.get();
    const reduce = h('select', { id: 'st-reduce' });
    for (const [value, label] of [
      ['auto', 'Ikuti pengaturan perangkat'],
      ['ya', 'Ya, kurangi gerakan'],
      ['tidak', 'Tidak'],
    ]) {
      reduce.append(h('option', { value, selected: s.reduceMotion === value }, label));
    }
    reduce.addEventListener('change', () => settings.update({ reduceMotion: reduce.value }));

    form.replaceChildren(
      h('section', { class: 'group' }, h('h3', null, 'Suara'), ...SLIDERS.map((d) => slider(d, s.volume[d.key])), h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => director.testSound() }, 'Coba suara')),
      h(
        'section',
        { class: 'group' },
        h('h3', null, 'Bantuan'),
        checkbox('st-captions', 'Tampilkan teks suara', s.captions, (v) => settings.update({ captions: v }), 'Kata-kata dan bunyi penting ditulis di layar.'),
        h('div', { class: 'row' }, h('label', { for: 'st-reduce' }, 'Kurangi gerakan'), reduce),
        checkbox('st-hint', 'Tunjukkan titik yang bisa diperiksa', s.hintHotspots, (v) => settings.update({ hintHotspots: v }), 'Menampilkan garis tipis dan nama di setiap titik.'),
        checkbox('st-big', 'Teks lebih besar', s.bigText, (v) => settings.update({ bigText: v })),
      ),
      h(
        'section',
        { class: 'group' },
        h('h3', null, 'Pintasan keyboard'),
        h(
          'ul',
          { class: 'keys' },
          h('li', null, h('kbd', null, 'B'), ' membuka Bukti'),
          h('li', null, h('kbd', null, 'C'), ' membuka Catatan Kasus'),
          h('li', null, h('kbd', null, '1'), ' sampai ', h('kbd', null, '9'), ' memilih jawaban dialog'),
          h('li', null, h('kbd', null, 'Tab'), ' dan ', h('kbd', null, 'Enter'), ' menjelajah dan memeriksa titik'),
          h('li', null, h('kbd', null, 'Esc'), ' menutup panel'),
        ),
      ),
      h('section', { class: 'group' }, h('h3', null, 'Data'), deleteBox),
    );
    deleteSection();
    renderReleaseSlot(slot);
  }

  dialog.addEventListener('close', () => {
    confirmingDelete = false;
  });

  return {
    dialog,
    open() {
      confirmingDelete = false;
      render();
      if (!dialog.open) dialog.showModal();
    },
    isOpen: () => dialog.open,
  };
}
