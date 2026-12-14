# Raidshift · Ashfront — preview 13 decembrie 2026

## Cum intri în joc

Dezarhivează Raidshift-Preview.zip pe un calculator cu Python 3. Din directorul extras rulează `python Play.py` pe Windows sau `python3 Play.py` pe macOS/Linux. Browserul se deschide pe adresa locală afișată în terminal. Închide serverul cu Ctrl+C. Pentru Android, folosește un server HTTP local din telefon cu rădăcina în directorul extras `Raidshift`, apoi deschide adresa locală în Chrome. Deschiderea fișierului index.html direct din ZIP nu este suportată.

Demo-ul folosește contul de test existent, cu eroi și etape deblocate. Apasă GOT IT pentru a continua după indicațiile Mamei Rosa. Încearcă Battle → Campaign, Battle → Dungeons → Crystal Mine, The Forge și Summon → Hero Collection. Demo-ul pornește cu eroi deja în colecție. Dezvăluirea mare apare la prima obținere a unui erou. Pentru captură am pregătit o salvare fictivă fără Ignis, la o invocare de garanția Mythic.

Doar arhiva activează TEST_ACC și blochează conexiunile externe prin politica de conținut. Nu folosi un cont real. Serverul alege un port nou la pornire, deci progresul de probă poate fi separat între sesiuni. Nu publica arhiva. Codul pentru integrare este pe branch-ul `preview/ashfront-rift`, pornit din main `48529c8db47d619c495d02dc3bb4b01b952cff60`. În Git, secure.js este nemodificat.

## Ce s-a schimbat

- Am pornit de la patch-ul predat, cu portalul Summon și rama Blender Rift-Forged comune pentru dezvăluire și ART. Am păstrat motorul și pachetul Android. Niciun merge sau deploy pe live.
- Campaign folosește cinci peisaje tematice și o scenă de boss, inclusiv variante ușoare. Traseul are indicatoare și marcaje noi. Cele 100 de capitole reutilizează cele cinci familii de decoruri. Numele de regiuni, etape și inamici sunt în engleză, conform convenției jocului.
- Dungeons are trei planșe cu recompensele reale, rânduri mai mari și acțiuni Enter/Sweep. Forge are fundal și panouri noi pentru unelte, ruine și golem. Costurile și recompensele au rămas în logica existentă.
- Arena are o intrare de 680 ms, 380 ms la mișcare redusă, față de 2 s anterior. Boss și Enrage au o suprapunere de 820 ms fără pauză adăugată. Sunetele trec prin setările existente.
- Navigarea folosește registrul de 23 de pictograme colorate și o săgeată comună. Colecția are șapte rame de raritate, Shop are 18 bannere generate din catalog, iar tutorialul, rezultatele Summon și panourile VIP/Funds au primit stilul Ashfront. Au fost eliminate preîncărcări vechi din hub.
- Manifestul service worker are 1.395 de resurse inițiale distincte și 504 resurse încărcate la nevoie, cu amprente recalculate.

## Probe și limite

| Probă | Rezultat |
|---|---|
| Structura campaniei | Agentul a comparat 3.000 de etape cu baza. Ordinea, valurile și valorile de luptă sunt identice. Descrierile vizibile au fost revizuite ulterior. |
| Salvare veche | Salvare sintetică scrisă de main 48529c8 în modul normal. La deschidere s-au păstrat best 47, stelele 2, 3 și 1 la indicii 0, 1 și 46, plus 10 bilete. |
| Chromium 320×640, mișcare redusă | Hub, hartă, Dungeons, Mine, colecție, Forge și Summon verificate. Fără depășirea lățimii paginii. La Mythic s-a omis portalul, a apărut Ignis, iar numărul de bilete a scăzut o singură dată de la 10.000 la 9.999. |
| Arena | Replay fictiv, Skip, Victory, sunete și mișcare redusă. Fără adversari reali. |
| 6 Mythic, 393×873, Chromium headless 158.0.8127.0 | Etapa 84-10, viteza ×1, rezoluție normală. Baza cu patch avea 60,0 actualizări/s. Ultima probă a avut 598 intervale în 10,016 s, 59,7 actualizări/s, mediană și p95 de 16,7 ms, un interval peste 50 ms. Toți șase activi, fără erori JavaScript. |
| Verificări tehnice | node --check pentru scripturile modificate, git diff --check, pornire locală a variantei de demo și captură H.264 cu efecte audio din joc. |

Pentru repetarea măsurătorii din repo, instalează Python Playwright și Chromium și rulează `python tools/ash_bench.py . /cale/catre/chromium`. Scriptul blochează traficul extern și măsoară avansul luptei după încărcare. Nu măsoară timpul de pornire sau cadrele fizice ale ecranului.

Clipul folosește navigare automatizată, cu tutorialul și alerta de rețea ascunse. Arena folosește date simulate, iar boss-ul este un val din modul de test. Clipul precedă retușurile finale ale tutorialului, Shop și descrierilor inamicilor.

Nu am verificat un telefon fizic, pornirea la rece pe dispozitive lente, toate traducerile, fiecare fereastră secundară, actualizarea offline prin HTTPS, migrarea din versiuni mai vechi decât 523, sincronizarea online, plățile sau Android. Sprite-urile originale ale inamicilor, golemul mecanic, uneltele personajelor și unele ilustrații secundare păstrează elemente industriale. Nu am înlocuit istoricul News/Mail. Este necesară o trecere vizuală pe telefon înaintea unei lansări.
