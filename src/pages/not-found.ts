import { icon } from '../components/icons';
import { esc } from '../core/dom';
import type { Page } from '../core/router';
import { t } from '../i18n';

export const notFound: Page = {
  title: () => t().meta.notFound,
  render: () => {
    const n = t().notFound;
    return `
    <section class="nf wrap">
      <p class="nf-code rise" aria-hidden="true">404</p>
      <h1 class="h2 rise" style="animation-delay:.06s">${esc(n.title)}</h1>
      <p class="rise" style="animation-delay:.12s">${esc(n.text)}</p>
      <a class="btn btn-primary rise" style="animation-delay:.18s" href="/">${icon('arrowLeft', 18)}${esc(n.back)}</a>
    </section>`;
  },
};
