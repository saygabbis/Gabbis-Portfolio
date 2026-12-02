import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';

import { mountFooter, renderFooter } from './components/footer';
import { markActive, mountHeader, renderHeader } from './components/header';
import { $ } from './core/dom';
import { enhance } from './core/motion';
import { currentRoute, refresh, startRouter, type Page } from './core/router';
import { onLangChange, t } from './i18n';
import { aboutPage } from './pages/about';
import { artPage } from './pages/art';
import { codePage } from './pages/code';
import { home } from './pages/home';
import { motionPage } from './pages/motion';
import { notFound } from './pages/not-found';
import { shopPage } from './pages/shop';

const app = $('#app')!;
app.innerHTML = `
  <div class="bg-blobs" aria-hidden="true"><span class="blob blob-coral"></span><span class="blob blob-lilac"></span></div>
  <div id="header-slot"></div>
  <main id="main" tabindex="-1"></main>
  <div id="footer-slot"></div>
  <div id="live" class="sr-only" aria-live="polite"></div>`;
const headerSlot = $('#header-slot')!;
const main = $('#main')!;
const footerSlot = $('#footer-slot')!;

let cleanup: Array<() => void> = [];
let firstSwap = true;

function drawHeader() {
  headerSlot.innerHTML = renderHeader();
  mountHeader(headerSlot);
  markActive(currentRoute());
  $('.skip')!.textContent = t().nav.skip;
}

function swap(page: Page, path: string) {
  cleanup.forEach((fn) => fn());
  cleanup = [];
  main.innerHTML = page.render();
  document.title = page.title();
  markActive(path);
  // o rodapé tem o cartão de contato, que também anima ao aparecer
  footerSlot.innerHTML = renderFooter();
  mountFooter(footerSlot);
  cleanup.push(enhance(main), enhance(footerSlot));
  const off = page.mount?.(main);
  if (off) cleanup.push(off);
  // leitores de tela começam a ler a página nova (não no primeiro carregamento)
  if (!firstSwap) main.focus({ preventScroll: true });
  firstSwap = false;
}

drawHeader();
startRouter(
  {
    '/': home,
    '/art': artPage,
    '/motion': motionPage,
    '/code': codePage,
    '/commissions': shopPage,
    '/about': aboutPage,
  },
  notFound,
  { swap, stage: () => [main, footerSlot] },
);

onLangChange(() => {
  drawHeader();
  refresh();
});
