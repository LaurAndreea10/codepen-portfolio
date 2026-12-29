/* PARTIDA — motorul contabil. Fără DOM, testabil în Node.
   Toate sumele sunt întregi, în bani. Jurnalul nu se stochează: se derivă din documente,
   deci o factură corectată recalculează automat stocul, TVA-ul, rezultatul și bilanțul. */
(function (root) {
'use strict';

/* ---------- Planul de conturi (selecție OMFP 1802/2014) ---------- cod|tip|RO|EN */
const CHART = `1012|P|Capital subscris vărsat|Paid-in share capital
1061|P|Rezerve legale|Legal reserves
1068|P|Alte rezerve|Other reserves
1171|B|Rezultatul reportat|Retained earnings
121|B|Profit sau pierdere|Profit or loss
129|A|Repartizarea profitului|Profit appropriation
1518|P|Alte provizioane|Other provisions
1621|P|Credite bancare pe termen lung|Long-term bank loans
167|P|Alte împrumuturi și datorii asimilate|Other borrowings (leasing)
201|A|Cheltuieli de constituire|Set-up costs
205|A|Licențe, brevete, drepturi similare|Licences and patents
208|A|Alte imobilizări necorporale|Other intangible assets
2111|A|Terenuri|Land
212|A|Construcții|Buildings
2131|A|Echipamente tehnologice|Machinery
2132|A|Aparate și instalații de măsurare, control|Computers and instruments
2133|A|Mijloace de transport|Vehicles
214|A|Mobilier, aparatură birotică|Furniture and office equipment
231|A|Imobilizări corporale în curs|Assets under construction
2678|A|Alte creanțe imobilizate|Other long-term receivables
2801|P|Amortizarea cheltuielilor de constituire|Amortisation of set-up costs
2805|P|Amortizarea licențelor|Amortisation of licences
2808|P|Amortizarea altor imobilizări necorporale|Amortisation of other intangibles
2812|P|Amortizarea construcțiilor|Depreciation of buildings
2813|P|Amortizarea instalațiilor și mijloacelor de transport|Depreciation of machinery and vehicles
2814|P|Amortizarea mobilierului|Depreciation of furniture
301|A|Materii prime|Raw materials
3022|A|Combustibili|Fuel stock
3028|A|Alte materiale consumabile|Other consumables
303|A|Materiale de natura obiectelor de inventar|Small inventory items
345|A|Produse finite|Finished goods
371|A|Mărfuri|Merchandise
381|A|Ambalaje|Packaging
397|P|Ajustări pentru deprecierea mărfurilor|Merchandise write-downs
401|P|Furnizori|Trade payables
404|P|Furnizori de imobilizări|Payables for fixed assets
408|P|Furnizori – facturi nesosite|Accrued payables
4091|A|Furnizori – debitori|Advances to suppliers
4111|A|Clienți|Trade receivables
4118|A|Clienți incerți sau în litigiu|Doubtful receivables
418|A|Clienți – facturi de întocmit|Accrued receivables
419|P|Clienți – creditori|Advances from customers
421|P|Personal – salarii datorate|Salaries payable
425|A|Avansuri acordate personalului|Salary advances
427|P|Rețineri din salarii datorate terților|Payroll deductions for third parties
4282|A|Alte creanțe în legătură cu personalul|Other staff receivables
4315|P|Contribuția de asigurări sociale (CAS)|Pension contribution (CAS)
4316|P|Contribuția de asigurări sociale de sănătate (CASS)|Health contribution (CASS)
436|P|Contribuția asiguratorie pentru muncă (CAM)|Work insurance contribution (CAM)
4411|P|Impozitul pe profit|Corporate income tax payable
4418|P|Impozitul pe venit (micro)|Micro-company turnover tax payable
4423|P|TVA de plată|VAT payable
4424|A|TVA de recuperat|VAT recoverable
4426|A|TVA deductibilă|Input VAT
4427|P|TVA colectată|Output VAT
4428|B|TVA neexigibilă|Deferred VAT
444|P|Impozitul pe venituri de natura salariilor|Payroll income tax
446|P|Alte impozite, taxe și vărsăminte asimilate|Other taxes (incl. dividend tax)
4481|P|Alte datorii față de bugetul statului|Other state liabilities
4551|P|Asociați – conturi curente|Shareholder loans
456|B|Decontări cu asociații privind capitalul|Settlements on share capital
457|P|Dividende de plată|Dividends payable
461|A|Debitori diverși|Sundry debtors
462|P|Creditori diverși|Sundry creditors
471|A|Cheltuieli înregistrate în avans|Prepaid expenses
472|P|Venituri înregistrate în avans|Deferred income
473|B|Decontări din operații în curs de clarificare|Suspense account
475|P|Subvenții pentru investiții|Investment grants
491|P|Ajustări pentru deprecierea creanțelor|Bad debt allowance
5121|A|Conturi la bănci în lei|Bank accounts in RON
5124|A|Conturi la bănci în valută|Foreign currency bank accounts
5191|P|Credite bancare pe termen scurt|Short-term bank loans
5311|A|Casa în lei|Cash in hand (RON)
542|A|Avansuri de trezorerie|Cash advances
581|B|Viramente interne|Internal transfers
601|A|Cheltuieli cu materiile prime|Raw materials used
6022|A|Cheltuieli privind combustibilii|Fuel
6028|A|Alte materiale consumabile|Other consumables
603|A|Cheltuieli cu obiectele de inventar|Small inventory expense
604|A|Materiale nestocate|Non-stock materials
605|A|Energie, apă, gaze|Utilities
607|A|Cheltuieli privind mărfurile|Cost of goods sold
609|P|Reduceri comerciale primite|Trade discounts received
611|A|Întreținere și reparații|Maintenance and repairs
612|A|Redevențe, locații de gestiune, chirii|Rent
613|A|Prime de asigurare|Insurance
621|A|Colaboratori|Contractors
622|A|Comisioane și onorarii|Fees and commissions
6231|A|Protocol|Entertainment
6232|A|Reclamă și publicitate|Advertising
624|A|Transport de bunuri și personal|Transport
625|A|Deplasări, detașări|Travel
626|A|Poștă și telecomunicații|Post and telecoms
627|A|Servicii bancare|Bank charges
628|A|Alte servicii executate de terți|Other third-party services
635|A|Alte impozite și taxe|Other taxes
641|A|Salariile personalului|Salaries
642|A|Avantaje în natură și tichete|Benefits and vouchers
646|A|Contribuția asiguratorie pentru muncă|Work insurance contribution
6458|A|Alte cheltuieli de protecție socială|Other social protection
654|A|Pierderi din creanțe|Bad debts written off
6581|A|Despăgubiri, amenzi, penalități|Fines and penalties
6582|A|Donații și sponsorizări|Donations and sponsorship
6583|A|Active cedate|Net book value of disposed assets
6588|A|Alte cheltuieli de exploatare|Other operating expenses
665|A|Diferențe nefavorabile de curs|FX losses
666|A|Cheltuieli cu dobânzile|Interest expense
6811|A|Amortizarea imobilizărilor|Depreciation
6812|A|Cheltuieli cu provizioanele|Provisions
6814|A|Ajustări pentru active circulante|Current asset write-downs
691|A|Impozitul pe profit|Corporate income tax
698|A|Impozitul pe venit (micro)|Micro-company tax
701|P|Vânzarea produselor finite|Sales of finished goods
704|P|Servicii prestate|Services rendered
705|P|Studii și cercetări|Research services
706|P|Chirii|Rental income
707|P|Vânzarea mărfurilor|Sales of merchandise
708|P|Activități diverse|Sundry activities
709|A|Reduceri comerciale acordate|Trade discounts granted
711|P|Variația stocurilor|Change in inventories
7411|P|Subvenții de exploatare|Operating grants
7581|P|Despăgubiri, amenzi și penalități încasate|Penalties received
7583|P|Vânzarea activelor|Proceeds from asset sales
7588|P|Alte venituri din exploatare|Other operating income
765|P|Diferențe favorabile de curs|FX gains
766|P|Venituri din dobânzi|Interest income
7814|P|Reluări din ajustări|Reversal of write-downs`;

const chart = extra => {
  const m = {};
  CHART.split('\n').forEach(l => { const [c, t, ro, en] = l.split('|'); m[c] = { c, t, ro, en }; });
  (extra || []).forEach(a => m[a.c] = { ...a, own: true });
  return m;
};

/* ---------- Date calendaristice (șiruri ISO, aritmetică UTC) ---------- */
const utc = d => { const [y, m, x] = d.split('-').map(Number); return Date.UTC(y, m - 1, x || 1); };
const iso = t => new Date(t).toISOString().slice(0, 10);
const addDays = (d, n) => iso(utc(d) + n * 864e5);
const days = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const addMonths = (m, n) => { let [y, k] = m.split('-').map(Number); k = y * 12 + k - 1 + n; return Math.floor(k / 12) + '-' + String(k % 12 + 1).padStart(2, '0'); };
const monthEnd = m => addDays(addMonths(m, 1) + '-01', -1);
const monthsBetween = (a, b) => { const r = []; for (let m = a, i = 0; m <= b && i < 600; m = addMonths(m, 1), i++) r.push(m); return r; };
const easter = y => { // Paștele ortodox, algoritmul Meeus
  const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, f = d + e + 114;
  return addDays(`${y}-${String(Math.floor(f / 31)).padStart(2, '0')}-${String(f % 31 + 1).padStart(2, '0')}`, 13);
};
const holidays = y => { const e = easter(y); return [`${y}-01-01`, `${y}-01-02`, `${y}-01-06`, `${y}-01-07`, `${y}-01-24`, addDays(e, -2), e, addDays(e, 1), `${y}-05-01`, `${y}-06-01`, addDays(e, 49), addDays(e, 50), `${y}-08-15`, `${y}-11-30`, `${y}-12-01`, `${y}-12-25`, `${y}-12-26`]; };
const isWork = d => { const w = new Date(utc(d)).getUTCDay(); return w && w < 6 && !holidays(+d.slice(0, 4)).includes(d); };
const nextWork = d => { while (!isWork(d)) d = addDays(d, 1); return d; };
const workDays = m => { let n = 0; for (let d = m + '-01'; d.startsWith(m); d = addDays(d, 1)) if (isWork(d)) n++; return n; };

const R = Math.round;
/* rotunjire simetrică, ca stornoul să fie exact oglinda facturii */
const rnd = x => x < 0 ? -R(-x + 1e-9) : R(x + 1e-9);

/* ---------- Parametri fiscali (editabili din Setări) ---------- */
const PARAMS = {
  vatStd: 21, vatRed: 11, micro: 1, microCap: 100000, eur: 5.09, profit: 16, div: 16,
  cas: 25, cass: 10, inc: 10, cam: 2.25,
  pay: [ // de la luna | salariu minim | sumă netaxabilă | plafon venit brut pentru facilitate
    ['2025-01', 4050, 300, 4300], ['2026-01', 4050, 300, 4300], ['2026-07', 4325, 200, 4600],
    ['2027-01', 4325, 200, 4600], ['2027-07', 4325, 100, 4800]]
};
const payPar = (P, m) => { let r = P.pay[0]; P.pay.forEach(x => { if (x[0] <= m) r = x; }); return { min: +r[1], sn: +r[2], cap: +r[3] }; };

/* ---------- Salarii: brut → net, în lei întregi ---------- */
function payslip(P, m, e) {
  const { min, sn, cap } = payPar(P, m), norm = workDays(m), wd = e.days == null || e.days === '' ? norm : Math.min(+e.days, norm);
  const gross = R(e.base * wd / norm + (+e.bonus || 0));
  const free = e.base === min && gross <= cap ? R(sn * wd / norm) : 0;
  const cas = R((gross - free) * P.cas / 100), cass = R((gross - free) * P.cass / 100);
  let ded = 0;
  if (e.main !== false && gross <= min + 2000) {
    const step = Math.max(0, Math.ceil((gross - min) / 50)) * .5;
    let pct = Math.max(0, [20, 25, 30, 35, 45][Math.min(4, +e.dep || 0)] - step);
    if (e.young) pct += 15;
    ded = Math.ceil(min * pct / 100 - .5);
  }
  if (e.main !== false) ded += 100 * (+e.kids || 0);
  const base = Math.max(0, gross - free - cas - cass - ded), tax = R(base * P.inc / 100);
  const cam = R((gross - free) * P.cam / 100);
  return { gross, free, cas, cass, ded: Math.min(ded, Math.max(0, gross - free - cas - cass)), base, tax, net: gross - cas - cass - tax, cam, cost: gross + cam, wd, norm };
}
function grossFromNet(P, m, net, e) { // căutare binară + verificare la leu
  let a = 0, b = net * 2 + 2000;
  while (a < b) { const k = Math.floor((a + b) / 2); payslip(P, m, { ...e, base: k }).net < net ? a = k + 1 : b = k; }
  return a;
}

/* ---------- Facturi ---------- */
const vatRate = k => k[0] === 'S' ? +k.slice(1) : 0;
function invCalc(S, inv) {
  const payer = inv.vp == null ? S.co.vat : inv.vp, groups = {};
  let net = 0, ronNet = 0, extra = 0, extraRon = 0;
  const lines = inv.lines.map(l => {
    const n = rnd(l.qty * l.price * 100), r = rnd(n * inv.rate), o = { ...l, net: n, ron: r, cost: r };
    net += n; ronNet += r;
    if (!payer) { if (inv.kind === 'in') { const v = rnd(n * vatRate(l.vat) / 100), vr = rnd(v * inv.rate); extra += v; extraRon += vr; o.cost += vr; } return o; }
    const key = l.vat + '/' + (l.ded == null ? 100 : l.ded), g = groups[key] = groups[key] || { k: l.vat, ded: l.ded == null ? 100 : +l.ded, net: 0, ron: 0 };
    g.net += n; g.ron += r;
    return o;
  });
  let vat = extra, ronVat = extraRon;
  const gs = Object.values(groups);
  gs.forEach(g => {
    g.rate = vatRate(g.k); g.vat = rnd(g.net * g.rate / 100); g.vatRon = rnd(g.vat * inv.rate);
    g.dedRon = rnd(g.vatRon * g.ded / 100); vat += g.vat; ronVat += g.vatRon;
    g.self = g.k === 'AE' && inv.kind === 'in' ? rnd(g.ron * (inv.ae || S.par.vatStd) / 100) : 0;
  });
  const tot = net + vat, ron = ronNet + ronVat, paid = (inv.pays || []).reduce((s, p) => s + p.amt, 0);
  return { lines, groups: gs, net, vat, tot, ronNet, ronVat, ron, paid, open: tot - paid };
}

/* ---------- Imobilizări ---------- */
const AMO = { 201: '2801', 205: '2805', 208: '2808', 212: '2812', 2131: '2813', 2132: '2813', 2133: '2813', 214: '2814' };
function depSchedule(a) { // întoarce [{m, v}] în bani
  const n = +a.life, V = a.val, start = addMonths(a.date.slice(0, 7), 1), out = [];
  let annual = null;
  if (a.method === 'acc') annual = i => i < 12 ? V * .5 / Math.min(12, n) : V * .5 / (n - 12);
  else if (a.method === 'deg') {
    const yrs = n / 12, k = yrs <= 5 ? 1.5 : yrs <= 10 ? 2 : 2.5, plan = [];
    let rest = V, left = n;
    while (left > 0) {
      const lin = rest / left * Math.min(12, left), dg = rest * k * 12 / n, y = Math.min(12, left), v = Math.max(lin, left > 12 ? dg : lin);
      for (let i = 0; i < y; i++) plan.push(v / y);
      rest -= v; left -= y;
    }
    annual = i => plan[i];
  } else annual = () => V / n;
  if (a.method === 'acc' && n <= 12) annual = () => V / n;
  let cum = 0, done = 0;
  for (let i = 0; i < n; i++) { cum += annual(i); const v = i === n - 1 ? V - done : R(cum) - done; done += v; out.push({ m: addMonths(start, i), v }); }
  return out;
}

/* ---------- Derivarea registrului-jurnal ---------- */
function derive(S) {
  const E = [], issues = [], inv = {}, byMonth = {}, par = S.par;
  const add = (date, src, ref, doc, desc, lines) => {
    lines = lines.filter(l => l.a);
    if (lines.length) { const e = { date, src, ref, doc, desc, lines }; (byMonth[date.slice(0, 7)] = byMonth[date.slice(0, 7)] || []).push(e); return e; }
  };
  const L = (d, c, a, p) => ({ d, c, a, p });
  const stornoed = new Set(S.invoices.filter(i => i.storno).map(i => i.storno));

  /* stocuri la cost mediu ponderat, în ordine cronologică */
  const stock = {}; S.products.forEach(p => stock[p.id] = { qty: 0, val: 0, moves: [] });
  const ev = [];
  S.invoices.forEach((v, i) => ev.push({ date: v.date, k: v.kind === 'in' ? 0 : 2, i, v }));
  (S.adj || []).forEach((v, i) => ev.push({ date: v.date, k: 1, i, adj: v }));
  ev.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.k - b.k || a.i - b.i);
  const cogs = {}; // costul de ieșire pe factură și linie, pentru storno exact
  const move = (pid, date, q, val, doc) => {
    const s = stock[pid]; if (!s) return 0;
    if (val == null) { // ieșire la CMP
      const avg = s.qty > 1e-9 ? s.val / s.qty : s.last || 0;
      if (-q > s.qty + 1e-9) issues.push({ t: 'stock', pid, date, doc });
      val = Math.abs(s.qty + q) < 1e-9 ? -s.val : rnd(q * avg);
    }
    s.qty += q; s.val += val; if (s.qty > 1e-9) s.last = s.val / s.qty;
    s.moves.push({ date, q, val, doc, qty: s.qty, bal: s.val });
    return val;
  };

  ev.forEach(({ v, adj }) => {
    if (adj) {
      const val = move(adj.pid, adj.date, adj.qty, adj.qty > 0 ? rnd(adj.qty * ((stock[adj.pid] || {}).last || 0)) : null, 'Inventar');
      add(adj.date, 'adj', adj.id, 'Inventar', adj.note || 'Regularizare inventar', [val < 0 ? L('607', '371', -val) : L('371', '607', val)]);
      return;
    }
    const c = inv[v.id] = invCalc(S, v), p = v.partner, out = v.kind === 'out', ls = [];
    if (v.storno || stornoed.has(v.id)) { c.open = 0; c.void = true; }
    const pn = (S.partners.find(x => x.id === p) || {}).name || '';
    if (out) {
      c.lines.forEach(l => ls.push(L('4111', l.acc, l.ron, p)));
      ls.push(L('4111', '4427', c.ronVat, p));
      cogs[v.id] = c.lines.map((l, i) => {
        if (!l.prod) return 0;
        const val = move(l.prod, v.date, -l.qty, l.qty < 0 && v.storno && cogs[v.storno] ? cogs[v.storno][i] : null, v.no);
        ls.push(L('607', '371', -val)); return -val;
      });
    } else {
      c.lines.forEach(l => {
        const sup = /^2/.test(l.acc) ? '404' : '401'; c.sup = c.sup || sup;
        ls.push(L(l.acc, sup, l.cost, p)); if (l.prod) move(l.prod, v.date, l.qty, l.cost, v.no);
      });
      c.groups.forEach(g => { ls.push(L('4426', c.sup, g.dedRon, p)); ls.push(L('635', c.sup, g.vatRon - g.dedRon, p)); if (g.self) ls.push(L('4426', '4427', g.self)); });
    }
    add(v.date, v.kind, v.id, v.no, (v.storno ? 'Storno ' : '') + pn, ls);
    let sc = 0, sr = 0;
    (v.pays || []).forEach(q => {
      const tp = out ? '4111' : c.sup; sc += q.amt;
      const upTo = sc === c.tot ? c.ron : rnd(c.ron * sc / c.tot), book = upTo - sr; sr = upTo;
      const cash = rnd(q.amt * (q.rate || v.rate)), df = cash - book, acc = q.acc || '5121', x = [];
      if (out) { x.push(L(acc, tp, Math.min(cash, book), p)); x.push(df > 0 ? L(acc, '765', df) : L('665', tp, -df, p)); }
      else { x.push(L(tp, acc, Math.min(cash, book), p)); x.push(df > 0 ? L('665', acc, df) : L(tp, '765', -df, p)); }
      add(q.date, 'pay', v.id, v.no, (out ? 'Încasare ' : 'Plată ') + pn, x);
    });
  });
  S.manual.forEach(e => add(e.date, 'man', e.id, e.doc || 'NC', e.desc, e.lines.map(l => L(l.d, l.c, l.a, l.p))));
  S.bank.filter(b => b.acc).forEach(b => add(b.date, 'bank', b.id, 'Extras', b.desc, [b.amt > 0 ? L(b.bankAcc || '5121', b.acc, b.amt) : L(b.acc, b.bankAcc || '5121', -b.amt)]));

  /* închideri lunare, pe soldurile curente */
  const assets = S.assets.map(a => ({ a, s: depSchedule(a) }));
  const keys = Object.keys(byMonth).concat(Object.keys(S.closed), Object.keys(S.payroll)).sort();
  const months = keys.length ? monthsBetween(keys[0], keys[keys.length - 1]) : [];
  const bal = {}, mov = {}, pure = {}, yr = {}, snap = {}, taxPosted = {};
  const post = (e, m) => {
    const M = mov[m], Pu = pure[m];
    e.lines.forEach(l => {
      bal[l.d] = (bal[l.d] || 0) + l.a; bal[l.c] = (bal[l.c] || 0) - l.a;
      (M[l.d] = M[l.d] || { d: 0, c: 0 }).d += l.a; (M[l.c] = M[l.c] || { d: 0, c: 0 }).c += l.a;
      if (e.src !== 'pl') { Pu[l.d] = (Pu[l.d] || 0) + l.a; Pu[l.c] = (Pu[l.c] || 0) - l.a; }
    });
    E.push(e);
  };
  const incomeOf = (o, re) => Object.keys(o).reduce((s, c) => re.test(c) ? s - o[c] : s, 0);
  months.forEach(m => {
    const end = monthEnd(m), y = m.slice(0, 4), mo = +m.slice(5);
    mov[m] = {}; pure[m] = {};
    const cl = (src, desc, lines) => { lines = lines.filter(l => l.a); if (lines.length) post({ date: end, src, ref: m, doc: 'NC ' + m, desc, lines }, m); };
    if (mo === 1 && bal['121']) { const b = bal['121']; post({ date: m + '-01', src: 'pl', ref: m, doc: 'NC ' + m, desc: 'Reportarea rezultatului exercițiului precedent', lines: [b < 0 ? L('121', '1171', -b) : L('1171', '121', b)] }, m); }
    (byMonth[m] || []).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0).forEach(e => post(e, m));
    const pr = S.payroll[m];
    if (pr) {
      const s = k => pr.rows.reduce((t, r) => t + r[k], 0) * 100;
      cl('sal', 'Stat de salarii', [L('641', '421', s('gross')), L('421', '4315', s('cas')), L('421', '4316', s('cass')), L('421', '444', s('tax')), L('646', '436', s('cam'))]);
    }
    if (S.closed[m]) {
      const dep = {};
      assets.forEach(({ a, s }) => { const r = s.find(x => x.m === m); if (r && !(a.out && a.out.slice(0, 7) < m)) { const k = AMO[a.acc]; if (k) dep[k] = (dep[k] || 0) + r.v; } });
      cl('dep', 'Amortizare lunară', Object.keys(dep).map(k => L('6811', k, dep[k])));
      const col = -(bal['4427'] || 0), ded = bal['4426'] || 0, x = [];
      if (col || ded) {
        const k = col > 0 && ded > 0 ? Math.min(col, ded) : 0; x.push(L('4427', '4426', k));
        const c2 = col - k, d2 = ded - k; if (c2) x.push(L('4427', '4423', c2)); if (d2) x.push(L('4424', '4426', d2));
        cl('vat', 'Regularizarea TVA', x);
        const of = Math.min(-(bal['4423'] || 0), bal['4424'] || 0); if (of > 0) cl('vat', 'Compensare TVA de plată cu TVA de recuperat', [L('4423', '4424', of)]);
      }
    }
    const Y = yr[y] = yr[y] || {};
    Object.keys(pure[m]).forEach(c => { if (/^[67]/.test(c)) Y[c] = (Y[c] || 0) + pure[m][c]; });
    if (S.closed[m] && mo % 3 === 0) {
      const k = y, done = taxPosted[k] || 0, fr = { tax: S.co.tax, micro: par.micro, profit: par.profit, ...(typeof S.closed[m] === 'object' ? S.closed[m] : {}) }; // cotele înghețate la închidere
      const tax = fr.tax === 'micro' ? Math.max(0, rnd(incomeOf(Y, /^(70|7411|7581|7583|7588|766)/) * fr.micro / 100 / 100) * 100)
        : Math.max(0, rnd(incomeOf(Y, /^[67](?!91|98)/) * fr.profit / 100 / 100) * 100);
      const d = tax - done; taxPosted[k] = tax;
      const [ex, li] = fr.tax === 'micro' ? ['698', '4418'] : ['691', '4411'];
      if (d) { cl('tax', fr.tax === 'micro' ? 'Impozit pe veniturile microîntreprinderii' : 'Impozit pe profit', [d > 0 ? L(ex, li, d) : L(li, ex, -d)]); Y[ex] = (Y[ex] || 0) + d; }
    }
    snap[m + '*'] = { ...bal }; // înainte de închiderea conturilor 6 și 7
    if (S.closed[m]) cl('pl', 'Închiderea conturilor de venituri și cheltuieli', Object.keys(bal).filter(c => /^[67]/.test(c) && bal[c]).sort().map(c => bal[c] > 0 ? L('121', c, bal[c]) : L(c, '121', -bal[c])));
    snap[m] = { ...bal };
  });
  E.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0).forEach((e, i) => { e.n = i + 1; e.sum = e.lines.reduce((s, l) => s + l.a, 0); });
  const at = m => { if (snap[m]) return snap[m]; const k = months.filter(x => x <= m).pop(); return k ? snap[k] : {}; };
  return { entries: E, inv, stock, issues, months, mov, pure, at, stornoed, assets };
}

/* ---------- Rapoarte ---------- */
const sumRe = (o, re, sg = 1) => Object.keys(o).reduce((s, c) => re.test(c) ? s + sg * o[c] : s, 0);
function balanceSheet(b) {
  const x = { imN: 0, imC: 0, imF: 0, stoc: 0, cre: 0, inv: 0, cash: 0, av: 0, dts: 0, dtl: 0, prov: 0, venAv: 0, cap: 0, rez: 0, rep: 0, res: 0 };
  Object.keys(b).forEach(c => {
    const v = b[c]; if (!v) return;
    if (/^(20|280|290)/.test(c)) x.imN += v; else if (/^2[69]6?/.test(c) && /^(26|296)/.test(c)) x.imF += v; else if (/^2/.test(c)) x.imC += v;
    else if (/^3/.test(c)) x.stoc += v; else if (/^5[09]/.test(c)) x.inv += v;
    else if (/^519/.test(c)) x.dts -= v; else if (/^5/.test(c)) v > 0 ? x.cash += v : x.dts -= v;
    else if (c === '471') x.av += v; else if (/^47[25]/.test(c)) x.venAv -= v;
    else if (/^491/.test(c)) x.cre += v; else if (/^4/.test(c)) v > 0 ? x.cre += v : x.dts -= v;
    else if (/^15/.test(c)) x.prov -= v; else if (/^16/.test(c)) x.dtl -= v;
    else if (/^106/.test(c)) x.rez -= v; else if (/^117/.test(c)) x.rep -= v; else if (/^(121|129|[67])/.test(c)) x.res -= v; else if (/^1/.test(c)) x.cap -= v;
  });
  x.fix = x.imN + x.imC + x.imF; x.circ = x.stoc + x.cre + x.inv + x.cash; x.A = x.fix + x.circ + x.av;
  x.eq = x.cap + x.rez + x.rep + x.res; x.debt = x.dts + x.dtl; x.P = x.eq + x.debt + x.prov + x.venAv;
  return x;
}
function merge(D, ms, key) { const o = {}; ms.forEach(m => { const s = D[key][m]; if (s) Object.keys(s).forEach(c => o[c] = (o[c] || 0) + s[c]); }); return o; }
function pnl(o) { // o: mișcări nete debitoare pe conturile 6 și 7
  const v = re => sumRe(o, re, -1), c = re => sumRe(o, re);
  const r = { ca: v(/^70/), prod: v(/^71/), alt: v(/^(74|75|78)/), mat: c(/^60[1-4]/), ut: c(/^605/), marf: c(/^60[79]/), pers: c(/^64/), am: c(/^68/), serv: c(/^6[12]/), tax: c(/^635/), alte: c(/^65/), vf: v(/^76/), cf: c(/^66/), imp: c(/^69/) };
  r.ve = r.ca + r.prod + r.alt; r.ce = r.mat + r.ut + r.marf + r.pers + r.am + r.serv + r.tax + r.alte;
  r.ebit = r.ve - r.ce; r.ebitda = r.ebit + r.am; r.fin = r.vf - r.cf; r.brut = r.ebit + r.fin; r.net = r.brut - r.imp;
  return r;
}
function trial(D, from, to) {
  const b0 = D.at(addMonths(from, -1)), first = D.months[0] && addMonths(from, -1) >= D.months[0] ? b0 : {}, rows = {};
  const g = c => rows[c] = rows[c] || { c, i: 0, d: 0, k: 0 };
  Object.keys(first).forEach(c => { if (first[c]) g(c).i = first[c]; });
  monthsBetween(from, to).forEach(m => { const M = D.mov[m] || {}; Object.keys(M).forEach(c => { const r = g(c); r.d += M[c].d; r.k += M[c].c; }); });
  const L = Object.values(rows).sort((a, b) => a.c < b.c ? -1 : 1), T = { id: 0, ic: 0, d: 0, k: 0, td: 0, tc: 0, fd: 0, fc: 0 };
  L.forEach(r => {
    r.id = Math.max(0, r.i); r.ic = Math.max(0, -r.i); r.td = r.id + r.d; r.tc = r.ic + r.k; const f = r.td - r.tc; r.fd = Math.max(0, f); r.fc = Math.max(0, -f);
    Object.keys(T).forEach(k => T[k] += r[k]);
  });
  return { rows: L, T };
}
const CASH = /^(512|531)/;
function cashflow(D, ms) {
  const o = { cli: 0, fur: 0, sal: 0, bug: 0, alt: 0, inv: 0, fin: 0 }, set = new Set(ms);
  D.entries.forEach(e => {
    if (!set.has(e.date.slice(0, 7))) return;
    e.lines.forEach(l => {
      const a = CASH.test(l.d), b = CASH.test(l.c); if (a === b) return;
      const x = a ? l.c : l.d, v = a ? l.a : -l.a;
      const k = /^(765|665)/.test(x) && e.lines.some(q => /^40/.test(q.d)) ? 'fur' : /^(41|765|665)/.test(x) ? 'cli' : /^(404|2|7583)/.test(x) ? 'inv' : /^(40)/.test(x) ? 'fur' : /^42/.test(x) ? 'sal' : /^(43|44)/.test(x) ? 'bug' : /^(1|45|519)/.test(x) ? 'fin' : 'alt';
      o[k] += v;
    });
  });
  o.op = o.cli + o.fur + o.sal + o.bug + o.alt; o.net = o.op + o.inv + o.fin; return o;
}
function vatReturn(S, D, m) {
  const r = { out: {}, in: {}, ae: { b: 0, v: 0 }, nd: 0, col: 0, ded: 0 };
  const g0 = (o, k) => o[k] = o[k] || { b: 0, v: 0 };
  S.invoices.filter(i => i.date.startsWith(m)).forEach(i => D.inv[i.id].groups.forEach(g => {
    const t = g0(i.kind === 'out' ? r.out : r.in, g.k); t.b += g.ron; t.v += g.vatRon;
    if (i.kind === 'out') r.col += g.vatRon; else { r.ded += g.dedRon; r.nd += g.vatRon - g.dedRon; if (g.self) { r.ae.b += g.ron; r.ae.v += g.self; r.col += g.self; r.ded += g.self; } }
  }));
  r.pay = r.col - r.ded; return r;
}

/* ---------- Simulator SRL micro / SRL profit / PFA ---------- lei */
function simulate(P, min, rev, exp) {
  const cassDiv = n => n < 6 * min ? 0 : (n < 12 * min ? 6 : n < 24 * min ? 12 : 24) * min * P.cass / 100;
  const srl = tax => { const gross = Math.max(0, rev - exp - tax), dt = R(gross * P.div / 100), cass = cassDiv(gross - dt); return { tax, dt, cass, cas: 0, inc: 0, net: rev - exp - tax - dt - cass }; };
  const n = Math.max(0, rev - exp), cas = n < 12 * min ? 0 : (n < 24 * min ? 12 : 24) * min * P.cas / 100;
  const cass = R(Math.min(Math.max(n, 6 * min), 72 * min) * P.cass / 100), inc = R(Math.max(0, n - cas - cass) * P.inc / 100);
  return { micro: srl(R(rev * P.micro / 100)), profit: srl(R(n * P.profit / 100)), pfa: { tax: 0, dt: 0, cass, cas, inc, net: rev - exp - cas - cass - inc }, microOk: rev <= P.microCap * P.eur };
}

/* ---------- Validări ---------- */
const cuiOk = s => { const x = String(s || '').toUpperCase().replace(/^RO/, '').replace(/\s/g, ''); if (!/^\d{2,10}$/.test(x)) return false; const w = '753217532', b = x.slice(0, -1).padStart(9, '0'); let t = 0; for (let i = 0; i < 9; i++) t += b[i] * w[i]; return t * 10 % 11 % 10 === +x.slice(-1); };
const ibanOk = s => { s = String(s || '').replace(/\s/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s) || (s.startsWith('RO') && s.length !== 24)) return false; let r = 0; for (const ch of s.slice(4) + s.slice(0, 4)) for (const d of String(parseInt(ch, 36))) r = (r * 10 + +d) % 97; return r === 1; };
const hash = (str, seed = 0) => { let a = 0xdeadbeef ^ seed, b = 0x41c6ce57 ^ seed; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0'); };
const auditOk = A => { for (let i = 0; i < A.length; i++) { const x = A[i]; if (x.h !== hash(x.t + x.a + x.d + (i ? A[i - 1].h : x.p || ''))) return i; } return -1; };

/* ---------- Extras bancar CSV ---------- */
const num = s => { s = String(s == null ? '' : s).replace(/[\s\u00a0]|lei|ron|eur/gi, ''); if (!s) return NaN; if (s.includes(',') && s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.'); else if (s.includes(',')) s = s.replace(/,/g, ''); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return /^[+-]?\d*\.?\d+$|^[+-]?\d+\.$/.test(s) ? +s : NaN; };
const isoDate = s => { s = String(s).trim(); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (!m) { const k = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/); if (!k) return null; m = [0, k[3], k[2].padStart(2, '0'), k[1].padStart(2, '0')]; } const d = `${m[1]}-${m[2]}-${m[3]}`; return iso(utc(d)) === d ? d : null; };
function parseCSV(txt) {
  txt = txt.replace(/^\ufeff/, ''); const h = txt.split('\n')[0], sep = [';', '\t', ','].sort((a, b) => h.split(b).length - h.split(a).length)[0], rows = [[]]; let q = false, cur = '';
  for (let i = 0; i < txt.length; i++) { const c = txt[i]; if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += c; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === sep) { rows[rows.length - 1].push(cur); cur = ''; } else if (c === '\n') { rows[rows.length - 1].push(cur.replace(/\r$/, '')); cur = ''; rows.push([]); } else cur += c; }
  rows[rows.length - 1].push(cur); return rows.filter(r => r.some(x => x.trim()));
}
function parseStatement(txt) {
  const rows = parseCSV(txt), h = (rows[0] || []).map(x => x.toLowerCase()), f = re => h.findIndex(x => re.test(x)), head = !isoDate((rows[0] || [''])[0]);
  let d = head ? f(/dat[aăe]/) : 0, t = head ? f(/descr|detal|expl|benef/) : 1, a = head ? f(/sum[aă]|amount|valoare/) : 2, db = head ? f(/debit/) : -1, cr = head ? f(/credit/) : -1;
  if (d < 0) d = 0; if (t < 0) t = 1; if (a < 0 && db < 0 && cr < 0) a = 2;
  const ok = [], bad = [];
  rows.slice(head ? 1 : 0).forEach((r, i) => { const dt = isoDate(r[d] || ''); let v = db >= 0 && cr >= 0 ? Math.abs(num(r[cr]) || 0) - Math.abs(num(r[db]) || 0) : num(r[a]); if (!dt || !v || isNaN(v)) bad.push(i + 2); else ok.push({ date: dt, desc: (r[t] || '').trim(), amt: rnd(v * 100) }); });
  return { ok, bad };
}
function matchBank(S, D, b) { // scor: sumă, număr de factură, nume, apropiere de scadență
  const text = b.desc.toLowerCase(), c = [];
  S.invoices.forEach(i => {
    if ((i.kind === 'out') !== (b.amt > 0) || i.date > addDays(b.date, 3)) return;
    const k = D.inv[i.id]; if (k.open <= 0 || i.cur !== 'RON') return;
    let s = 0; const why = [];
    if (k.open === Math.abs(b.amt)) { s += 55; why.push('sum'); }
    if (i.no && text.includes(i.no.toLowerCase())) { s += 35; why.push('no'); }
    const p = S.partners.find(x => x.id === i.partner), w = p ? p.name.toLowerCase().split(/\s+/).find(x => x.length > 3) : 0;
    if (w && text.includes(w)) { s += 15; why.push('name'); }
    if (Math.abs(days(i.due, b.date)) < 10) s += 5;
    if (s >= 40 && Math.abs(b.amt) <= k.open) c.push({ i, s: Math.min(99, s), why });
  });
  c.sort((x, y) => y.s - x.s);
  let rule = (S.rules || []).find(r => text.includes(r.k.toLowerCase()));
  if (rule && b.amt > 0 && /^6/.test(rule.a)) rule = rule.a === '666' ? { ...rule, a: '766' } : null; // o încasare nu ajunge pe cheltuieli
  return { inv: c[0], rule };
}

/* ---------- e-Factura: UBL 2.1 / CIUS-RO ---------- */
const X = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
function ubl(S, D, inv) {
  const c = D.inv[inv.id], cu = inv.cur, f = n => (n / 100).toFixed(2), P = S.partners.find(p => p.id === inv.partner) || {}, o = S.co, orig = inv.storno && S.invoices.find(i => i.id === inv.storno);
  const cat = k => S.co.vat ? k[0] === 'S' ? 'S' : k : 'O';
  const why = k => ({ AE: 'Taxare inversă', E: 'Scutit de TVA', O: 'Neplătitor de TVA' }[k]);
  const party = (p, vat) => `<cac:Party>
      <cac:PostalAddress><cbc:StreetName>${X(p.addr)}</cbc:StreetName><cbc:CityName>${X(p.city)}</cbc:CityName>${p.county ? `<cbc:CountrySubentity>RO-${X(p.county)}</cbc:CountrySubentity>` : ''}<cac:Country><cbc:IdentificationCode>${X(p.country || 'RO')}</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
      ${vat ? `<cac:PartyTaxScheme><cbc:CompanyID>${X(p.cui)}</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>` : ''}
      <cac:PartyLegalEntity><cbc:RegistrationName>${X(p.name)}</cbc:RegistrationName><cbc:CompanyID>${X(p.reg || p.cui)}</cbc:CompanyID></cac:PartyLegalEntity>
    </cac:Party>`;
  const taxCat = (k, r, reason) => `<cbc:ID>${k}</cbc:ID>${k === 'O' ? '' : `<cbc:Percent>${r}</cbc:Percent>`}${reason && why(k) ? `<cbc:TaxExemptionReason>${why(k)}</cbc:TaxExemptionReason>` : ''}<cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>`;
  const gs = c.groups.length ? c.groups : [{ k: 'O', net: c.net, vat: 0, rate: 0 }];
  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:efactura.mfinante.ro:CIUS-RO:1.0.1</cbc:CustomizationID>
  <cbc:ID>${X(inv.no)}</cbc:ID>
  <cbc:IssueDate>${inv.date}</cbc:IssueDate>
  <cbc:DueDate>${inv.due}</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>${X(cu)}</cbc:DocumentCurrencyCode>${cu !== 'RON' ? '\n  <cbc:TaxCurrencyCode>RON</cbc:TaxCurrencyCode>' : ''}${orig ? `
  <cac:BillingReference><cac:InvoiceDocumentReference><cbc:ID>${X(orig.no)}</cbc:ID><cbc:IssueDate>${orig.date}</cbc:IssueDate></cac:InvoiceDocumentReference></cac:BillingReference>` : ''}
  <cac:AccountingSupplierParty>${party(o, o.vat)}</cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>${party(P, P.vat)}</cac:AccountingCustomerParty>${o.iban ? `
  <cac:PaymentMeans><cbc:PaymentMeansCode>30</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>${X(o.iban.replace(/\s/g, ''))}</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans>` : ''}
  <cac:TaxTotal><cbc:TaxAmount currencyID="${X(cu)}">${f(c.vat)}</cbc:TaxAmount>${gs.map(g => `
    <cac:TaxSubtotal><cbc:TaxableAmount currencyID="${X(cu)}">${f(g.net)}</cbc:TaxableAmount><cbc:TaxAmount currencyID="${X(cu)}">${f(g.vat)}</cbc:TaxAmount><cac:TaxCategory>${taxCat(cat(g.k), g.rate, 1)}</cac:TaxCategory></cac:TaxSubtotal>`).join('')}
  </cac:TaxTotal>${cu !== 'RON' ? `
  <cac:TaxTotal><cbc:TaxAmount currencyID="RON">${f(c.ronVat)}</cbc:TaxAmount></cac:TaxTotal>` : ''}
  <cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID="${X(cu)}">${f(c.net)}</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID="${X(cu)}">${f(c.net)}</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID="${X(cu)}">${f(c.tot)}</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID="${X(cu)}">${f(c.tot)}</cbc:PayableAmount></cac:LegalMonetaryTotal>${c.lines.map((l, i) => `
  <cac:InvoiceLine><cbc:ID>${i + 1}</cbc:ID><cbc:InvoicedQuantity unitCode="${l.prod ? 'H87' : 'C62'}">${l.qty}</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID="${X(cu)}">${f(l.net)}</cbc:LineExtensionAmount><cac:Item><cbc:Name>${X(l.name)}</cbc:Name><cac:ClassifiedTaxCategory>${taxCat(cat(l.vat), vatRate(l.vat))}</cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID="${X(cu)}">${l.price}</cbc:PriceAmount></cac:Price></cac:InvoiceLine>`).join('')}
</Invoice>`;
}

/* ---------- Control intern ---------- */
function benford(D) {
  const n = Array(10).fill(0); let t = 0;
  D.entries.forEach(e => e.lines.forEach(l => { const d = +String(Math.abs(l.a)).replace(/^0+/, '')[0]; if (d && Math.abs(l.a) >= 1000) { n[d]++; t++; } }));
  const r = []; let mad = 0;
  for (let d = 1; d < 10; d++) { const ex = Math.log10(1 + 1 / d), ob = t ? n[d] / t : 0; mad += Math.abs(ex - ob) / 9; r.push({ d, ex, ob, n: n[d] }); }
  return { r, t, mad };
}
function checks(S, D, today) {
  const o = [], A = chart(S.accounts), m = D.months[D.months.length - 1], b = m ? D.at(m) : {}, bs = balanceSheet(b);
  const put = (k, ok, x) => o.push({ k, ok, x: x || [] });
  const T = m ? trial(D, D.months[0], m).T : { d: 0, k: 0, fd: 0, fc: 0 };
  put('trial', T.d === T.k && T.fd === T.fc); put('sheet', bs.A === bs.P);
  let cash = {}, neg = []; D.entries.forEach((e, i) => { e.lines.forEach(l => { if (CASH.test(l.d)) cash[l.d] = (cash[l.d] || 0) + l.a; if (CASH.test(l.c)) cash[l.c] = (cash[l.c] || 0) - l.a; }); const nx = D.entries[i + 1]; if (!nx || nx.date !== e.date) Object.keys(cash).forEach(c => { if (cash[c] < 0 && !neg.some(n => n.startsWith(c))) neg.push(`${c} · ${e.date}`); }); });
  put('cash', !neg.length, neg);
  const side = Object.keys(b).filter(c => A[c] && ((A[c].t === 'A' && b[c] < 0) || (A[c].t === 'P' && b[c] > 0)) && !/^[67]/.test(c) && !CASH.test(c)); put('side', !side.length, side);
  const seen = {}, dup = []; S.invoices.forEach(i => { const k = i.kind + (i.kind === 'in' ? i.partner : '') + i.no.toLowerCase(); if (seen[k]) dup.push(i.no); seen[k] = 1; }); put('dup', !dup.length, dup);
  const nums = S.invoices.filter(i => i.kind === 'out').map(i => i.no.match(/^(.*?)(\d+)$/)).filter(Boolean), g = {}, gap = []; nums.forEach(x => (g[x[1]] = g[x[1]] || []).push(+x[2])); Object.keys(g).forEach(k => { const a = g[k].sort((x, y) => x - y); for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1] + 1) gap.push(k + (a[i - 1] + 1)); }); put('gap', !gap.length, gap);
  const late = S.invoices.filter(i => i.kind === 'out' && D.inv[i.id].open > 0 && days(i.due, today) > 60).map(i => i.no); put('late', !late.length, late);
  put('stock', !D.issues.length, D.issues.map(i => i.doc)); put('susp', !b['473'], b['473'] ? ['473'] : []);
  const unk = [...new Set(D.entries.flatMap(e => e.lines.flatMap(l => [l.d, l.c])))].filter(c => !A[c]); put('acct', !unk.length, unk);
  const reg = {}; S.assets.forEach(a => { if (!a.out) reg[a.acc] = (reg[a.acc] || 0) + a.val; }); const df = Object.keys({ ...reg, ...b }).filter(c => AMO[c] && (reg[c] || 0) !== (b[c] || 0)); put('fa', !df.length, df);
  const ps = S.partners.filter(p => (p.country || 'RO') === 'RO' && !/^DEMO/.test(p.cui || '') && !cuiOk(p.cui)).map(p => p.name); put('cui', !ps.length, ps);
  put('audit', auditOk(S.audit) < 0);
  return o;
}

/* ---------- Date demonstrative ---------- */
const blank = () => ({ v: 1, co: { name: '', cui: '', reg: '', addr: '', city: '', county: '', country: 'RO', iban: '', bank: '', vat: true, tax: 'micro', series: 'F', next: 1 }, par: JSON.parse(JSON.stringify(PARAMS)), accounts: [], partners: [], products: [], invoices: [], manual: [], bank: [], assets: [], employees: [], payroll: {}, closed: {}, adj: [], budget: {}, audit: [], seq: 1, rules: [{ k: 'comision', a: '627' }, { k: 'dobanda', a: '666' }, { k: 'chirie', a: '612' }, { k: 'telefon', a: '626' }, { k: 'asigurare', a: '613' }, { k: 'transfer casa', a: '581' }] });
function demo() {
  const S = blank(); let seed = 20261; const rand = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, ri = (a, b) => a + Math.floor(rand() * (b - a + 1)), id = () => 'x' + S.seq++;
  S.demo = true;
  Object.assign(S.co, { name: 'Cobalt & Cedru SRL', cui: 'DEMO-0001', reg: 'J00/0000/2026', addr: 'Str. Exemplu 1', city: 'Exemplu', series: 'CC', next: 1 });
  const P = (name, k, x) => { const p = { id: id(), name, kind: k, cui: 'DEMO-' + String(S.partners.length + 10).padStart(4, '0'), addr: 'Str. Exemplu ' + (S.partners.length + 2), city: 'Exemplu', country: 'RO', vat: true, term: 30, ...x }; S.partners.push(p); return p.id; };
  const cl = [P('Moara Albastră SRL', 'c'), P('Clinica Lumina Verde SRL', 'c', { term: 15 }), P('Librăria Paginația SRL', 'c'), P('Atelierul de Pâine SRL', 'c', { term: 15 }), P('Nordlicht Studio GmbH', 'c', { country: 'DE', city: 'Musterstadt' }), P('Hanul Teilor SRL', 'c')];
  const su = { rent: P('Imobil Central Demo SRL', 's', { term: 10 }), en: P('Energia Demo SA', 's'), tel: P('Telecom Demo SA', 's', { term: 15 }), saas: P('Cloudworks Ltd', 's', { country: 'IE', term: 5 }), ads: P('Afiș Media SRL', 's'), fuel: P('Stația Demo SRL', 's', { term: 0 }), lamp: P('Fabrica de Lămpi SRL', 's'), it: P('IT Depozit SRL', 's', { term: 15 }) };
  const pr = [['LMP-01', 'Lampă de birou „Cedru”', 189, 96], ['LMP-02', 'Lampă de podea „Cobalt”', 449, 232], ['STV-01', 'Stativ laptop din lemn', 139, 61]].map(x => { const p = { id: id(), sku: x[0], name: x[1], price: x[2], min: 6 }; S.products.push(p); return { ...p, cost: x[3] }; });
  const svc = [['Implementare CRM', 6800], ['Mentenanță site', 1900], ['Campanie de marketing', 4200], ['Automatizare fluxuri de email', 3600], ['Panou de raportare', 5400], ['Audit de date', 2700]];
  const pay = (inv, date, amt, rate) => inv.pays.push({ id: id(), date, amt, rate: rate || inv.rate, acc: inv.cur === 'RON' || inv.kind === 'in' ? '5121' : '5124' });
  const mk = (kind, date, partner, lines, x) => { const p = S.partners.find(q => q.id === partner), v = { id: id(), kind, date, due: addDays(date, p.term), partner, cur: 'RON', rate: 1, lines, pays: [], no: '', ...x }; if (kind === 'out') v.no = S.co.series + String(S.co.next++).padStart(4, '0'); S.invoices.push(v); return v; };
  const man = (date, desc, lines, doc) => S.manual.push({ id: id(), date, desc, doc: doc || 'NC', lines: lines.map(([d, c, a]) => ({ d, c, a: R(a * 100) })) });
  const ln = (name, qty, price, vat, acc, x) => ({ name, qty, price, vat, acc, ...x });
  S.employees = [{ id: id(), name: 'Ana Exemplu', job: 'Specialist CRM', base: 7600, dep: 1, kids: 1, main: true, date: '2026-01-05' }, { id: id(), name: 'Mihai Exemplu', job: 'Designer', base: 5500, dep: 0, kids: 0, main: true, young: true, date: '2026-01-12' }, { id: id(), name: 'Ioana Exemplu', job: 'Asistent depozit', base: 4050, dep: 0, kids: 0, main: true, date: '2026-03-02' }];
  man('2026-01-05', 'Aport la capitalul social', [['456', '1012', 45000], ['5121', '456', 45000]], 'Act constitutiv'); man('2026-01-06', 'Împrumut de la asociat', [['5121', '4551', 35000]], 'Contract 1');
  const last = '2026-12-28';
  for (let k = 0; k < 12; k++) {
    const m = addMonths('2026-01', k), day = d => m + '-' + String(d).padStart(2, '0'), eur = +(5.05 + k * .004 + rand() * .02).toFixed(4);
    const settle = (v, lag) => { const d = addDays(v.due, lag); if (d <= last) pay(v, d, invCalc(S, v).tot, v.cur === 'RON' ? 1 : +(v.rate + (rand() - .45) * .04).toFixed(4)); };
    const buy = (d, p, no, l, x, lag) => { const v = mk('in', day(d), p, l, { no: no + '-' + (k + 1), ...x }); settle(v, lag == null ? ri(-4, 3) : lag); };
    buy(2, su.rent, 'IC', [ln('Chirie birou și depozit', 1, 2600, 'S21', '612')]);
    buy(7, su.saas, 'CW', [ln('Abonamente software', 1, 118, 'AE', '628')], { cur: 'EUR', rate: eur });
    buy(9, su.tel, 'TL', [ln('Internet și telefonie', 1, 210, 'S21', '626')]);
    buy(12, su.en, 'EN', [ln('Energie electrică', 1, 380 + ri(0, 260), 'S21', '605')]);
    buy(16, su.fuel, 'BF', [ln('Combustibil', 1, 310 + ri(0, 190), 'S21', '6022', { ded: 50 })], {}, 0);
    if (k % 2) buy(18, su.ads, 'AM', [ln('Campanie online', 1, 900 + ri(0, 9) * 100, 'S21', '6232')]);
    if (k === 0) buy(8, su.it, 'ID', [ln('Laptopuri (3 buc.)', 3, 4900, 'S21', '2132')]);
    if (k === 2) buy(10, su.it, 'IDM', [ln('Mobilier birou', 1, 7800, 'S21', '214')]);
    if (k % 3 === 0) buy(5, su.lamp, 'FL', pr.map((p, i) => ln(p.name, [40, 16, 34][i] + (k === 9 ? 14 : 0), +(p.cost * (1 + k * .008)).toFixed(2), 'S21', '371', { prod: p.id })));
    const n = [3, 3, 4, 4, 4, 3, 3, 3, 4, 5, 5, 5][k];
    for (let j = 0; j < n; j++) {
      const s = svc[ri(0, 5)], f = j === 1 && k % 2 === 0, c = f ? cl[4] : cl[[0, 1, 2, 3, 5][ri(0, 4)]], price = R(s[1] * (1.75 + rand() * .7) / 50) * 50;
      const v = mk('out', day(3 + j * 5 + ri(0, 3)), c, [ln(s[0], 1, f ? R(price / 5) : price, f ? 'AE' : 'S21', '704')], f ? { cur: 'EUR', rate: eur } : {}); settle(v, rand() < .12 ? 48 : ri(-3, 12));
    }
    const g = pr.map(p => ln(p.name, ri(3, k > 9 ? 13 : 9), p.price, 'S21', '707', { prod: p.id })); settle(mk('out', day(26), cl[ri(0, 3)], g), ri(-2, 9));
    if (k === 6) S.employees[2].base = 4325;
    if (k < 11) S.payroll[m] = { rows: S.employees.filter(e => e.date < addMonths(m, 1)).map(e => ({ id: e.id, name: e.name, ...payslip(S.par, m, { ...e, days: e.date.startsWith(m) ? monthDays(e.date) : null, bonus: k === 10 && e.base > 5000 ? 500 : 0 }) })) };
    man(day(28), 'Comisioane bancare', [['627', '5121', 38 + ri(0, 20)]], 'Extras');
    if (k < 11) {
      S.closed[m] = 1; const D = derive(S), b = D.at(m), nx = addMonths(m, 1), g2 = c => Math.max(0, -(b[c] || 0)) / 100;
      man(nx + '-08', 'Plata salariilor', [['421', '5121', g2('421')]], 'OP');
      const tx = ['4315', '4316', '444', '436', '4423', '4418'].filter(c => g2(c)).map(c => [c, '5121', g2(c)]); if (tx.length) man(nextWork(nx + '-25') > last ? last : nextWork(nx + '-25'), 'Plata obligațiilor bugetare', tx, 'OP');
    }
  }
  function monthDays(d) { let n = 0; for (let x = d; x.slice(0, 7) === d.slice(0, 7); x = addDays(x, 1)) if (isWork(x)) n++; return n; }
  S.assets = [{ id: id(), name: 'Laptopuri (3 buc.)', acc: '2132', val: 1470000, date: '2026-01-08', life: 36, method: 'lin' }, { id: id(), name: 'Mobilier birou', acc: '214', val: 780000, date: '2026-03-10', life: 108, method: 'deg' }];
  S.budget = { 2026: { 70: 41000, 607: 3600, 612: 2600, 605: 500, 61: 3000, 62: 2500, 64: 18000, 681: 500 } };
  const D = derive(S), op = S.invoices.filter(i => i.kind === 'out' && i.cur === 'RON' && D.inv[i.id].open > 0).slice(-3);
  op.forEach((i, j) => { const p = S.partners.find(q => q.id === i.partner); S.bank.push({ id: id(), date: last, desc: j === 1 ? `Transfer ${p.name}` : `Încasare factura ${i.no} ${p.name}`, amt: D.inv[i.id].open }); });
  S.bank.push({ id: id(), date: last, desc: 'Comision administrare cont', amt: -2500 }, { id: id(), date: last, desc: 'Plata POS papetărie', amt: -18640 }, { id: id(), date: last, desc: 'Dobanda bonificata cont curent', amt: 312 });
  return S;
}

const api = { CHART, chart, PARAMS, payPar, payslip, grossFromNet, invCalc, vatRate, depSchedule, AMO, derive, balanceSheet, pnl, merge, sumRe, trial, cashflow, CASH, vatReturn, simulate, cuiOk, ibanOk, hash, auditOk, num, isoDate, parseCSV, parseStatement, matchBank, ubl, benford, checks, blank, demo, addDays, addMonths, monthEnd, monthsBetween, days, nextWork, isWork, workDays, easter, rnd };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PE = api;
})(typeof self !== 'undefined' ? self : this);
