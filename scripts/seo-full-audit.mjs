// Audit SEO complet pentru TOATE paginile .html din repo (folosit în CI și de verificarea zilnică).
// Verifică: noindex (față de seo-noindex-allowlist.txt), sitemap.xml (XML valid, duplicate, fișiere
// inexistente, pagini nepublice, pagini publice lipsă), canonical, title unic, description, lang,
// viewport, hreflang reciproc și linkuri interne relative rupte (față de seo-link-false-positives.txt).
// Rulare: node scripts/seo-full-audit.mjs [--json]
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, normalize, relative, sep } from "node:path";

const ORIGIN = "https://laurandreea10.github.io/codepen-portfolio/";
// Fișierul de verificare Search Console: nu e pagină și nu se modifică.
const IGNORE = new Set(["google63348f92d0cca420.html"]);
const asJson = process.argv.includes("--json");

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.html?$/i.test(name)) files.push(relative(".", p).split(sep).join("/"));
  }
})(".");
files.sort();

const readList = (file) =>
  existsSync(file)
    ? readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    : [];
const allowLines = readList("seo-noindex-allowlist.txt");
const allow = new Set(allowLines.filter((l) => !l.includes("*")));
// Modele: * = orice în afară de „/”, ** = orice, inclusiv subfoldere.
const allowPatterns = allowLines
  .filter((l) => l.includes("*"))
  .map((l) => new RegExp(`^${l.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, (m) => (m.length > 1 ? ".*" : "[^/]*"))}$`));
const isAllowed = (f) => allow.has(f) || allowPatterns.some((r) => r.test(f));
const falsePositives = new Set(
  readList("seo-link-false-positives.txt").map((l) => {
    const [f, v] = l.split("|").map((x) => x.trim());
    return `${f}|${v}`;
  }),
);

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};
const urlOf = (f) => {
  if (f === "index.html") return ORIGIN;
  const u = f.endsWith("/index.html") ? f.slice(0, -10) : f;
  return ORIGIN + u.split("/").map(encodeURIComponent).join("/");
};
const fileOfUrl = (u) => {
  if (!u.startsWith(ORIGIN)) return null;
  let p = decodeURIComponent(u.slice(ORIGIN.length).split("#")[0].split("?")[0]);
  if (p === "" || p.endsWith("/")) p += "index.html";
  return p;
};
const exists = (p) => existsSync(p) || existsSync(join(p, "index.html"));

const issues = {};
const add = (k, v) => (issues[k] ||= []).push(v);

// Sitemap
const sitemap = readFileSync("sitemap.xml", "utf8");
(function checkXml(xml) {
  const stack = [];
  const body = xml.replace(/<\?xml[\s\S]*?\?>/, "").replace(/<!--[\s\S]*?-->/g, "");
  for (const m of body.matchAll(/<(\/?)([A-Za-z_][\w:.-]*)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (!m[1]) stack.push(m[2]);
    else if (stack.pop() !== m[2]) return add("sitemap", `XML invalid lângă </${m[2]}>`);
  }
  if (stack.length) add("sitemap", `XML invalid: etichete neînchise (${stack.join(", ")})`);
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/.test(body)) add("sitemap", "XML invalid: & neescapat");
})(sitemap);
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const locSet = new Set(locs);
locs.filter((l, i) => locs.indexOf(l) !== i).forEach((l) => add("sitemap", `duplicat: ${l}`));

const info = new Map();
const titles = new Map();
let noindexIntent = 0;
let falsePositiveHits = 0;

for (const f of files) {
  if (IGNORE.has(f)) continue;
  const h = readFileSync(f, "utf8");
  const metas = h.match(/<meta\b[^>]*>/gi) || [];
  const links = h.match(/<link\b[^>]*>/gi) || [];
  const noindex = metas.some(
    (m) => /^(robots|googlebot)$/i.test(attr(m, "name") || "") && /noindex/i.test(attr(m, "content") || ""),
  );
  const canon = links.filter((l) => (attr(l, "rel") || "").toLowerCase() === "canonical").map((l) => attr(l, "href"));
  const refresh = metas.some((m) => (attr(m, "http-equiv") || "").toLowerCase() === "refresh");
  const jsRedirect = h.length < 3000 && /location\.(replace|href\s*=)/.test(h);
  const self = urlOf(f);
  const canonOther = canon.length > 0 && ![self, self.replace(/index\.html$/, "")].includes((canon[0] || "").split("#")[0]);
  const t = h.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = t ? t[1].replace(/\s+/g, " ").trim() : "";

  if (noindex) isAllowed(f) ? noindexIntent++ : add("noindex neintenționat", f);
  else if (isAllowed(f)) add("în allowlist dar fără noindex", f);
  if (canon.length > 1) add("canonical multiplu", f);
  for (const c of canon) {
    if (!c || !/^https?:\/\//.test(c)) add("canonical relativ/gol", `${f}: ${c}`);
    else {
      const cf = fileOfUrl(c);
      if (cf !== null && !existsSync(cf)) add("canonical spre pagină inexistentă", `${f}: ${c}`);
    }
  }
  if (noindex && canonOther) add("noindex + canonical spre altă pagină", `${f} -> ${canon[0]}`);

  const isPublic = !noindex && !refresh && !jsRedirect && !canonOther;
  info.set(f, { isPublic, noindex, canon, refresh });
  if (isPublic) {
    const html = (h.match(/<html\b[^>]*>/i) || [""])[0];
    if (!title) add("title lipsă", f);
    else titles.set(title, [...(titles.get(title) || []), f]);
    if (!metas.some((m) => (attr(m, "name") || "").toLowerCase() === "description" && (attr(m, "content") || "").trim()))
      add("description lipsă", f);
    if (!attr(html, "lang")) add("lang lipsă pe <html>", f);
    if (!metas.some((m) => (attr(m, "name") || "").toLowerCase() === "viewport")) add("viewport lipsă", f);
    if (!locSet.has(self)) add("pagină publică lipsă din sitemap", f);
    for (const l of links.filter((l) => attr(l, "hreflang"))) {
      const href = attr(l, "href") || "";
      const tf = fileOfUrl(href);
      if (!tf || tf === f) continue;
      if (!existsSync(tf)) add("hreflang spre pagină inexistentă", `${f}: ${href}`);
      else if (!readFileSync(tf, "utf8").includes(self)) add("hreflang nereciproc", `${f} -> ${tf}`);
    }
  }

  // Linkuri interne (fără scripturi, cod afișat, template-uri și comentarii)
  const body = h
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<(pre|code|template|textarea)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  for (const m of body.matchAll(/<[a-z][^>]*?\s(?:href|src)\s*=\s*["']([^"']*)["']/gi)) {
    const v = m[1].trim();
    if (!v || /^(#|https?:|\/\/|mailto:|tel:|data:|javascript:|blob:|\{|\$)/i.test(v) || /\$\{|\{\{/.test(v)) continue;
    let p;
    try { p = decodeURIComponent(v.split("#")[0].split("?")[0]); } catch { p = v; }
    if (!p) continue;
    let target;
    if (p.startsWith("/codepen-portfolio/")) target = p.slice("/codepen-portfolio/".length);
    else if (p.startsWith("/")) { add("link absolut spre rădăcina domeniului", `${f}: ${v}`); continue; }
    else target = normalize(join(dirname(f), p));
    if (exists(target)) continue;
    if (falsePositives.has(`${f}|${v}`) || falsePositives.has(`${f}|${p}`)) { falsePositiveHits++; continue; }
    add("link intern rupt", `${f} | ${v}`);
  }
}

for (const [t, fs] of titles) if (fs.length > 1) add("title duplicat", `${t}: ${fs.join(", ")}`);
for (const l of locs) {
  const f = fileOfUrl(l);
  if (f === null) { add("sitemap", `URL greșit: ${l}`); continue; }
  if (!existsSync(f)) { add("sitemap", `fișier inexistent: ${l}`); continue; }
  const i = info.get(f);
  if (i && !i.isPublic) add("sitemap", `pagină nepublică (noindex/redirect/canonical extern): ${l}`);
}

const summary = {
  pagini: files.length,
  publice: [...info.values()].filter((i) => i.isPublic).length,
  sitemap: locs.length,
  noindexIntentionat: noindexIntent,
  alarmeFalseCunoscute: falsePositiveHits,
  probleme: issues,
};
if (asJson) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(
    `Pagini .html: ${summary.pagini} · publice: ${summary.publice} · în sitemap: ${summary.sitemap} · ` +
      `noindex intenționat: ${noindexIntent} · alarme false cunoscute: ${falsePositiveHits}`,
  );
  for (const [k, v] of Object.entries(issues)) {
    console.log(`\n✗ ${k} (${v.length})`);
    v.forEach((x) => console.log(`  - ${x}`));
  }
  if (!Object.keys(issues).length) console.log("✓ Nicio problemă SEO.");
}
process.exit(Object.keys(issues).length ? 1 : 0);
