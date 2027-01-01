# Laborator: Flutter

**Lead Scoring Studio în Flutter.** Același model de scoring ca versiunea web (`lead-scoring-studio/`), rescris în Dart: listă de lead-uri cu căutare și filtre, explicația scorului, praguri și șabloane, RO/EN, temă luminoasă și întunecată.

| Fișier | Ce conține |
| --- | --- |
| `lib/src/scoring.dart` | motorul de scoring, portat 1:1 din JavaScript |
| `lib/src/models.dart` | `Lead`, `Rule`, `ScoringModel`, `Stage` |
| `lib/src/app_state.dart` | starea aplicației (`ChangeNotifier`, fără pachete externe) |
| `lib/src/screens/` | lista, explicația scorului, setările modelului |
| `assets/` | cele 64 de lead-uri demo și șabloanele, exportate din versiunea web |
| `test/scoring_test.dart` | scorurile trebuie să fie identice cu cele de pe web, pentru toate lead-urile și 3 șabloane |
| `test/widget_test.dart` | interfața: filtre, căutare fără rezultat, detalii, schimbarea limbii |

## Pornire

```bash
cd labs/flutter
flutter pub get
flutter test
flutter run -d chrome          # sau pe un telefon / emulator
```

Proiectul conține doar platforma web. Pentru Android sau iOS: `flutter create --platforms=android,ios .` în acest folder (nu suprascrie codul din `lib/`).

## Publicare pe GitHub Pages (gratuit)

```bash
flutter build web --release --base-href /codepen-portfolio/lead-scoring-flutter/
cp -r build/web/. ../../lead-scoring-flutter/
```

Apoi adaugi proiectul în `projects.json` și în sitemap, ca pe oricare altul. CI-ul (`labs-flutter.yml`) construiește și el versiunea web la fiecare PR și o păstrează 14 zile ca artefact descărcabil.

**Autor:** Laura Andreea
