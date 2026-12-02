import { projectCard } from '../components/blocks';
import { icon } from '../components/icons';
import { each, esc } from '../core/dom';
import type { Page } from '../core/router';
import { projects } from '../data/projects';
import { t } from '../i18n';

export const codePage: Page = {
  title: () => t().meta.code,
  render: () => {
    const c = t().code;
    return `
    <div class="page-head wrap">
      <h1 class="page-title rise">${esc(c.title)}</h1>
      <p class="rise" style="animation-delay:.08s">${esc(c.sub)}</p>
    </div>
    <section class="wrap">
      <div class="grid-2">${each(projects, (p) => projectCard(p, 'h2'))}</div>
      <div class="more-row" data-reveal>
        <a class="btn btn-ghost" href="https://github.com/saygabbis" target="_blank" rel="noopener">${icon('github', 18)}${esc(c.github)}</a>
      </div>
    </section>`;
  },
};
