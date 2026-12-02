import { gsap } from 'gsap';
import { $, $$, each, reducedMotion } from '../core/dom';
import { toggleTheme } from '../core/theme';
import { lang, setLang, t } from '../i18n';
import { icon } from './icons';

export const NAV = [
  { path: '/', key: 'home' },
  { path: '/art', key: 'art' },
  { path: '/motion', key: 'motion' },
  { path: '/code', key: 'code' },
  { path: '/commissions', key: 'shop' },
  { path: '/about', key: 'about' },
] as const;

export function renderHeader() {
  const n = t().nav;
  return `
  <header class="site-header">
    <nav class="nav-pill" aria-label="${n.label}">
      <a class="brand" href="/">
        <img src="/media/art/thumb/pfp.webp" alt="" width="36" height="36" />
        <span>gabbis</span>
      </a>
      <ul class="nav-links">
        ${each(NAV, (r) => `<li><a class="navlink" href="${r.path}" data-nav="${r.path}">${n[r.key]}</a></li>`)}
      </ul>
      <div class="nav-actions">
        <button type="button" class="icon-btn lang-btn" data-action="lang" aria-label="${n.lang}" lang="${lang() === 'pt' ? 'en' : 'pt-BR'}">${n.langShort}</button>
        <button type="button" class="icon-btn theme-btn" data-action="theme" aria-label="${n.theme}">
          <span class="i-moon">${icon('moon', 18)}</span><span class="i-sun">${icon('sun', 18)}</span>
        </button>
        <button type="button" class="icon-btn menu-btn" data-action="menu" aria-label="${n.menu}" aria-expanded="false" aria-controls="mobile-menu">${icon('menu', 18)}</button>
      </div>
    </nav>
    <div class="menu-panel" id="mobile-menu" hidden>
      <ul>
        ${each(NAV, (r) => `<li><a href="${r.path}" data-nav="${r.path}"><span>${n[r.key]}</span>${icon('arrow', 18)}</a></li>`)}
      </ul>
    </div>
  </header>`;
}

const menuOpen = () => $('.menu-btn')?.getAttribute('aria-expanded') === 'true';

function setMenu(open: boolean) {
  const menu = $('#mobile-menu');
  const btn = $('.menu-btn');
  if (!menu || !btn || open === menuOpen()) return;
  const n = t().nav;
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? n.close : n.menu);
  btn.innerHTML = icon(open ? 'close' : 'menu', 18);
  gsap.killTweensOf(menu);
  if (open) {
    menu.hidden = false;
    if (!reducedMotion()) {
      gsap.fromTo(menu, { opacity: 0, y: -8, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'expo.out' });
      gsap.fromTo($$('li', menu), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.03, ease: 'power2.out', delay: 0.05 });
    }
  } else if (reducedMotion()) {
    menu.hidden = true;
  } else {
    gsap.to(menu, { opacity: 0, y: -6, duration: 0.18, ease: 'power2.in', onComplete: () => void (menu.hidden = true) });
  }
}

/** Marca o link da página atual. */
export function markActive(path: string) {
  $$('[data-nav]').forEach((a) => {
    if (a.dataset.nav === path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

let bound = false;

/** Liga o cabeçalho. Pode ser chamada de novo depois de re-renderizar (troca de idioma). */
export function mountHeader(root: HTMLElement) {
  const onScroll = () => $('.site-header', root)?.classList.toggle('is-scrolled', scrollY > 8);
  onScroll();
  if (bound) return;
  bound = true;

  root.addEventListener('click', (e) => {
    const target = e.target as Element;
    const btn = target.closest<HTMLElement>('[data-action]');
    if (btn?.dataset.action === 'theme') {
      const r = btn.getBoundingClientRect();
      toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }
    if (btn?.dataset.action === 'lang') setLang(lang() === 'pt' ? 'en' : 'pt');
    if (btn?.dataset.action === 'menu') setMenu(!menuOpen());
    if (target.closest('#mobile-menu a')) setMenu(false);
  });
  // fecha o menu ao clicar fora, apertar Esc ou alargar a tela
  document.addEventListener('click', (e) => {
    if (menuOpen() && !(e.target as Element).closest('.site-header')) setMenu(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen()) {
      setMenu(false);
      $<HTMLElement>('.menu-btn')?.focus();
    }
  });
  matchMedia('(min-width: 980px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });
  addEventListener('scroll', onScroll, { passive: true });
}
