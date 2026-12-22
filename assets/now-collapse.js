/* Jurnal: the "Finalizat recent" and "Istoric" panels show the newest
   entries first and keep the rest one click away ("Vezi tot"). Nothing is
   removed: hidden entries stay in the page, are found by Ctrl+F once
   expanded, and come back whenever the lists are re-rendered. (2026-12-22) */
(() => {
  'use strict';
  const en = () => document.documentElement.lang === 'en';
  const lists = [
    { sel: '#now-panel-done .now-checklist', item: ':scope > li', keep: 5 },
    { sel: '#now-panel-history .now-history', item: ':scope > .now-history-week', keep: 3 }
  ];
  const label = (open, n) => open
    ? (en() ? 'Show less' : 'Arată mai puțin')
    : (en() ? `Show all (${n})` : `Vezi tot (${n})`);

  function apply(cfg, box) {
    const items = [...box.querySelectorAll(cfg.item)];
    let btn = box.nextElementSibling && box.nextElementSibling.matches('.now-more') ? box.nextElementSibling : null;
    if (items.length <= cfg.keep) { if (btn) btn.remove(); items.forEach(i => i.hidden = false); return; }
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill now-more';
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        apply(cfg, box);
        if (!open) box.scrollIntoView({ block: 'nearest' });
      });
      box.insertAdjacentElement('afterend', btn);
    }
    const open = btn.getAttribute('aria-expanded') === 'true';
    items.forEach((it, i) => { it.hidden = !open && i >= cfg.keep; });
    btn.textContent = label(open, items.length);
  }

  function init() {
    lists.forEach(cfg => {
      const box = document.querySelector(cfg.sel);
      if (!box) return;
      let busy = false;
      const run = () => { if (busy) return; busy = true; apply(cfg, box); busy = false; };
      run();
      // The lists are filled (and refilled on language change) by main.js.
      new MutationObserver(muts => { if (muts.some(m => m.type === 'childList' && m.target === box)) run(); })
        .observe(box, { childList: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
