/*
 * Kygo intro — clipul „Kygo în toamnă” (randat în Blender) la începutul jocurilor cu Kygo
 * Autor: Laura Andreea
 *
 * <script src="../assets/forge3d/kygo-intro.js" defer></script>
 * - Rulează o dată pe sesiune, pentru fiecare joc. ?intro=1 îl arată mereu, ?intro=0 îl sare.
 * - Fără sunet, cu „Sari peste” (Esc, Enter, Spațiu sau clic). Se închide singur la final.
 * - Cu prefers-reduced-motion nu pornește singur: arată afișul, cu „Vezi clipul” și „Continuă”.
 * - Dacă videoul nu se poate încărca, intro-ul dispare fără să încurce jocul.
 */
(function () {
  'use strict';
  if (window.__kygoIntro) return; window.__kygoIntro = true;
  var me = document.currentScript, base = me ? me.src.replace(/[^/]*$/, '') : '';
  var media = base + '../../farul-epocilor/assets/';
  var q = location.search, key = 'kygo-intro:' + location.pathname;
  var force = /[?&]intro=1/.test(q), off = /[?&]intro=0/.test(q);
  var seen = false; try { seen = sessionStorage.getItem(key) === '1'; } catch (e) {}
  // testele automate (Playwright, Lighthouse) nu văd intro-ul, ca să nu le acopere pagina
  var bot = false; try { bot = navigator.webdriver === true; } catch (e) {}
  if (off || (seen && !force) || (bot && !force)) return;
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var ro = /^ro/i.test(document.documentElement.lang || navigator.language || 'ro');
  var T = ro ? { skip: 'Sari peste', play: 'Vezi clipul', go: 'Continuă', title: 'Kygo în toamnă', label: 'Intro: Kygo în toamnă, clip animat în Blender' }
             : { skip: 'Skip', play: 'Watch the clip', go: 'Continue', title: 'Kygo in autumn', label: 'Intro: Kygo in autumn, a Blender-animated clip' };

  var css = '.kygo-intro{position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100vh;max-width:none;max-height:none;overflow:hidden;z-index:2147483000;display:grid;place-items:center;background:#120c08;color:#fff7ec;font:600 15px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;opacity:1;transition:opacity .45s ease}' +
    '.kygo-intro.is-out{opacity:0;pointer-events:none}.kygo-intro::backdrop{background:#120c08}' +
    '.kygo-intro video{width:100%;height:100%;object-fit:cover;display:block}' +
    '.kygo-intro__bar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:18px max(18px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));background:linear-gradient(transparent,rgba(18,12,8,.75))}' +
    '.kygo-intro__title{font-size:clamp(16px,2.4vw,22px);letter-spacing:.02em;text-shadow:0 1px 6px rgba(0,0,0,.5)}' +
    '.kygo-intro__title small{display:block;font-weight:500;font-size:.72em;opacity:.8}' +
    '.kygo-intro__btns{display:flex;gap:8px}' +
    '.kygo-intro button{font:inherit;cursor:pointer;border-radius:999px;padding:10px 18px;border:1px solid rgba(255,247,236,.55);background:rgba(18,12,8,.55);color:inherit;backdrop-filter:blur(6px)}' +
    '.kygo-intro button.is-main{background:#fff7ec;color:#3b1d0c;border-color:#fff7ec}' +
    '.kygo-intro button:focus-visible{outline:3px solid #ffb35c;outline-offset:2px}' +
    '.kygo-intro button{white-space:nowrap}@media (max-width:520px){.kygo-intro__bar{flex-direction:column;align-items:stretch}.kygo-intro__btns{justify-content:flex-end}}' +
    '.kygo-intro__play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:84px;height:84px;padding:0!important;font-size:30px;line-height:1;background:rgba(255,247,236,.9)!important;color:#3b1d0c!important}' +
    '.kygo-intro__progress{position:absolute;left:0;top:0;height:3px;background:#ffb35c;width:0}';
  var st = document.createElement('style'); st.textContent = css;

  function start() {
    document.head.appendChild(st);
    // <dialog> modal: stă în stratul de sus, peste dialogurile jocului (de ex. ecranul de start din Pe Urme)
    var modal = typeof HTMLDialogElement === 'function' && 'showModal' in HTMLDialogElement.prototype;
    var box = document.createElement(modal ? 'dialog' : 'div'); box.className = 'kygo-intro';
    if (!modal) box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T.label);
    var v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    v.poster = media + 'kygo-film-poster.jpg'; v.setAttribute('aria-hidden', 'true');
    [['kygo-film.webm', 'video/webm'], ['kygo-film.mp4', 'video/mp4']].forEach(function (s) {
      var so = document.createElement('source'); so.src = media + s[0]; so.type = s[1]; v.appendChild(so);
    });
    var prog = document.createElement('div'); prog.className = 'kygo-intro__progress';
    var bar = document.createElement('div'); bar.className = 'kygo-intro__bar';
    bar.innerHTML = '<div class="kygo-intro__title">' + T.title + '<small>Kygo · Blender · Laura Andreea</small></div><div class="kygo-intro__btns"></div>';
    var btns = bar.lastChild;
    function button(txt, main, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (main) b.className = 'is-main'; b.addEventListener('click', fn); btns.appendChild(b); return b; }
    var prevFocus = document.activeElement, done = false, inerted = [], observer = null;
    function close() {
      if (done) return; done = true;
      try { sessionStorage.setItem(key, '1'); } catch (e) {}
      try { v.pause(); } catch (e) {}
      box.classList.add('is-out');
      if (observer) observer.disconnect();
      inerted.forEach(function (el) { el.inert = false; });
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('focusin', onFocus, true);
      setTimeout(function () { try { if (modal && box.open) box.close(); } catch (e) {} box.remove(); st.remove(); if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) {} }, 480);
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        // Enter/Spațiu pe un buton îl apasă; altfel închid intro-ul. Tastele nu ajung la joc cât timp e deschis.
        var own = e.target && e.target.tagName === 'BUTTON' && box.contains(e.target);
        if (!(own && e.key !== 'Escape')) { e.preventDefault(); close(); }
        e.stopPropagation();
      } else if (e.key !== 'Tab') { e.stopPropagation(); }
    }
    // focusul rămâne în intro (unele jocuri își mută singure focusul pe „Start” la încărcare)
    function onFocus(e) { if (!done && !box.contains(e.target)) setTimeout(function () { var b = btns.querySelector('button'); if (!done && b) try { b.focus({ preventScroll: true }); } catch (x) {} }, 0); }
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('focusin', onFocus, true);
    // „ended” vine și după ce telefonul a stat blocat (jocul se încarcă greu): dacă n-ai văzut tot, reiau de unde ai rămas
    v.addEventListener('ended', function () {
      // play() pe un clip terminat îl ia de la 0, deci întâi pornesc, apoi sar la ce s-a văzut
      if (v.duration && v.duration - seen > 0.6) { var at = seen; v.play().then(function () { try { v.currentTime = at; } catch (e) {} }).catch(close); return; }
      close();
    });
    // închid doar dacă nicio sursă nu merge (pe iPhone, WebM poate da eroare, iar MP4 pornește după)
    v.addEventListener('error', close);
    var srcs = v.querySelectorAll('source'); if (srcs.length) srcs[srcs.length - 1].addEventListener('error', function () { setTimeout(function () { if (!v.currentSrc || v.networkState === 3) close(); }, 50); });
    v.addEventListener('timeupdate', function () { if (v.duration) prog.style.width = (100 * v.currentTime / v.duration) + '%'; });
    var first;
    if (reduce) {
      first = button(T.play, false, function () { this.remove(); started = true; if (!t0) { t0 = performance.now(); requestAnimationFrame(tick); } v.play().catch(close); });
      button(T.go, true, close);
    } else {
      first = button(T.skip, true, close);
    }
    box.appendChild(v); box.appendChild(prog); box.appendChild(bar);
    // universe.js adaugă un buton „Universul Kygo” în fiecare <dialog>; un marcaj ascuns îi spune că există deja
    var mark = document.createElement('span'); mark.hidden = true; mark.setAttribute('data-kygo-universe', ''); box.appendChild(mark);
    document.body.appendChild(box);
    if (modal) {
      try { box.showModal(); } catch (e) {}
      box.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
      // dacă jocul deschide alt dialog modal după noi, readuc intro-ul deasupra
      observer = new MutationObserver(function () {
        if (done) return;
        var other = [].some.call(document.querySelectorAll('dialog[open]'), function (d) { return d !== box; });
        if (other) { try { box.close(); box.showModal(); } catch (e) {} grab(); }
      });
      observer.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
    } else {
    // restul paginii devine inert cât rulează intro-ul (unele jocuri își țin singure focusul pe „Start”)
    var inerted = [].filter.call(document.body.children, function (el) { return el !== box && el.tagName !== 'SCRIPT' && !el.inert; });
    inerted.forEach(function (el) { el.inert = true; });
    observer = new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n !== box && n.tagName !== 'SCRIPT' && !n.inert) { n.inert = true; inerted.push(n); } }); }); });
    observer.observe(document.body, { childList: true });
    }
    // pornește după ce jocul s-a încărcat: altfel, la jocurile grele, clipul rulează cât firul principal e blocat
    // autoplay blocat (de ex. modul Economisire baterie pe iPhone): buton mare ▶ peste afiș
    function blocked() {
      if (done || box.querySelector('.kygo-intro__play')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'kygo-intro__play'; b.setAttribute('aria-label', T.play); b.textContent = '▶';
      b.addEventListener('click', function () { b.remove(); started = true; v.play().catch(close); });
      box.appendChild(b); try { b.focus({ preventScroll: true }); } catch (e) {}
    }
    // Timpul cât clipul chiar s-a văzut: crește doar când ecranul se desenează fluent (cadre la sub 100 ms).
    // Dacă jocul blochează telefonul în timp ce videoul merge, dau videoul înapoi la ce s-a văzut.
    var seen = 0, last = 0, calm = 0, started = false, t0 = 0;
    function tick(now) {
      if (done) return;
      var dt = last ? now - last : 16; last = now;
      if (!started) {
        calm = dt < 70 ? calm + 1 : 0;
        // pornesc după ~0,5 s de cadre fluente sau, oricum, după 9 s de la încărcare
        if (calm >= 30 || now - t0 > 9000) { started = true; var p = v.play(); if (p && p.catch) p.catch(blocked); }
      } else if (!v.paused && !v.ended && !v.seeking) {
        if (dt < 100) seen += dt / 1000;
        if (v.currentTime - seen > 0.6) { try { v.currentTime = seen; } catch (e) {} }
        else if (seen - v.currentTime > 0.6) { try { v.currentTime = seen; } catch (e) {} } // a sărit înapoi singur: revin
        else if (seen > v.currentTime) seen = v.currentTime;
      }
      requestAnimationFrame(tick);
    }
    function go() { if (done || t0) return; t0 = performance.now(); requestAnimationFrame(tick); }
    document.addEventListener('visibilitychange', function () { if (done || !started) return; if (document.hidden) v.pause(); else v.play().catch(function () {}); });
    if (!reduce) { if (document.readyState === 'complete') go(); else window.addEventListener('load', function () { setTimeout(go, 150); }); }
    function grab() { if (!done && !box.contains(document.activeElement)) { var b = btns.querySelector('button'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} } }
    // autofocus-ul jocului se aplică după încărcare, uneori fără eveniment focusin: reiau focusul de câteva ori
    [30, 400, 1200].forEach(function (ms) { setTimeout(grab, ms); });
    window.addEventListener('load', function () { [50, 500].forEach(function (ms) { setTimeout(grab, ms); }); });
    // plasă de siguranță: nu ține jocul blocat dacă videoul nu pornește deloc
    setTimeout(function () { if (!done && v.readyState === 0 && v.networkState === 3) close(); }, 6000);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
