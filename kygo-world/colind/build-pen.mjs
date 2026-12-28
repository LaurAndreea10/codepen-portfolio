// Generează index.pen.html (un singur fișier, pentru CodePen). Verificare: --check
import { readFileSync, writeFileSync } from 'node:fs';
const at = f => new URL(f, import.meta.url), SITE = 'https://laurandreea10.github.io/codepen-portfolio/';
const sprite = 'data:image/webp;base64,' + readFileSync(at('../kygo-sprite.webp')).toString('base64');
const swap = [
  ['<link rel="stylesheet" href="../../assets/fonts/fonts.css">', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Inter:wght@400;600&family=JetBrains+Mono:wght@600&display=swap">'],
  ["'../kygo-sprite.webp'", `'${sprite}'`],
  ['href="../../"', `href="${SITE}" target="_blank" rel="noopener"`],
  ['id="back" href="../"', `id="back" target="_blank" rel="noopener" href="${SITE}kygo-world/"`],
  ["href='../?lang='+l", `href='${SITE}kygo-world/?lang='+l`],
  ['href="CHANGELOG.md"', 'href="https://github.com/LaurAndreea10/codepen-portfolio/blob/main/kygo-world/colind/CHANGELOG.md" target="_blank" rel="noopener"'],
  ["<script>if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});</script>\n", ''],
];
let out = readFileSync(at('index.html'), 'utf8');
for (const [a, b] of swap) { if (!out.includes(a)) throw Error('Missing: ' + a); out = out.replace(a, () => b); }
if (process.argv.includes('--check')) {
  let cur = ''; try { cur = readFileSync(at('index.pen.html'), 'utf8'); } catch {}
  if (cur !== out) { console.error('index.pen.html is out of date: run node kygo-world/colind/build-pen.mjs'); process.exit(1); }
  console.log('index.pen.html is up to date.');
} else { writeFileSync(at('index.pen.html'), out); console.log('Wrote index.pen.html'); }
