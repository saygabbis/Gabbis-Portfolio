import { gsap } from 'gsap';
import { reducedMotion } from './dom';

export interface Page {
  title: () => string;
  render: () => string;
  /** Roda depois de inserir o HTML; pode devolver uma função de limpeza. */
  mount?: (root: HTMLElement) => void | (() => void);
}

type Hooks = {
  /** Troca o conteúdo da página (chamado com o conteúdo antigo já apagado). */
  swap: (page: Page, path: string) => void;
  /** Elementos que somem e voltam na troca de página. */
  stage: () => HTMLElement[];
};

let routes: Record<string, Page> = {};
let notFound: Page;
let hooks: Hooks;
let currentPath = '';
/** Caminho + query da página mostrada agora (ex.: "/art?cat=ui"). */
let currentKey = '';
let busy = false;

/** Normaliza o caminho: sem barra no fim (exceto a raiz). */
const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

export const currentRoute = () => currentPath;
export const pageFor = (path: string) => routes[clean(path)] ?? notFound;

/** Rola até o elemento do #hash. Devolve false se ele não existe. */
function scrollToHash(hash: string, smooth: boolean) {
  let el: Element | null = null;
  try {
    el = document.querySelector(decodeURIComponent(hash));
  } catch {
    el = null;
  }
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'auto', block: 'start' });
  return true;
}

export async function navigate(to: string, { push = true, instant = false } = {}) {
  const url = new URL(to, location.href);
  const path = clean(url.pathname);
  const key = path + url.search;
  if (busy) return;

  // mesma página: só rola
  if (key === currentKey) {
    if (url.hash) scrollToHash(url.hash, true);
    else if (push) scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    return;
  }

  busy = true;
  if (push) history.pushState({}, '', url.pathname + url.search + url.hash);
  const animate = !instant && !reducedMotion() && currentKey !== '';
  const stage = hooks.stage();
  try {
    if (animate) await gsap.to(stage, { opacity: 0, y: 8, duration: 0.18, ease: 'power2.in' });
    currentPath = path;
    currentKey = key;
    hooks.swap(pageFor(path), path);
    if (!url.hash || !scrollToHash(url.hash, false)) scrollTo({ top: 0, behavior: 'auto' });
    if (animate) {
      await gsap.fromTo(stage, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', clearProps: 'opacity,transform' });
    }
  } finally {
    busy = false;
  }
}

/** Troca a query da página atual sem recarregar (filtros da página de artes). */
export function replaceQuery(search: string) {
  history.replaceState(history.state, '', currentPath + search + location.hash);
  currentKey = currentPath + search;
}

export function startRouter(table: Record<string, Page>, fallback: Page, h: Hooks) {
  routes = table;
  notFound = fallback;
  hooks = h;

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const href = a.getAttribute('href')!;
    // âncora na mesma página: rola suave sem mexer no histórico
    if (href.startsWith('#')) {
      if (href.length > 1 && scrollToHash(href, true)) e.preventDefault();
      return;
    }
    if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/media/')) return;
    e.preventDefault();
    navigate(href);
  });
  addEventListener('popstate', () => navigate(location.pathname + location.search + location.hash, { push: false }));

  navigate(location.pathname + location.search + location.hash, { push: false, instant: true });
}

/** Re-renderiza a página atual sem transição (troca de idioma). */
export function refresh() {
  hooks.swap(pageFor(currentPath), currentPath);
}
