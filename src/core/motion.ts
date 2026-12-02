import { $$, reducedMotion } from './dom';

type Cleanup = () => void;

/**
 * Elementos com [data-reveal] entram na tela quando aparecem no scroll: o CSS anima quando ganham .is-in.
 * Valores: "" ou "up" (sobe), "fade" (só aparece), "scale" (cresce um pouco). Os que aparecem juntos entram em cascata.
 */
export function reveal(root: ParentNode): Cleanup {
  const els = $$('[data-reveal]:not(.is-in)', root);
  if (!els.length) return () => {};
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      let k = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        io.unobserve(el);
        el.style.setProperty('--reveal-delay', `${Math.min(k++, 8) * 70}ms`);
        el.classList.add('is-in');
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Vídeos [data-autoplay] tocam (sem som) só enquanto aparecem na tela; com movimento reduzido fica só o poster. */
export function autoplay(root: ParentNode): Cleanup {
  const videos = $$<HTMLVideoElement>('video[data-autoplay]', root);
  if (!videos.length || reducedMotion() || !('IntersectionObserver' in window)) return () => {};
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        const v = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }),
    { threshold: 0.2 },
  );
  videos.forEach((v) => {
    v.muted = true;
    io.observe(v);
  });
  return () => {
    io.disconnect();
    videos.forEach((v) => v.pause());
  };
}

/** Liga as animações de uma página recém-renderizada. */
export function enhance(root: ParentNode): Cleanup {
  const offs = [reveal(root), autoplay(root)];
  return () => offs.forEach((f) => f());
}
