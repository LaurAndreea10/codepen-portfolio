// projects.json is the source of truth; generated HTML remains usable without JS.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const arcadeIndex = process.argv.indexOf('--arcade');
const arcade = arcadeIndex >= 0 ? resolve(process.argv[arcadeIndex + 1]) : null;
const slugs = ['kygo-arhipelagul', 'baseline-voyage', 'genoboard-evo-rush'];
const projects = JSON.parse(await readFile(resolve(root, 'projects.json'), 'utf8'));
const publications = slugs.map(slug => {
  const matches = projects.filter(p => p.slug === slug);
  if (matches.length !== 1) throw new Error(`Expected one project: ${slug}`);
  const { version, url, title, description, completed } = matches[0];
  if (!version || !title?.ro || !title?.en || !description?.en || !completed || new URL(url).protocol !== 'https:') throw new Error(`Incomplete publication: ${slug}`);
  return { slug, version, url, title, description, completed };
});
if (new Set(publications.map(p => p.url)).size !== publications.length) throw new Error('Duplicate publication destination');
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
async function output(path, content) {
  const old = await readFile(path, 'utf8').catch(e => { if (e.code === 'ENOENT') return ''; throw e; });
  if (old === content) return;
  if (check) throw new Error(`Stale generated publication: ${path}`);
  await writeFile(path, content);
}
let en = await readFile(resolve(root, 'en/index.html'), 'utf8');
const geno = publications.find(p => p.slug === 'genoboard-evo-rush');
const card = `<article class="card" data-completed="${geno.completed}"><h3>${escape(geno.title.en)} v${geno.version} — completed</h3><p>${escape(geno.description.en)}</p><div class="links"><a href="../${geno.slug}/?lang=en">Play GENOBOARD</a></div></article>`;
const start = '<!-- publication:genoboard-evo-rush -->';
const end = '<!-- /publication:genoboard-evo-rush -->';
const block = `${start}${card}${end}`;
if (en.includes(start)) en = en.replace(/<!-- publication:genoboard-evo-rush -->[\s\S]*?<!-- \/publication:genoboard-evo-rush -->/, block);
else {
  const marker = '<section class="wrap" id="recent-completed">';
  const pos = en.indexOf(marker);
  const grid = en.indexOf('<div class="grid">', pos);
  if (pos < 0 || grid < 0) throw new Error('Completed projects grid not found');
  const older = [...en.slice(grid).matchAll(/<article\b[^>]*data-completed="([^"]+)"[^>]*>/g)].find(m => m[1] < geno.completed);
  const at = older ? grid + older.index : grid + '<div class="grid">'.length;
  en = en.slice(0, at) + block + en.slice(at);
}
// Keep the existing detailed descriptions and secondary links; sync identity only.
for (const p of publications) {
  const cards = [...en.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].filter(m => m[0].includes(`../${p.slug}/`));
  if (cards.length !== 1) throw new Error(`Expected one EN card: ${p.slug}`);
  const original = cards[0][0];
  const updated = original.replace(/<h3>[\s\S]*?<\/h3>/, `<h3>${escape(p.title.en)} v${p.version} — completed</h3>`)
    .replace(/href="[^"]*"/, `href="../${p.slug}/?lang=en"`);
  en = en.replace(original, updated);
}
await output(resolve(root, 'en/index.html'), en);
const manifest = JSON.stringify({ schemaVersion: 1, source: 'projects.json', publications }, null, 2) + '\n';
await output(resolve(root, 'publication-manifest.json'), manifest);
if (arcade) {
  await output(resolve(arcade, 'portfolio-publications.json'), manifest);
  const p = publications.find(p => p.slug === 'kygo-arhipelagul');
  const title = `${p.title.ro} / ${p.title.en} · v${p.version}`;
  const card = `<!-- publication:kygo-arhipelagul -->
              <!-- prettier-ignore -->
              <section class="sky-arcade-card" data-mini-game-id="kygo-arhipelagul" aria-labelledby="archipelagoArcadeTitle">
                <strong id="archipelagoArcadeTitle">${escape(title)}</strong>
                <p>12 insule, 180 de stele, mod fără eșec, RO/EN, contrast ridicat și mișcare redusă. / 12 islands, 180 stars, no-fail mode, RO/EN, high contrast and reduced motion.</p>
                <div class="sky-arcade-actions">
                  <button type="button" onclick="openArcadeExperience('archipelago')">▶ Joacă aici / Play here</button>
                  <a href="${escape(p.url)}" target="_blank" rel="noopener noreferrer">↗ Tab separat / New tab</a>
                </div>
              </section>
              <!-- /publication:kygo-arhipelagul -->`;
  let html = await readFile(resolve(arcade, 'index.html'), 'utf8');
  if (html.includes('<!-- publication:kygo-arhipelagul -->')) html = html.replace(/<!-- publication:kygo-arhipelagul -->[\s\S]*?<!-- \/publication:kygo-arhipelagul -->/, card);
  else {
    const match = /<section\s+class="sky-arcade-card"\s+data-mini-game-id="kygo-world"/.exec(html);
    if (!match) throw new Error('Arcade insertion point missing');
    html = html.slice(0, match.index) + card + '\n              ' + html.slice(match.index);
  }
  const registry = `/* publication:kygo-arhipelagul */\n        /* prettier-ignore */\n        archipelago: ${JSON.stringify({ url: p.url, title })},\n        /* /publication:kygo-arhipelagul */`;
  if (html.includes('/* publication:kygo-arhipelagul */')) html = html.replace(/\/\* publication:kygo-arhipelagul \*\/[\s\S]*?\/\* \/publication:kygo-arhipelagul \*\//, registry);
  else html = html.replace('const ARCADE_EXPERIENCES = {', `const ARCADE_EXPERIENCES = {\n        ${registry}`);
  if (!html.includes(registry)) throw new Error('Arcade registry missing');
  // Catalogue extension: every newer finished game gets one card and one launcher entry,
  // generated from projects.json so versions and titles never drift.
  const catalogue = [
    { slug: 'gambit-arcana', key: 'gambitarcana', icon: '♞', ro: 'Șah FIDE cu AI pe șase niveluri și variante cu cărți arcane.', en: 'FIDE chess with six AI levels and arcane-card variants.' },
    { slug: 'genoboard-evo-rush', key: 'genoboard', icon: '🧬', ro: 'De la celulă la genom: trick-uri, rivali, vedere 2D sau 3D.', en: 'From cell to genome: tricks, rivals, 2D or 3D view.' },
    { slug: 'dice-drift-3d', key: 'dicedrift', icon: '🎲', ro: 'Zbor 3D în care CSS random() aruncă zarurile lumii.', en: '3D flight where CSS random() rolls the world’s dice.' },
    { slug: 'void-oracle', key: 'voidoracle', icon: '🔮', ro: 'Shooter spațial: un oracol CSS alege fiecare val.', en: 'Space shooter: a CSS oracle shapes every wave.' },
    { slug: 'void-hunter-random', key: 'voidhunterrandom', icon: '🚀', ro: 'VOID HUNTER, neschimbat, plus zaruri CSS random() între valuri.', en: 'VOID HUNTER, unchanged, plus CSS random() dice between waves.' },
    { slug: 'baseline-voyage', key: 'chronopilot', icon: '🕹️', hash: '#game', name: { ro: 'CHRONO PILOT', en: 'CHRONO PILOT' }, ro: 'Bara de scroll e joystickul, în CHRONOSCROLL × Baseline Voyage.', en: 'The scrollbar is the joystick, inside CHRONOSCROLL × Baseline Voyage.' }
  ].map(g => {
    const matches = projects.filter(x => x.slug === g.slug);
    if (matches.length !== 1) throw new Error(`Expected one project: ${g.slug}`);
    const x = matches[0];
    if (!x.version || !x.title?.ro || !x.title?.en || new URL(x.url).protocol !== 'https:') throw new Error(`Incomplete arcade game: ${g.slug}`);
    const name = g.name ? `${g.name.ro} · ${x.title.ro}` : x.title.ro === x.title.en ? x.title.ro : `${x.title.ro} / ${x.title.en}`;
    return { ...g, url: x.url + (g.hash || ''), title: `${name} · v${x.version}` };
  });
  if (new Set(catalogue.map(g => g.key)).size !== catalogue.length) throw new Error('Duplicate arcade key');
  const cards = catalogue.map(g => `              <section class="sky-arcade-card" data-mini-game-id="${g.slug}${g.hash ? '-game' : ''}" aria-labelledby="arcade-${g.key}-title">
                <strong id="arcade-${g.key}-title"><span aria-hidden="true">${g.icon}</span> ${escape(g.title)} <span class="pill green">NEW</span></strong>
                <p>${escape(g.ro)} / ${escape(g.en)}</p>
                <div class="sky-arcade-actions">
                  <button type="button" onclick="openArcadeExperience('${g.key}')">▶ Joacă aici / Play here</button>
                  <a href="${escape(g.url)}" target="_blank" rel="noopener noreferrer">↗ Tab separat / New tab</a>
                </div>
              </section>`).join('\n');
  const catalogueBlock = `<!-- publication:arcade-catalogue -->\n              <!-- prettier-ignore -->\n${cards}\n              <!-- /publication:arcade-catalogue -->`;
  if (html.includes('<!-- publication:arcade-catalogue -->')) html = html.replace(/<!-- publication:arcade-catalogue -->[\s\S]*?<!-- \/publication:arcade-catalogue -->/, catalogueBlock);
  else html = html.replace('<!-- /publication:kygo-arhipelagul -->', `<!-- /publication:kygo-arhipelagul -->\n              ${catalogueBlock}`);
  const entries = catalogue.map(g => `        ${g.key}: ${JSON.stringify({ url: g.url, title: g.title })},`).join('\n');
  const catalogueRegistry = `/* publication:arcade-catalogue */\n        /* prettier-ignore */\n${entries}\n        /* /publication:arcade-catalogue */`;
  if (html.includes('/* publication:arcade-catalogue */')) html = html.replace(/\/\* publication:arcade-catalogue \*\/[\s\S]*?\/\* \/publication:arcade-catalogue \*\//, catalogueRegistry);
  else html = html.replace('/* /publication:kygo-arhipelagul */', `/* /publication:kygo-arhipelagul */\n        ${catalogueRegistry}`);
  if (!html.includes(catalogueBlock) || !html.includes(catalogueRegistry)) throw new Error('Arcade catalogue insertion failed');
  await output(resolve(arcade, 'index.html'), html);
}
console.log(`Publication ${check ? 'check' : 'sync'} passed (${publications.length} projects${arcade ? ', including Arcade' : ''}).`);
