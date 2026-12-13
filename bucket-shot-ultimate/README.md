# Bucket Shot Ultimate v3.0

Deschide index.html pentru jocul individual offline. Classic păstrează Sunset Court într-un cadru separat. În Antrenament, deschide „Cum joc?” și apasă „Demonstrație”. În celelalte moduri, schimbarea modului, arenei sau dificultății reîncepe runda.

## Comenzi

- Deplasare cu WASD, săgeți sau joystick. Ține apăsat pe teren sau Spațiu, apoi eliberează pe zona hașurată. Poți trage cu degetul pe teren pentru putere. Opțiunea „Două apăsări” evită menținerea butonului. Gamepad folosește axele 0/1 și butonul 0.
- La dunk începe încărcarea, sari cu J și eliberează în aer. P trimite mingea coechipierului următor. J urmat de P trimite o pasă înaltă, cu finalizare automată lângă coș. B activează o fentă în meci sau un bonus în Arcade. Escape pune pauză.
- În 1v1, 2v2, 3v3 și 5v5 ataci la dreapta. Meciul durează 90 s, posesia 14 s. În apărare, apasă P pentru a selecta cel mai apropiat apărător, apropie-te și apasă butonul de aruncare pentru intercepție sau sari pentru capac. Aleargă către mingea liberă după ratare.
- Duelul local și HORSE se joacă pe rând. Duel AI, cariera, campionatul și Boss folosesc serii de aruncări și punctaj simulat al rivalului.
- În Arcade alege bonusul în Setări. B costă 35 energie. Time Freeze se aplică în Contra timp. Multi Ball acordă bonusuri pentru mingile suplimentare doar când înscrie și mingea principală.
- Cariera avansează după cinci meciuri. Trei victorii aduc promovarea. Contractele plătesc cinci monede pe meci timp de cinci partide. RO All-Stars se deblochează după zece victorii. Provocările folosesc zile UTC. Calendarul oferă 12 probe tematice accesibile oricând.
- Progresul se salvează în browser. Salvează manual runda pentru reluare la redeschidere cu același profil. Exportă profilul JSON înainte de a schimba originea site-ului. Harta PNG include ultimele 100 de aruncări. CSV include până la 1000. Istoricul păstrează 100 de rezultate.

## Server opțional

Rulează `python server.py` din directorul extras și deschide http://127.0.0.1:8080 în două file. Deschide Online și folosește același cod de cameră în ambele. Clasamentul compară rezultatele la 10 aruncări și expiră după 120 s de inactivitate. Pentru transfer manual folosește „Transferă profilul”, apoi introdu codul pe al doilea client și alege „Importă profilul”. Ambele dispozitive trebuie să aibă acces la același server. Codul este secret, expiră în 5 minute și se consumă la prima preluare. Profilul include numele și istoricul local.

Implicit serverul ascultă doar local. Pentru o rețea locală privată de încredere, variabila HOST poate fi adresa LAN a gazdei. Serverul demonstrativ folosește HTTP, fără conturi sau validare independentă a scorurilor. Nu îl expune public. GitHub Pages rulează doar partea statică. PWA necesită HTTPS sau localhost și un browser compatibil.

## Fișiere și teste

CodePen folosește codepen.html, index.css și index.js. Pentru un site static păstrează index.html, sw.js și app.webmanifest în același director. Jocul folosește Canvas și proiecții matematice ale coordonatelor 3D. Modelele au geometrie simplificată. Pentru testare rulează `node test.cjs` și `python test_server.py`. Testele Node simulează DOM și Canvas și nu verifică aspectul sau redarea audio.

## Limite

Multiplayerul online compară scoruri. Nu sincronizează pozițiile pe un teren comun. Transferul profilului este manual. Fizica plasei, iluminarea, reflexiile și sunetul sunt stilizate. Nu există un editor complet de geometrie a terenului, toate animațiile individuale, simulare volumetrică sau întreaga economie sportivă descrisă în planul de 240 de propuneri.
