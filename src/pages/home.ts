import { allCredited, bindVideos, price, projectCard, videoFigure } from '../components/blocks';
import { artTile, bindGallery } from '../components/gallery';
import { icon } from '../components/icons';
import { marquee } from '../components/marquee';
import { each, esc } from '../core/dom';
import type { Page } from '../core/router';
import { art, byId, inCategory, inDivision, thumb } from '../data/art';
import { posterSrc, videos, videoSrc } from '../data/motion';
import { projects } from '../data/projects';
import { COMMISSIONS_OPEN, tiers } from '../data/shop';
import { t, tr } from '../i18n';

/** Leque do topo: [arte, ponto do recorte]. No celular aparecem só as três do meio. */
const FAN: [string, string][] = [
  ['13', '50% 40%'],
  ['11', '50% 40%'],
  ['2', '22% 50%'],
  ['6', '50% 40%'],
  ['10', '50% 40%'],
];

/** Destaques: só ilustrações finalizadas, sem repetir as do leque. */
const PICKS = ['01', '15', '5', '9', '16', '8', '14', '3'];

const cardImg = (id: string) => `<img class="card-media" src="${thumb(id)}" alt="" loading="lazy" decoding="async" />`;

/** Cartão de uma área (link com imagem, título e contagem). */
const area = (cls: string, href: string, media: string, title: string, meta: string) => `
  <a class="card ${cls}" href="${href}" data-reveal>
    ${media}
    <span class="card-shade"></span>
    <span class="card-go">${icon('arrow', 18)}</span>
    <span class="card-info"><span class="card-title">${esc(title)}</span><span class="card-meta">${esc(meta)}</span></span>
  </a>`;

function codeWindow() {
  const h = t().home;
  const notes: Record<string, string> = h.codeNotes;
  return `
    <span class="card-media code-window" aria-hidden="true">
      <span class="code-dots"><i></i><i></i><i></i></span>
      <span class="code-line"><span class="c-key">const</span> ${esc(h.codeVar)} = [</span>
      ${each(
        projects,
        (p, i) =>
          `<span class="code-line code-ind"><span class="c-str">"${esc(p.name)}"</span>${i < projects.length - 1 ? ',' : ''}${
            notes[p.name] ? ` <span class="c-cmt">// ${esc(notes[p.name])}</span>` : ''
          }</span>`,
      )}
      <span class="code-line">];</span>
    </span>`;
}

const picks = () => PICKS.map(byId);

export const home: Page = {
  title: () => t().meta.home,
  render: () => {
    const h = t().home;
    const c = t().common;
    const a = h.areas;
    const status = COMMISSIONS_OPEN ? c.shopStatus.open : c.shopStatus.closed;
    const cheapest = tiers.reduce((min, tier) => (tier.brl < min.brl ? tier : min), tiers[0]);
    const motionVideo = `<video class="card-media" src="${videoSrc('celeste')}" poster="${posterSrc('celeste')}" muted loop playsinline preload="metadata" data-autoplay aria-hidden="true"></video>`;

    return `
    <section class="hero">
      <div class="wrap hero-copy">
        <h1 class="h1">${esc(h.title)}</h1>
        <p class="hero-sub">${esc(h.sub)}</p>
        <div class="hero-ctas">
          <a class="btn btn-primary" href="/art">${esc(h.ctaPortfolio)}${icon('arrow', 18)}</a>
          <a class="btn btn-ghost" href="#contato">${esc(h.ctaContact)}</a>
        </div>
      </div>
      <div class="fan">
        ${each(FAN, ([id, pos], i) => {
          const piece = byId(id);
          return `
          <a class="fan-card p${i}" href="/art" aria-label="${esc(piece.title)}">
            <span class="fan-float"><span class="fan-art">
              <img src="${thumb(id)}" alt="" style="object-position:${pos}" decoding="async"${i === 2 ? ' fetchpriority="high"' : ''} />
              <span class="fan-cap">${esc(piece.title)}</span>
            </span></span>
          </a>`;
        })}
      </div>
    </section>

    ${marquee(h.marquee)}

    <section class="section wrap" aria-labelledby="areas-title">
      <div class="section-head" data-reveal>
        <div>
          <h2 class="h2" id="areas-title">${esc(h.areasTitle)}</h2>
          <p>${esc(h.areasSub)}</p>
        </div>
        <a class="lnk" href="/art">${esc(h.areasAll(art.length))}${icon('arrow', 16)}</a>
      </div>
      <div class="areas">
        ${area('area-xl', '/art#illustration', cardImg('12'), a.illustration.title, `${a.illustration.meta} · ${c.pieces(inDivision('illustration').length)}`)}
        ${area('', '/art?cat=herotime', cardImg('herotime/lobisben'), a.concept.title, `${a.concept.meta} · ${c.pieces(inCategory('herotime').length)}`)}
        ${area('area-tall', '/motion', motionVideo, a.motion.title, `${a.motion.meta} · ${c.videos(videos.length)}`)}
        ${area('area-paper', '/art?cat=caruzo', cardImg('macacaruzo1'), a.editorial.title, `${a.editorial.meta} · ${c.pieces(inCategory('caruzo').length)}`)}
        ${area('', '/art?cat=missao', cardImg('missao'), a.board.title, `${a.board.meta} · ${c.pieces(inCategory('missao').length)}`)}
        ${area('', '/art?cat=ui', cardImg('centro1'), a.ui.title, `${a.ui.meta} · ${c.screens(inCategory('ui').length)}`)}
        ${area('area-wide', '/code', codeWindow(), a.code.title, `${a.code.meta} · ${c.projects(projects.length)}`)}
      </div>
    </section>

    <section class="section wrap" aria-labelledby="picks-title">
      <div class="section-head" data-reveal>
        <div>
          <h2 class="h2" id="picks-title">${esc(h.picksTitle)}</h2>
          <p>${esc(h.picksSub)}</p>
        </div>
        <a class="btn btn-ghost btn-sm" href="/art">${esc(h.picksAll)}${icon('arrow', 18)}</a>
      </div>
      <div class="picks">${each(picks(), (piece, i) => artTile(piece, i))}</div>
    </section>

    <section class="section wrap motion-home" id="motion" aria-labelledby="motion-title">
      <div class="motion-intro" data-reveal>
        <h2 class="h2" id="motion-title">${esc(h.motionTitle)}</h2>
        <p>${esc(h.motionSub)}${allCredited() ? ` ${esc(h.motionCredits)}` : ''}</p>
        <a class="lnk" href="/motion">${esc(h.motionAll)}${icon('arrow', 16)}</a>
      </div>
      <div class="video-row">${each(videos, (v, i) => videoFigure(v, i))}</div>
    </section>

    <section class="section wrap" id="codigo" aria-labelledby="code-title">
      <div class="section-head" data-reveal>
        <div>
          <h2 class="h2" id="code-title">${esc(h.codeTitle)}</h2>
          <p>${esc(h.codeSub)}</p>
        </div>
      </div>
      <div class="grid-2">${each(projects, (p) => projectCard(p))}</div>
    </section>

    <section class="section wrap" id="comissoes" aria-labelledby="shop-title">
      <div class="shop-teaser" data-reveal>
        <div class="shop-copy">
          <h2 class="h2" id="shop-title">${esc(h.shopTitle)}</h2>
          <span class="pill pill-status ${COMMISSIONS_OPEN ? 'pill-open' : 'pill-closed'}"><span class="dot"></span>${esc(status)}</span>
          <p>${esc(h.shopText)} <strong>${price(cheapest.brl, cheapest.usd)}</strong>.</p>
          <div class="shop-ctas">
            ${
              COMMISSIONS_OPEN
                ? `<a class="btn btn-primary" href="/commissions#pedido">${esc(h.shopWaitlist)}</a>
                   <a class="btn btn-ghost" href="/commissions">${esc(h.shopTerms)}</a>`
                : `<a class="btn btn-primary" href="/commissions">${esc(h.shopTerms)}${icon('arrow', 18)}</a>
                   <a class="btn btn-ghost" href="#contato">${esc(h.ctaContact)}</a>`
            }
          </div>
        </div>
        <div class="tier-cards">
          ${each(
            tiers,
            (tier) => `
            <a class="card tier-card" href="/commissions">
              ${cardImg(tier.image)}
              <span class="card-shade"></span>
              <span class="card-info"><span class="card-title">${esc(tr(tier.name))}</span><span class="card-meta">${esc(c.from)} ${price(tier.brl, tier.usd)}</span></span>
            </a>`,
          )}
        </div>
      </div>
    </section>`;
  },
  mount: (root) => {
    bindGallery(root, picks());
    bindVideos(root);
  },
};
