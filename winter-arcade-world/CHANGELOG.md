# Changelog

## [3.1.4] - 2026-12-24

### Fixed

- Added `urare-libera.html`, a fresh greeting URL with no implicit recipient name.
- Routed the main greeting link to the final blank-recipient page.

## [3.1.3] - 2026-12-24

### Fixed

- Removed the remaining implicit `Kygo` fallback from the standalone greeting generator.
- An empty recipient now generates only „Crăciun fericit!”.

## [3.1.2] - 2026-12-24

### Fixed

- Added a fresh `/urare.html` URL so devices with the old Service Worker cache receive the blank recipient field immediately.
- Routed the main „Creează urarea” link to the fresh URL.

## [3.1.1] - 2026-12-24

### Fixed

- Lăsat câmpul „Pentru cine?” liber în pagina standalone și în hub.
- Dacă destinatarul rămâne gol, urarea afișează „Crăciun fericit!” fără nume implicit.

## [3.1.0] - 2026-12-24

### Added

- Ninsoare animată, gheață crăpată și viscol pentru Urarea magică.
- Șase șabloane: clasic, Snowfall, Cozy, Magic Ice, Winter Arcade și Quest de Crăciun.
- Mesaje extinse care includ jocurile Winter Arcade.
- Preview de șablon și etichetă pentru efectul activ.

## [3.0.4] - 2026-12-23

### Fixed

- Replaced the hero greeting button with a native link to a standalone greeting page.
- Added `greeting.html` with independent generation, copy, share, download and print actions.
- Added the standalone page to the PWA cache.

## [3.0.3] - 2026-12-23

### Fixed

- Added a delegated capture handler for the hero greeting button so taps still open „Urarea magică” when a cached or partially restored page misses the direct handler.

## [3.0.2] - 2026-12-23

### Fixed

- Bumped the PWA Service Worker cache so deployed devices stop serving the stale greeting-button bundle.
- Kept the greeting entry point and the 3.0.1 fix available after activation of the new cache.

Toate modificările noi se adaugă aici; istoricul versiunilor rămâne păstrat prin repository și commiturile Git.

## [3.0.1] - 2026-12-23

### Fixed

- Reparat butonul „✨ Creează urarea” printr-un punct de intrare robust după încărcarea catalogului.
- Adăugat fallback vizibil dacă pagina reia o versiune cache-uită înainte ca experiența Urarea magică să fie pictată.
- Păstrat fluxul existent pentru formular, generare, copiere, distribuire, descărcare și printare.

## [3.0.0] - 2026-12-23

### Added

- Advent Quest cu 24 de zile, misiuni și recompense.
- Hartă 3D stilizată cu acces rapid către zonele proiectului.
- Teme vizuale Cozy, Elegant, Arcade și Magic.
- Creator Lab pentru creații personalizate.
- Duo local pentru doi jucători.
- Final cinematic „Crăciun fericit!”.
- Export SVG al felicitării.
- Copierea linkului proiectului.
- Case study integrat.
- Service worker extins pentru toate fișierele versiunii 3.0.

### Preserved

- Toate funcțiile din versiunea 2.0.
- Cele 15 module și fluxul de pornire.
- XP, nivel, combo, fulgi, insigne, provocarea zilnică și PWA.
- Istoricul anterior al proiectului.

## [2.0.0] - 2026-12-23

### Added

- Hub complet pentru cele 15 experiențe de iarnă.
- Flux de pornire cu ninsoare animată, tutorial, Snowfall, Winter Quest, continuare, surpriză aleatorie și urare directă.
- Apăsare scurtă/lungă și buton plutitor pentru mobil.
- Focus mode și full-screen.
- Progres global cu XP, nivel, fulgi, combo și insigne.
- Provocarea zilnică cu 5 fulgi și recompensă.
- Dashboard în hub pentru progres și insigne.
- Distribuire, descărcare text și print pentru urarea magică.
- PWA manifest și cache offline.
- Fallback noscript și compatibilitate reduced motion.

### Preserved

- Cele 15 module existente.
- RO/EN, contrast ridicat, temă luminoasă, sunete și progres local.
- Istoricul proiectului și structura de bază.

## [1.x] - istoricul anterior

Versiunile anterioare rămân disponibile în istoricul Git al repository-ului.
