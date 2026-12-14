/*
 * Form review (standar rilis Ciptasa no. 6, logikanya di src/release/review.js). Dibuka hanya dari baris Review
 * di Pengaturan, sesudah pemain pernah main: tanpa pop-up dan tidak ada di layar ending. Dialog modal yang
 * ditumpuk di atas Pengaturan, jadi Esc atau Batal kembali ke Pengaturan.
 *
 * Isi yang belum terkirim disimpan selama halaman ini terbuka, jadi pengiriman yang gagal atau form yang
 * tertutup tanpa sengaja tidak menghilangkan tulisan. Sesudah review terkirim, form berikutnya dimulai dari
 * review itu (`k307:review`). Review hanya dibaca pembuat game dan tidak pernah ditampilkan ke publik.
 */
import { h } from './dom.js';
import { SCORES, TEXT_MAX, NAME_MAX, EMPTY_DRAFT } from '../release/review.js';

const MESSAGES = Object.freeze({
  perlu_skor: 'Pilih skor 1 sampai 10.',
  offline: 'Kamu sedang offline. Sambungkan internet lalu coba lagi.',
  busy: 'Lagi banyak review yang masuk. Coba lagi nanti.',
  failed: 'Review gagal dikirim. Coba lagi nanti.',
  blocked: 'Review hanya bisa dikirim dari situs resmi game ini.',
});

export function createReviewForm({ release }) {
  let draft = null; // isi form yang belum terkirim, selama halaman ini terbuka
  let onClose = null;
  let sending = false;
  let sent = false;

  const dialog = h('dialog', { class: 'panel', 'aria-labelledby': 'rv-title' });

  function startingDraft() {
    if (draft) return { ...draft };
    const saved = release.review.load();
    return saved ? { score: saved.score, text: saved.text, name: saved.name, anonymous: saved.anonymous } : { ...EMPTY_DRAFT };
  }

  function renderThanks() {
    dialog.replaceChildren(
      h('header', { class: 'panel-head' }, h('h2', { id: 'rv-title' }, 'Review-mu')),
      h('p', { class: 'rv-message', role: 'status' }, 'Terima kasih! Review-mu sudah terkirim.'),
      h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-primary rv-done', onclick: () => dialog.close() }, 'Selesai')),
    );
    dialog.querySelector('.rv-done').focus({ preventScroll: true });
  }

  function renderForm() {
    const form = startingDraft();
    const keep = () => {
      draft = { ...form };
    };
    const message = h('p', { class: 'rv-message', role: 'status', 'aria-live': 'polite' });
    const say = (text) => {
      message.textContent = text || '';
    };

    // Radio asli: panah keyboard berpindah sendiri dan terbaca sebagai satu kelompok.
    const radios = SCORES.map((n) => {
      const radio = h('input', { type: 'radio', name: 'rv-score', value: String(n) });
      radio.checked = form.score === n;
      radio.addEventListener('change', () => {
        form.score = n;
        keep();
        say('');
      });
      return radio;
    });
    const scores = h(
      'fieldset',
      { class: 'rv-scores' },
      h('legend', { class: 'rv-label' }, 'Skor (1 sampai 10)'),
      h('div', { class: 'rv-grid' }, radios.map((radio) => h('label', { class: 'rv-pick' }, radio, h('span', null, radio.value)))),
    );

    const text = h('textarea', { id: 'rv-text', class: 'text-input rv-text', rows: 4, maxlength: TEXT_MAX, placeholder: 'Apa yang kamu suka? Apa yang bisa lebih baik?' });
    text.value = form.text;
    text.addEventListener('input', () => {
      form.text = text.value;
      keep();
    });

    const name = h('input', { id: 'rv-name', type: 'text', class: 'text-input rv-name', maxlength: NAME_MAX, placeholder: 'Namamu', autocomplete: 'off' });
    name.value = form.name;
    name.disabled = form.anonymous;
    name.addEventListener('input', () => {
      form.name = name.value;
      keep();
    });

    const anonymous = h('input', { id: 'rv-anon', type: 'checkbox', class: 'rv-anon' });
    anonymous.checked = form.anonymous;
    anonymous.addEventListener('change', () => {
      form.anonymous = anonymous.checked;
      name.disabled = anonymous.checked;
      keep();
    });

    // Jebakan bot: tersembunyi dari orang dan pembaca layar, diisi bot pengisi form. Laporan membuang yang terisi.
    const website = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });

    const btnSend = h('button', { type: 'button', class: 'btn btn-primary rv-send' }, 'Kirim review');
    btnSend.addEventListener('click', async () => {
      if (sending) return;
      sending = true;
      btnSend.disabled = true;
      say('');
      let result;
      try {
        result = await release.review.send(form, website.value);
      } catch (e) {
        result = { outcome: 'failed' };
      }
      sending = false;
      btnSend.disabled = false;
      if (result.outcome === 'perlu_skor') radios[0].focus({ preventScroll: true });
      if (result.outcome !== 'sent') {
        if (dialog.open) say(MESSAGES[result.outcome] || MESSAGES.failed);
        return;
      }
      draft = null;
      sent = true;
      // Ditutup selama mengirim: tersimpan, tanpa pop-up.
      if (dialog.open) renderThanks();
    });

    dialog.replaceChildren(
      h('header', { class: 'panel-head' }, h('h2', { id: 'rv-title' }, 'Review-mu')),
      h(
        'form',
        { class: 'rv-form', novalidate: true, onsubmit: (e) => e.preventDefault() },
        scores,
        h('label', { class: 'rv-field', for: 'rv-text' }, h('span', { class: 'rv-label' }, 'Review (boleh kosong)')),
        text,
        h('label', { class: 'rv-field', for: 'rv-name' }, h('span', { class: 'rv-label' }, 'Nama')),
        name,
        h('label', { class: 'rv-check', for: 'rv-anon' }, anonymous, h('span', null, 'Kirim sebagai anonim')),
        h('div', { class: 'rv-trap', 'aria-hidden': 'true' }, website),
        h('p', { class: 'muted rv-note' }, 'Review hanya dibaca pembuat game dan tidak ditampilkan ke publik. Kalau dikirim lagi, review lamamu diganti.'),
        message,
        h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn rv-cancel', onclick: () => dialog.close() }, 'Batal'), btnSend),
      ),
    );
    return radios.find((r) => r.checked) || radios[0];
  }

  dialog.addEventListener('close', () => {
    const done = onClose;
    onClose = null;
    if (done) done(sent);
  });

  return {
    dialog,
    isOpen: () => dialog.open,
    // `done(sent)` berjalan saat form tertutup (Pengaturan digambar ulang di sana).
    open(done) {
      if (dialog.open) return;
      onClose = done || null;
      sent = false;
      sending = false;
      const first = renderForm();
      dialog.showModal();
      // Mulai dari skor, bukan dari tombol.
      first.focus({ preventScroll: true });
    },
  };
}
