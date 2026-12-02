import { bindCopy } from '../core/copy';
import { $, each, esc, reducedMotion } from '../core/dom';
import { EMAIL, socials } from '../data/socials';
import { t } from '../i18n';
import { icon } from './icons';

/** Cartão de contato + linha final. Aparece no fim de todas as páginas. */
export function renderFooter() {
  const f = t().footer;
  return `
  <section class="contact wrap" id="contato" aria-labelledby="contact-title">
    <div class="cta-card" data-reveal>
      <span class="blob blob-coral" aria-hidden="true"></span>
      <span class="blob blob-lilac" aria-hidden="true"></span>
      <div class="cta-inner">
        <div class="cta-text">
          <h2 class="h2" id="contact-title">${esc(f.contactTitle)}</h2>
          <p>${esc(f.contactText)}</p>
        </div>
        <div class="cta-actions">
          <button type="button" class="btn btn-primary btn-lg copy-mail" data-copy="${EMAIL}" aria-label="${esc(f.copyHint)}: ${EMAIL}" title="${esc(f.copyHint)}">
            ${icon('mail', 18)}<span class="copy-label">${EMAIL}</span>
          </button>
          <ul class="socials" aria-label="${esc(f.socials)}">
            ${each(
              socials,
              (s) =>
                `<li><a class="social" href="${s.url}" target="_blank" rel="noopener" aria-label="${esc(s.label)}" title="${esc(s.label)} · ${esc(s.handle)}">${icon(s.icon, 19)}</a></li>`,
            )}
          </ul>
        </div>
      </div>
    </div>
  </section>
  <footer class="site-footer wrap">
    <span>© ${new Date().getFullYear()} Gabbis · amysuu.cloud</span>
    <button type="button" class="lnk to-top">${esc(f.top)} <span aria-hidden="true">↑</span></button>
  </footer>`;
}

export function mountFooter(root: HTMLElement) {
  bindCopy(root, t().footer.copied);
  $('.to-top', root)?.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    $<HTMLElement>('#main')?.focus({ preventScroll: true });
  });
}
