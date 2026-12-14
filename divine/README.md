# Aureon — The Fallen God

Warrior, gradul Divine 6. Primul test izolat pentru Raidshift. Baza inițială a fost 48529c8. Integrarea include actualizarea Ashfront 47e7e3c. Funcțiile de luptă extrase au rămas identice. Tot ce ține de test se află în directorul divine. Jocul principal, salvările, backend-ul, dropurile și economia rămân intacte.

## Cum se joacă

Deschide fișierul autonom Aureon.html în browser sau divine/index.html din checkout. Alege **Play** pentru a selecta abilitățile în timpul luptei ori **Auto** pentru secvența din film. Atinge icoanele după intrarea în arenă. Patru acțiuni încarcă Godfall. Shield protejează următoarea lovitură și permite o acțiune suplimentară. Butonul 1× trece la 0,5×. Schimbarea modului reîncepe duelul.

În checkout-ul complet, **divine/engine/native.html** rulează o copie a modulului battle.js, cu bucla lui originală, HUD-ul de luptă și un Titan din joc. Se deschide local, cu acces la directorul img din repo. Testul nativ este silențios. Criticele și ritmul motorului îi pot schimba durata. În acest scenariu Shield încarcă energia complet pentru testarea ultimate-ului. Modul demo și simulările locale pentru stocare împiedică progresul persistent. Nu include pagina în buildul live.

Preview-ul portabil și MP4 folosesc aceleași funcții extrase din battle.js pentru unități, calculul puterii, atac, absorbție, moarte și desenul sprite-urilor. Au propria succesiune de acțiuni și propriul HUD, cu valori fixe pentru reproducere. Filmul este o randare offline a modului Auto. Testul nativ este separat.

## Artă și mișcare

În arhiva de producție, frames conține 144 de PNG-uri individuale RGBA la 640 × 512. Atlasurile WebP din divine/atlas au celule de 480 × 384, patru coloane, ordine de citire pe rânduri. Înălțimea nominală este 94 px logici. Repausul animă respirația, părul și țesătura din postura originală. Deplasarea folosește 12 desene și mișcări secundare pentru 16 cadre de mers alert. Planșele de acțiune au fost generate din referință, apoi decupate și aliniate. Rezoluția de export nu indică rezoluția nativă a fiecărui desen. Fără rigurile V1/V2. Efectele folosesc Canvas 2D și repere pe lamă. Sunetul este sintetizat în șapte fișiere stereo.

| Stare | Cadre | Moment relevant |
|---|---:|---|
| Idle | 16 | ciclu 1,60 s |
| Run | 16 | pas alert 0,82 s |
| Basic | 16 | 0,34 s |
| Radiant Cleave | 16 | 0,52 s |
| Divine Shield | 16 | 0,40 s, 17% HP |
| Godfall | 24 | sol 0,95 s, erupție 1,32 s |
| Hit | 8 | reacție 0,40 s |
| KO | 16 | cădere 0,80 s |
| Victory | 16 | salut 1,60 s |

## Verificări și limite

În WebKitGTK desktop la 390 × 844, duelul Auto a avut o mediană de 60 FPS și un minim de 47 FPS în ferestre de aproximativ o secundă. La ambele viteze a ajuns la victorie fără erori JS. În testul manual am parcurs două succesiuni de comenzi. Motorul nativ a raportat victorie la 10,141 s în ultima probă Ashfront. În testul determinist, Shield a absorbit 1752, iar Godfall a calculat 1688 la 12,20 s și a epuizat ultimele 1317 HP. Fișierele qa/webkit.json, qa/timeline.json și qa/mythic.md conțin măsurătorile. Comparația vizuală din qa/comparison.jpg include toți cei 12 Mythic.

Pe telefon fizic rămân de măsurat frecvența reală, încălzirea, memoria și sincronizarea audio. Atlasurile decodate integral folosesc circa 101 MiB RGBA înainte de decor și UI. Se preîncarcă texturile, iar sunetele, particulele, imaginile luminoase și obiectul de desen al Titanului se reutilizează. Înregistrarea are 900 cadre, H.264 și AAC stereo. Redarea prin difuzor nu a fost verificată aici.

La viteză redusă se mai observă diferențe fine ale ornamentelor, perspectivei lamei, poziției picioarelor și mantiei în KO. Trecerea peste cap în Godfall rămâne rapidă. Pentru următoarea iterație vezi lessons.jsonl. Acesta este un candidat pentru evaluare vizuală. Valorile de luptă sunt provizorii, fără validare PvP.

## Reproducere

Din divine rulează comenzile de mai jos. Generatoarele motorului necesită checkout-ul complet și verifică hash-ul battle.js. Pentru export folosește Node cu @napi-rs/canvas, Python cu NumPy și FFmpeg. Pentru audio este necesar și SciPy. PNG-urile și scripturile de producție se află în arhiva separată.

```sh
(cd engine && python3 build.py)
python3 engine/full.py
node engine/test.cjs
node fx/test.cjs
python3 bundle.py Aureon.html
python3 record.py Aureon.mp4
python3 qa/check_frames.py /path/to/frames
```

HeroKit V13 a furnizat documentația, lecțiile, lista Mythic și metoda de audit. Ignis V15 a servit ca reper pentru încărcare, propagare pe sol și erupție. Referința vizuală pentru Aureon rămâne imaginea atașată.
