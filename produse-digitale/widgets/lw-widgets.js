/*! Gamified Marketing Widgets v1.2.2 · Laura Andreea · MIT
 *  Web Components fără dependențe: <lw-spin-wheel>, <lw-scratch-card>, <lw-quiz>, <lw-memory>.
 *  Fiecare widget emite evenimentul `lw-win` cu { widget, prize, code } — îl poți lega de analytics.
 *  Atribute comune: lang="ro|en", primary, accent, code, once (o singură încercare per vizitator).
 *  Memory: icons, icon-names="nume|nume|…" (ce citesc cititoarele de ecran), difficulty, max-moves.
 */
(() => {
  "use strict";
  if (window.customElements?.get("lw-spin-wheel")) return;

  const TXT = {
    ro: { spin: "Învârte roata", spinning: "Se învârte…", won: "Ai câștigat", code: "Codul tău", copy: "Copiază codul", copied: "Copiat", copyFail: "Nu am putut copia. Codul e selectat, copiază-l manual.", turned: "Carte întoarsă", again: "Mai încearcă", used: "Ai folosit deja încercarea.", reveal: "Dezvăluie", scratch: "Răzuiește cu degetul sau mouse-ul", next: "Următoarea", result: "Recomandarea noastră", restart: "Reia", moves: "Mutări", pairs: "Perechi", memWin: "Bravo! Ai găsit toate perechile.", memLose: "Aproape! Încearcă din nou în mai puține mutări.", noPrize: "Nu de data asta", match: "Pereche găsită", noMatch: "Nu se potrivesc", hidden: "Carte ascunsă", covered: "Card acoperit. Folosește butonul Dezvăluie.", question: "Întrebarea următoare" },
    en: { spin: "Spin the wheel", spinning: "Spinning…", won: "You won", code: "Your code", copy: "Copy code", copied: "Copied", copyFail: "Could not copy. The code is selected, copy it by hand.", turned: "Card turned", again: "Try again", used: "You have already used your try.", reveal: "Reveal", scratch: "Scratch with your finger or mouse", next: "Next", result: "Our recommendation", restart: "Restart", moves: "Moves", pairs: "Pairs", memWin: "Well done! You found every pair.", memLose: "So close! Try again in fewer moves.", noPrize: "Not this time", match: "Pair found", noMatch: "Not a match", hidden: "Hidden card", covered: "Covered card. Use the Reveal button.", question: "Next question" }
  };
  // nume citite de cititoarele de ecran pentru iconițele din Memory; altfel telefonul spune numele oficial al emoji-ului (sau nimic)
  const ICON_NAMES = {
    "🍓": ["căpșună", "strawberry"], "🍋": ["lămâie", "lemon"], "🥝": ["kiwi", "kiwi"], "🫐": ["afine", "blueberries"], "🍑": ["piersică", "peach"], "🍇": ["struguri", "grapes"],
    "🍎": ["măr", "apple"], "🍐": ["pară", "pear"], "🍒": ["cireșe", "cherries"], "🍌": ["banană", "banana"], "🍉": ["pepene", "watermelon"], "🍊": ["portocală", "orange"],
    "🎄": ["brad", "Christmas tree"], "🎁": ["cadou", "gift"], "⛄": ["om de zăpadă", "snowman"], "☃": ["om de zăpadă", "snowman"], "❄": ["fulg de nea", "snowflake"],
    "🔔": ["clopoțel", "bell"], "🦌": ["ren", "reindeer"], "⭐": ["stea", "star"], "🌟": ["stea strălucitoare", "glowing star"], "🕯": ["lumânare", "candle"],
    "🧦": ["șosetă", "sock"], "🍪": ["biscuite", "cookie"], "🧣": ["fular", "scarf"], "🧤": ["mănuși", "gloves"], "🎅": ["Moș Crăciun", "Santa Claus"], "🛷": ["sanie", "sled"]
  };
  const iconKey = v => v.replace(/\uFE0F/g, "");
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const contrastText = hex => {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map(x => x + x).join("") : h, 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b > .4 ? "#111111" : "#ffffff";
  };

  const BASE_CSS = `
    :host{display:block;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--lw-text,#0d1a2d);--p:var(--lw-primary,#4fd1e8);--a:var(--lw-accent,#ffb547)}
    .box{background:var(--lw-bg,#ffffff);border-radius:20px;padding:22px;box-shadow:0 14px 40px #0d1a2d22;text-align:center;max-width:420px;margin:0 auto;box-sizing:border-box}
    h3{font:700 1.3rem/1.2 Fraunces,Georgia,serif;margin:0 0 6px}
    p{margin:0 0 12px;opacity:.8}
    button{font:700 1rem Inter,system-ui,sans-serif;border:0;border-radius:999px;padding:12px 22px;cursor:pointer;background:var(--p);color:var(--on-p,#111);min-height:44px}
    button:focus-visible{outline:3px solid var(--a);outline-offset:3px}
    button:disabled,button[aria-disabled="true"]{opacity:.55;cursor:not-allowed}
    .ghost{background:transparent;color:inherit;border:2px solid currentColor}
    .result{margin-top:14px;min-height:1.5em;font-weight:600}
    .code{display:inline-flex;gap:8px;align-items:center;margin-top:8px;padding:8px 8px 8px 16px;border:2px dashed var(--a);border-radius:12px;font:700 1.05rem "JetBrains Mono",ui-monospace,monospace}
    .code button{padding:6px 12px;min-height:34px;font-size:.85rem;background:var(--a);color:var(--on-a,#111)}
    .sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
    @media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important}}
  `;

  class LwBase extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: "open" }); }
    get L() { return TXT[(this.getAttribute("lang") || document.documentElement.lang || "ro").startsWith("en") ? "en" : "ro"]; }
    attr(n, d) { return this.getAttribute(n) ?? d; }
    connectedCallback() { this.paint(); }
    attributeChangedCallback() { if (this.isConnected) this.paint(); }
    paint() {
      const p = this.attr("primary", "#4fd1e8"), a = this.attr("accent", "#ffb547");
      this.style.setProperty("--lw-primary", p); this.style.setProperty("--lw-accent", a);
      this.style.setProperty("--on-p", contrastText(p)); this.style.setProperty("--on-a", contrastText(a));
      this.render();
    }
    get storeKey() { return "lw-" + this.localName + "-" + (this.id || this.attr("code", "x")); }
    used() { try { return this.hasAttribute("once") && localStorage.getItem(this.storeKey) === "1"; } catch (e) { return false; } }
    markUsed() { try { if (this.hasAttribute("once")) localStorage.setItem(this.storeKey, "1"); } catch (e) {} }
    codeHTML(code) { return `<div class="code"><span class="sr">${this.L.code}: </span><span class="cv">${esc(code)}</span><button type="button" data-copy="${esc(code)}">${this.L.copy}</button></div>`; }
    bindCopy() {
      this.root.querySelectorAll("[data-copy]").forEach(b => b.onclick = async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(b.dataset.copy); ok = true; } catch (e) {}
        if (ok) { b.innerHTML = `${this.L.copied} <span aria-hidden="true">✓</span>`; this.say(this.L.copied); return; }
        // fără clipboard (pagini fără HTTPS, permisiuni refuzate): selectăm codul ca să poată fi copiat manual
        try { const v = b.parentNode.querySelector(".cv"); const sel = getSelection(); sel.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(v); sel.addRange(r); } catch (e) {}
        this.say(this.L.copyFail);
      });
    }
    say(msg) {
      const s = this.root.querySelector(".sr[role=status]"); if (!s) return;
      s.textContent = ""; setTimeout(() => { s.textContent = msg; }, 60);
    }
    sayWin(prize, code) { this.say(`${this.L.won}: ${prize}. ${this.L.code}: ${code}`); }
    get srHTML() { return `<div class="sr" role="status" aria-live="polite"></div>`; }
    win(prize, code) {
      this.markUsed();
      this.dispatchEvent(new CustomEvent("lw-win", { bubbles: true, composed: true, detail: { widget: this.localName, prize, code } }));
    }
  }

  /* ---------------- Roata norocului ---------------- */
  class LwSpinWheel extends LwBase {
    static get observedAttributes() { return ["prizes", "primary", "accent", "title", "lang", "code"]; }
    render() {
      const L = this.L;
      const prizes = this.attr("prizes", L === TXT.en ? "Discount|Free shipping|Try again|Surprise gift|Double discount|Free sample" : "Reducere|Transport gratuit|Mai încearcă|Cadou surpriză|Reducere dublă|Mostră gratuită").split("|").map(s => s.trim()).filter(Boolean).slice(0, 12);
      this.prizes = prizes;
      const n = prizes.length, seg = 360 / n;
      const p = this.attr("primary", "#4fd1e8"), a = this.attr("accent", "#ffb547");
      const stops = prizes.map((_, i) => `${i % 2 ? a : p} ${i * seg}deg ${(i + 1) * seg}deg`).join(",");
      const labels = `<svg viewBox="0 0 200 200" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${prizes.map((x, i) => { const mid = i * seg + seg / 2; const txt = x.length > 13 ? x.slice(0, 12) + "…" : x; return `<text transform="rotate(${mid - 90} 100 100)" x="186" y="100" text-anchor="end" dominant-baseline="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="${n > 8 ? 7 : 8}" fill="${contrastText(i % 2 ? a : p)}">${esc(txt)}</text>`; }).join("")}</svg>`;
      this.root.innerHTML = `<style>${BASE_CSS}
        .wheel-wrap{position:relative;width:var(--lw-wheel-size,min(300px,78vw));aspect-ratio:1;margin:12px auto 16px}
        .wheel{position:absolute;inset:0;border-radius:50%;background:conic-gradient(${stops});border:6px solid #fff;box-shadow:0 0 0 4px var(--p),0 10px 30px #0003;transition:transform 4.2s cubic-bezier(.12,.75,.1,1)}
        .hub{position:absolute;inset:38%;border-radius:50%;background:#fff;box-shadow:0 2px 10px #0003;display:grid;place-items:center;font-size:1.4rem}
        .pin{position:absolute;left:50%;top:-14px;translate:-50% 0;width:0;height:0;border:14px solid transparent;border-top:26px solid #e11d48;filter:drop-shadow(0 2px 2px #0004);z-index:2}
      </style>
      <div class="box" part="box"><h3>${esc(this.attr("title", L.spin))}</h3>
        <div class="wheel-wrap"><div class="pin"></div><div class="wheel" role="img" aria-label="${esc(prizes.join(", "))}">${labels}</div><div class="hub" aria-hidden="true">🎁</div></div>
        <button type="button" class="go">${L.spin}</button>
        <div class="result"></div>${this.srHTML}</div>`;
      this.rot = 0;
      const go = this.root.querySelector(".go");
      if (this.used()) { go.disabled = true; this.root.querySelector(".result").textContent = L.used; }
      go.onclick = () => { if (go.getAttribute("aria-disabled") !== "true") this.spin(); };
    }
    spin() {
      const L = this.L, go = this.root.querySelector(".go"), wheel = this.root.querySelector(".wheel"), out = this.root.querySelector(".result");
      const n = this.prizes.length, seg = 360 / n;
      const idx = crypto.getRandomValues(new Uint32Array(1))[0] % n;
      // aria-disabled, nu disabled: focusul rămâne pe buton cât se învârte roata
      go.setAttribute("aria-disabled", "true"); go.textContent = L.spinning; out.textContent = ""; this.say(L.spinning);
      // segmentul idx trebuie să ajungă sub indicatorul de sus (0deg)
      const target = 360 - (idx * seg + seg / 2) + (Math.random() - .5) * seg * .6;
      this.rot += 360 * (reduced() ? 1 : 6) + ((target - (this.rot % 360)) + 360) % 360;
      wheel.style.transform = `rotate(${this.rot}deg)`;
      const done = () => {
        const prize = this.prizes[idx];
        const lose = /încearcă|try again|nimic|nothing/i.test(prize);
        const once = this.hasAttribute("once"), hadFocus = this.root.activeElement === go;
        go.setAttribute("aria-disabled", String(once));
        if (lose) { out.textContent = L.noPrize + " — " + prize; this.say(out.textContent); go.textContent = L.again; if (once) this.markUsed(); return; }
        const code = this.attr("code", "ROATA") + "-" + Array.from(crypto.getRandomValues(new Uint8Array(4)), v => "ABCDEFGHJKLMNPQRSTUVWXYZ"[v % 24]).join("");
        out.innerHTML = `${L.won}: <strong>${esc(prize)}</strong><br>${this.codeHTML(code)}`;
        this.bindCopy(); go.textContent = L.spin;
        this.sayWin(prize, code);
        if (once && hadFocus) out.querySelector("[data-copy]")?.focus();
        this.win(prize, code);
      };
      setTimeout(done, reduced() ? 300 : 4300);
    }
  }

  /* ---------------- Card de răzuit ---------------- */
  class LwScratchCard extends LwBase {
    static get observedAttributes() { return ["prize", "primary", "accent", "title", "lang", "code"]; }
    render() {
      const L = this.L;
      const prize = this.attr("prize", L === TXT.en ? "Discount on your first order" : "Reducere la prima comandă");
      const code = this.attr("code", "RAZUIESTE");
      this.root.innerHTML = `<style>${BASE_CSS}
        .card{position:relative;width:min(320px,80vw);aspect-ratio:16/10;margin:12px auto;border-radius:16px;overflow:hidden;background:linear-gradient(135deg,var(--p),var(--a));display:grid;place-items:center;color:var(--on-p,#111);touch-action:none}
        .prize{font:700 1.35rem/1.2 Fraunces,Georgia,serif;padding:16px}
        canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab}
      </style>
      <div class="box"><h3>${esc(this.attr("title", L === TXT.en ? "Scratch & win" : "Răzuiește și câștigă"))}</h3><p>${L.scratch}</p>
        <div class="card" role="img" aria-label="${esc(L.covered)}"><div class="prize" aria-hidden="true">${esc(prize)}</div><canvas aria-hidden="true"></canvas></div>
        <button type="button" class="ghost rv">${L.reveal}</button>
        <div class="result"></div>${this.srHTML}</div>`;
      const canvas = this.root.querySelector("canvas"), card = this.root.querySelector(".card");
      const out = this.root.querySelector(".result"), rv = this.root.querySelector(".rv");
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        canvas.style.transition = "opacity .4s"; canvas.style.opacity = "0";
        setTimeout(() => canvas.remove(), 420);
        // premiul de pe card rămâne ascuns cititoarelor: îl spune deja rezultatul, altfel s-ar auzi de două ori
        card.removeAttribute("role"); card.removeAttribute("aria-label");
        const hadFocus = this.root.activeElement === rv;
        rv.hidden = true;
        out.innerHTML = `${L.won}: <strong>${esc(prize)}</strong><br>${this.codeHTML(code)}`;
        this.bindCopy(); this.sayWin(prize, code); this.win(prize, code);
        if (hadFocus) out.querySelector("[data-copy]")?.focus();
      };
      if (this.used()) { canvas.remove(); card.removeAttribute("role"); card.removeAttribute("aria-label"); card.querySelector(".prize").removeAttribute("aria-hidden"); rv.hidden = true; out.textContent = L.used; return; }
      requestAnimationFrame(() => {
        const r = card.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr);
        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);
        const g = ctx.createLinearGradient(0, 0, r.width, r.height);
        g.addColorStop(0, "#c9ced8"); g.addColorStop(.5, "#eef1f5"); g.addColorStop(1, "#b7bdc8");
        ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
        ctx.fillStyle = "#6b7280"; ctx.font = "700 18px Inter, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✦ " + (L === TXT.en ? "SCRATCH HERE" : "RĂZUIEȘTE AICI") + " ✦", r.width / 2, r.height / 2 + 6);
        ctx.globalCompositeOperation = "destination-out";
        let drawing = false, last = null, moves = 0;
        const pos = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
        const cleared = () => {
          const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data; let c = 0, tot = 0;
          for (let i = 3; i < d.length; i += 64) { tot++; if (d[i] === 0) c++; }
          return c / tot;
        };
        canvas.addEventListener("pointerdown", e => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); });
        canvas.addEventListener("pointermove", e => {
          if (!drawing) return; const p = pos(e);
          ctx.lineWidth = 34; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p;
          if (++moves % 12 === 0 && cleared() > .5) finish();
        });
        const up = () => { drawing = false; if (!done && cleared() > .5) finish(); };
        canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
      });
      rv.onclick = finish;
    }
  }

  /* ---------------- Quiz de produs ---------------- */
  const QUIZ_DEFAULT = {
    ro: { title: "Ce plan ți se potrivește?", questions: [
      { q: "Cât de mare e echipa ta?", a: [["Doar eu", 0], ["O echipă mică", 1], ["O echipă mare", 2]] },
      { q: "Ce vrei să rezolvi mai întâi?", a: [["Să țin evidența clienților", 0], ["Să automatizez emailuri", 1], ["Rapoarte pentru management", 2]] },
      { q: "Cât de des trimiți campanii?", a: [["Rar", 0], ["Lunar", 1], ["Săptămânal", 2]] }
    ], results: [["Starter", "Simplu și gratuit pentru început."], ["Growth", "Automatizări și segmente pentru echipe mici."], ["Scale", "Rapoarte avansate și roluri pentru echipe mari."]] },
    en: { title: "Which plan fits you?", questions: [
      { q: "How many people are on your team?", a: [["Just me", 0], ["A small team", 1], ["A large team", 2]] },
      { q: "What do you want to solve first?", a: [["Keep track of customers", 0], ["Automate emails", 1], ["Reports for management", 2]] },
      { q: "How often do you send campaigns?", a: [["Rarely", 0], ["Monthly", 1], ["Weekly", 2]] }
    ], results: [["Starter", "Simple and free to start."], ["Growth", "Automations and segments for small teams."], ["Scale", "Advanced reports and roles for large teams."]] }
  };
  class LwQuiz extends LwBase {
    static get observedAttributes() { return ["primary", "accent", "lang", "code"]; }
    get config() {
      const s = this.querySelector('script[type="application/json"]');
      if (s) { try { return JSON.parse(s.textContent); } catch (e) {} }
      return QUIZ_DEFAULT[this.L === TXT.en ? "en" : "ro"];
    }
    render() {
      // cadrul (titlu, bară, regiunea de anunțuri) se desenează o singură dată; la fiecare pas se schimbă doar întrebarea,
      // ca regiunea de anunțuri să existe deja când cititorul de ecran trebuie să audă „Copiat”
      this.step = 0; this.scores = [];
      this.root.innerHTML = `<style>${BASE_CSS}.opts{display:grid;gap:10px}.opt{border-radius:14px;text-align:left}.opt:hover{background:var(--p);color:var(--on-p);border-color:transparent}
        .bar{height:6px;border-radius:6px;background:#0d1a2d14;margin:10px 0 18px}.bar i{display:block;height:100%;width:0;background:var(--p);border-radius:6px;transition:width .3s}
        .qt{outline:none}.qt:focus-visible{outline:3px solid var(--a);outline-offset:4px;border-radius:8px}
        .rname{display:block;font:700 2rem Fraunces,Georgia,serif;margin-top:4px;text-decoration:underline;text-decoration-color:var(--p);text-decoration-thickness:4px;text-underline-offset:6px}</style>
        <div class="box"><h3>${esc(this.config.title)}</h3><div class="bar" aria-hidden="true"><i></i></div><div class="q"></div>${this.srHTML}</div>`;
      this.draw();
    }
    draw(focus) {
      const L = this.L, c = this.config, qs = c.questions, q = this.root.querySelector(".q");
      this.root.querySelector(".bar i").style.width = (this.step / qs.length) * 100 + "%";
      if (this.step < qs.length) {
        const cur = qs[this.step];
        q.innerHTML = `<p class="qt" tabindex="-1" style="font-weight:700;opacity:1">${esc(cur.q)}</p><div class="opts" role="group" aria-label="${esc(cur.q)}">${cur.a.map((o, i) => `<button type="button" class="ghost opt" data-i="${i}">${esc(o[0])}</button>`).join("")}</div>`;
      } else {
        const tally = {}; this.scores.forEach(s => tally[s] = (tally[s] || 0) + 1);
        const best = +Object.keys(tally).sort((x, y) => tally[y] - tally[x] || y - x)[0];
        const r = c.results[best] || c.results[0];
        const code = this.attr("code", "QUIZ") + "-" + r[0].toUpperCase().replace(/\W/g, "").slice(0, 6);
        // recomandarea și numele ei sunt în același element focalizabil: se aud o singură dată, împreună
        q.innerHTML = `<div class="qt" tabindex="-1"><span style="opacity:.7">${L.result}</span><span class="sr">: </span><span class="rname">${esc(r[0])}</span></div><p style="margin-top:12px">${esc(r[1])}</p>${this.codeHTML(code)}<div style="margin-top:14px"><button type="button" class="ghost rs">${L.restart}</button></div>`;
        queueMicrotask(() => this.win(r[0], code));
      }
      // focusul pe întrebare o citește; nu o mai anunțăm și prin regiunea live, ca să nu se audă de două ori
      if (focus) q.querySelector(".qt")?.focus();
      q.querySelectorAll(".opt").forEach(b => b.onclick = () => { this.scores.push(qs[this.step].a[+b.dataset.i][1]); this.step++; this.draw(true); });
      const rs = q.querySelector(".rs"); if (rs) rs.onclick = () => { this.render(); this.root.querySelector(".qt")?.focus(); };
      this.bindCopy();
    }
  }

  /* ---------------- Memory ---------------- */
  class LwMemory extends LwBase {
    static get observedAttributes() { return ["icons", "icon-names", "primary", "accent", "lang", "code", "max-moves", "difficulty"]; }
    render() {
      const L = this.L;
      const icons = [...(this.attr("icons", "🍓🍋🥝🫐🍑🍇"))].filter(ch => ch.trim()).slice(0, 8);
      const icons2 = Array.from(this.attr("icons", "🍓🍋🥝🫐🍑🍇").matchAll(/\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*/gu), m => m[0]).slice(0, 8);
      const set = icons2.length >= 2 ? icons2 : icons;
      // atributul icon-names="a|b|…" dă numele iconițelor, în ordine; altfel folosim lista de mai sus
      const custom = this.attr("icon-names", "").split("|").map(s => s.trim());
      const en = L === TXT.en ? 1 : 0;
      const names = new Map(set.map((v, i) => [v, custom[i] || ICON_NAMES[iconKey(v)]?.[en] || v]));
      const nm = v => names.get(v);
      const deck = [...set, ...set].map((v, i) => ({ v, k: i })).sort(() => Math.random() - .5);
      const extra = { easy: set.length * 2, medium: set.length + 2, hard: 2 }[this.attr("difficulty", "medium")] ?? set.length + 2;
      const max = +this.attr("max-moves", set.length + extra);
      let open = [], found = 0, moves = 0, lock = false;
      const cols = deck.length > 12 ? 4 : deck.length > 8 ? 4 : 3;
      this.root.innerHTML = `<style>${BASE_CSS}
        .grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;margin:14px 0}
        .c{aspect-ratio:1;border-radius:14px;font-size:clamp(1.4rem,6vw,2rem);padding:0;background:var(--p);color:transparent;transition:background .25s}
        .c span{visibility:hidden}.c[aria-pressed="true"] span,.c.ok span{visibility:visible}
        .c[aria-pressed="true"],.c.ok{background:#fff;color:inherit;box-shadow:inset 0 0 0 3px var(--p)}
        .c.ok{box-shadow:inset 0 0 0 3px var(--a)}
        .stats{display:flex;justify-content:center;gap:18px;font:600 .9rem "JetBrains Mono",monospace;opacity:.85;align-items:center;flex-wrap:wrap}.bar{display:inline-block;width:80px;height:9px;border-radius:6px;background:#0d1a2d1f;overflow:hidden;vertical-align:middle}.bar b{display:block;height:100%;width:100%;background:var(--a);border-radius:6px;transition:width .2s}
      </style>
      <div class="box"><h3>${esc(this.attr("title", L === TXT.en ? "Match the pairs" : "Găsește perechile"))}</h3>
        <div class="stats" aria-hidden="true"><span>${L.moves}: <i class="bar" aria-hidden="true"><b class="mv"></b></i></span><span>${L.pairs}: <b class="pr" aria-hidden="true">${"○".repeat(set.length)}</b></span></div>
        <div class="grid">${deck.map((c, i) => `<button type="button" class="c" data-i="${i}" aria-pressed="false" aria-label="${L.hidden}"><span aria-hidden="true">${c.v}</span></button>`).join("")}</div>
        <div class="result"></div>${this.srHTML}</div>`;
      const out = this.root.querySelector(".result");
      if (this.used()) { this.root.querySelectorAll(".c").forEach(b => b.disabled = true); out.textContent = L.used; return; }
      this.root.querySelectorAll(".c").forEach(b => b.onclick = () => {
        if (lock || b.classList.contains("ok") || b.getAttribute("aria-pressed") === "true") return;
        b.setAttribute("aria-pressed", "true"); b.setAttribute("aria-label", nm(deck[+b.dataset.i].v));
        open.push(b);
        if (open.length < 2) { this.say(L.turned + ": " + nm(deck[+b.dataset.i].v)); return; }
        moves++; this.root.querySelector(".mv").style.width = Math.max(0, (max - moves) / max * 100) + "%";
        const [x, y] = open; open = [];
        if (deck[+x.dataset.i].v === deck[+y.dataset.i].v) {
          x.classList.add("ok"); y.classList.add("ok"); found++;
          [x, y].forEach(c => { c.setAttribute("aria-disabled", "true"); c.setAttribute("aria-label", nm(deck[+c.dataset.i].v) + ", " + L.match); });
          if (found < set.length) this.say(L.match + ": " + nm(deck[+x.dataset.i].v));
          this.root.querySelector(".pr").textContent = "●".repeat(found) + "○".repeat(set.length - found);
          if (found === set.length) {
            // focusul era pe ultima carte, acum inactivă: îl mutăm pe butonul de după, ca pe roată și pe cardul de răzuit
            const hadFocus = this.root.activeElement === y;
            if (moves <= max) {
              const code = this.attr("code", "MEMORIE");
              out.innerHTML = `${L.memWin}<br>${this.codeHTML(code)}`; this.bindCopy();
              this.say(`${L.memWin} ${L.code}: ${code}`); this.win("memory", code);
              if (hadFocus) out.querySelector("[data-copy]")?.focus();
            } else {
              out.innerHTML = `${L.memLose} <button type="button" class="ghost rs">${L.restart}</button>`;
              this.say(L.memLose);
              this.root.querySelector(".rs").onclick = () => { this.render(); this.root.querySelector(".c")?.focus(); };
              if (hadFocus) this.root.querySelector(".rs")?.focus();
            }
          }
        } else {
          lock = true; this.say(nm(deck[+y.dataset.i].v) + ". " + L.noMatch);
          setTimeout(() => { [x, y].forEach(c => { c.setAttribute("aria-pressed", "false"); c.setAttribute("aria-label", L.hidden); }); lock = false; }, reduced() ? 500 : 800);
        }
      });
    }
  }

  customElements.define("lw-spin-wheel", LwSpinWheel);
  customElements.define("lw-scratch-card", LwScratchCard);
  customElements.define("lw-quiz", LwQuiz);
  customElements.define("lw-memory", LwMemory);
})();
