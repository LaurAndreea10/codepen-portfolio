# codepen-portfolio: reguli pentru agenți (Claude Code și alții)

Portofoliul lui **Laura Andreea**: peste 100 de proiecte (CRM/SaaS, unelte de marketing, jocuri de browser), publicate pe GitHub Pages din `main`, rădăcina repo-ului.

## Reguli care nu se negociază

- **Fără costuri și fără backend.** Nimic care cere cont plătit, cheie API cu plată sau server. Datele utilizatorului stau în browser (localStorage), cu export/import.
- **Static.** Cele mai multe proiecte sunt HTML/CSS/JS fără build. Nu adăuga un bundler unui proiect care nu are deja unul.
- **RO și EN.** Pagina principală are două versiuni: `portfolio.html` (RO) și `en/index.html` (EN). Ce schimbi într-una, schimbi și în cealaltă.
- **Autor:** „Laura Andreea” în footer, meta și README-uri.
- **Accesibilitate WCAG 2.1 AA:** tastatură, focus vizibil, etichete, contrast, `prefers-reduced-motion`.
- **Nu șterge și nu redenumi** fișiere existente fără să întrebi: sunt linkuri publice spre ele.

## Unde sunt lucrurile

| Ce | Unde |
| --- | --- |
| Lista de proiecte (sursa adevărului) | `projects.json` (id unic, `category`: game, utility, challenge, tools sau ui; titlu și descriere RO + EN) |
| Un proiect | un folder cu numele slug-ului, cu `index.html` |
| Sitemap | lista `pages` din `scripts/generate-sitemap.mjs`, apoi `node scripts/generate-sitemap.mjs` |
| Proiecte recomandate și recente | `data/portfolio-evidence.json` + ambele pagini principale |
| „La ce lucrez acum” / istoric | secțiunea Now din pagini + `data/now-log.json` |
| Suitele de teste | `test-status/suites.json`; cele de browser au workflow propriu în `.github/workflows/` |

## Înainte de PR

```bash
node scripts/portfolio-quality.mjs        # paritate RO/EN, proiecte recomandate, SEO, accesibilitate
node scripts/seo-audit.mjs                # paginile prioritare
node scripts/run-test-suites.mjs --only <id> --no-write   # suita proiectului atins, dacă are
```

`scripts/link-health.mjs` verifică și linkuri externe, deci are nevoie de internet.

## Cum lucrăm

- **O sarcină = o ramură = un PR mic.** Nu amesteca un fix cu un redesign.
- **Întâi planul**, pentru orice atinge mai mult de un fișier: ce schimbi, unde, cum verifici. Așteaptă un „da”.
- **Verifică în browser** ce ai schimbat (inclusiv la 390 px lățime) înainte să spui că e gata. Dacă n-ai putut verifica, spune asta.
- **Nu inventa** cifre, testimoniale, clienți sau certificări. Portofoliul arată evoluția Laurei, nu servicii de vânzare.
- **Fișiere noi în folderul proiectului**, nu în rădăcină, și fără spații sau „(1)” în nume.
- Specificațiile pentru sarcini mai mari: `docs/vibe-coding/` (șablon, checklist, exemple).
