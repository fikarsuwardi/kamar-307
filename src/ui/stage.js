/*
 * Panggung: gambar ruangan (SVG) ditambah tombol hotspot di atasnya, bar teks suara, dan kerudung hening.
 * Digambar ulang hanya bila ruangan, keadaan gambar, atau hotspot berubah (stageSignature), sehingga
 * fokus keyboard tidak lepas setiap kali cerita menambah satu baris narasi.
 */
import { h } from './dom.js';
import { renderArt } from './art.js';
import { hotspotBox, stageSignature } from './model.js';

export function createStage({ onHotspot }) {
  const title = h('h2', { class: 'stage-title', tabindex: '-1' });
  const art = h('div', { class: 'stage-art' });
  const layer = h('div', { class: 'hotspots', role: 'group', 'aria-label': 'Hal yang bisa diperiksa' });
  const hush = h('div', { class: 'hush-veil', 'aria-hidden': 'true' });
  const caption = h('p', { class: 'caption-bar', role: 'status', 'aria-live': 'polite', hidden: true });
  const el = h('div', { class: 'stage' }, art, layer, hush, title, caption);
  let signature = '';
  let captionTimer = null;

  function buildHotspot(hs) {
    const box = hotspotBox(hs);
    const btn = h(
      'button',
      { type: 'button', class: 'hotspot', 'aria-label': hs.label, dataset: { id: hs.id } },
      h('span', { class: 'hs-label', 'aria-hidden': 'true' }, hs.label),
    );
    if (hs.y - hs.h / 2 < 20) btn.classList.add('label-below');
    if (hs.x < 14) btn.classList.add('label-left');
    else if (hs.x > 86) btn.classList.add('label-right');
    btn.style.left = box.left;
    btn.style.top = box.top;
    btn.style.width = box.width;
    btn.style.height = box.height;
    btn.addEventListener('click', () => onHotspot(hs.id));
    return btn;
  }

  function render(view, { locked = false } = {}) {
    const sig = stageSignature(view);
    if (sig !== signature) {
      signature = sig;
      const active = document.activeElement;
      const focusedId = layer.contains(active) ? active.dataset.id : null;
      art.innerHTML = renderArt(view.art, view.artState);
      layer.replaceChildren(...view.hotspots.map(buildHotspot));
      title.textContent = view.title;
      if (focusedId) {
        const again = layer.querySelector(`[data-id="${focusedId}"]`);
        if (again) again.focus();
      }
    }
    el.classList.toggle('locked', locked);
    for (const b of layer.children) b.setAttribute('aria-disabled', locked ? 'true' : 'false');
  }

  return {
    el,
    render,
    focusTitle: () => title.focus({ preventScroll: true }),
    focusHotspot(id) {
      const b = layer.querySelector(`[data-id="${id}"]`);
      if (b) b.focus({ preventScroll: true });
      return Boolean(b);
    },
    setHush(on) {
      el.classList.toggle('hening', on);
    },
    showCaption(text, ms) {
      caption.textContent = text;
      caption.hidden = false;
      clearTimeout(captionTimer);
      captionTimer = setTimeout(() => {
        caption.hidden = true;
        caption.textContent = '';
      }, ms);
    },
    hideCaption() {
      clearTimeout(captionTimer);
      caption.hidden = true;
      caption.textContent = '';
    },
    resetSignature() {
      signature = '';
    },
  };
}
