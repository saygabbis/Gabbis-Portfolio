import { $, $$ } from './dom';

/** Avisa leitores de tela (região aria-live criada no main.ts). */
export function announce(text: string) {
  const live = $('#live');
  if (!live) return;
  live.textContent = '';
  requestAnimationFrame(() => (live.textContent = text));
}

/**
 * Botões [data-copy="texto"] copiam o texto. O rótulo (.copy-label) vira `copied` por um instante.
 * Se o navegador não deixar copiar, abre o e-mail (mailto).
 */
export function bindCopy(root: ParentNode, copied: string) {
  $$<HTMLButtonElement>('[data-copy]', root).forEach((btn) => {
    const label = $('.copy-label', btn);
    const original = label?.textContent ?? '';
    let timer = 0;
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy!;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        location.href = `mailto:${value}`;
        return;
      }
      if (label) label.textContent = copied;
      btn.classList.add('is-copied');
      announce(copied);
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (label) label.textContent = original;
        btn.classList.remove('is-copied');
      }, 1600);
    });
  });
}
