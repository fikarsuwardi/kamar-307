/*
 * Kartu nama panggilan (standar rilis Ciptasa no. 2, logikanya di src/release/nickname.js).
 *
 * Sebelum main ia WAJIB: tanpa Batal, Esc dan klik latar tidak menutupnya, dan nama kurang dari 2 karakter
 * ditolak dengan pesan. Dari Pengaturan ia hanya mengganti nama dan bisa dibatalkan. Dialog modal, jadi cerita
 * menunggu di belakangnya, tombol pintasan (B, C, 1 sampai 9) tidak sampai ke game, dan kartu lokasi
 * (yang baru muncul 15 detik setelah main dimulai) tidak tampil bersamanya.
 *
 * Satu dialog dipakai berulang. `open({ required, onDone })`: onDone(saved) berjalan saat kartu tertutup;
 * saved false bila dibatalkan.
 */
import { h } from './dom.js';

export function createNicknameCard({ release }) {
  const N = release.nickname;
  const input = h('input', {
    id: 'nick-input',
    type: 'text',
    class: 'text-input',
    maxlength: N.MAX,
    placeholder: `${N.MIN} sampai ${N.MAX} karakter`,
    'aria-label': 'Nama panggilan',
    'aria-describedby': 'nick-msg nick-note',
    autocomplete: 'nickname',
    autocapitalize: 'words',
    spellcheck: 'false',
    enterkeyhint: 'done',
  });
  const lead = h('p', { class: 'nick-lead' }, 'Mau dipanggil apa? Isi nama panggilan untuk mulai main.');
  const msg = h('p', { class: 'nick-msg', id: 'nick-msg', role: 'status', 'aria-live': 'polite' });
  const note = h('p', { class: 'muted nick-note', id: 'nick-note' }, 'Hanya untuk statistik pemain. Hanya developer yang melihatnya, dan bisa diubah di Pengaturan.');
  const btnCancel = h('button', { type: 'button', class: 'btn nick-cancel', onclick: () => finish(false) }, 'Batal');
  const btnSave = h('button', { type: 'submit', class: 'btn btn-primary nick-save' }, 'Lanjut');
  const form = h(
    'form',
    { class: 'nick-form', novalidate: true, onsubmit: submit },
    lead,
    input,
    msg,
    note,
    h('div', { class: 'dlg-actions' }, btnCancel, btnSave),
  );
  const dialog = h('dialog', { class: 'panel panel-small', 'aria-labelledby': 'nick-title' }, h('header', { class: 'panel-head' }, h('h2', { id: 'nick-title' }, 'Nama panggilanmu')), form);

  let required = false;
  let saved = false;
  let onDone = null;

  function submit(e) {
    e.preventDefault();
    const name = N.clean(input.value);
    if (!N.valid(name)) {
      msg.textContent = `Nama panggilan ${N.MIN} sampai ${N.MAX} karakter.`;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    if (!N.save(name)) {
      msg.textContent = 'Nama tidak bisa disimpan.';
      return;
    }
    saved = true;
    N.sync();
    dialog.close();
  }

  function finish(ok) {
    saved = ok;
    dialog.close();
  }

  input.addEventListener('input', () => {
    msg.textContent = '';
    input.removeAttribute('aria-invalid');
  });

  // Kartu wajib: Esc dan permintaan tutup lain tidak menutupnya. Chrome membatalkan perlindungan ini pada Esc
  // kedua berturut-turut tanpa interaksi, jadi bila dialog tetap tertutup tanpa nama, ia dibuka lagi.
  dialog.addEventListener('cancel', (e) => {
    if (required) e.preventDefault();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && required) e.preventDefault();
  });
  dialog.addEventListener('close', () => {
    if (required && !saved) {
      queueMicrotask(() => {
        if (!dialog.open) dialog.showModal();
      });
      return;
    }
    const done = onDone;
    onDone = null;
    required = false;
    if (done) done(saved);
  });

  return {
    dialog,
    isOpen: () => dialog.open,
    open(opts = {}) {
      if (dialog.open) return;
      required = Boolean(opts.required);
      saved = false;
      onDone = opts.onDone || null;
      const current = release.nickname.load();
      input.value = current ? current.name : '';
      msg.textContent = '';
      input.removeAttribute('aria-invalid');
      lead.hidden = !required;
      btnCancel.hidden = required;
      btnSave.textContent = required ? 'Lanjut' : 'Simpan';
      dialog.showModal();
      input.focus({ preventScroll: true });
    },
  };
}
