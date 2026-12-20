# Istoric de versiuni / Version history

Fiecare proiect își păstrează versiunile anterioare. Înainte de o schimbare:

```bash
node scripts/archive-version.mjs <proiect> snapshot        # arhivează versiunea curentă în <proiect>/versions/v<curentă>/
# ... modificările ...
node scripts/archive-version.mjs <proiect> next            # următoarea versiune patch, în schema proiectului
node scripts/archive-version.mjs <proiect> log <versiune> "<RO>" "<EN>"   # intrare nouă în CHANGELOG.md
```

- Versiunea curentă este cea mai mare din `CHANGELOG.md`, indiferent de ordinea în care e scris. Proiectele fără changelog pornesc de la `1.0.0`.
- Arhiva copiază paginile, CSS, JS, JSON și WebAssembly. Imaginile, sunetele, fonturile, modelele 3D și resursele comune (`../assets`) rămân trimise la fișierele live.
- Paginile arhivate au `noindex`, o notă cu link spre versiunea curentă și își păstrează progresul separat (`localStorage` cu prefixul `archive-v<versiune>:`), deci nu suprascriu salvările versiunii curente. Nu înregistrează service worker.
- `<proiect>/versions/index.html` listează toate versiunile.

Every project keeps its earlier versions. Run `snapshot` before a change, then `log` after it. Archived pages are `noindex`, link back to the current version and keep their own saves, so they never overwrite current progress.
