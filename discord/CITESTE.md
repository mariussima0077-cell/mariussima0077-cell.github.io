# Torque Empire – Discord + Torque Bot (gratuit)

## Ce face
- **setup.mjs** – construiește serverul o singură dată: 8 roluri, 8 categorii, 23 de canale (inclusiv cele vocale), permisiuni, plus mesajele de Welcome, Rules și Roles.
- **announce.mjs** – Torque Bot postează în #updates anunțul de versiune nouă, cu ping pentru cei care au rolul 🔔 Update Ping.
- **Bun venit + rol automat** – le face Discord singur prin Onboarding: e gratuit, merge 24/7 și nu are nevoie de niciun server.

## Pași pe laptop (~10 min)
1. **Discord → + → Create My Own → „Torque Empire”.**
2. Intră pe **discord.com/developers → New Application „Torque Bot” → Bot → Reset Token** și copiază token-ul. Nu-l da nimănui.
3. **OAuth2 → URL Generator:** bifezi `bot` + `Administrator`, deschizi linkul și adaugi botul pe server.
4. **Setări Discord → Advanced → Developer Mode ON**, apoi click dreapta pe server → **Copy Server ID**.
5. Pui folderul `discord/` și fișierul `.github/workflows/discord.yml` în repo-ul de GitHub.
   - Mergi la **Settings → Secrets → Actions** și adaugi `DISCORD_BOT_TOKEN` și `DISCORD_GUILD_ID`.
   - Apoi **Actions → Discord (Torque Bot) → Run workflow → setup**. Serverul se construiește singur.
6. Pe Discord: **Server Settings → Enable Community**, apoi **Onboarding**:
   - rol implicit **🔧 Player**;
   - întrebarea „Language?” cu răspunsurile 🇷🇴 / 🇫🇷 (dau rolurile);
   - întrebarea „Update pings?” cu răspunsul 🔔.
   - La **System Messages**, canalul este 👋┃welcome.
7. În **#updates → Edit Channel → Integrations → Webhooks → New** copiezi URL-ul și îl pui ca secret `DISCORD_UPDATES_WEBHOOK`. ID-ul rolului 🔔 îl pui ca secret `DISCORD_PING_ROLE_ID`.

## Anunț de update
**Actions → Run workflow → announce**, cu versiunea `v16-150` și notele `Hero nou|Arena fix|Bug fixes`.

După setup, îi poți scoate botului rolul de Administrator, pentru că anunțurile merg prin webhook.

## Anunț liber (text + poze)
Un folder nou în `discord/posts/<nume>/` cu `text.md` (max 2000 de caractere) și pozele `1.jpg`, `2.jpg`… Când urcă pe `main`, Torque Bot îl postează singur în #announcements (workflow „Discord post”). Se poate reposta din Actions → Discord post → Run workflow → numele folderului.

## Un singur chat global (6 dec 2026)
Cele 18 chaturi pe limbi au fost ASCUNSE (nu șterse) în categoria 🗄️ ARCHIVE – le vede doar staff-ul. #global-chat e acum chatul comun pentru toate jocurile, în orice limbă. Script: `langs.mjs` (workflow „Discord one global chat”). Pentru a le reface vizibile: scoate permisiunea „deny View” de pe categorie.

## 3 secțiuni identice, una pe joc (6 dec 2026)
Marius: „3 părți identice pentru fiecare joc, nimic în plus, nimic în minus”. Fiecare joc are exact 4 canale:
- 🏎️ TORQUE EMPIRE: 📢┃te-announcements · 🧪┃te-play-test · 💬┃te-chat · 🐞┃te-bug-reports
- 🚀 NOVA LOOT: nova-announcements · nova-play-test · nova-chat · nova-bug-reports
- ⚔️ ETERNAL ASCENT: ea-announcements · ea-play-test · ea-chat · ea-bug-reports
Vechile announcements / play-before-release / bug-reports au fost REDENUMITE (istoric + pinuri păstrate). Categoriile NEWS, COMMUNITY, SUPPORT au dispărut; free-diamonds, global-chat, screenshots, tips, arena, off-topic, suggestions, help sunt ASCUNSE în 🗄️ ARCHIVE (nu șterse). START HERE (welcome, rules) și STAFF neatinse. Script: `te-section.mjs` (workflow „Discord TE section”, mode audit/apply). Anunțurile TE, posturile și Studio Board merg acum în 📢┃te-announcements.

## Sugestii pe fiecare joc (6 dec 2026)
Marius: „nu avem pagină de sugestii, doar de erori”. Fiecare secțiune are acum și 💡┃<joc>-suggestions, imediat după bug-reports: te-suggestions (vechiul 💡┃suggestions scos din ARCHIVE, istoric păstrat), nova-suggestions, ea-suggestions. Toată lumea poate scrie, slow-mode 5 s, în Onboarding. Script: `suggestions.mjs` (workflow „Discord suggestions”, audit/apply). watch.mjs le prinde deja (nume cu „suggest”).

## Emoji pe joc (6 dec 2026)
Iconițele aplicațiilor ca emoji de server: <:torque:1579186247648280586> <:nova:1579186248860438639> <:ascent:1579186250651402261> (discord/emoji/*.png, workflow „Discord game emojis”). Anunțurile vechi cu linkuri spre canale ascunse: `fix-links.mjs`.
