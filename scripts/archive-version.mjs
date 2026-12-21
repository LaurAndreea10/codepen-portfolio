#!/usr/bin/env node
// Keeps a project's version history before it changes.
//
//   node scripts/archive-version.mjs <project> snapshot            -> archives the current files as versions/v<current>/
//   node scripts/archive-version.mjs <project> log <new> "<RO>" "<EN>"  -> adds the new version on top of CHANGELOG.md
//   node scripts/archive-version.mjs <project> current | next      -> prints the current or the next patch version
//
// Run `snapshot` before editing, then edit, then `log`.
// The archive copies the project's text files (HTML, CSS, JS, JSON, SVG, MD...). Images, audio, fonts and 3D models
// are not copied: archived files point to the live ones, which a code fix does not change.
// Archived pages keep localStorage, IndexedDB and BroadcastChannel under their own prefix, so an old version never
// overwrites current saves. They are noindex, have no canonical, and never register a service worker.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, relative, dirname, posix, extname } from 'node:path';

const [project, cmd, ...rest] = process.argv.slice(2);
if (!project || !existsSync(join(project, 'index.html'))) {
  console.error('usage: archive-version.mjs <project-folder> snapshot | log <version> "<RO note>" "<EN note>" | current');
  process.exit(1);
}

const TEXT = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt', '.xml', '.csv']);
// Notes, tests and build tools are not part of what a visitor runs.
const SKIP_FILE = /(^|\/)(sw\.js|service-worker[^/]*|build[^/]*\.m?js|[^/]*\.test\.m?js|package(-lock)?\.json|[^/]*\.pen\.html)$/i;
// Text files other than pages larger than this (models, data dumps) stay live, like images.
const MAX_COPY = 400 * 1024;
// A quoted or url() relative path: "./x.png", "../assets/a.css", "media/clip.mp4?v=2", "../".
const PATH_IN_TEXT =
  /(["'(=]\s?)((?:\.{1,2}\/)+(?:[\w%@.~+-]+\/)*[\w%@.~+-]*|(?:[\w%@~+-]+\/)*[\w%@~+-]+\.(?:png|jpe?g|webp|avif|gif|svg|ico|mp3|ogg|wav|m4a|mp4|webm|glb|gltf|bin|hdr|ktx2|woff2?|ttf|otf|json|css|m?js|html|webmanifest|pdf|zip|csv))([?#][^"')\s]*)?(?=["')])/g;
const SKIP_DIRS = new Set(['versions', 'releases', 'node_modules', 'tests', 'test', 'qa', '.git']);
const changelogPath = join(project, 'CHANGELOG.md');

const VERSION_HEADING = /^(#{1,3})\s.*?\bv?(\d+(?:\.\d+){1,3})\b/m;
const VERSION_HEADINGS = new RegExp(VERSION_HEADING.source, 'gm');
const cmp = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
};
const headings = text => [...text.matchAll(VERSION_HEADINGS)].map(m => ({ index: m.index, hashes: m[1], version: m[2] }));

// The highest version in the changelog, whichever order it is written in.
function currentVersion() {
  if (!existsSync(changelogPath)) return '1.0.0';
  const hs = headings(readFileSync(changelogPath, 'utf8'));
  return hs.length ? hs.map(h => h.version).sort(cmp).pop() : '1.0.0';
}

// Next patch version in the project's own scheme: 4.0.0 -> 4.0.1, 1.16 -> 1.17, 2026.11.12.3 -> 2026.11.12.4.
function nextVersion() {
  const parts = currentVersion().split('.');
  parts[parts.length - 1] = String(Number(parts[parts.length - 1]) + 1);
  return parts.join('.');
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (!SKIP_DIRS.has(name) && !name.startsWith('.')) walk(p, out);
    } else out.push(p);
  }
  return out;
}

// Keeps an archived page apart from the live one: its localStorage/sessionStorage keys, IndexedDB databases and
// BroadcastChannels get their own prefix, and no script of the page (inline or external) can register a service worker.
const storageShim = v => `<script>/* archived v${v}: keeps its own saves */(function(){try{var P='archive-v${v}:',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,x){return s.call(this,P+k,x)};S.removeItem=function(k){return r.call(this,P+k)}}catch(e){}try{var I=IDBFactory.prototype,o=I.open,d=I.deleteDatabase;I.open=function(n){var a=[].slice.call(arguments);a[0]=P+n;return o.apply(this,a)};I.deleteDatabase=function(n){return d.call(this,P+n)}}catch(e){}try{var B=window.BroadcastChannel;if(B)window.BroadcastChannel=class extends B{constructor(n){super(P+n)}}}catch(e){}try{ServiceWorkerContainer.prototype.register=function(){return new Promise(function(){})}}catch(e){}})();</script>`;
const banner = (v, live) =>
  `<div role="note" style="position:fixed;z-index:2147483647;left:12px;bottom:12px;max-width:calc(100% - 24px);padding:8px 12px;border-radius:10px;background:#0b1220;color:#e8eefc;border:1px solid #3b4a6b;font:500 13px/1.35 system-ui,sans-serif">Versiunea arhivată v${v} · Archived version v${v} — <a href="${live}" style="color:#8fb5ff">versiunea curentă / current version</a></div>`;

function snapshot() {
  const v = currentVersion();
  const dest = join(project, 'versions', `v${v}`);
  if (existsSync(dest)) {
    console.log(`versions/v${v} already exists, kept as is`);
    return;
  }
  const files = walk(project);
  const copied = new Set(
    files
      .map(f => relative(project, f).split('\\').join('/'))
      .filter(r => TEXT.has(extname(r).toLowerCase()) && !SKIP_FILE.test(r) && (/\.html?$/i.test(r) || statSync(join(project, r)).size <= MAX_COPY))
  );
  // WebAssembly is code that is often loaded by a path built at run time, so the archive keeps its own copy.
  for (const file of files.filter(f => extname(f).toLowerCase() === '.wasm')) {
    const rel = relative(project, file).split('\\').join('/');
    if (rel.split('/').some(part => SKIP_DIRS.has(part))) continue;
    mkdirSync(dirname(join(dest, rel)), { recursive: true });
    copyFileSync(file, join(dest, rel));
  }
  for (const file of files) {
    const rel = relative(project, file).split('\\').join('/');
    if (!TEXT.has(extname(file).toLowerCase())) continue;
    if (!copied.has(rel)) continue; // no offline cache, tests, build tools or large data files in the archive
    let text = readFileSync(file, 'utf8');
    const target = join(dest, rel);
    // The copy sits two folders deeper (versions/vX/...). A relative path that reaches a copied text file stays as
    // it is; any other relative path (images, fonts, models, shared ../assets, links out of the project) gets "../../"
    // so it still points at the live file.
    text = text.replace(PATH_IN_TEXT, (whole, open, path, query, offset, all) => {
      if (/\+\s*$/.test(all.slice(Math.max(0, offset - 4), offset))) return whole; // base + 'file.js' is built at run time
      const target = posix.normalize(posix.join(posix.dirname(rel), path));
      const escapes = target === '..' || target.startsWith('../');
      if (!escapes) {
        const file = target.replace(/\/$/, '/index.html');
        if (copied.has(file)) return whole; // the archive has its own copy
        if (!/^\.{1,2}\//.test(path) && !existsSync(join(project, file))) return whole; // a name, not a path in this project
      }
      return `${open}../../${path.replace(/^\.\//, '')}${query || ''}`;
    });
    if (extname(file).toLowerCase() === '.html') {
      // Notes (.md) are not archived: links to them open the live ones.
      text = text.replace(/(\shref=["'])(?!\.\.?\/|\/|[a-z]+:)([\w./-]+\.md)(?=[#"'])/gi, (whole, open, path) =>
        existsSync(join(project, posix.join(posix.dirname(rel), path))) ? `${open}../../${path}` : whole
      );
      // noindex must not be combined with a canonical (or hreflang) that points to the live page.
      const bodyAt = text.search(/<body[\s>]/i);
      const headEnd = bodyAt < 0 ? text.length : bodyAt;
      text =
        text.slice(0, headEnd).replace(/<link\b(?=[^>]*\s(?:rel=["']?canonical\b|hreflang=))[^>]*>[ \t]*\n?/gi, '') + text.slice(headEnd);
      const head = `${storageShim(v)}<meta name="robots" content="noindex">`;
      text = /<head(\s[^>]*)?>/i.test(text) ? text.replace(/<head(\s[^>]*)?>/i, m => m + head) : text.replace(/^(\s*<!doctype[^>]*>)?/i, m => m + head);
      // The page's own </body> is the last one; earlier ones can sit inside templates (emails, exports).
      // From versions/vX/<dirs>/ back up to the project, then down to the live counterpart of this page.
      const up = '../'.repeat(2 + rel.split('/').length - 1);
      const note = banner(v, up + rel.replace(/(^|\/)index\.html$/i, '$1'));
      const end = text.toLowerCase().lastIndexOf('</body>');
      text = end >= 0 ? text.slice(0, end) + note + text.slice(end) : text + note;
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  writeIndex();
  console.log(`archived ${project} as versions/v${v}`);
}

function writeIndex() {
  const dir = join(project, 'versions');
  if (!existsSync(dir)) return;
  const items = readdirSync(dir)
    .filter(n => n !== 'index.html')
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map(n => {
      const href = statSync(join(dir, n)).isDirectory() ? `${n}/` : n;
      return `<li><a href="${href}">${n.replace(/\.html$/, '')}</a></li>`;
    })
    .join('\n');
  writeFileSync(
    join(dir, 'index.html'),
    `<!DOCTYPE html>
<html lang="ro">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${project} — versiuni / versions</title>
<style>body{margin:0;padding:32px 20px;font:16px/1.5 system-ui,sans-serif;background:#0b1220;color:#e8eefc}main{max-width:640px;margin:auto}a{color:#8fb5ff}li{margin:6px 0}</style>
</head>
<body><main>
<h1>${project} — versiuni</h1>
<p>Versiunile anterioare rămân deschise aici. Fiecare își păstrează progresul separat. <span lang="en">Earlier versions stay available here, each with its own saves.</span></p>
<p><a href="../">Versiunea curentă / current version</a> · <a href="../CHANGELOG.md">CHANGELOG</a></p>
<ul>
${items}
</ul>
</main></body>
</html>
`
  );
}

function log(version, ro, en) {
  const date = new Date().toISOString().slice(0, 10);
  const previous = currentVersion();
  let text = existsSync(changelogPath)
    ? readFileSync(changelogPath, 'utf8')
    : `# ${project} — istoric / history\n\n## 1.0.0\n\n- Versiunea de bază, înainte de istoricul de versiuni.\n`;
  // Newest-first changelogs get the entry above their first version; oldest-first ones get it at the end.
  const hs = headings(text);
  const hashes = hs.length ? hs[0].hashes : '##';
  const ascending = hs.length > 1 && cmp(hs[0].version, hs[hs.length - 1].version) < 0;
  const label = hashes === '#' ? `v${version}` : version;
  const entry = `${hashes} ${label} — ${date}\n\n- RO: ${ro}\n- EN: ${en}\n- Versiunea anterioară / previous version: [v${previous}](versions/v${previous}/)\n`;
  if (!hs.length) text = `${text.trimEnd()}\n\n${entry}`;
  else if (ascending) text = `${text.trimEnd()}\n\n${entry}`;
  else text = text.slice(0, hs[0].index) + entry + '\n' + text.slice(hs[0].index);
  writeFileSync(changelogPath, text);
  writeIndex();
  console.log(`${project}: ${previous} -> ${currentVersion()}`);
}

if (cmd === 'snapshot') snapshot();
else if (cmd === 'log') log(rest[0], rest[1], rest[2]);
else if (cmd === 'next') console.log(nextVersion());
else console.log(currentVersion());
