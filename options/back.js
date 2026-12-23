/* The little house in the corner: takes you back to the street.
   It is only for comparing the sites. Moving into one? Delete its script tag and this is gone. */
(() => {
  'use strict';
  const tag = document.currentScript || document.querySelector('script[src$="back.js"]'), wide = matchMedia('(min-width: 1000px)').matches && tag.dataset.wide, spot = wide || tag.dataset.spot || 'top right', home = tag.getAttribute('src').replace('back.js', 'index.html') + (tag.dataset.n ? '#n' + tag.dataset.n : ''), host = document.createElement('div');
  const [y, x] = spot.split(' '), off = wide ? 0 : +tag.dataset.off || 0;   // data-off: pixels to keep clear of a site's own bar
  host.attachShadow({ mode: 'open' }).innerHTML = `<style>
    :host { all: initial; position: fixed; ${y}: calc(.5rem + ${off}px + env(safe-area-inset-${y})); ${x}: .5rem; z-index: 2147483000; }
    a { box-sizing: border-box; display: grid; place-items: center; width: 46px; height: 46px; background: #fff; border: 3px solid #1b1b24; border-radius: 12px; transition: translate .25s, visibility .25s; }
    a:hover { background: #ffd23f; } a:focus-visible { outline: 4px solid #1f35ff; outline-offset: 3px; }
    svg { width: 28px; height: 28px; display: block; }
    :host(.away) a:not(:focus-visible) { translate: 0 ${y === 'top' ? -70 - off : 70 + off}px; visibility: hidden; }
    @media (prefers-reduced-motion: reduce) { a { transition: none; } }
    @media print { :host { display: none; } }
  </style><a href="${home}" title="Back to the street" aria-label="Back to the street"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M11 58V30h42v28z" fill="#ffd23f" stroke="#1b1b24" stroke-width="5" stroke-linejoin="round"/><path d="M4 32 32 8l28 24z" fill="#ff4f2e" stroke="#1b1b24" stroke-width="5" stroke-linejoin="round"/><path d="M26 58V43h12v15" fill="#fff" stroke="#1b1b24" stroke-width="4"/></svg></a>`;
  document.body.append(host);
  let last = 0;
  addEventListener('scroll', () => { const now = scrollY; if (Math.abs(now - last) < 12) return; host.classList.toggle('away', now > last && now > 80); last = now; }, { passive: true });
})();
