# Aureon și cei 12 Mythic

Comparația din `comparison.jpg` folosește primul cadru de repaus al fiecărui erou la o scară comună de 3×. În joc, Aureon se situează între Ignis și Shade. Are o siluetă mai lată decât Ronin datorită mantiei și sabiei. Goliath și Vega ocupă mai mult spațiu vertical. Eșantionul HD al lui Aureon are contururi mai netede decât texturile Mythic mărite.

## Măsurători

Am preluat numele din HeroKit V13, fișierul `mythic.json`. Pentru dimensiuni, animații și comparația vizuală am folosit direct revizia `48529c8db47d619c495d02dc3bb4b01b952cff60` din main. Fișierele `img/hero/v523_0.webp` … `v523_11.webp` sunt cele cerute de `studioLoad` în modul HD. Planșele vechi A60 au alte dimensiuni. Fiecare dintre cei 12 eroi are 90 de cadre indexate în `studioFrames`.

Formula din `battle.js`, funcțiile `studioHero` și `studioBlit`, multiplică înălțimea cadrului cu 0,37 și cu zoomul individual. Intervalul la primul cadru este 90,87–108,63 px logici. Mediana este 93,86 px. Armele, ornamentele și părțile transparente din dreptunghiul de desen pot influența măsurarea.

Pentru Aureon am ales 94 px nominali. În adaptor, înălțimea vizibilă se calculează înmulțind înălțimea porțiunii netransparente cu 94/390. Astfel, la primul cadru de 394 px rezultă 94,96 px logici. Punctul de ancorare este (280, 458) în celula 640 × 512.

## Ritm în motorul principal

| Stare | Cadre Mythic | Timp sau condiție | Cadre Aureon |
|---|---:|---|---:|
| Repaus | 16 | 1,60 s | 16 |
| Deplasare | 16 | 2π / 11 ≈ 0,571 s la mers normal | 16 |
| Atac de bază | 16 | 0,42 s fără bonus de viteză | 16 |
| Reacție | 6 | 0,1625 s când hurt scade de la 1 la 0,35 | 8 |
| KO | 10 | 0,72 s | 16 |
| Abilitate | 26 | Faza 56% coincide cu impactul programat | 16 pentru Cleave, 16 pentru Shield, 24 pentru Godfall |

La viteza de bază, jocul declanșează lovitura la 55% din atac, aproximativ 231 ms. În secvența lui Aureon, sabia atinge extensia maximă la cadrul 9 din 16, numerotat de la 1. Pentru Radiant Cleave extensia maximă apare la cadrul 8, înainte de finalul arcului ascendent. La Divine Shield sabia rămâne aproximativ verticală între cadrele 5 și 14.

În `studioCast` și `studioPhase`, impactul vizual pentru Ignis este programat la 450 ms, iar pentru Ronin la 480 ms. Ambele animații mai continuă 370 ms. Pentru Shade, prima lovitură vine după 1,67 s sau circa 2,12 s cu efectul de 24 cadre, urmată de 550 ms de revenire. Aceste intervale sunt calculate din cod. Ele nu măsoară latența de redare pe telefon.

## Echilibru în arena de test

Rezultate din `unitStats` și `pow` fără echipament, stele sau pasive suplimentare, obținute prin testul Node al adaptorului.

| Erou | HP | ATK | DEF | Putere |
|---|---:|---:|---:|---:|
| Ignis | 7 651 | 613,09 | 38,27 | 5 928 |
| Shade | 7 390 | 865,54 | 35,36 | 7 182 |
| Ronin | 10 433 | 865,54 | 49,92 | 8 001 |
| Aureon | 10 850 | 900,16 | 49,92 | 8 313 |

Față de Ronin, Aureon are aproximativ 4% în plus la HP și ATK, aceeași apărare și 3,9% în plus la puterea calculată. Proba împotriva unui singur Titan nu stabilește echilibrul PvP, randamentul unei echipe sau valoarea vindecării și a reînvierii lui Ignis.

## Controlul cadrelor sursă

La verificare, cele 144 de fișiere individuale au dimensiunea 640 × 512 și canal alfa. Am comparat amprentele SHA-256 ale pixelilor RGBA decodați. Toate sunt distincte. Niciun pixel cu alfa peste zero nu atinge marginea exterioară a celulei. Acest control identifică duplicatele exacte și riscul de decupare la export. Două imagini pot fi perceptual foarte apropiate chiar dacă diferă la nivel de pixel.

În planșa Godfall, ridicarea sabiei trece repede din verticală spre spate. La coborâre, lama ajunge la sol în jurul cadrelor 17–18. Merită revăzută în special schimbarea de unghi de deasupra capului la reluare lentă. Impactul sabiei și efectul care lovește ținta sunt două momente distincte.
