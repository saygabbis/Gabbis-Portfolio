import { icon } from '../components/icons';
import { bindCopy } from '../core/copy';
import { $, each, esc } from '../core/dom';
import { openLightbox } from '../core/lightbox';
import type { Page } from '../core/router';
import { full, ratio, thumb } from '../data/art';
import { EMAIL, socials, type Social } from '../data/socials';
import { t } from '../i18n';

const groupOrder: Social['group'][] = ['art', 'code', 'support'];

const link = (href: string, ic: string, title: string, sub: string, external = true) => `
  <li><a class="find-link" href="${href}"${external ? ' target="_blank" rel="noopener"' : ''}>
    <span class="find-icon">${ic}</span>
    <span><strong>${esc(title)}</strong><small>${esc(sub)}</small></span>
  </a></li>`;

export const aboutPage: Page = {
  title: () => t().meta.about,
  render: () => {
    const a = t().about;
    return `
    <div class="about-page">
      <section class="about wrap">
        <div class="about-photo rise"><img src="${full('pfp')}" alt="Gabbis" width="999" height="999" /></div>
        <div class="about-text">
          <h1 class="page-title rise">${esc(a.title)}</h1>
          ${each(a.bio, (p, i) => `<p class="rise${i === 0 ? ' lead' : ''}" style="animation-delay:${0.08 * (i + 1)}s">${esc(p)}</p>`)}
          <p class="note rise" style="animation-delay:.32s">${icon('star', 16)}<span>${esc(a.oldName)}</span></p>
        </div>
      </section>

      <section class="section wrap" aria-labelledby="find-title">
        <div class="section-head" data-reveal><div><h2 class="h2" id="find-title">${esc(a.findTitle)}</h2></div></div>
        <div class="find-grid">
          ${each(groupOrder, (g) => {
            const list = socials.filter((s) => s.group === g);
            // perfis alternativos: o aviso aparece uma vez no grupo, não em cada rede
            const note = list.every((s) => s.note && s.note === list[0].note) ? list[0].note : undefined;
            return `
            <div class="find-group" data-reveal>
              <h3>${esc(a.groups[g])}</h3>
              ${note ? `<p class="find-note">${esc(a.handleNote[note])}</p>` : ''}
              <ul class="find-list">
                ${each(list, (s) => link(s.url, icon(s.icon, 18), s.label, s.handle + (s.note && !note ? ` · ${a.handleNote[s.note]}` : '')))}
              </ul>
            </div>`;
          })}
          <div class="find-group" data-reveal>
            <h3>${esc(a.groups.contact)}</h3>
            <ul class="find-list">${link(`mailto:${EMAIL}`, icon('mail', 18), 'E-mail', EMAIL, false)}</ul>
            <button type="button" class="btn btn-ghost btn-sm copy-btn" data-copy="${EMAIL}">${icon('copy', 16)}<span class="copy-label">${esc(a.emailCopy)}</span></button>
          </div>
        </div>
      </section>

      <section class="section wrap">
        <button type="button" class="card old-art" data-reveal aria-label="${esc(a.oldArt)}">
          <img class="card-media" src="${thumb('collage')}" alt="" loading="lazy" decoding="async" />
          <span class="card-shade"></span>
          <span class="card-go">${icon('arrow', 18)}</span>
          <span class="card-info"><span class="card-title">${esc(a.oldArt)}</span><span class="card-meta">${esc(a.oldArtSub)}</span></span>
        </button>
      </section>
    </div>`;
  },
  mount: (root) => {
    const page = $('.about-page', root)!;
    const a = t().about;
    bindCopy(page, a.copied);
    $('.old-art', page)!.addEventListener('click', () =>
      openLightbox([{ type: 'image', src: full('collage'), preview: thumb('collage'), title: a.oldArt, meta: 'Pokkie', ratio: ratio('collage') }], 0),
    );
  },
};
