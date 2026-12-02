import { gsap } from 'gsap';
import { accordionItem, price } from '../components/blocks';
import { icon } from '../components/icons';
import { $, $$, each, esc, reducedMotion } from '../core/dom';
import { openLightbox } from '../core/lightbox';
import type { Page } from '../core/router';
import { full, ratio, thumb } from '../data/art';
import { COMMISSIONS_OPEN, tiers, WAITLIST_URL } from '../data/shop';
import { t, tr } from '../i18n';

/** Acordeão abrindo e fechando com animação de altura. */
function bindAccordion(root: ParentNode) {
  $$<HTMLDetailsElement>('details.acc', root).forEach((d) => {
    const summary = d.querySelector('summary')!;
    const body = d.querySelector<HTMLElement>('.acc-body')!;
    d.addEventListener('toggle', () => d.classList.toggle('is-open', d.open));
    summary.addEventListener('click', (e) => {
      if (reducedMotion()) return;
      e.preventDefault();
      gsap.killTweensOf(body);
      if (d.open && d.classList.contains('is-open')) {
        d.classList.remove('is-open');
        gsap.to(body, {
          height: 0,
          opacity: 0,
          duration: 0.25,
          ease: 'power2.in',
          onComplete: () => {
            d.open = false;
            gsap.set(body, { clearProps: 'height,opacity' });
          },
        });
      } else {
        d.open = true;
        d.classList.add('is-open');
        gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'expo.out', clearProps: 'height,opacity' });
      }
    });
  });
}

export const shopPage: Page = {
  title: () => t().meta.shop,
  render: () => {
    const s = t().shop;
    const c = t().common;
    const status = `<span class="pill pill-status ${COMMISSIONS_OPEN ? 'pill-open' : 'pill-closed'}"><span class="dot"></span>${esc(
      COMMISSIONS_OPEN ? c.shopStatus.open : c.shopStatus.closed,
    )}</span>`;
    const check = (text: string) => `<li>${icon('check', 16)}<span>${esc(text)}</span></li>`;
    return `
    <div class="shop-page">
      <div class="page-head wrap">
        <div class="page-head-main rise">
          <h1 class="page-title">${esc(s.title)}</h1>
          ${status}
        </div>
        <p class="rise" style="animation-delay:.08s">${esc(s.sub)}</p>
      </div>

      <section class="wrap" aria-labelledby="tiers-title">
        <h2 class="sr-only" id="tiers-title">${esc(s.tiersTitle)}</h2>
        <div class="tiers">
          ${each(
            tiers,
            (tier, i) => `
            <article class="tier" data-reveal>
              <button type="button" class="tier-img" data-tier="${i}" aria-label="${esc(tr(tier.name))}">
                <img src="${thumb(tier.image)}" alt="" loading="lazy" decoding="async" />
              </button>
              <div class="tier-body">
                <h3>${esc(tr(tier.name))}</h3>
                <p class="price"><small>${esc(c.from)}</small> <strong>${price(tier.brl, tier.usd)}</strong>${tier.perUnit ? ` <small>${esc(s.perUnit)}</small>` : ''}</p>
                <ul class="checks" aria-label="${esc(s.includes)}">${each(tier.includes, (inc) => check(tr(inc)))}</ul>
              </div>
            </article>`,
          )}
        </div>
        <p class="disclaimer" data-reveal>${esc(s.disclaimer)}</p>
      </section>

      <section class="section wrap" aria-labelledby="process-title">
        <div class="section-head" data-reveal><div><h2 class="h2" id="process-title">${esc(s.processTitle)}</h2></div></div>
        <ol class="steps">
          ${each(s.process, (p, i) => `<li class="step" data-reveal><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></li>`)}
        </ol>
        <div class="pay-card" data-reveal>
          <h3>${esc(s.paymentTitle)}</h3>
          <ul class="checks checks-row">${each(s.payment, check)}</ul>
        </div>
      </section>

      <section class="section wrap two-col">
        <div>
          <h2 class="h2 col-title" data-reveal>${esc(s.faqTitle)}</h2>
          <div class="accordion">${each(s.faq, (f) => accordionItem(f.q, f.a))}</div>
        </div>
        <div id="termos">
          <h2 class="h2 col-title" data-reveal>${esc(s.termsTitle)}</h2>
          <p class="terms-intro" data-reveal>${esc(s.termsIntro)}</p>
          <div class="accordion">${each(s.terms, (term) => accordionItem(term.t, term.d))}</div>
        </div>
      </section>

      <section class="section wrap" id="pedido" aria-labelledby="order-title">
        <div class="order-card" data-reveal>
          <div class="order-text">
            <h2 class="h2" id="order-title">${esc(s.orderTitle)}</h2>
            ${status}
            <p>${esc(COMMISSIONS_OPEN ? s.orderText : s.closedNote)}</p>
          </div>
          <div class="order-actions">
            ${
              COMMISSIONS_OPEN
                ? `<label class="agree"><input type="checkbox" id="agree" /> <span>${esc(s.agree)}</span></label>
                   <a class="btn btn-primary btn-lg waitlist" href="${WAITLIST_URL}" target="_blank" rel="noopener" aria-disabled="true">${esc(s.waitlist)}${icon('arrowUpRight', 18)}</a>`
                : `<a class="btn btn-ghost btn-lg" href="#contato">${esc(s.contact)}</a>`
            }
          </div>
        </div>
      </section>
    </div>`;
  },
  mount: (root) => {
    const page = $('.shop-page', root)!;
    const items = tiers.map((tier) => ({
      type: 'image' as const,
      src: full(tier.image),
      preview: thumb(tier.image),
      title: tr(tier.name),
      meta: `${t().common.from} ${price(tier.brl, tier.usd)}`,
      ratio: ratio(tier.image),
    }));
    $$('[data-tier]', page).forEach((btn) => btn.addEventListener('click', () => openLightbox(items, Number(btn.dataset.tier))));

    bindAccordion(page);

    // o botão da lista de espera só libera depois de aceitar os termos
    const agree = $<HTMLInputElement>('#agree', page);
    const btn = $<HTMLAnchorElement>('.waitlist', page);
    if (!agree || !btn) return;
    agree.addEventListener('change', () => btn.setAttribute('aria-disabled', String(!agree.checked)));
    btn.addEventListener('click', (e) => {
      if (agree.checked) return;
      e.preventDefault();
      agree.focus();
      if (!reducedMotion()) gsap.fromTo('.agree', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    });
  },
};
