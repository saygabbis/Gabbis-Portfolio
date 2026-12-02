import { $$, esc } from '../core/dom';
import { openLightbox, type LightboxItem } from '../core/lightbox';
import { full, ratio, thumb, year, type Art } from '../data/art';
import { t } from '../i18n';

/** "Autoral · 2024": categoria no singular e ano. */
export const artMeta = (a: Art) => `${t().art.one[a.cat]} · ${year(a)}`;

/** Quadro de uma arte (corta no formato `shape`, ex. "4 / 5"); abre no visualizador ao clicar. */
export const artTile = (a: Art, i: number, shape = '4 / 5') => `
  <button type="button" class="tile" data-art="${i}" data-reveal style="aspect-ratio:${shape}" aria-label="${esc(a.title)}">
    <img src="${thumb(a.id)}" alt="" loading="lazy" decoding="async" />
    <span class="tile-cap"><strong>${esc(a.title)}</strong><span>${esc(artMeta(a))}</span></span>
  </button>`;

/** Faz os quadros [data-art] dentro de `root` abrirem `list` no visualizador. */
export function bindGallery(root: ParentNode, list: Art[]) {
  const items: LightboxItem[] = list.map((a) => ({
    type: 'image',
    src: full(a.id),
    preview: thumb(a.id),
    title: a.title,
    meta: artMeta(a),
    ratio: ratio(a.id),
  }));
  $$('[data-art]', root).forEach((btn) => btn.addEventListener('click', () => openLightbox(items, Number(btn.dataset.art))));
}
