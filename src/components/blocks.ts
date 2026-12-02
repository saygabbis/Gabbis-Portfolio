import { $$, each, esc } from '../core/dom';
import { openLightbox, type LightboxItem } from '../core/lightbox';
import { posterSrc, videos, videoSrc, type Video } from '../data/motion';
import type { Project } from '../data/projects';
import { lang, t, tr } from '../i18n';
import { icon } from './icons';

/** Preço no idioma atual: reais em português, dólar em inglês. */
export const price = (brl: number, usd: number) => (lang() === 'pt' ? `R$ ${brl}` : `$${usd}`);

/** Cartão de um projeto de código. */
export function projectCard(p: Project, heading: 'h2' | 'h3' = 'h3') {
  const c = t().common;
  const out = (href: string, label: string) =>
    `<a class="lnk" href="${href}" target="_blank" rel="noopener">${esc(label)}${icon('arrowUpRight', 14)}</a>`;
  return `
  <article class="project" data-reveal>
    <div class="project-top">
      <${heading} class="project-name">${esc(p.name)}</${heading}>
      <span class="pill"><span class="dot dot-${p.status}"></span>${esc(c.status[p.status])}</span>
    </div>
    <p>${esc(tr(p.text))}</p>
    <ul class="tags">${each(p.stack, (s) => `<li class="tag">${esc(s)}</li>`)}</ul>
    <div class="project-links">
      ${p.repo ? out(p.repo, c.repo) : ''}
      ${p.live ? out(p.live, c.live) : ''}
    </div>
  </article>`;
}

/** Linha "Arte original: nome" de uma capa animada (vazia enquanto não tiver crédito). */
const creditLine = (v: Video) => {
  if (!v.credit) return '';
  const name = esc(v.credit.name);
  const who = v.credit.url ? `<a class="lnk" href="${v.credit.url}" target="_blank" rel="noopener">${name}</a>` : `<strong>${name}</strong>`;
  return `<span class="video-meta">${esc(t().common.credit)}: ${who}</span>`;
};

/** Capa animada: o vídeo toca sozinho (sem som) quando aparece e abre grande ao clicar. */
export function videoFigure(v: Video, i: number, withText = false) {
  return `
  <figure class="video-fig" data-reveal>
    <button type="button" class="video-box" data-video="${i}" aria-label="${esc(t().motion.play)}: ${esc(v.title)}">
      <video src="${videoSrc(v.id)}" poster="${posterSrc(v.id)}" muted loop playsinline preload="metadata" data-autoplay aria-hidden="true"></video>
      <span class="video-play">${icon('play', 18)}</span>
    </button>
    <figcaption class="video-cap">
      <span class="video-title">${esc(v.title)}</span>
      <span class="video-meta">${esc(tr(v.kind))} · ${esc(v.tools.join(', '))}</span>
      ${creditLine(v)}
      ${withText ? `<p class="video-text">${esc(tr(v.text))}</p>` : ''}
    </figcaption>
  </figure>`;
}

/** Todas as capas têm crédito? (decide se o texto da seção fala dos créditos). */
export const allCredited = () => videos.every((v) => !!v.credit);

/** Faz os botões [data-video] abrirem os vídeos no visualizador. */
export function bindVideos(root: ParentNode) {
  const c = t().common;
  const items: LightboxItem[] = videos.map((v) => ({
    type: 'video',
    src: videoSrc(v.id),
    preview: posterSrc(v.id),
    title: v.title,
    meta: [tr(v.kind), v.tools.join(', '), v.credit ? `${c.credit}: ${v.credit.name}` : ''].filter(Boolean).join(' · '),
    ratio: 2 / 3,
  }));
  $$<HTMLButtonElement>('[data-video]', root).forEach((btn) =>
    btn.addEventListener('click', () => {
      btn.querySelector('video')?.pause();
      openLightbox(items, Number(btn.dataset.video));
    }),
  );
}

/** Pergunta/termo que abre e fecha. */
export const accordionItem = (q: string, a: string) => `
  <details class="acc" data-reveal>
    <summary>${esc(q)}<span class="acc-icon">${icon('plus', 16)}</span></summary>
    <div class="acc-body"><div class="acc-inner"><p>${esc(a)}</p></div></div>
  </details>`;
