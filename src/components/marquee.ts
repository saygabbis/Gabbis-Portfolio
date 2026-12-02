import { each, esc } from '../core/dom';
import { icon } from './icons';

/** Faixa de palavras passando sem parar, separadas por estrelinhas. É só decoração (as palavras já estão na página). */
export const marquee = (words: string[]) => {
  const row = each(words, (w) => `<span class="marquee-item">${esc(w)}${icon('star', 16)}</span>`);
  return `
  <div class="marquee" aria-hidden="true">
    <div class="marquee-track">${row}${row}</div>
  </div>`;
};
