// Generează index.pen.html: versiunea într-un singur fișier pentru CodePen.
// Rulare: node kygo-world/salon/build-pen.mjs   ·   verificare în CI: node kygo-world/salon/build-pen.mjs --check
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const SITE = 'https://laurandreea10.github.io/codepen-portfolio/';
const read = f => readFileSync(join(dir, f), 'utf8');
const scriptSafe = code => code.replace(/<\/script/gi, '<\\/script');

let html = read('index.html');
const css = read('style.css'), game = read('game.js'), app = read('app.js');

// Fișierele locale devin inline, iar linkurile relative devin adrese absolute pe GitHub Pages.
html = html
  .replace(/<link rel="stylesheet" href="\.\.\/\.\.\/assets\/fonts\/fonts\.css">/, '')
  .replace(/<link rel="stylesheet" href="style\.css[^"]*">/, () => `<style>\n${css}</style>`)
  .replace(/<script src="game\.js[^"]*" defer><\/script><script src="app\.js[^"]*" defer><\/script>\n?/, '')
  .replace(/<script src="\.\.\/joaca\/game\.js[^"]*" defer><\/script><script src="\.\.\/\.\.\/kygo-universe\/core\.js[^"]*" defer><\/script><script src="\.\.\/\.\.\/kygo-universe\/universe\.js[^"]*" defer><\/script>\n?/, '')
  .replace(/src="\.\.\/kygo-sprite\.webp"/g, `src="${SITE}kygo-world/kygo-sprite.webp"`)
  .replace(/href="\.\.\/\.\.\/kygo-universe\/([^"]*)"/g, `href="${SITE}kygo-universe/$1" target="_blank" rel="noopener"`)
  .replace(/href="\.\.\/"/g, `href="${SITE}kygo-world/" target="_blank" rel="noopener"`)
  .replace(/href="CHANGELOG\.md"/g, `href="https://github.com/LaurAndreea10/codepen-portfolio/blob/main/kygo-world/salon/CHANGELOG.md" target="_blank" rel="noopener"`)
  .replace('</body>', () => `<script>window.KYGO_SALON_SPRITE=${JSON.stringify(SITE + 'kygo-world/kygo-sprite.webp')};</script>\n<script>\n${scriptSafe(game)}</script>\n<script>\n${scriptSafe(app)}</script>\n</body>`);

const banner = `<!-- Versiunea CodePen a jocului „Salonul și clinica lui Kygo” · generată din kygo-world/salon/ cu build-pen.mjs — nu edita manual.\n     Joc complet: ${SITE}kygo-world/salon/ · Autoare: Laura Andreea -->\n`;
const out = html.replace('<!doctype html>\n', '<!doctype html>\n' + banner);
for (const leftover of ['src="game.js', 'src="app.js', 'href="style.css', 'src="../kygo-sprite']) if (out.includes(leftover)) throw Error('Unreplaced reference: ' + leftover);

const target = join(dir, 'index.pen.html');
if (process.argv.includes('--check')) {
  let current = ''; try { current = readFileSync(target, 'utf8'); } catch {}
  if (current !== out) { console.error('index.pen.html is out of date: run node kygo-world/salon/build-pen.mjs'); process.exit(1); }
  console.log('index.pen.html is up to date.');
} else { writeFileSync(target, out); console.log('Wrote', target, (out.length / 1024).toFixed(1) + ' KB'); }
