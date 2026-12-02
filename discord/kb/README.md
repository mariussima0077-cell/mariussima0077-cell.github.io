# Ember – what the Discord helper knows

Ember (`discord/watch.mjs`) answers Discord questions with Workers AI. Before each reply it picks the 2-4 sections that match the message best and gives only those to the AI.

- `eternal-ascent.md`, `nova-loot.md`, `torque-empire.md`: one file per game. Every `## Title` = one section. Write only true facts a PLAYER may know, in English, short.
- Torque Empire also uses ALL the in-game NEWS (`NEWS` in `index.html`), automatically – a new news item = Ember knows it.
- **Rule (Marius, 2 dec 2026): after every game update that changes something players see, update the game's file here** (Eternal Ascent / Nova Loot have no in-game news). Remove what was removed from the game.
