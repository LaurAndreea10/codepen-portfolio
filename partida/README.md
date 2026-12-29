# Partida

Aplicație de contabilitate în partidă dublă pentru un SRL românesc. Vanilla JS, fără dependențe, fără server. Autor: **Laura Andreea**.

**Demo:** https://laurandreea10.github.io/codepen-portfolio/partida/

## Ideea de bază
Jurnalul nu se stochează, ci se derivă din documente. O factură corectată recalculează automat costul mărfii, TVA-ul, impozitul, balanța și bilanțul. Sumele sunt întregi, în bani, deci nu apar erori de virgulă mobilă.

## Ce face
- **Documente:** facturi emise și primite, storno, valută cu diferențe de curs, XML e-Factura (UBL, CIUS-RO), parteneri cu validare CUI și IBAN, stocuri la cost mediu ponderat
- **Bancă:** import CSV, potrivire automată cu facturile, reguli după text
- **Registre:** jurnal, fișa contului, balanță cu patru egalități, plan de conturi extensibil
- **Salarii și active:** stat de plată, fluturași, amortizare liniară, degresivă și accelerată
- **Fiscal:** decont TVA, închidere de lună cu blocare, calendar de termene, simulatoare micro / profit / PFA
- **Analiză:** bilanț, profit și pierdere, flux de numerar, prognoză pe 13 săptămâni, buget, 13 verificări interne, testul Benford, istoric cu sume de control

## Rulare
Deschide `index.html`. Pentru CodePen folosește `index.pen.html` (un singur fișier), regenerat cu `python3 build.py`.

## Teste
`node tests/engine.test.js`

## Limite
Proiect educațional. Nu trimite declarații la ANAF și nu acoperă TVA la încasare, SAF-T (D406), tichete sau concedii medicale. XML-ul e-Factura trebuie validat în SPV. Parametrii fiscali au fost verificați la 29.12.2026 și se editează din Setări.
