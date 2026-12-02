import { gsap } from 'gsap';
import { artTile, bindGallery } from '../components/gallery';
import { icon } from '../components/icons';
import { $, $$, each, esc, reducedMotion } from '../core/dom';
import { reveal } from '../core/motion';
import { replaceQuery, type Page } from '../core/router';
import { art, byId, categories, divisions, inCategory, layout, preview, type Art, type ArtCategory } from '../data/art';
import { t } from '../i18n';

type Filter = ArtCategory | 'all';

const currentFilter = (): Filter => {
  const q = new URLSearchParams(location.search).get('cat');
  return q && (categories as string[]).includes(q) ? (q as ArtCategory) : 'all';
};

/** Prévia de uma categoria: as escolhidas em `preview` primeiro, depois a ordem da lista. */
function previewOf(cat: ArtCategory, n: number) {
  const all = inCategory(cat);
  const first = (preview[cat] ?? []).map(byId).filter((a) => a.cat === cat);
  return [...first, ...all.filter((a) => !first.includes(a))].slice(0, n);
}

const chip = (id: Filter, label: string, count: number, f: Filter) =>
  `<button type="button" class="chip" data-filter="${id}" aria-pressed="${id === f}">${esc(label)}<span class="count">${count}</span></button>`;

function filtersHtml(f: Filter) {
  const a = t().art;
  return `
  <div class="filters" role="group" aria-label="${esc(a.filterLabel)}" data-reveal>
    ${chip('all', a.all, art.length, f)}
    ${each(
      divisions,
      (d) => `
      <div class="filter-group" role="group" aria-labelledby="fg-${d.id}">
        <span class="filter-label" id="fg-${d.id}">${esc(a.divisions[d.id].title)}</span>
        <div class="chip-row">${each(d.cats, (c) => chip(c, a.cats[c], inCategory(c).length, f))}</div>
      </div>`,
    )}
  </div>`;
}

/** Monta as divisões e categorias do filtro. `flat` é a lista na ordem dos quadros (pro visualizador). */
function contentHtml(f: Filter) {
  const a = t().art;
  const flat: Art[] = [];
  const shown = divisions.filter((d) => f === 'all' || d.cats.includes(f));
  const html = each(
    shown,
    (d) => `
    <section class="division" id="${d.id}" aria-labelledby="div-${d.id}">
      <div class="division-head" data-reveal>
        <h2 id="div-${d.id}">${esc(a.divisions[d.id].title)}</h2>
        <span>${esc(a.divisions[d.id].sub)}</span>
      </div>
      <div class="cat-list">
        ${each(
          d.cats.filter((c) => f === 'all' || c === f),
          (c) => {
            const all = inCategory(c);
            const { ratio, cols } = layout[c];
            const items = f === 'all' ? previewOf(c, cols) : all;
            const tiles = each(items, (item) => {
              flat.push(item);
              return artTile(item, flat.length - 1, ratio);
            });
            const more = f === 'all' && all.length > items.length;
            return `
            <div class="cat">
              <div class="cat-head" data-reveal>
                <div>
                  <h3>${esc(a.cats[c])} <small>· ${esc(t().common.pieces(all.length))}</small></h3>
                  <p>${esc(a.desc[c])}</p>
                </div>
                ${more ? `<button type="button" class="lnk" data-filter="${c}">${esc(a.viewAll)}${icon('arrow', 16)}</button>` : ''}
              </div>
              <div class="art-grid cols-${cols}${f === 'all' ? ' is-preview' : ''}">${tiles}</div>
            </div>`;
          },
        )}
      </div>
    </section>`,
  );
  return { html, flat };
}

export const artPage: Page = {
  title: () => t().meta.art,
  render: () => {
    const a = t().art;
    const f = currentFilter();
    return `
    <div class="art-page">
      <div class="page-head wrap">
        <h1 class="page-title rise">${esc(a.title)}</h1>
        <p class="rise" style="animation-delay:.08s">${esc(a.sub)}</p>
      </div>
      <div class="wrap">
        ${filtersHtml(f)}
        <div class="art-content">${contentHtml(f).html}</div>
      </div>
    </div>`;
  },
  mount: (root) => {
    const page = $('.art-page', root)!;
    const content = $('.art-content', page)!;
    const filters = $('.filters', page)!;
    let filter = currentFilter();
    let stopReveal = () => {};
    bindGallery(content, contentHtml(filter).flat);

    const swap = () => {
      stopReveal();
      const { html, flat } = contentHtml(filter);
      content.innerHTML = html;
      gsap.set(content, { clearProps: 'opacity,transform' });
      bindGallery(content, flat);
      stopReveal = reveal(content);
      // se o clique veio de "Ver todas" lá embaixo, volta pros filtros
      if (filters.getBoundingClientRect().top < 0) filters.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    };

    page.addEventListener('click', (e) => {
      const btn = (e.target as Element).closest<HTMLElement>('[data-filter]');
      if (!btn) return;
      const next = btn.dataset.filter as Filter;
      if (next === filter) return;
      filter = next;
      $$('.chip', filters).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === filter)));
      replaceQuery(filter === 'all' ? '' : `?cat=${filter}`);
      if (reducedMotion()) return swap();
      gsap.killTweensOf(content);
      gsap.to(content, { opacity: 0, y: 8, duration: 0.18, ease: 'power2.in', onComplete: swap });
    });

    return () => {
      stopReveal();
      gsap.killTweensOf(content);
    };
  },
};
