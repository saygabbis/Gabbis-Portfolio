import { bindVideos, videoFigure } from '../components/blocks';
import { each, esc } from '../core/dom';
import type { Page } from '../core/router';
import { videos } from '../data/motion';
import { t } from '../i18n';

export const motionPage: Page = {
  title: () => t().meta.motion,
  render: () => {
    const m = t().motion;
    return `
    <div class="page-head wrap">
      <h1 class="page-title rise">${esc(m.title)}</h1>
      <p class="rise" style="animation-delay:.08s">${esc(m.sub)}</p>
    </div>
    <section class="wrap">
      <div class="video-grid">${each(videos, (v, i) => videoFigure(v, i, true))}</div>
      <p class="soon" data-reveal>${esc(m.soon)}</p>
    </section>`;
  },
  mount: (root) => bindVideos(root),
};
