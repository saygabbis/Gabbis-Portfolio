import { gsap } from 'gsap';
import { icon } from '../components/icons';
import { t } from '../i18n';
import { $, $$, esc, reducedMotion } from './dom';

export interface LightboxItem {
  type: 'image' | 'video';
  src: string;
  /** Imagem pequena mostrada enquanto a grande carrega (ou poster do vídeo). */
  preview: string;
  title: string;
  meta: string;
  /** Largura/altura da mídia, pra reservar o tamanho certo antes de carregar. */
  ratio?: number;
}

let el: HTMLElement | null = null;
let figure: HTMLElement;
let items: LightboxItem[] = [];
let index = 0;
let lastFocus: HTMLElement | null = null;
let closing = false;

function build() {
  el = document.createElement('div');
  el.className = 'lightbox';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.hidden = true;
  el.innerHTML = `
    <button type="button" class="lb-round lb-prev" data-lb="prev">${icon('arrowLeft', 20)}</button>
    <figure class="lb-figure"></figure>
    <button type="button" class="lb-round lb-next" data-lb="next">${icon('arrow', 20)}</button>
    <button type="button" class="lb-close" data-lb="close">${icon('close', 18)}</button>`;
  figure = $('.lb-figure', el)!;
  document.body.append(el);

  el.addEventListener('click', (e) => {
    const target = e.target as Element;
    if (target === el) return close();
    const action = target.closest<HTMLElement>('[data-lb]')?.dataset.lb;
    if (action === 'close') close();
    if (action === 'prev') go(-1);
    if (action === 'next') go(1);
  });

  // deslizar pro lado no celular
  let startX = 0;
  el.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
  el.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  addEventListener('keydown', (e) => {
    if (!el || el.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') trapFocus(e);
  });
}

/** Mantém o Tab dentro do visualizador enquanto ele está aberto. */
function trapFocus(e: KeyboardEvent) {
  const focusables = $$<HTMLElement>('button:not([hidden]), video[controls]', el!);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function labels() {
  const L = t().lightbox;
  $('.lb-prev', el!)!.setAttribute('aria-label', L.prev);
  $('.lb-next', el!)!.setAttribute('aria-label', L.next);
  $('.lb-close', el!)!.setAttribute('aria-label', L.close);
}

function frame() {
  const L = t().lightbox;
  const it = items[index];
  const many = items.length > 1;
  const style = `style="--r:${(it.ratio ?? 1).toFixed(4)}"`;
  const media =
    it.type === 'video'
      ? `<video class="lb-media" ${style} src="${it.src}" poster="${it.preview}" controls autoplay loop playsinline></video>`
      : `<img class="lb-media" ${style} src="${it.preview}" data-full="${it.src}" alt="${esc(it.title)}" />`;
  figure.innerHTML = `
    <div class="lb-stage">${media}</div>
    <figcaption class="lb-caption">
      <strong>${esc(it.title)}</strong>
      <span>${esc(it.meta)}${many ? ` · ${index + 1} ${L.of} ${items.length}` : ''}</span>
    </figcaption>`;
  el!.setAttribute('aria-label', it.title);
  $('.lb-prev', el!)!.hidden = !many;
  $('.lb-next', el!)!.hidden = !many;

  // troca a prévia pela imagem grande quando ela terminar de carregar
  const img = $<HTMLImageElement>('img[data-full]', figure);
  if (img) {
    const big = new Image();
    big.src = img.dataset.full!;
    big
      .decode()
      .then(() => {
        if (img.isConnected) img.src = big.src;
      })
      .catch(() => {});
  }
}

function go(step: number) {
  if (items.length < 2 || closing) return;
  index = (index + step + items.length) % items.length;
  if (reducedMotion()) return frame();
  gsap.killTweensOf(figure);
  gsap.to(figure, {
    x: -step * 24,
    opacity: 0,
    duration: 0.16,
    ease: 'power2.in',
    onComplete: () => {
      frame();
      gsap.fromTo(figure, { x: step * 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'expo.out' });
    },
  });
}

export function openLightbox(list: LightboxItem[], start: number) {
  if (!el) build();
  items = list;
  index = start;
  closing = false;
  lastFocus = document.activeElement as HTMLElement;
  labels();
  frame();
  el!.hidden = false;
  document.documentElement.classList.add('no-scroll');
  $<HTMLElement>('.lb-close', el!)?.focus();
  if (!reducedMotion()) {
    gsap.killTweensOf([el, figure]);
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
    gsap.fromTo(figure, { y: 16, scale: 0.98, opacity: 0, x: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'expo.out' });
  }
}

function close() {
  if (!el || el.hidden || closing) return;
  closing = true;
  const done = () => {
    el!.hidden = true;
    figure.innerHTML = '';
    gsap.set([el, figure], { clearProps: 'all' });
    document.documentElement.classList.remove('no-scroll');
    closing = false;
    lastFocus?.focus({ preventScroll: true });
  };
  if (reducedMotion()) return done();
  gsap.to(figure, { y: 10, opacity: 0, duration: 0.18, ease: 'power2.in' });
  gsap.to(el, { opacity: 0, duration: 0.22, ease: 'power1.in', onComplete: done });
}
