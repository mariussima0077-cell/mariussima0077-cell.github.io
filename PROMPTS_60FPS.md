# „60 fps” pentru eroii MYTHIC – metoda din Eternal Ascent (început 6 dec 2026)

Marius (6 dec): „am făcut în Eternal ceva cu 60 fps … am nevoie de un erou din Torque cu aceeași chestie, mișcare, atac și skill” → „luăm eroii pe rând, deocamdată doar Mythic” → „facem mai mulți, după aceea vedem diferența”.
**LIVE: v16-468 The Torque King + Lady Overdrive · v16-469 Ignis + Goliath · v16-470 Chroma · v16-472 Kilowatt · v16-476 Nova · v16-482 Vega · v16-487 Doc Volta · v16-496 Anvil · v16-497 Shade · v16-499 Ronin** (Marius: „e ok, poți băga pe live”) + OVERDRIVE dă STUN 2 s. Următorii eroi: build + live la fel.

## Cum intră un erou în joc (v16-468)
`python3 tools/build_a60.py <id> <run_f> <atk_f> <skill_f> <fire_f> <scara_foc> <ck> [dash_de,la]` → `img/hero/a60_<id>.webp` (idle ×3 din foaia veche, run ×2, atac, skill), `img/hero/a60f_<id>.webp` (focul), `img/fx/wide60_<id>.webp` (intermediarele ultimate-ului) + JSON → `A60` / `WIDE60` în `battle.js` (lângă `AT16`). `a60Draw()` desenează idle / run / atac / cast (+ dash) din foaia nouă; HIT / KO / WIN / LEAP / post rămân pe foaia veche; LOWRES = tot vechi. `ck` = poziția unde se termină cast-ul (King, Ignis, Goliath 16, Lady 8); cadrele de efect goale (ex. domul Goliath 1-4) sunt sărite la cadraj (v16-469), `dash` = pozițiile țâșnirii (Lady 8,12).

Demo luptă la 60 fps adevărat (ceas fals, cadru cu cadru): `python3 tools/battle_demo.py --team m5_0,m5_1,m5_2,m5_3,m5_6 --stage 2230 --hp 15 --secs 60 --out /tmp/demo4` (`--hp` = monștri mai rezistenți DOAR în demo, ca să apară toate ultimate-urile; taie apoi harta de la început și lupta următoare de la sfârșit).

**v16-501: după `build_a60.py` rulează `python3 tools/a60_small.py <id>` și `python3 tools/a60_split.py <id>` (foile pe stări pe care le încarcă jocul).**

## Cum lucrăm (citește asta într-un chat nou)
1. Pentru fiecare Mythic, Marius face în ChatGPT planșe **4×4 = 16 cadre, 1024x1024, dintr-o singură generare** (eroul pe verde #00FF00, efectele pe negru #000000).
   Fiecare prompt are linia „OUTPUT: ONE single still PNG … NOT a GIF” (fără ea ChatGPT a făcut GIF la #TK2).
   Prompturile se trimit **unul câte unul**, fiecare cu poza de referință trimisă direct în chat (SendUserFile), cu numele promptului scris pe poză.
2. **RUN = mereu cu GHID DE PICIOARE** (`tools/run_pose_guide.py '<titlu>' out.png` → stick figure spre dreapta, albastru = piciorul din față, gri = cel din spate). Fără ghid (#TK1), ChatGPT a ținut același picior în față în toate cadrele → „pare blocat în aceeași buclă” (Marius).
3. Tăiere + aliniere: `python3 tools/sheet_anim.py <planșa>.png --name X --loops 1` (`--anchor head` la RUN, `--impact 9` la ATTACK) → `/tmp/sheet_X/f/01..16.png` (520×400, sol y=360).
   Efectul pe negru, aliniat exact ca planșa eroului: `python3 tools/fx_align.py <planșa_erou_skill>.png <planșa_foc>.png /tmp/fire`.
4. Video ÎNAINTE | DUPĂ: `python3 tools/tk60_compare.py <id> <run_f> <atk_f> <skill_f> [<fire_f>]` → `/tmp/tk60_<id>/before_after.mp4` (IDLE · RUN · ATTACK · SKILL + foc · ULTIMATE). **Marius vrea doar videoul normal** (încetinitul ×4 doar dacă cere), și **doar la final**, după ce vin toate planșele eroului (run, atac, skill, foc) – fără video intermediar (6 dec).
5. Reguli intermediare (optical flow DIS): buclele ×3 dacă toate trecerile au `warp_err` ≤ 12; atac / skill ×2, lovitura (6→9) curată, nicio trecere cu err > 8 (fantome).
   Ultimate-ul (`img/fx/wide_<id>.webp`): intermediare unde err ≤ 8, restul cross-fade ca în joc (Marius, 6 dec: „faci la 60 fps și ultimate-ul lui” – înlocuiește regula din 25 nov „fără cadre interpolate pe ultimates”).
6. Focul skill-ului (`tk60_compare.py … <fire_f> <scara>`): King mărit ×1.6, Lady ×1.35; în jurul eroului, în SPATELE lui + o copie slabă (45 %) în față jos (flăcările de la picioare).
7. Verificarea stării planșelor vechi pentru toți Mythic: idle merge la toți fără poze noi; run ok doar la Shade, Ronin; atac ok la Nova, Vega, Doc Volta, Anvil; skill = planșă nouă la toți.

## Stare
| Erou | RUN | ATTACK | SKILL | FOC skill | ULTIMATE | Stare |
|---|---|---|---|---|---|---|
| The Torque King (m5_0) | ✅ #TK1b | ✅ #TK2 | ✅ #TK3 | ✅ #TK4 | ✅ (36 cadre din 23) | ✅ LIVE v16-468 |
| Lady Overdrive (m5_1) | ✅ #LO1b | ✅ #LO2 | ✅ #LO3 | ✅ #LO4 (scara focului 1.35) | ✅ (34 cadre din 23) | ✅ LIVE v16-468 |
| Ignis (m5_2) | ✅ #IG1b | ✅ #IG2 | ✅ #IG3 | ✅ #IG4 (scara focului 1.0) | ✅ (27 cadre din 23) | ✅ LIVE v16-469 |
| Goliath (m5_3) | ✅ #GO1b | ✅ #GO2 | ✅ #GO3 | ✅ #GO4 (domul, scara 1.3) | ✅ (34 cadre din 23) | ✅ LIVE v16-469 |
| Chroma (m5_6) | ✅ #CH1b | ✅ #CH2 (lovitura cadrul 9) | ✅ #CH3 (puterea cadrul 11) | ✅ #CH4 (vopsea, scara 1.0) | 23 cadre (nicio trecere curată ≤ 8 → fără wide60, cross-fade ca acum) | ✅ LIVE v16-470 |
| Kilowatt (m5_10) | ✅ #KW1b | ✅ #KW2 (lovitura cadrul 9) | ✅ #KW3 (pământ 10, puterea 11) | ✅ #KW4 (domul de fulgere, scara 1.3, coborât 28 px, ÎN JURUL lui: `fa` .22 + inelul `fr` .85 în față) | fără planșă wide → ultimate neschimbat | ✅ LIVE v16-474 |
| Nova (m5_4) | ✅ #NV1b | ✅ vechi (at16, refăcut în 4×4 + mărit ×288/214 ca să aibă scara planșelor noi) | ✅ #NV3 (eliberarea 11) | ✅ #NV4 (electricitate, scara 1.0) | 27 cadre (wide60: 3 intermediare) | ✅ LIVE v16-476 |
| Vega (m5_5) | ✅ #VG1c (#VG1b = 3 mâini) | ✅ vechi (at16) | ✅ #VG3 (tragerea 11) | ✅ #VG4 (raza, scara 1.0) | 30 cadre | ✅ LIVE v16-482 |
| Doc Volta (m5_7) | ✅ #DV1b | ✅ vechi (at16) | ✅ #DV3 (tragerea 11) | ✅ #DV4 (cadrele 8-11 urcate pe vârful armei) | | ✅ LIVE v16-487 – tăiere cu `sheet_anim.py --keep-inner` |
| Anvil (m5_9) | ✅ #AV1b | ✅ vechi (at16 → 4×4, mărit ×1.5) | ✅ #AV3 (trântirea 11) | ✅ #AV4 (inelul, scara 1.4, `FXFRONT=0.3` – inelul în față) | 23 → wide60 12 intermediare | ✅ LIVE v16-496 |
| Shade (m5_8) | ✅ #SH1b (v16-502; vechiul 4×2 „aluneca”) | ✅ #SH2 (X-ul 9) | ✅ #SH3 (X-ul 11) | ✅ #SH4 (fum roșu + X, scara 1.0) | fără planșă wide → neschimbat | ✅ LIVE v16-497 |
| Ronin (m5_11) | ✅ vechi (`m5_11_run.webp` 4×2 micșorat ×0.6 înainte de tăiere, apoi ×1.248 ca atacul) | ✅ #RN2 (lovitura 9) | ✅ #RN3 (tăietura 11) | ✅ #RN4 (foc, scara 1.0) | fără planșă wide → neschimbat | ✅ LIVE v16-499 |

Planșele primite: `img/sheets/a60/<id>/` (m5_0, m5_1, m5_2, m5_3 complete; m5_6 Chroma: run/atac/skill primite 6 dec) (originalele lui Marius, nu le edita). Referințele: `preview/60fps/`.
⏭ Integrare (după ce strângem mai mulți): foi noi în `img/hero/` (run/atac/skill 60 fps + foc), `SPRD`/`AT16` din `battle.js` cu cadrele noi, `sw.js` + `sw_hash.py`, test budget_phone, apoi live doar cu OK. Dâra loviturii + scânteile de impact la ATTACK se adaugă din cod pe cadrul 9.

---
## THE TORQUE KING (m5_0) – referință `preview/60fps/TK60_ref_Torque_King.png`
(#TK1 fără ghid = respins: același picior în față. Promptul bun e #TK1b.)

### #TK1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/TK1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_0/TK1b_run_16.png`
```
#TK1b – THE TORQUE KING – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, warm metallic gold and red – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same old king mechanic, golden crown with red gems, long white hair and big white beard, angry red eyes, red royal cape with gold trim and gear emblems, dark leather harness with gold buckles and a tool belt (wrenches), gold-and-iron armored gauntlets and boots, giant golden wrench with a gear, same chibi proportions in every frame.
Image 2 = POSE GUIDE for the legs, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: heavy, powerful RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, the giant wrench resting on his shoulder.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite (far leg forward, near leg back). They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the near leg or the cape. Keep the cape short enough so both legs show.
- Body bobs a little: lowest when a foot lands, highest when the legs pass each other. Cape, hair and beard bounce with each step.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (the body does NOT travel across the cell)
- the foot on the ground always touches the same baseline at the bottom of each cell, full body, crown and wrench inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no fire, no glow, no effects
```

### #TK2 – ATTACK (impact cadrul 9) – 1024x1024 ✅ `img/sheets/a60/m5_0/TK2_attack_16.png`
```
#TK2 – THE TORQUE KING – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, warm metallic gold and red – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same old king mechanic, golden crown with red gems, long white hair and big white beard, angry red eyes, red royal cape with gold trim and gear emblems, dark leather harness with gold buckles and a tool belt (wrenches), gold-and-iron armored gauntlets and boots, giant golden wrench with a gear, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one heavy overhead SMASH with the giant wrench, facing RIGHT, side view.
Frames:
1-2: ready stance, wrench on the right shoulder (same as the reference pose)
3-6: anticipation (slow) – he leans back, lifts the wrench high above his head with both hands, knees bent, cape swings back
7-8: fast swing – big step forward with the front foot, the wrench comes down in a big arc
9: IMPACT – the wrench head hits the ground in front of him, body leaning into the hit, cape and beard flying forward
10-12: follow-through – he holds the heavy pose for a moment, then starts to lift the wrench
13-16: recovery – he puts the wrench back on his shoulder and returns smoothly to the pose of frame 1
Small change from one frame to the next (except 7-8, the fast swing). Slow wind-up, very fast strike, clear impact on frame 9, smooth return.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, crown and the whole wrench inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO swing trail, no sparks, no dust, no fire (the effect is added separately in the game)
```

### #TK3 – SKILL CAST – 1024x1024 ✅ `img/sheets/a60/m5_0/TK3_skill_16.png`
```
#TK3 – THE TORQUE KING – SKILL CAST, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, warm metallic gold and red – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same old king mechanic, golden crown with red gems, long white hair and big white beard, angry red eyes, red royal cape with gold trim and gear emblems, dark leather harness with gold buckles and a tool belt (wrenches), gold-and-iron armored gauntlets and boots, giant golden wrench with a gear, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: he summons his power and raises the giant wrench to the sky, facing RIGHT, side view.
Frames:
1-2: ready stance, wrench on the right shoulder (same as the reference pose)
3-6: he plants his feet wide, takes the wrench in both hands, crouches and gathers power (fists tight, angry face, cape lifting slowly)
7-10: he rises slowly and lifts the wrench straight above his head with both arms
11: POWER – wrench held highest above his head, body fully stretched, mouth open shouting, cape and hair blown upwards
12-13: he holds the power pose (small shake)
14-16: he brings the wrench back down to his shoulder and returns smoothly to the pose of frame 1
Small change from one frame to the next. Only a small golden-orange glow on the wrench head in frames 9-13, nothing else.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, crown and the whole wrench inside the cell (keep space above his head), nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO fire ring, no flames around him, no light beams, no sparks (the big fire effects stay separate in the game)
```

### #TK4 – FOCUL SKILL-ULUI pe negru (atașate: 1 = `preview/60fps/TK4_ref1_fire_style.png` stilul vechi, 2 = `preview/60fps/TK4_ref2_position_guide.png` umbra eroului din #TK3) – 1024x1024 ✅ `img/sheets/a60/m5_0/TK4_skill_fire_16.png`
Ghidul de poziție = planșa #TK3 cu eroul ca umbră gri pe negru + numerele cadrelor (vezi cum e făcut în istoricul commitului 6 dec; aceeași cheie de verde ca `sheet_anim.py`).
```
#TK4 – THE TORQUE KING – SKILL FIRE EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game fire effect, bright orange-gold flames with white-hot cores, soft glow – exactly like the fire in the first attached image.

Image 1 = FIRE STYLE: copy only the fire look (the big glowing golden-orange GEAR of fire behind him, the flames around his body and at his feet, the swirling fire ring, the vertical white-gold light beam going up to the sky). Do NOT draw the character.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where the king stands in that frame. Draw the fire AROUND and BEHIND that shape, centered on it, in the same cell and at the same scale. Inside the gray shape leave it BLACK (the king is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Fire, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – a few small sparks at his feet
3-6: flames rise from the ground around his feet and grow up around his body; a faint fire gear starts to appear behind him
7-10: the big fire GEAR behind him becomes bright and slowly turns; a fire ring swirls around his body; flames get taller
11: POWER – the brightest frame: a vertical white-gold light beam shoots straight up from his raised wrench to the top of the cell, the fire gear at full brightness
12-13: the beam and the fire gear stay strong (small flicker)
14-16: everything fades out smoothly: the beam disappears first, then the gear, then the flames sink to the ground; frame 16 = only a few small embers

Rules for every cell:
- the fire stays inside its own cell, nothing cut off at the edges, keep space above for the beam
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only fire, light and sparks – no character, no wrench, no objects, no ground
```

---
## LADY OVERDRIVE (m5_1) – referință `preview/60fps/LO60_ref_Lady_Overdrive.png` (din `hd_m5_1`, cadrul 0)
Skill-ul vechi: se ghemuiește, turbo-ul pornește, foc → țâșnește (dash) prin monștri. În joc: `ck:4` (cast), `dsh:[4,5]` (dash) – la integrare: cast = cadrele 1-8, dash = 9-12, aterizare = 13-16 din #LO3.

### #LO1b – RUN cu ghid (atașate: 1 = eroina, 2 = `preview/60fps/LO1b_run_pose_guide.png`) – 1024x1024 ⏳ trimis 6 dec
```
#LO1b – LADY OVERDRIVE – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, shiny red metal – exactly like the first attached image.

Image 1 = the character. Do NOT redesign her: same young racer girl, long red hair in a high ponytail, red racing goggles on her head, gold hoop earring, glossy red racing suit with checkered pattern on the shoulder, red armored gauntlets, red knee pads and armored boots with gold toes, big red turbo jet engine on her back with a small flame, same chibi proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms and the yellow stick. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast, sporty RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, fists closed, body leaning slightly forward.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden.
- Both arms pump opposite to the legs (near arm back when the near leg is forward). Ponytail bounces with each step. Body bobs a little: lowest when a foot lands, highest when the legs pass.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop). The small turbo flame stays the same size in all frames.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (the body does NOT travel across the cell)
- the foot on the ground always touches the same baseline at the bottom of each cell, full body, ponytail and turbo inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no speed lines, no extra fire, no glow
```

### #LO2 – ATTACK (pumn cu turbo, impact cadrul 9) – 1024x1024 ⏳ trimis 6 dec
```
#LO2 – LADY OVERDRIVE – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, shiny red metal – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign her: same young racer girl, long red hair in a high ponytail, red racing goggles on her head, gold hoop earring, glossy red racing suit with checkered pattern on the shoulder, red armored gauntlets, red knee pads and armored boots with gold toes, big red turbo jet engine on her back with a small flame, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one powerful turbo-boosted STRAIGHT PUNCH with her right gauntlet, facing RIGHT, side view.
Frames:
1-2: fighting stance, both fists up in front of her (same as the reference pose)
3-6: anticipation (slow) – she twists her body back, pulls her right fist far back near her hip, knees bent, ponytail swings back
7-8: fast lunge – big step forward with the front foot, the right fist shoots forward
9: IMPACT – right arm fully extended straight forward, body leaning into the punch, ponytail flying forward
10-12: follow-through – she holds the punch for a moment, then starts to pull the arm back
13-16: recovery – she steps back and returns smoothly to the fighting stance of frame 1
Small change from one frame to the next (except 7-8, the fast lunge). Slow wind-up, very fast strike, clear impact on frame 9, smooth return.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, ponytail and turbo inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO speed trail, no sparks, no fire blast, no glow (the effect is added separately in the game); the small turbo flame stays small
```

### #LO3 – SKILL OVERDRIVE (pregătire → țâșnire → aterizare) – 1024x1024 ⏳ trimis 6 dec
```
#LO3 – LADY OVERDRIVE – SKILL OVERDRIVE, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, shiny red metal – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign her: same young racer girl, long red hair in a high ponytail, red racing goggles on her head, gold hoop earring, glossy red racing suit with checkered pattern on the shoulder, red armored gauntlets, red knee pads and armored boots with gold toes, big red turbo jet engine on her back, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: she charges her turbo and launches forward at full speed, facing RIGHT, side view.
Frames:
1-2: fighting stance (same as the reference pose)
3-5: she pulls the racing goggles down over her eyes and grins
6-8: she crouches low like a sprinter at the start line, one hand on the ground, the turbo on her back starts to glow
9: LAUNCH – she explodes forward, body almost horizontal, right fist stretched forward, ponytail flying straight back
10-12: DASH – the same flying pose with small changes (fist forward, legs tucked, hair and suit whipping in the wind)
13-14: she lands on one knee, sliding, one hand on the ground
15-16: she stands up and returns smoothly to the fighting stance of frame 1
Small change from one frame to the next (except 8-9, the launch).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (she does NOT travel across the cell, even in the dash)
- feet (or knee / hand) on the same baseline at the bottom of each cell, full body, ponytail and turbo inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO fire, no flame trail, no speed lines, no glow (the big turbo fire is a separate sheet)
```

### #LO4 – FOCUL / TURBO-UL skill-ului pe negru (atașate: 1 = `preview/60fps/LO4_ref1_fire_style.png`, 2 = `preview/60fps/LO4_ref2_position_guide.png` făcut cu `tools/fx_position_guide.py`) – 1024x1024 ✅ `img/sheets/a60/m5_2/IG4_skill_fire_16.png` (`fx_align.py` → `tk60_compare.py … /tmp/igfire 1.0`)
Ghid de poziție = planșa #LO3 cu eroina ca umbră gri (ca #TK4). Foc: turbo-ul se aprinde (3-8), jet mare de foc în spate + dâră de foc la țâșnire (9-12), praf de foc la aterizare (13-14), stinge (15-16). Referință stil: rândul skill vechi din `sp_m5_1.webp` (cadrele 3-6).
```
#LO4 – LADY OVERDRIVE – SKILL TURBO FIRE EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game fire effect, bright orange-gold flames with white-hot cores, soft glow – exactly like the fire in the first attached image.

Image 1 = FIRE STYLE: copy only the fire look (golden fire ring on the ground, tall flame aura around her, the huge jet flame blasting backwards out of her turbo engine, the long fire trail when she dashes). Do NOT draw the character.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Lady stands in that frame. Draw the fire AROUND and BEHIND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (she is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Fire, frame by frame (smooth change from one frame to the next):
1-5: almost nothing – a few small sparks
6-8: a golden fire ring appears on the ground around her feet, small flames rise, a short flame starts at the back of the turbo (the round engine on her back, left side of the shape)
9: LAUNCH – a huge jet flame blasts backwards (to the LEFT) out of the turbo, fire bursts behind her
10-12: DASH – a long fire trail streams to the LEFT behind her whole body, flames whipping, bright core near the turbo
13-14: landing – fire sparks and a low wave of flame spread on the ground around her knee and hand
15-16: everything fades out; frame 16 = only a few small embers

Rules for every cell:
- the fire stays inside its own cell, nothing cut off at the edges
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only fire, light and sparks – no character, no objects, no ground
```

---
## IGNIS, THE IRON PHOENIX (m5_2) – referință `preview/60fps/IG60_ref_Ignis.png` (din `hd_m5_2`, cadrul 0)
Skill-ul vechi: înfige toiagul → aripile se deschid → se ridică → BURST (cadrul 4), `ck:5 pk:[5,6,7]`; fxs = phoenix de foc care plonjează. La integrare: cast = 1-11, pk = 12-16 din #IG3.

### #IG1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/IG1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_2/IG1b_run_16.png` (venit 1254×1254; err run max 10,5 → ×3)
```
#IG1b – IGNIS – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, warm fiery red-orange-gold – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same young mechanic hero, spiky red-and-orange hair, golden goggles on his forehead, short brown beard, red mechanic jumpsuit with a gold phoenix emblem on the shoulder and yellow flame pattern on the legs, brown tool belt with wrenches, gold armored gauntlets and boots, big mechanical phoenix wings on his back (metal frame with red-orange-gold feathers), long red-and-gold staff topped with a burning phoenix head, same chibi proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms and the yellow stick. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, the staff held in his front hand pointing forward-up, wings folded close to his back.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the wings.
- The free arm swings opposite to the legs; hair and wing feathers bounce a little with each step. Body bobs a little.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop). The small flame on the staff head stays the same size.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (the body does NOT travel across the cell)
- feet on the same baseline at the bottom of each cell, full body, wings and the whole staff inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no extra fire, no glow
```

### #IG2 – ATTACK (impact cadrul 9) – 1024x1024 ✅ `img/sheets/a60/m5_2/IG2_attack_16.png`
```
#IG2 – IGNIS – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, warm fiery red-orange-gold – exactly like the  attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same young mechanic hero, spiky red-and-orange hair, golden goggles on his forehead, short brown beard, red mechanic jumpsuit with a gold phoenix emblem on the shoulder and yellow flame pattern on the legs, brown tool belt with wrenches, gold armored gauntlets and boots, big mechanical phoenix wings on his back (metal frame with red-orange-gold feathers), long red-and-gold staff topped with a burning phoenix head, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one strong two-handed SWING of the burning staff, facing RIGHT, side view.
Frames:
1-2: ready stance, staff held upright in front (same as the reference pose)
3-6: anticipation (slow) – he takes the staff in both hands, raises it high behind his head, body twisted back, wings half open, knees bent
7-8: fast swing – big step forward, the staff sweeps down and forward in a big arc
9: IMPACT – staff fully extended forward at chest height, the burning phoenix head pointing at the enemy, body leaning into the hit, wings and hair flying forward
10-12: follow-through – he holds the pose for a moment, then starts to pull the staff back
13-16: recovery – he steps back and returns smoothly to the stance of frame 1
Small change from one frame to the next (except 7-8, the fast swing). Slow wind-up, very fast strike, clear impact on frame 9, smooth return.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, wings and the whole staff inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO fire slash, no fire trail, no sparks, no glow (the effect is added separately in the game); the small flame on the staff head stays small
```

### #IG3 – SKILL CAST – 1024x1024 ✅ `img/sheets/a60/m5_2/IG3_skill_16.png`
```
#IG3 – IGNIS – SKILL CAST, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, warm fiery red-orange-gold – exactly like the  attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same young mechanic hero, spiky red-and-orange hair, golden goggles on his forehead, short brown beard, red mechanic jumpsuit with a gold phoenix emblem on the shoulder and yellow flame pattern on the legs, brown tool belt with wrenches, gold armored gauntlets and boots, big mechanical phoenix wings on his back (metal frame with red-orange-gold feathers), long red-and-gold staff topped with a burning phoenix head, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: he opens his phoenix wings, rises a little into the air and calls the fire, facing RIGHT, side view.
Frames:
1-2: ready stance (same as the reference pose)
3-5: he plants the staff on the ground in front of him, bows his head, closes his eyes, wings tight
6-8: he looks up shouting, the wings start to OPEN wide
9-10: wings fully open and spread high, he lifts off the ground a little (feet hanging just above the ground), staff raised
11: POWER – the highest point: wings at full span, staff held straight up above his head, mouth open shouting
12-13: he holds the power pose in the air (small wing beat)
14-15: he lands softly, wings fold back
16: back to the stance of frame 1
Small change from one frame to the next.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (in frames 9-13 his feet are only a little above the baseline)
- feet on the same baseline at the bottom of each cell, full body, wings and the whole staff inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO fire aura, no flames around him, no light, no sparks (the big fire effect is a separate sheet); only the small flame on the staff head
```

### #IG4 – FOCUL skill-ului pe negru (atașate: 1 = `preview/60fps/IG4_ref1_fire_style.png` = rândul skill vechi din `sp_m5_2.webp` cadrele 3-6, 2 = `preview/60fps/IG4_ref2_position_guide.png` din #IG3 cu `tools/fx_position_guide.py`) – 1024x1024 ✅ `img/sheets/a60/m5_2/IG4_skill_fire_16.png` (`fx_align.py` → `tk60_compare.py … /tmp/igfire 1.0`)
În joc: focul se pune în spatele eroului + copie slabă în față jos (ca la King / Lady), scara ~1.3.
```
#IG4 – IGNIS – SKILL PHOENIX FIRE EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game fire effect, bright orange-gold flames with white-hot cores, soft glow – exactly like the fire in the first attached image.

Image 1 = FIRE STYLE: copy only the fire look (flames licking along the open phoenix wings, the huge golden fire aura bursting around the whole body, the flames rising from the ground at the feet, small sparks and embers). Do NOT draw the character.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Ignis is in that frame (wings included). Draw the fire AROUND and BEHIND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Fire, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – a few small embers
3-5: small flames rise from the ground where the staff touches it, a few sparks around the feet
6-8: flames grow up around the body and start to run along the edges of the wings while the wings open
9-10: the wings are wrapped in flames, a ring of fire on the ground below him, flames get taller
11: POWER – the brightest frame: a huge golden fire aura bursts around his whole body and wings, a bright flame shoots up from the top of the staff, white-hot core
12-13: the fire aura stays strong (small flicker, flames beat with the wings)
14-15: everything fades out smoothly: the aura first, then the flames on the wings sink down
16: only a few small embers

Rules for every cell:
- the fire stays inside its own cell, nothing cut off at the edges, keep space above for the flame from the staff
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only fire, light and sparks – no character, no wings, no staff, no objects, no ground
```

---
## GOLIATH, THE IRON BULWARK (m5_3) – referință `preview/60fps/GO60_ref_Goliath.png` (din `hd_m5_3`, cadrul 0)
Skill-ul vechi: ridică ciocanul → lovește pământul cu ciocanul lângă scut (cadrul 4) → dom hexagonal de energie aurie (5-6) → revine; `ck:5 pk:[5,6,7]`. La integrare: cast = 1-10, pk = 11-16 din #GO3. Domul + scânteile = #GO4 pe negru (după #GO3).
Marius (6 dec): videoul ÎNAINTE/DUPĂ doar la sfârșit, după ce vin toate planșele (run, atac, skill, foc).

### #GO1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/GO1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_3/GO1b_run_16.png` (err max 7,5 → ×3)
```
#GO1b – GOLIATH – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, shiny red and gold metal – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same huge tank mechanic, short black hair, golden goggles on his forehead, short beard, scar on the cheek, heavy red-and-gold armor with a glowing V8 engine on his chest (orange "8"), two exhaust pipes behind the shoulders, brown tool belt with wrenches, big armored boots, giant golden piston hammer with a little gray steam, big car-grille shield with glowing headlights, same chibi proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms and the yellow stick. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: heavy, powerful RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, the hammer resting on his back shoulder, the grille shield held in front of his CHEST (raised, NOT covering his legs).
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the shield.
- Big heavy steps: body lowest when a foot lands, highest when the legs pass. The shield and the hammer bounce a little with each step, a small puff of steam from the hammer.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (the body does NOT travel across the cell)
- feet on the same baseline at the bottom of each cell, full body, the whole hammer and shield inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no fire, no glow, no effects (only the small steam on the hammer)
```

### #GO2 – ATTACK (impact cadrul 9) – 1024x1024 ✅ `img/sheets/a60/m5_3/GO2_attack_16.png`
```
#GO2 – GOLIATH – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, shiny red and gold metal – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same huge tank mechanic, short black hair, golden goggles on his forehead, short beard, scar on the cheek, heavy red-and-gold armor with a glowing V8 engine on his chest (orange "8"), two exhaust pipes behind the shoulders, brown tool belt with wrenches, big armored boots, giant golden piston hammer with a little gray steam, big car-grille shield with glowing headlights, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one heavy overhead SMASH with the piston hammer, facing RIGHT, side view, the shield stays in his other hand at his side.
Frames:
1-2: ready stance, hammer on the shoulder, shield in front (same as the reference pose)
3-6: anticipation (slow) – he leans back, lifts the hammer high above his head, knees bent, the shield pulled to his side
7-8: fast swing – big step forward with the front foot, the hammer comes down in a big arc
9: IMPACT – the hammer head hits the ground in front of the shield, body leaning into the hit, a big puff of steam from the hammer
10-12: follow-through – he holds the heavy pose for a moment, then starts to lift the hammer
13-16: recovery – he puts the hammer back on his shoulder, the shield back in front, and returns smoothly to the pose of frame 1
Small change from one frame to the next (except 7-8, the fast swing). Slow wind-up, very fast strike, clear impact on frame 9, smooth return.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the whole hammer and shield inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO swing trail, no sparks, no dust, no shockwave (the effect is added separately in the game); only the hammer steam
```

### #GO3 – SKILL CAST (IRON WALL) – 1024x1024 ✅ `img/sheets/a60/m5_3/GO3_skill_16.png` (ciocanul în pământ 6-10, scutul sus 11-13)
```
#GO3 – GOLIATH – SKILL CAST, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, shiny red and gold metal – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same huge tank mechanic, short black hair, golden goggles on his forehead, short beard, scar on the cheek, heavy red-and-gold armor with a glowing V8 engine on his chest (orange "8"), two exhaust pipes behind the shoulders, brown tool belt with wrenches, big armored boots, giant golden piston hammer with a little gray steam, big car-grille shield with glowing headlights, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: he raises his shield and protects the team, facing RIGHT, side view.
Frames:
1-2: ready stance (same as the reference pose)
3-5: he plants his feet wide, lifts the hammer high, the shield comes up in front of him, angry face
6-8: he brings the hammer down and slams it on the ground next to the shield, crouching low
9-10: he rises behind the shield, shield pushed forward, the V8 engine on his chest glows brighter, exhaust pipes puff smoke
11: POWER – shield held high in front of him, body fully braced, mouth open shouting, the chest engine and the shield headlights at their brightest
12-13: he holds the power pose (small shake)
14-16: he lowers the shield, puts the hammer back on his shoulder and returns smoothly to the pose of frame 1
Small change from one frame to the next.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the whole hammer and shield inside the cell (keep space above the raised hammer), nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO energy dome, no hexagons, no light beams, no sparks (the big shield effect is a separate sheet); only the glow of the chest engine and headlights
```

### #GO4 – DOMUL / SCUTUL skill-ului pe negru (atașate: 1 = `preview/60fps/GO4_ref1_shield_style.png` = rândul skill vechi din `sp_m5_3.webp` cadrele 4-7, 2 = `preview/60fps/GO4_ref2_position_guide.png` din #GO3) – 1024x1024 ✅ `img/sheets/a60/m5_3/GO4_skill_dome_16.png` (`tk60_compare.py … /tmp/godome 1.3` – la 1.0 domul era prea strâns pe erou)
```
#GO4 – GOLIATH – IRON WALL SHIELD DOME EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game energy effect, bright golden-yellow light with white-hot edges, soft glow – exactly like the effect in the first attached image.

Image 1 = EFFECT STYLE: copy only the effect look (the golden HEXAGON energy dome around him, the bright sparks and cracks where the hammer hits the ground, the small golden flakes flying around). Do NOT draw the character.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Goliath is in that frame (hammer and shield included). Draw the effect AROUND and BEHIND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-5: nothing – plain black (only 1-2 tiny golden flakes in frame 5)
6: IMPACT – the hammer hits the ground: a bright burst of golden sparks and small ground cracks of light at the hammer head
7-8: golden hexagon tiles rise from the ground around him, a glowing ring on the ground
9-10: the hexagons join into a half-transparent golden DOME that grows up around his whole body
11: POWER – the brightest frame: the full golden hexagon dome around him, bright white-gold edges, flakes flying out
12-13: the dome stays strong (small shimmer of light running over the hexagons)
14-15: the dome cracks and breaks into golden hexagon pieces that fly outward and fade
16: only a few small golden flakes

Rules for every cell:
- the dome is a bit larger than his gray shape, centered on it, its bottom on the ground line; everything stays inside its own cell, nothing cut off at the edges
- the dome is see-through (he must be clearly visible inside it): only the hexagon lines and the edge glow are bright
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only light, energy and sparks – no character, no hammer, no shield, no objects
```

---
## CHROMA, THE PAINT TEMPEST (m5_6) – planșe primite 6 dec (făcute de Marius în alt chat)
`img/sheets/a60/m5_6/CH1b_run_16.png` (run: picioarele alternează, ok), `CH2_attack_16.png` (împunsătură cu toiagul, impact cadrul 9), `CH3_skill_16.png` (ridică toiagul, strigă, puterea 11-12, revine 16). Tăiate și verificate cu `sheet_anim.py` – nimic tăiat, sol constant.
La integrare: `ck` ≈ 11 (cast 1-11), vechiul skill avea burst-ul curcubeu pe cadrul 5 al foii vechi.

Video: `python3 tools/fx_align.py …CH3… …CH4… /tmp/ch_paint` apoi `python3 tools/tk60_compare.py m5_6 /tmp/sheet_ch_run/f /tmp/sheet_ch_atk/f /tmp/sheet_ch_skill/f /tmp/ch_paint 1.0`. Build (v16-470): `python3 tools/build_a60.py m5_6 /tmp/sheet_ch_run/f /tmp/sheet_ch_atk/f /tmp/sheet_ch_skill/f /tmp/ch_paint 1.0 16` (ck 16 ca la Ignis; fără `wide60_m5_6` – build_a60.py sare acum peste foaia goală).

### #CH4 – EFECTUL skill-ului (vopsea curcubeu) pe negru (atașate: 1 = `preview/60fps/CH4_ref1_paint_style.png` rândul skill vechi din `sp_m5_6`, 2 = `preview/60fps/CH4_ref2_position_guide.png` din #CH3 cu `fx_position_guide.py`) – 1024x1024 ⏳ trimis 6 dec
```
#CH4 – CHROMA – SKILL PAINT EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game magic effect, liquid rainbow paint (magenta, purple, blue, cyan, yellow, orange) with white-hot glossy highlights and soft glow – exactly like the paint in the first attached image.

Image 1 = PAINT STYLE: copy only the effect look (glossy rainbow paint ribbons swirling around her body, flying paint drops and splashes, the bright rainbow burst of light and paint spraying up from the top of her staff). Do NOT draw the character or the staff.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Chroma stands in that frame (the long stick is her staff, its top is the paint canister). Draw the effect AROUND, BEHIND and IN FRONT of that shape, centered on it, in the same cell and at the same scale. Inside the gray shape leave it BLACK (she is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – a few tiny paint drops near the top of the staff
3-6: as she swings the staff, thin rainbow paint ribbons follow the staff head and start to curl around her body; small drops fly off
7-10: the ribbons grow into a big rainbow paint swirl spinning around her whole body, from her feet up to the raised staff; paint drops orbit around her
11: POWER – the brightest frame: a big rainbow burst of light and paint sprays straight up from the top of the raised staff (rays + splashes), the swirl at full size
12-13: the burst and the swirl stay strong (small flicker, drops keep flying out)
14-16: everything fades out smoothly: the burst disappears first, then the swirl breaks into drops that fall down; frame 16 = only a few small paint drops on the ground

Rules for every cell:
- the effect stays inside its own cell, nothing cut off at the edges, keep space above the staff for the burst
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only paint, light and drops – no character, no staff, no objects, no ground
```

---
# BOSSII DE CAPITOL – planșe noi (6 dec, după v16-471)
Monștrii / bossii au primit cadre intermediare (v16-471, `tools/mon60.py`); unde salturile sunt prea mari (`tools/mon60_report.json`) facem planșe noi 4×4 = 16 cadre, 1024x1024, ca la eroi. Bossii privesc spre STÂNGA (jocul îi întoarce). Ordinea: JUNKYARD TITAN ✅ → TOW KING ✅ → NITRO DRAGON ✅ → OMEGA ENGINE ✅ → ACID TANKER ✅ → **TURBO WASP (următorul)** → HYDRA / KRAKEN / DOZER / MIXER → World Boss → SCRAP GOLEM / Raid.
Mărime: în joc boss-ul are ~176 px înălțime în foaie (cadrul 280×187); planșa 1024x1024 → celule 256×256, boss-ul ~220 px înalt în celulă → la fel de clar ca acum. Integrare (v16-474): `python3 tools/boss16_cut.py <planșa> /tmp/c_X` (×4) → `python3 tools/boss16_build.py <id> /tmp/c_ATK /tmp/c_SK /tmp/c_INTRO /tmp/c_ENR` (scrie `img/mon/<id>_16.webp` + JSON pentru `MSPR.<id>.n16`) → `python3 tools/mon60.py <id>_16 <id>` → MON60 în battle.js. Video: `tools/battle_demo.py --mon titan --hp 10000000 --enr 8`. Lovitura skill-ului (cadrul 11) cade exact când lovește pound-ul, apoi cadrele 12-16 (praf + revenire) în 0,45 s.

## JUNKYARD TITAN (`jtitan`) – referință `preview/60fps/JT1_ref_Junkyard_Titan_attack.png`
| Planșă | Stare |
|---|---|
| #JT1 ATTACK (pumn, impact cadrul 9) | ✅ LIVE v16-474 |
| #JT2 SKILL (lovitura în pământ cu undă de foc, impact cadrul 11) | ✅ LIVE v16-474 |
| #JT3 INTRO (trezire, 16 = poza de referință) | ✅ LIVE v16-474 |
| #JT4 ENRAGE (1-8 o dată, 9-16 buclă) | ✅ LIVE v16-474 |

### #JT1 – ATTACK – 1024x1024 (4×4, celule 256×256)
```
#JT1 – JUNKYARD TITAN – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: giant junkyard robot built from scrap, red truck cab as the head with glowing orange headlight eyes and yellow roof lights, chrome exhaust stacks puffing black smoke, a blue car wheel arch on his right shoulder, glowing orange engine core in the chest, huge rusty fists (the left one red with a fuel can armor), thick armored legs. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one heavy PUNCH forward, facing LEFT, side view, like the old attack strip but smooth.
1-2: ready stance (same as the reference)
3-6: anticipation (slow) – he twists his body back, pulls the big right fist far back, knees bent, smoke puffs bigger
7-8: fast swing – step forward with the front foot, the fist comes forward in a big arc
9: IMPACT – fist fully extended to the LEFT at chest height, body leaning into the hit, a bright orange-yellow swoosh arc behind the fist and a small burst of sparks at the knuckles
10-12: follow-through – fist stays out, the swoosh fades, sparks fall
13-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (only the arm and upper body move, the feet stay in place except the small step in 7-12)
- feet always on the same baseline at the bottom of each cell, full body, smoke stacks and fists inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #JT2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/JT2_ref_Junkyard_Titan_skill.png`
```
#JT2 – JUNKYARD TITAN – SKILL (GROUND SLAM), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: giant junkyard robot built from scrap, red truck cab as the head with glowing orange headlight eyes and yellow roof lights, chrome exhaust stacks puffing black smoke, a blue car wheel arch on his right shoulder, glowing orange engine core in the chest, huge rusty fists (the left one red with a fuel can armor), thick armored legs. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a power-up then a double-fist GROUND SLAM, facing LEFT, side view, like the old skill strip but smooth.
1-2: ready stance (same as the reference)
3-6: power-up (slow) – he spreads his arms, the chest engine core glows brighter and brighter, small orange sparks and heat crackle around his fists, smoke stacks puff harder
7-8: he raises BOTH fists high above his head, the core blazing
9-10: fast drop – both fists come down together in front of him
11: IMPACT – both fists smash the ground in front of him, body bent forward, a big burst of orange fire, sparks and rock debris at the fists, an orange shockwave ring spreading flat on the ground
12-13: the fire burst and dust fade, debris falls, fists still on the ground
14-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, smoke stacks, fists and effects inside the cell, nothing cut off
- effects only around his fists, chest and the ground near him, never covering his head
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #JT3 – INTRO – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/JT3_ref_Junkyard_Titan_intro.png`
```
#JT3 – JUNKYARD TITAN – INTRO (WAKE UP), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame intro, only as a guide for the motion). Do NOT redesign him: giant junkyard robot built from scrap, red truck cab as the head with glowing orange headlight eyes and yellow roof lights, chrome exhaust stacks puffing black smoke, a blue car wheel arch on his right shoulder, glowing orange engine core in the chest, huge rusty fists (the left one red with a fuel can armor), thick armored legs. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: the boss WAKES UP and shows off, facing LEFT, side view, like the old intro strip but smooth.
1-3: dormant – crouched low like a pile of scrap, fists on the ground, headlight eyes OFF, chest core dark, no smoke
4-5: waking – the headlight eyes flicker on, the chest core starts to glow, a first puff of white smoke from the stacks
6-9: he slowly pushes himself up from the ground and stands tall, black smoke starts puffing
10-11: he slams his two fists together in front of his chest – a burst of orange sparks between the fists
12-13: big flex / roar – arms spread wide, fists up, chest core blazing, small rocks and dust jumping from the ground at his feet
14-16: he settles into the ready stance of the reference (frame 16 = exactly the reference pose)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, smoke stacks, fists and effects inside the cell, nothing cut off (the crouched frames are lower, but still on the same baseline)
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #JT4 – ENRAGE – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/JT4_ref_Junkyard_Titan_enrage.png`
În joc: cadrele 1-8 = pornirea (în loc de 0-2 vechi, ~0,9 s), 9-16 = bucla cât e furios (în loc de 3-5).
```
#JT4 – JUNKYARD TITAN – ENRAGE, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame enrage, only as a guide for the colors and effects). Do NOT redesign him: giant junkyard robot built from scrap, red truck cab as the head with glowing headlight eyes and yellow roof lights, chrome exhaust stacks puffing smoke, a blue car wheel arch on his right shoulder, engine core in the chest, huge rusty fists (the left one red with a fuel can armor), thick armored legs. Same proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom. Facing LEFT, side view.
PART 1 – frames 1-8: he gets ANGRY (plays once)
1: ready stance exactly like the reference (orange chest core)
2-4: the chest core turns from orange to bright RED, red cracks of light spread over his armor, the headlight eyes turn red, smoke gets thicker
5-6: he hunches down, fists clenched, shaking with power
7: RAGE BURST – arms thrown wide, a big red-orange energy explosion behind him, rocks flying from the ground
8: he lands back in a wide aggressive stance, red glow all over the armor, small red lightning around him
PART 2 – frames 9-16: ENRAGED IDLE LOOP (repeats while he is enraged)
9-16: wide aggressive stance like frame 8, breathing heavily (body goes slightly down and up once over the 8 frames), the red core pulses, small red lightning sparks move around his fists and shoulders, black smoke puffs from the stacks. Frame 16 flows smoothly back into frame 9 (seamless loop). Keep the body in the same place, only small movements.

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, smoke stacks, fists and effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## TOW KING (`towking`) – referințe `preview/60fps/TW*_ref_Tow_King_*.png` (`tools/boss_ref.py`)
| Planșă | Stare |
|---|---|
| #TW1 ATTACK (berbec cu bara, impact cadrul 9) | ✅ LIVE v16-483 |
| #TW2 SKILL (lanțuri, impact cadrul 11) | ✅ LIVE v16-483 |
| #TW3 INTRO (trezire, 16 = poza de referință) | ✅ LIVE v16-483 |
| #TW4 ENRAGE (1-8 o dată, 9-16 buclă) | ✅ LIVE v16-483 |

### #TW1 – ATTACK – 1024x1024 (4×4, celule 256×256)
```
#TW1 – TOW KING – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: huge four-legged tow-truck beast, angry glowing orange headlight eyes under a steel visor, three yellow-orange roof beacon lights, chrome grille teeth with a yellow-and-black hazard-stripe bumper as the jaw, a red tow-crane arm on his back ending in a big steel tow hook, heavy golden chains across his body, chrome exhaust pipe with smoke, rusty armored legs with red and white plates and truck tires. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a heavy forward RAM with the bumper jaw, facing LEFT, side view, like the old attack strip but smooth.
1-2: ready stance (same as the reference)
3-6: anticipation (slow) – he crouches back on his hind legs, head low, beacons flash brighter, the crane arm and hook swing back
7-8: fast lunge – he springs forward, front legs reaching, the hook swings forward over his back
9: IMPACT – bumper jaw slams forward and down to the LEFT, body stretched in the lunge, a bright orange-yellow swoosh arc over his head and a burst of sparks on the ground in front of him
10-12: follow-through – he stays low for a moment, sparks fall, the hook bounces on its chain
13-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (only a small lunge forward in 7-12, then back)
- feet always on the same baseline at the bottom of each cell, full body, crane arm, hook and effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

---
## KILOWATT, THE STORM BRAWLER (m5_10) – referință `preview/60fps/KW60_ref_Kilowatt.png` (din `hd_m5_10`, cadrul 0) – ✅ LIVE v16-472
Marius (6 dec): „domul … se vede în spatele lui nu în jurul lui” → „cercul trebuie să fie în mijlocul eroului” → domul coborât 28 px (inelul centrat pe picioare) + desenat și în față (`FXFRONT=.22`) → „așa da, e ok, go live”.
Build: `sheet_anim.py` (run `--anchor head`, atac `--impact 9`) → `fx_align.py …KW3… …KW4… /tmp/kwdome` → coborât 28 px (`/tmp/kwdome2`) → `FXFRONT=.22 python3 tools/build_a60.py m5_10 /tmp/kw_run/f /tmp/kw_atk/f /tmp/kw_skill/f /tmp/kwdome2 1.3 16`. Video: `FXFRONT=.22 PYTHONPATH=tools python3 tools/tk60_compare.py m5_10 … /tmp/kwdome2 1.3` (fără wide_m5_10 → fără ULTIMATE în video).
Character block (la fel în #KW1b-#KW3): same young brawler, spiky electric-blue hair with a yellow lightning mark on the shaved side, glowing cyan eyes, small lightning scar on the cheek, cocky grin, blue scarf, black jacket with yellow hazard stripes over a gray shirt, two huge RED jumper-cable clamp gauntlets (red jaws with teeth, copper coils on the forearms) with small blue sparks, a black car battery backpack with a glowing blue light on top and red/black cables to the gauntlets, belt with a small gauge, black cargo pants with yellow stripes, heavy gray boots with orange soles and yellow lightning bolts, same chibi proportions in every frame.

### #KW1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/KW1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_10/KW1b_run_16.png`
Ca #GO1b, cu blocul personajului de mai sus; „fast, aggressive brawler RUN cycle IN PLACE … body leaning forward, both clamp gauntlets held up in front of his chest like a boxer … The arms pump opposite to the legs … hair, scarf and cables bounce”; „no dust, no big lightning, no glow effects (only the small blue sparks on the gauntlets)”.

### #KW2 – ATTACK (pumn drept cu clampa, impact cadrul 9) – 1024x1024 ✅ `img/sheets/a60/m5_10/KW2_attack_16.png`
Ca #GO2: 1-2 gardă de boxer · 3-6 trage brațul din față înapoi la șold, fălcile clampei deschise · 7-8 pas mare + brațul țâșnește · 9 IMPACT brațul întins, fălcile se închid, câteva scântei · 10-12 ține lovitura, cablurile întinse · 13-16 revine la cadrul 1. Fără dâră / fulger mare / undă de șoc.

### #KW3 – SKILL CAST (SHORT CIRCUIT) – 1024x1024 ✅ `img/sheets/a60/m5_10/KW3_skill_16.png`
1-2 gardă · 3-4 se ghemuiește, lumina bateriei crește · 5-7 ridică ambele mănuși sus, mic salt în 7 · 8-9 coboară repede · 10 SLAM ambele clampe în pământ · 11 POWER (strigă, bateria / ochii / bobinele la maxim) · 12-13 ține · 14-16 se ridică și revine. Fără dom / fulgere mari / crăpături.

### #KW4 – DOMUL DE FULGERE pe negru (atașate: 1 = `preview/60fps/KW4_ref1_lightning_style.png` = `img/sheets/kilowatt/m5_10_fx.webp` pe negru, 2 = `preview/60fps/KW4_ref2_position_guide.png` din #KW3) – 1024x1024 ✅ `img/sheets/a60/m5_10/KW4_skill_dome_16.png`
Ca #GO4: 1-4 aproape nimic · 5-7 arcuri mici în jurul pumnilor ridicați · 8-9 arcurile urmează pumnii în jos · 10 SLAM explozie alb-albastră + crăpături · 11 POWER inel pe jos + fulgere + DOMUL mare transparent · 12-13 ține · 14-15 se sparge în bucăți de fulger · 16 doar inelul slab. Domul mai mare decât umbra, transparent, negru #000000, fără personaj.

---
## NOVA, THE STARFIRE HUNTRESS (m5_4) – referință `preview/60fps/NV60_ref_Nova.png` (din `hd_m5_4`, cadrul 0)
Atacul vechi (`at16_m5_4`) e ok → planșe noi doar RUN + SKILL (+ efectul pe negru după #NV3). Skill-ul vechi: îngenunchează, trage în sus, `ck:5 pk:[5,6,7]`; ploaia de săgeți (`fxs_m5_4` / `ult_m5_4`) cade pe monștri și rămâne cum e. La integrare: cast = 1-10, eliberarea = 11.

### #NV1b – RUN cu ghid (atașate: 1 = eroina, 2 = `preview/60fps/NV1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_4/NV1b_run_16.png` (venit 1254×1254)
```
#NV1b – NOVA – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-gold-silver colors with small electric-blue accents – exactly like the first attached image.

Image 1 = the character. Do NOT redesign her: Same young huntress, dark navy-blue hair in one long thick braid with a gold star clip, orange-red goggles on her forehead, red war-paint mark on her cheek, gear earring, red scarf, silver-gold chest armor with a big wheel-rim shoulder pad on the left shoulder, red mechanic suit, chain belt with a gold gear buckle and a hanging wrench, silver-gold arm guards and knee guards, red-gold boots, long red cape with a gold gear pattern, an exhaust-pipe quiver on her back full of spark-plug arrows with small blue electric tips, a big gold-and-black mechanical compound bow with pulley wheels and red springs, same chibi proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, the bow held low in her front hand, pointing forward-down.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the cape.
- The free arm swings opposite to the legs; the braid and the cape flow back and bounce a little with each step. Body bobs a little.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop). The arrows stay in the quiver.

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, cape, braid and the whole bow inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no sparks, no glow
```

### #NV3 – SKILL CAST (STARFIRE RAIN, eliberarea cadrul 11) – 1024x1024 ✅ `img/sheets/a60/m5_4/NV3_skill_16.png`
```
#NV3 – NOVA – SKILL CAST (STARFIRE RAIN), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-gold-silver colors with small electric-blue accents – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign her: Same young huntress, dark navy-blue hair in one long thick braid with a gold star clip, orange-red goggles on her forehead, red war-paint mark on her cheek, gear earring, red scarf, silver-gold chest armor with a big wheel-rim shoulder pad on the left shoulder, red mechanic suit, chain belt with a gold gear buckle and a hanging wrench, silver-gold arm guards and knee guards, red-gold boots, long red cape with a gold gear pattern, an exhaust-pipe quiver on her back full of spark-plug arrows with small blue electric tips, a big gold-and-black mechanical compound bow with pulley wheels and red springs, same chibi proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: she drops to one knee and shoots her arrows straight up into the sky (they will fall as a rain of arrows on the enemies), facing RIGHT, side view.
Frames:
1-2: ready stance (same as the reference pose)
3-4: she pulls THREE spark-plug arrows from the quiver on her back
5-6: she drops down onto one knee, raises the bow and nocks the arrows, the bow tilted up to the sky
7-9: she slowly draws the string far back to her cheek, aiming high up (about 60 degrees up), body tense, the cape lifts a little
10: still at full draw – the tightest moment, eyes narrowed
11: RELEASE – the arrows have just left the bow (they are already out of the cell), the string snaps forward, the bow recoils, the braid and cape whip back
12-13: she holds the follow-through pose for a moment, still on one knee, looking up at the sky
14-15: she stands up smoothly and lowers the bow
16: back to the stance of frame 1
Small change from one frame to the next (except 10 → 11, the release).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, cape, braid and the whole bow inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO light, no electric aura, no sparks, no arrow trail, no glow (the effect is a separate sheet); the small blue tips of the arrows stay small
```

### #NV4 – efectul skill-ului (încărcarea electrică a arcului + dâra care pleacă în sus) pe negru (atașate: 1 = `preview/60fps/NV4_ref1_spark_style.png` = rândul skill vechi din `sp_m5_4` cadrele 3-6, 2 = `preview/60fps/NV4_ref2_position_guide.png` din #NV3 cu `fx_position_guide.py`) – 1024x1024 ✅ `img/sheets/a60/m5_4/NV4_skill_spark_16.png` (`fx_align.py` → `tk60_compare.py … /tmp/nvfx 1.0`)
```
#NV4 – NOVA – SKILL STARFIRE CHARGE EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game electric effect, bright electric-blue and cyan lightning with white-hot cores, soft blue glow, small star-shaped sparks – exactly like the blue electricity in the first attached image.

Image 1 = EFFECT STYLE: copy only the electric look (blue lightning crackling around the bow and the arrows, the bright cyan streak shooting up from the bow, the small blue sparks and star sparkles). Do NOT draw the character, the bow or the arrows.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Nova and her bow are in that frame. Draw the effect AROUND that shape and around the bow, in the same cell and at the same scale. Inside the gray shape leave it BLACK (she is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – 2 or 3 tiny blue sparks near the quiver
3-4: small blue sparks crackle around her raised hand where she pulls the arrows
5-6: small lightning starts to crackle around the arrow tips and along the bow
7-9: the electricity grows: lightning runs along the whole bow and the arrows, a blue glow builds up around the arrow tips, sparks fly around the bow
10: the strongest charge – a bright blue glow ball around the arrow tips, thick lightning all over the bow
11: RELEASE – a bright cyan-white energy streak shoots from the bow UP and to the right, out of the top of the cell, with a small blue burst flash at the bow
12-13: the streak fades and thins out upward, small blue sparks and star sparkles fall slowly around the bow
14-15: only a few sparks left, fading
16: almost nothing – 1 or 2 tiny sparks

Rules for every cell:
- the effect stays inside its own cell (only the streak in frame 11 may touch the top edge), nothing else cut off
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only electricity, light and sparks – no character, no bow, no arrows, no objects, no ground
```

### #TW2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/TW2_ref_Tow_King_skill.png`
```
#TW2 – TOW KING – SKILL (CHAIN WHIRL SLAM), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: huge four-legged tow-truck beast, angry glowing orange headlight eyes under a steel visor, three yellow-orange roof beacon lights, chrome grille teeth with a yellow-and-black hazard-stripe bumper as the jaw, a red tow-crane arm on his back ending in a big steel tow hook, heavy golden chains across his body, chrome exhaust pipe with smoke, rusty armored legs with red and white plates and truck tires. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: he whips his glowing golden chains around his body, then slams the ground, facing LEFT, side view, like the old skill strip but smooth.
1-2: ready stance (same as the reference)
3-4: the beacons flash, the golden chains on his body start to glow and lift off his armor
5-8: the glowing chains whirl faster and faster in a ring around his body (a golden spinning ring of chain links with orange sparks), he braces his legs wide, the crane hook spins on its chain
9-10: he rears up a little on his hind legs, the chain ring tightens and blazes brightest
11: IMPACT – front legs and bumper jaw slam down to the ground, the golden chain ring smashes flat on the ground around him, a big burst of orange sparks, chain links and rock debris flying
12-13: sparks and dust fade, debris falls, the chains drop back onto his body
14-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, crane arm, hook, chains and effects inside the cell, nothing cut off
- effects only around his body and the ground near him, never covering his face
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #TW3 – INTRO – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/TW3_ref_Tow_King_intro.png`
```
#TW3 – TOW KING – INTRO (WAKE UP), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame intro, only as a guide for the motion). Do NOT redesign him: huge four-legged tow-truck beast, angry glowing orange headlight eyes under a steel visor, three yellow-orange roof beacon lights, chrome grille teeth with a yellow-and-black hazard-stripe bumper as the jaw, a red tow-crane arm on his back ending in a big steel tow hook, heavy golden chains across his body, chrome exhaust pipe with smoke, rusty armored legs with red and white plates and truck tires. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: the boss WAKES UP and shows off, facing LEFT, side view, like the old intro strip but smooth.
1-3: dormant – lying low on the ground like a parked wreck, legs folded under him, headlight eyes OFF, beacons OFF, crane arm folded down on his back, no smoke
4-5: waking – the beacons flicker on one by one, the headlight eyes light up orange, a first puff of smoke from the exhaust
6-9: he slowly pushes himself up on his four legs and stands tall, the crane arm rises up, dust at his feet
10-11: he swings the tow hook in a big circle over his back (a short orange motion arc behind the hook)
12-13: he stomps a front leg and roars with the bumper jaw open, sparks and dust bursting from the ground at his feet
14-16: he settles into the ready stance of the reference (frame 16 = exactly the reference pose)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, crane arm, hook and effects inside the cell, nothing cut off (the lying frames are lower, but still on the same baseline)
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #TW4 – ENRAGE – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/TW4_ref_Tow_King_enrage.png`
```
#TW4 – TOW KING – ENRAGE, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame enrage, only as a guide for the colors and effects). Do NOT redesign him: huge four-legged tow-truck beast, glowing headlight eyes under a steel visor, three roof beacon lights, chrome grille teeth with a yellow-and-black hazard-stripe bumper as the jaw, a red tow-crane arm on his back ending in a big steel tow hook, heavy chains across his body, chrome exhaust pipe with smoke, rusty armored legs with red and white plates and truck tires. Same proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom. Facing LEFT, side view.
PART 1 – frames 1-8: he gets ANGRY (plays once)
1: ready stance exactly like the reference (orange eyes and beacons, golden chains)
2-4: the beacons and headlight eyes turn bright RED, the chains on his body heat up glowing red-orange, red cracks of light spread over his armor, the exhaust smoke turns thick and white
5-6: he crouches low, legs tense, shaking with power
7: RAGE BURST – he rears up with the bumper jaw wide open, a big red-orange energy explosion around him, red flames on the ground, rocks flying
8: he lands back in a low aggressive stance, red glow all over the armor, glowing red chains, small red flames at his feet
PART 2 – frames 9-16: ENRAGED IDLE LOOP (repeats while he is enraged)
9-16: low aggressive stance like frame 8, breathing heavily (body goes slightly down and up once over the 8 frames), red beacons flashing, the glowing red chains sway, small red flames flicker at his feet, smoke puffs from the exhaust. Frame 16 flows smoothly back into frame 9 (seamless loop). Keep the body in the same place, only small movements.

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, crane arm, hook and effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## NITRO DRAGON (`ndragon`) – referințe `preview/60fps/ND*_ref_Nitro_Dragon_*.png`
| Planșă | Stare |
|---|---|
| #ND1 ATTACK (mușcătură, impact cadrul 9) | ✅ LIVE v16-483 |
| #ND2 SKILL (gura deschisă pe 5-6 = suflul laser desenat de joc; impact în pământ pe 11 = pound) | ✅ LIVE v16-483 |
| #ND3 INTRO (trezire, 16 = poza de referință) | ✅ LIVE v16-483 |
| #ND4 ENRAGE (1-8 o dată, 9-16 buclă) | ✅ LIVE v16-484 (a doua planșă) |

### #ND1 – ATTACK – 1024x1024 (4×4, celule 256×256)
```
#ND1 – NITRO DRAGON – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, shiny metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: four-legged mechanical race-car dragon, chrome silver head with curved horns and glowing blue eyes, blue nitro flame leaking from the jaws, two blue nitro tanks on his back, red bat wings with a checkered-flag pattern, red-and-white racing stripes and a wheel hub on his side, chrome segmented tail ending in a spike with a blue thruster flame, steel claws. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a fast lunging BITE, facing LEFT, side view, like the old attack strip but smooth.
1-2: ready stance (same as the reference)
3-6: anticipation (slow) – he pulls his head and neck back, crouches on his hind legs, wings half open, the blue nitro glow in his jaws grows
7-8: fast lunge – he springs forward, neck stretched out, jaws opening wide
9: IMPACT – jaws snap shut far to the LEFT at chest height, body stretched in the lunge, a bright blue-white swoosh arc in front of the jaws and a small burst of blue sparks, the tail sweeps behind him with a blue motion trail on the ground
10-12: follow-through – he stays stretched for a moment, sparks fade, wings flap once
13-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (only a small lunge forward in 7-12, then back)
- feet always on the same baseline at the bottom of each cell, full body, horns, wings, tail and effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #ND2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/ND2_ref_Nitro_Dragon_skill.png`
În joc: LASER = cadrele 1-6 (gura deschisă, jocul desenează suflul nitro lung); POUND = 1-11 până la lovitură, 12-16 după.
```
#ND2 – NITRO DRAGON – SKILL (NITRO BLAST), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, shiny metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide). Do NOT redesign him: four-legged mechanical race-car dragon, chrome silver head with curved horns and glowing blue eyes, blue nitro flame leaking from the jaws, two blue nitro tanks on his back, red bat wings with a checkered-flag pattern, red-and-white racing stripes and a wheel hub on his side, chrome segmented tail ending in a spike with a blue thruster flame, steel claws. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: nitro power-up, then a blue nitro blast into the ground, facing LEFT, side view.
1-2: ready stance (same as the reference)
3-4: the two nitro tanks on his back glow bright blue, blue energy lines run up his neck, wings spread
5-6: he aims his head forward to the LEFT and opens his jaws WIDE, a bright blue glow inside the mouth (NO long fire beam – only a small glow at the mouth)
7-10: he rears up on his hind legs, head high, wings wide open, the blue glow in the mouth grows into a ball of blue nitro fire
11: IMPACT – he slams his front claws down and blasts a short burst of blue-white nitro fire DOWN into the ground just in front of him: a big blue explosion with sparks and flying rocks on the ground
12-13: the blue fire and smoke fade, small blue flames on the ground
14-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, wings, tail and effects inside the cell, nothing cut off
- effects only around his head, body and the ground near him, never a long beam leaving the cell
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #ND3 – INTRO – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/ND3_ref_Nitro_Dragon_intro.png`
```
#ND3 – NITRO DRAGON – INTRO (WAKE UP), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, shiny metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame intro, only as a guide for the motion). Do NOT redesign him: four-legged mechanical race-car dragon, chrome silver head with curved horns and glowing blue eyes, blue nitro flame leaking from the jaws, two blue nitro tanks on his back, red bat wings with a checkered-flag pattern, red-and-white racing stripes and a wheel hub on his side, chrome segmented tail ending in a spike with a blue thruster flame, steel claws. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: the boss WAKES UP and shows off, facing LEFT, side view, like the old intro strip but smooth.
1-3: dormant – curled up low on the ground, wings folded tight over his body, head tucked down, eyes OFF, no nitro flames
4-5: waking – the nitro tanks flicker on with blue light, small blue flames puff from the exhaust vents, the eyes light up blue
6-9: he lifts his head, rises on his four legs and slowly unfolds his wings, the tail thruster ignites with a blue flame
10-11: he spreads his wings wide and stretches his neck up high
12-13: he ROARS to the LEFT with the jaws wide open, a short burst of blue nitro flame and sparks from the mouth (short, close to the mouth)
14-16: he settles into the ready stance of the reference (frame 16 = exactly the reference pose)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, wings, tail and effects inside the cell, nothing cut off (the curled-up frames are lower, but still on the same baseline)
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #ND4 – ENRAGE – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/ND4_ref_Nitro_Dragon_enrage.png`
```
#ND4 – NITRO DRAGON – ENRAGE, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, shiny metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame enrage, only as a guide for the colors and effects). Do NOT redesign him: four-legged mechanical race-car dragon, chrome head with curved horns, two nitro tanks on his back, red bat wings with a checkered-flag pattern, red-and-white racing stripes and a wheel hub on his side, chrome segmented tail ending in a spike with a thruster flame, steel claws. Same proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom. Facing LEFT, side view.
PART 1 – frames 1-8: he gets ANGRY (plays once)
1: ready stance exactly like the reference (blue eyes, blue nitro flames)
2-4: his nitro flames turn from blue to hot RED-ORANGE, the nitro tanks glow orange, his chrome armor heats up with red-orange glowing cracks, the eyes turn red, white steam bursts from the vents
5-6: he crouches low and pulls his wings in, shaking with power
7: RAGE BURST – he rears up and spreads his wings wide, a big swirling burst of red, orange and purple nitro fire all around him, rocks flying from the ground
8: he lands back in a low aggressive stance, wings half open, red-orange flames from the mouth, a purple flame from the tail thruster, small red lightning around him
PART 2 – frames 9-16: ENRAGED IDLE LOOP (repeats while he is enraged)
9-16: low aggressive stance like frame 8, breathing heavily (body goes slightly down and up once over the 8 frames), wings pulse slightly, red-orange flames flicker at his mouth and nitro tanks, purple flame from the tail thruster, small red lightning sparks move over his body. Frame 16 flows smoothly back into frame 9 (seamless loop). Keep the body in the same place, only small movements.

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, wings, tail and effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

---
## VEGA, THE RAILGUN ACE (m5_5) – referință `preview/60fps/VG60_ref_Vega.png` (din `hd_m5_5`, cadrul 0)
Atacul vechi (`at16_m5_5`) e ok → planșe noi doar RUN + SKILL (+ efectul pe negru după #VG3). Skill-ul vechi: drona marchează, trage raza, `ck:5 pk:[5,6,7]`. La integrare: tragerea = cadrul 11.

### #VG1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/VG1b_run_pose_guide.png`) – 1024x1024 ⏳ trimis 6 dec
```
#VG1b – VEGA – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-gold colors with glowing cyan accents – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same young gunner, spiky silver-white hair, glowing cyan visor over his eyes, confident smile, long red racing coat with gold trim and a black-and-white checkered racing-flag pattern at the bottom, silver shoulder armor, dark shirt, brown belts with a big wrench on the hip, dark pants, gold knee armor, red-gold boots with small gold wheels at the heels, fingerless gloves, a HUGE gold-red-black RAILGUN with glowing cyan coils and a lamp on top, and his small bronze mechanical HAWK DRONE with glowing cyan eyes, same chibi-heroic proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, the railgun held on his shoulder pointing back-up (like the reference), the free arm swinging. The hawk drone flies just above and behind his head in every frame, wings flapping, same size.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the coat.
- The coat tails flow back and bounce a little with each step, the hair bounces a little. Body bobs a little.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the coat, the whole railgun and the hawk drone inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no sparks, no glow
```

### #VG1c – RUN cu ghid, varianta 2 (Marius: la #VG1b „apar tot 3 mâini” → arma ținută cu AMBELE mâini în fața pieptului, brațele nu se mai balansează) – atașate la fel: 1 = eroul, 2 = `preview/60fps/VG1b_run_pose_guide.png` – 1024x1024 ✅ `img/sheets/a60/m5_5/VG1c_run_16.png`
```
#VG1c – VEGA – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-gold colors with glowing cyan accents – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same young gunner, spiky silver-white hair, glowing cyan visor over his eyes, confident smile, long red racing coat with gold trim and a black-and-white checkered racing-flag pattern at the bottom, silver shoulder armor, dark shirt, brown belts with a big wrench on the hip, dark pants, gold knee armor, red-gold boots with small gold wheels at the heels, fingerless gloves, a HUGE gold-red-black RAILGUN with glowing cyan coils and a lamp on top, and his small bronze mechanical HAWK DRONE with glowing cyan eyes, same chibi-heroic proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast RUN cycle IN PLACE (no forward travel), facing RIGHT, side view. The hawk drone flies just above and behind his head in every frame, wings flapping, same size.
ARMS – VERY IMPORTANT: he has exactly TWO arms and TWO hands, never three. BOTH hands hold the railgun in front of his chest, diagonal (muzzle pointing forward-up, back end down near his hip), like a soldier running with a heavy rifle: the near hand grips the front handle, the far hand grips the back grip (only partly visible behind the gun). The arms do NOT swing and NO hand ever rests on his shoulder or hangs free. The arms and the gun stay in the same pose in every frame, only bobbing a little with the body.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the coat.
- The coat tails flow back and bounce a little with each step, the hair bounces a little. Body bobs a little.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the coat, the whole railgun and the hawk drone inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no sparks, no glow
- check every frame: exactly 2 arms and 2 hands, both on the railgun
```

### #VG3 – SKILL CAST (OVERDRIVE RAILSHOT, tragerea cadrul 11) – 1024x1024 ✅ `img/sheets/a60/m5_5/VG3_skill_16.png`
```
#VG3 – VEGA – SKILL CAST (OVERDRIVE RAILSHOT), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-gold colors with glowing cyan accents – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same young gunner, spiky silver-white hair, glowing cyan visor over his eyes, confident smile, long red racing coat with gold trim and a black-and-white checkered racing-flag pattern at the bottom, silver shoulder armor, dark shirt, brown belts with a big wrench on the hip, dark pants, gold knee armor, red-gold boots with small gold wheels at the heels, fingerless gloves, a HUGE gold-red-black RAILGUN with glowing cyan coils and a lamp on top, and his small bronze mechanical HAWK DRONE with glowing cyan eyes, same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: his hawk drone marks the target, then he braces and fires one giant railgun shot straight forward, facing RIGHT, side view.
Frames:
1-2: ready stance (same as the reference pose), the drone above his shoulder
3-4: he points forward with his free hand, the drone flies forward to the right edge of the cell (marking the enemy)
5-6: the drone flies back above his head; he swings the railgun down from his shoulder into both hands
7-8: he drops into a wide low stance, one knee bent, the railgun held horizontal at hip height pointing straight forward (to the right)
9-10: he aims and braces, body leaning forward, coat pulled back, teeth clenched – the tightest moment
11: FIRE – strong RECOIL: the railgun kicks up a little, his body is pushed back, the coat and hair whip back (no beam drawn)
12-13: he holds the recoil pose for a moment, steadying the gun
14-15: he stands up and swings the railgun back onto his shoulder
16: back to the stance of frame 1
Small change from one frame to the next (except 10 → 11, the shot).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the coat, the whole railgun and the hawk drone inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO beam, no light, no electric aura, no sparks, no smoke, no glow (the effect is a separate sheet); the cyan coils keep their normal small glow
```

### #VG4 – efectul skill-ului (ținta dronei, încărcarea, flacăra de la țeavă) pe negru (atașate: 1 = `preview/60fps/VG4_ref1_beam_style.png` = rândul skill vechi din `sp_m5_5` cadrele 3-6, 2 = `preview/60fps/VG4_ref2_position_guide.png` din #VG3) – 1024x1024 ✅ `img/sheets/a60/m5_5/VG4_skill_beam_16.png`
```
#VG4 – VEGA – SKILL RAILGUN CHARGE + MUZZLE BLAST EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game energy effect, bright cyan and electric-blue lightning with white-hot cores, soft cyan glow, a little gray smoke – exactly like the effect in the first attached image.

Image 1 = EFFECT STYLE: copy only the effect look (small cyan lightning crackling around the railgun and his body while it charges, the glowing energy rings at the muzzle, the bright cyan-white muzzle blast, the thin smoke after the shot). Do NOT draw the character, the railgun or the drone.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Vega, his railgun and his drone are in that frame. Draw the effect AROUND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – 1 or 2 tiny cyan sparks
3-4: a small cyan target ring (crosshair circle) appears in front of the drone at the right side of the cell, glowing softly
5-6: the target ring fades; a few small cyan sparks around the railgun as he lowers it
7-8: small lightning starts to crackle along the railgun barrel
9-10: strong charge: cyan lightning all around the railgun and around his body, 2 glowing energy rings around the muzzle, a bright glow ball growing at the muzzle tip
11: FIRE – a huge bright cyan-white muzzle blast at the tip of the railgun and the start of a thick straight beam going to the RIGHT edge of the cell (it continues outside), sparks flying
12-13: the beam thins and fades, the muzzle rings expand and fade, small sparks fall
14-15: only thin gray-blue smoke rising from the muzzle and a few sparks
16: almost nothing – a tiny wisp of smoke

Rules for every cell:
- the effect stays inside its own cell (only the beam in frame 11 may touch the right edge), nothing else cut off
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only energy, lightning, light, sparks and smoke – no character, no gun, no drone, no objects, no ground
```

---
## DOC VOLTA, THE PIT MEDIC (m5_7) – referință `preview/60fps/DV60_ref_Doc_Volta.png` (din `hd_m5_7`, cadrul 0)
Atacul vechi (`at16_m5_7`) e ok → planșe noi doar RUN + SKILL (+ efectul pe negru după #DV3). Skill-ul vechi: ridică arma, trage în sus, crucea verde, inel de vindecare. Arma ținută cu ambele mâini la RUN (lecția de la Vega: brațul liber → 3 mâini).

### #DV1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/DV1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_7/DV1b_run_16.png`
```
#DV1b – DOC VOLTA – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-white-gold colors with glowing green accents – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same young pit medic, spiky teal-and-white hair, big gold goggles with green lenses on his forehead, a small round medic badge with a red cross on the goggle strap, cheerful grin, white-and-red medic armor with a glowing green cross on the chest and gold shoulder pad, red-and-white checkered cape, green potion vials on his belt, gold knee guards with red crosses, red-gold boots, black-red gloves, a big gold DEFIBRILLATOR GUN with two green battery packs and red cables, and his small round white MEDIC DRONE with two propellers and a glowing green cross, same chibi-heroic proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast RUN cycle IN PLACE (no forward travel), facing RIGHT, side view. The medic drone flies just above and behind his head in every frame, propellers spinning, same size.
ARMS – VERY IMPORTANT: he has exactly TWO arms and TWO hands, never three. BOTH hands hold the defibrillator gun in front of his body (like the reference), pointing forward: the near hand on the front grip, the far hand on the back grip. The arms do NOT swing and no hand hangs free. The arms and the gun stay in the same pose in every frame, only bobbing a little with the body.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the cape.
- The cape flows back and bounces a little with each step, the hair bounces a little. Body bobs a little.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the cape, the whole gun and the medic drone inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no sparks, no glow (the gun keeps only its normal small green glow)
- check every frame: exactly 2 arms and 2 hands, both on the gun
```

### #DV3 – SKILL CAST (PIT STOP, tragerea în sus cadrul 11) – 1024x1024 ✅ `img/sheets/a60/m5_7/DV3_skill_16.png`
```
#DV3 – DOC VOLTA – SKILL CAST (PIT STOP), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, red-white-gold colors with glowing green accents – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same young pit medic, spiky teal-and-white hair, big gold goggles with green lenses on his forehead, a small round medic badge with a red cross on the goggle strap, cheerful grin, white-and-red medic armor with a glowing green cross on the chest and gold shoulder pad, red-and-white checkered cape, green potion vials on his belt, gold knee guards with red crosses, red-gold boots, black-red gloves, a big gold DEFIBRILLATOR GUN with two green battery packs and red cables, and his small round white MEDIC DRONE with two propellers and a glowing green cross, same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: he charges his defibrillator gun and fires one big healing shot straight UP into the sky for his team, facing RIGHT, side view. He has exactly TWO arms and TWO hands in every frame.
Frames:
1-2: ready stance (same as the reference pose), the drone above his shoulder
3-4: he plants his feet wide and pulls the gun close to his chest, the drone comes down next to his head
5-7: he swings the gun up until it points straight UP to the sky, both hands on it, knees bent, looking up
8-10: he braces and charges it, body tense, teeth clenched, cape lifting a little – frame 10 is the tightest moment
11: FIRE – strong recoil: the gun kicks, his knees bend more, the cape and hair whip down (no beam drawn); the drone does a happy spin
12-13: he holds the pose looking up, big confident grin
14-15: he lowers the gun back in front of him
16: back to the stance of frame 1
Small change from one frame to the next (except 10 → 11, the shot).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the cape, the whole gun and the medic drone inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO beam, no light, no green aura, no sparks, no crosses, no glow (the effect is a separate sheet); the gun keeps only its normal small green glow
```

### #DV4 – efectul skill-ului (încărcarea, raza verde în sus, crucea, inelul) pe negru (atașate: 1 = `preview/60fps/DV4_ref1_heal_style.png` = rândul skill vechi din `sp_m5_7` cadrele 3-6, 2 = `preview/60fps/DV4_ref2_position_guide.png` din #DV3) – 1024x1024 ✅ `img/sheets/a60/m5_7/DV4_skill_heal_16.png`
```
#DV4 – DOC VOLTA – SKILL PIT STOP HEALING EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game healing effect, bright emerald-green and mint lightning with white-hot cores, soft green glow, small white plus-sign sparkles – exactly like the effect in the first attached image.

Image 1 = EFFECT STYLE: copy only the effect look (green-white lightning crackling around the gun, the bright beam shooting straight up, the big glowing white-green cross, the healing ring on the ground with small plus sparkles). Do NOT draw the character, the gun or the drone.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Doc Volta, his gun and his drone are in that frame. Draw the effect AROUND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – 1 or 2 tiny green sparks near the drone
3-4: a few small green sparks around the gun
5-7: small green lightning starts to crackle along the gun while it points up
8-10: strong charge: green-white lightning all around the gun and his arms, a bright glow ball growing at the top of the gun – frame 10 is the brightest charge
11: FIRE – a thick bright green-white beam shoots STRAIGHT UP from the top of the gun out of the top of the cell, with a small burst flash at the gun tip
12-13: the beam thins and fades; a big glowing white-green CROSS (plus sign) appears high above his head; a glowing green healing ring appears on the ground around his feet with small plus sparkles rising
14-15: the cross and the ring fade out slowly, plus sparkles keep rising
16: almost nothing – 2 or 3 tiny plus sparkles

Rules for every cell:
- the effect stays inside its own cell (only the beam in frame 11 may touch the top edge), nothing else cut off
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only light, lightning, the glowing cross, the ring and sparkles – no character, no gun, no drone, no objects, no ground
```
## ANVIL, THE CRASH TESTER (m5_9) – referință `preview/60fps/AV60_ref_Anvil.png` (din `hd_m5_9`, cadrul 0)
Atacul vechi (`at16_m5_9`) e ok → planșe noi doar RUN + SKILL (+ efectul pe negru după #AV3). Skill-ul vechi (AIRBAG SLAM, rândul 4 din `sp_m5_9`): ridică ușa-scut deasupra capului, sare, o trântește în pământ, airbagul explodează, unda de șoc. Ușa-scut ținută mereu în mâna din față (mâna din spate = pumn liber) – exact 2 mâini.

### #AV1b – RUN cu ghid (atașate: 1 = eroul, 2 = `preview/60fps/AV1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_9/AV1b_run_16.png` (venit 1254×1254)
```
#AV1b – ANVIL – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, yellow-black crash-test colors with orange glowing accents – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same bulky crash-test dummy tank, round yellow head with the black-and-yellow crash-test target symbol on top, silver headphone-like ear discs with the same symbol, glowing orange eyes, confident grin, black-and-yellow checkered armor, big TIRE shoulder pads with gold rims, a glowing orange crash-test target on the chest, brown belts, torn red cape, heavy dark boots, and his big CAR-DOOR SHIELD (cracked window on top, two glowing orange headlights, crash-test target, checkered stripe, white airbag bulging from its side), same chibi-heroic proportions in every frame.
Image 2 = POSE GUIDE for the LEGS ONLY, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Ignore the stick figure's arms. Do not copy its colors or shapes – draw the real character.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: heavy, powerful RUN cycle IN PLACE (no forward travel), facing RIGHT, side view, body leaning forward a little like a charging tank.
ARMS – VERY IMPORTANT: he has exactly TWO arms and TWO hands, never three. The NEAR arm holds the car-door shield in front of his body (like the reference), the shield stays at the same height and only bobs a little with the body. The FAR arm is a fist that swings a little back and forth behind the body, opposite to the near leg.
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite. They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the shield or the cape.
- The cape flows back and bounces with each heavy step. The body bobs down when a foot lands.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the cape and the whole shield inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no sparks, no glow (the shield keeps only its normal orange headlights)
- check every frame: exactly 2 arms and 2 hands
```

### #AV3 – SKILL CAST (AIRBAG SLAM, lovitura în pământ cadrul 11) – 1024x1024 ✅ `img/sheets/a60/m5_9/AV3_skill_16.png` (trântirea 11, airbagul 11-13) (atașată: `preview/60fps/AV60_ref_Anvil.png`)
```
#AV3 – ANVIL – SKILL CAST (AIRBAG SLAM), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, yellow-black crash-test colors with orange glowing accents – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same bulky crash-test dummy tank, round yellow head with the black-and-yellow crash-test target symbol on top, silver headphone-like ear discs with the same symbol, glowing orange eyes, confident grin, black-and-yellow checkered armor, big TIRE shoulder pads with gold rims, a glowing orange crash-test target on the chest, brown belts, torn red cape, heavy dark boots, and his big CAR-DOOR SHIELD (cracked window on top, two glowing orange headlights, crash-test target, checkered stripe, white airbag folded at its side), same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: he jumps and slams his car-door shield into the ground, facing RIGHT, side view. He has exactly TWO arms and TWO hands in every frame.
Frames:
1-2: ready stance (same as the reference pose), shield in front
3-4: he crouches low, knees bent, gripping the shield with BOTH hands
5-6: he lifts the shield high above his head with both hands, still crouched, ready to jump
7-8: he jumps UP (feet off the ground, small jump), shield raised high above his head, cape flying up
9-10: he comes down fast, swinging the shield down in front of him – frame 10 is just before the impact, shield almost touching the ground
11: SLAM – the bottom edge of the shield hits the ground in front of him, knees bent deep, body low, cape and arms whip down; the white AIRBAG bursts out of the shield, big and round (only the airbag, no light)
12-13: he holds the low pose behind the shield, the big airbag still puffed out, his head up with a tough grin
14-15: the airbag deflates and folds back into the shield, he stands up slowly
16: back to the stance of frame 1
Small change from one frame to the next (except 10 → 11, the slam).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell (only frames 7-9 are off the ground), full body, the cape, the whole shield and the airbag inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO shockwave, no dust, no cracks in the ground, no sparks, no light, no glow (the effect is a separate sheet); the shield keeps only its normal orange headlights
```

### #AV4 – efectul skill-ului (impactul + inelul de șoc cu dungi crash-test) pe negru (atașate: 1 = `preview/60fps/AV4_ref1_slam_style.png` = `img/sheets/anvil/m5_9_fx.webp` pe negru, 2 = `preview/60fps/AV4_ref2_position_guide.png` din #AV3) – 1024x1024 ✅ `img/sheets/a60/m5_9/AV4_skill_slam_16.png`
```
#AV4 – ANVIL – SKILL AIRBAG SLAM SHOCKWAVE EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game impact effect, bright golden-yellow and orange energy with white-hot cores, a shockwave ring on the ground with black-and-yellow crash-test hazard stripes, cracked ground glowing orange, small rocks flying, warm beige dust puffs – exactly like the effect in the first attached image.

Image 1 = EFFECT STYLE: copy only the effect look (the yellow-orange burst, the hazard-striped shockwave ring, the glowing cracks, rocks and dust). Do NOT draw any character or shield.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Anvil and his shield are in that frame. Draw the effect AROUND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
The impact point is ON THE GROUND right under the bottom edge of the shield (the front-right part of the gray shape in frames 10-13).
Effect, frame by frame (smooth change from one frame to the next):
1-6: nothing at all (pure black)
7: a small puff of beige dust on the ground where he jumped from
8-9: the dust puff fades away
10: a few small yellow sparks just under the shield, almost touching the ground
11: SLAM – a big bright yellow-white burst at the impact point with sharp yellow rays, the ground cracks glow orange, a small hazard-striped shockwave ring starts on the ground around the impact, rocks start flying up
12-13: the hazard-striped shockwave ring grows WIDE and flat on the ground (wider than the cell center, but still inside the cell), big dust puffs on its edge, rocks flying, golden sparks
14-15: the ring fades and gets thinner, the dust drifts and fades, only a few rocks falling
16: almost nothing – faint glowing cracks on the ground

Rules for every cell:
- the effect stays inside its own cell, nothing cut off
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only light, the ring, cracks, rocks, dust and sparks – no character, no shield, no airbag, no objects
```


## SHADE, THE GHOST RIDER (m5_8) – referință `preview/60fps/SH60_ref_Shade.png` (din `img/sheets/shade/m5_8_idle.webp`, cadrul 0)
RUN-ul vechi e ok → planșe noi ATTACK + SKILL (+ efectul pe negru după #SH3). Atacul = 3 lovituri rapide cu cele două chei franceze (kit-ul lui), ultima în X pe cadrul 9. Skill-ul vechi (EXHAUST PHANTOM): încrucișează cheile, dispare în fum negru-roșu.

### #SH1b – RUN cu ghid (atașate: 1 = `preview/60fps/SH60_ref_Shade.png`, 2 = `preview/60fps/SH1b_run_pose_guide.png`) – 1024x1024 ✅ `img/sheets/a60/m5_8/SH1b_run_16.png` (LIVE v16-502)
Marius (7 dec, după v16-501): „Shade parcă alunecă când umblă”. Cauza: RUN-ul vechi (`m5_8_run.webp` 4×2) = același pas de 4 cadre desenat de 2 ori, piciorul din față nu se schimbă niciodată → pare că alunecă. Planșă nouă cu ghid de picioare, ca la ceilalți.
```
#SH1b – SHADE – RUN (loop), 16 frames, LEGS FROM THE POSE GUIDE – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, black-and-red colors with glowing red accents – exactly like the first attached image.

Image 1 = the character. Do NOT redesign him: same stealthy biker assassin, black full-face motorcycle helmet with red stripes on top and a glowing red visor, silver side plates, torn black-and-red scarf/cape flowing back, black armored suit with red lines, silver wrench emblem on the shoulder pad, brown cross belts, red vials on the belt, gray knee pads, black-red boots, and TWO big silver WRENCHES with red edges, one in each hand, same chibi-heroic proportions in every frame.
Image 2 = POSE GUIDE for the legs, frame by frame (blue = near leg, dark gray = far leg). Copy the leg position of each numbered cell EXACTLY, in the same order. Do not copy its colors or shapes – draw the real character. Ignore the yellow stick in the guide.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: fast, low ninja SPRINT cycle IN PLACE (no forward travel), facing RIGHT, side view, body leaning forward, both arms swept back holding the two wrenches low behind him (like the attached image).
- The legs ALTERNATE: in frame 1 the near leg is forward and the far leg back; in frame 9 it is the opposite (far leg forward, near leg back). They pass each other in frames 5 and 13.
- The FAR leg must be CLEARLY VISIBLE in EVERY frame: slightly darker (in shadow), behind the near leg, never hidden behind the near leg or the cape.
- Body bobs a little: lowest when a foot lands, highest when the legs pass each other. Cape and scarf flutter back with each step.
- Every frame is a different pose: no two frames are the same. Frame 16 flows smoothly into frame 1 (seamless loop).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point (the body does NOT travel across the cell)
- the foot on the ground always touches the same baseline at the bottom of each cell, full body, cape and both wrenches inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- no dust, no smoke, no glow, no effects; the visor keeps only its normal red glow
- check every frame: exactly 2 arms and 2 hands, one wrench in each hand
```

### #SH2 – ATTACK (3 lovituri, X-ul final cadrul 9) – 1024x1024 ✅ `img/sheets/a60/m5_8/SH2_attack_16.png`
```
#SH2 – SHADE – BASIC ATTACK (3 quick strikes), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, black-and-red colors with glowing red accents – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same stealthy biker assassin, black full-face motorcycle helmet with red stripes on top and a glowing red visor, silver side plates, torn black-and-red scarf/cape flowing back, black armored suit with red lines, silver wrench emblem on the shoulder pad, brown cross belts, red vials on the belt, gray knee pads, black-red boots, and TWO big silver WRENCHES with red edges, one in each hand, same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: lightning-fast assassin combo IN PLACE (no forward travel) – three quick wrench strikes, facing RIGHT, side view. He has exactly TWO arms and TWO hands in every frame, each hand holds one wrench.
Frames:
1-2: low ready stance (same as the reference), wrenches pointing back
3-4: he crouches lower and pulls the near wrench back, body coiled
5: STRIKE 1 – fast horizontal slash forward with the NEAR wrench, arm fully extended to the right
6: quick recoil, the far wrench comes up
7: STRIKE 2 – fast upward slash with the FAR wrench, body twisting
8: both wrenches pulled back high, crossed behind his head – tight moment before the finisher
9: STRIKE 3 (FINISHER) – both wrenches slash down and forward together making an X shape in front of him, lunge pose, knees bent deep, cape whips forward
10-11: he holds the low lunge, wrenches crossed low in front
12-14: he springs back and lowers the wrenches, cape settling
15-16: back to the low ready stance of frame 1
Small change from one frame to the next (except the three strikes 4→5, 6→7, 8→9, which are fast).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the cape and both wrenches inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO slash trails, no red arcs, no sparks, no smoke, no glow (the effects are added by the game); the visor keeps only its normal red glow
- check every frame: exactly 2 arms and 2 hands, one wrench in each hand
```

### #SH3 – SKILL CAST (EXHAUST PHANTOM, X-ul roșu cadrul 11) – 1024x1024 ✅ `img/sheets/a60/m5_8/SH3_skill_16.png` (atașată: `preview/60fps/SH60_ref_Shade.png`)
Fumul negru și X-ul roșu vin pe planșa de efect #SH4 – pe #SH3 doar eroul (cruce de chei, ghemuit în fum, saltul, lovitura în X pe 11).
```
#SH3 – SHADE – SKILL CAST (EXHAUST PHANTOM), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, black-and-red colors with glowing red accents – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same stealthy biker assassin, black full-face motorcycle helmet with red stripes on top and a glowing red visor, silver side plates, torn black-and-red scarf/cape flowing back, black armored suit with red lines, silver wrench emblem on the shoulder pad, brown cross belts, red vials on the belt, gray knee pads, black-red boots, and TWO big silver WRENCHES with red edges, one in each hand, same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a phantom assassin strike IN PLACE (no forward travel), facing RIGHT, side view. He has exactly TWO arms and TWO hands in every frame, one wrench in each hand.
Frames:
1-2: low ready stance (same as the reference)
3-5: he stands up a little and crosses both wrenches in front of his visor in an X, visor glowing stronger, cape rising
6-8: he sinks into a very low crouch, almost kneeling, wrenches still crossed, head down, cape wrapping around him – frame 8 is the lowest, tightest pose
9-10: he springs up and forward in a short jump, spinning, wrenches pulled back wide behind him, cape flying
11: STRIKE – he lands in a deep lunge and slashes BOTH wrenches down and forward crossing in a big X in front of him, cape and scarf whip forward
12-13: he holds the lunge, wrenches crossed low, visor glowing
14-15: he rises and lowers the wrenches, cape settling
16: back to the low ready stance of frame 1
Small change from one frame to the next (except 10 → 11, the strike).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell (only frames 9-10 are off the ground), full body, the cape and both wrenches inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO smoke, no red X, no slash trails, no sparks, no glow (the effect is a separate sheet); the visor keeps only its normal red glow
- check every frame: exactly 2 arms and 2 hands, one wrench in each hand
```

### #SH4 – efectul skill-ului (fumul roșu-închis + X-ul roșu) pe negru (atașate: 1 = `preview/60fps/SH4_ref1_phantom_style.png` = `img/sheets/shade/m5_8_fx.webp` pe negru, 2 = `preview/60fps/SH4_ref2_position_guide.png` din #SH3) – 1024x1024 ✅ `img/sheets/a60/m5_8/SH4_skill_phantom_16.png`
Fumul NEGRU nu se vede pe fond negru (efectele pe negru se adaugă ca lumină) → cerut fum roșu-închis cu margini roșii aprinse.
```
#SH4 – SHADE – SKILL EXHAUST PHANTOM EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game effect, swirling exhaust smoke in deep crimson and dark red with bright glowing red edges, red embers, and a huge glowing red-white X slash with hot white cores – like the effect in the first attached image.
IMPORTANT: the smoke must be DARK RED / CRIMSON with glowing red edges, NOT black – it must be clearly visible on the black background.

Image 1 = EFFECT STYLE: copy only the effect look (the swirling smoke, the red embers, the big red X slash). Do NOT draw the character or the wrenches.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Shade is in that frame. Draw the effect AROUND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – 2 or 3 tiny red embers near his visor
3-5: a red glow spark where his wrenches cross in front of his visor, a few thin crimson smoke wisps start rising from the ground around his feet
6-8: thick crimson exhaust smoke swirls up from the ground and wraps around him, glowing red edges, red embers – frame 8 is the thickest smoke (around him, not over him)
9-10: he jumps out of the smoke: the smoke stays low on the ground and starts to break apart, a red motion streak behind him
11: STRIKE – a huge glowing red-white X slash in front of him (on the right side of the cell), sharp and bright, with a burst of red sparks
12-13: the X slash fades into red sparks and thin smoke trails
14-15: only a few crimson smoke wisps and embers drifting up, fading
16: almost nothing – 2 or 3 tiny embers

Rules for every cell:
- the effect stays inside its own cell, nothing cut off
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only smoke, light, the X slash, sparks and embers – no character, no wrenches, no objects
```


## RONIN, THE EXHAUST BLADE (m5_11) – referință `preview/60fps/RN60_ref_Ronin.png` (din `img/sheets/ronin/m5_11_idle.webp`, cadrul 0)
RUN-ul vechi e ok → planșe noi ATTACK + SKILL (+ efectul pe negru după #RN3). Arma = sabia curbă cu mâner de țeavă de eșapament, turbo la centură. Flacăra mică de pe lamă rămâne pe erou (ca idle/run vechi, la fel în toate cadrele); dâra loviturii, scânteile și fumul NU – dâra vine din cod (atac) sau din #RN4 (skill). Skill-ul REDLINE SLASH: ghemuit + turbo, o tăietură uriașă de foc pe cadrul 11.

### #RN2 – ATTACK (tăietură, impact cadrul 9) – 1024x1024 ✅ `img/sheets/a60/m5_11/RN2_attack_16.png` (venit 1254×1254) (atașată: `preview/60fps/RN60_ref_Ronin.png`)
```
#RN2 – RONIN – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, black-red-silver colors – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same samurai mechanic, spiky black hair in a high ponytail with a red tie, red headband with long red tails flowing back, small scar on the cheek, short black goatee, black-and-red samurai shoulder armor with silver trim, black outfit with red straps, a silver TURBOCHARGER on his belt, black-and-white checkered racing flag apron, torn red cloth, silver knee guard, black-red-silver boots, and ONE curved SWORD whose handle is a silver EXHAUST PIPE (blade edge glowing orange-hot with a small flame on it, same size in every frame), same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one powerful sword slash IN PLACE (no forward travel), facing RIGHT, side view. He has exactly TWO arms and TWO hands in every frame and holds the ONE sword with both hands on the exhaust-pipe handle.
Frames:
1-2: ready stance (same as the reference), sword low in front
3-5: he steps back a little and lifts the sword up and back over his right shoulder, body twisting, knees bending
6: wind-up at the top – sword high behind his head, body coiled, headband tails rising
7-8: he starts to swing, sword coming over the top
9: IMPACT – fast diagonal slash down and forward, both arms fully extended to the right, deep lunge, sword pointing forward-down
10-11: he holds the low lunge, sword low in front
12-14: he rises and pulls the sword back to the ready position, headband tails settling
15-16: back to the ready stance of frame 1
Small change from one frame to the next (except 8 → 9, the slash, which is fast).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the ponytail, headband tails and the whole sword inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO slash trails, no fire arcs, no smoke, no sparks, no dust (the effects are added by the game); only the small flame on the blade like the reference
- check every frame: exactly 2 arms and 2 hands, only ONE sword
```

### #RN3 – SKILL CAST (REDLINE SLASH, tăietura cadrul 11) – 1024x1024 ✅ `img/sheets/a60/m5_11/RN3_skill_16.png` (venit 1254×1254; 6-10 sabia trasă în spate, 11-12 tăietura în față) (atașată: `preview/60fps/RN60_ref_Ronin.png`)
Focul turbo-ului și tăietura uriașă de foc vin pe #RN4 – pe #RN3 doar eroul (ghemuit, turbo, tăietura pe 11).
```
#RN3 – RONIN – SKILL CAST (REDLINE SLASH), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, chibi-heroic proportions, bold dark outlines, rich cel shading, black-red-silver colors – exactly like the attached image.

Use the attached image as the exact character reference. Do NOT redesign him: same samurai mechanic, spiky black hair in a high ponytail with a red tie, red headband with long red tails flowing back, small scar on the cheek, short black goatee, black-and-red samurai shoulder armor with silver trim, black outfit with red straps, a silver TURBOCHARGER on his belt, black-and-white checkered racing flag apron, torn red cloth, silver knee guard, black-red-silver boots, and ONE curved SWORD whose handle is a silver EXHAUST PIPE (blade edge glowing orange-hot with a small flame on it, same size in every frame), same chibi-heroic proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one giant charged sword slash IN PLACE (no forward travel), facing RIGHT, side view. He has exactly TWO arms and TWO hands in every frame and holds the ONE sword with both hands on the exhaust-pipe handle.
Frames:
1-2: ready stance (same as the reference), sword low in front
3-5: he sinks into a deep low crouch and pulls the sword back along his hip, blade pointing behind him, like drawing a sword from a sheath, eyes fierce
6-8: he stays in the deep crouch and twists his body further back, coiling like a spring, headband tails rising – frame 8 is the tightest, most coiled pose
9-10: he explodes forward: body turning, sword starting to swing from behind him, front knee bending
11: STRIKE – one huge horizontal slash all the way to the right, both arms fully extended forward, very deep wide lunge, sword pointing forward, headband tails and red cloth whipping forward
12-13: he holds the deep lunge, sword extended forward
14-15: he rises and brings the sword back to the ready position, cloth settling
16: back to the ready stance of frame 1
Small change from one frame to the next (except 10 → 11, the strike, which is fast).

Rules for every cell:
- same camera, same scale, character centered on the same pivot point
- feet on the same baseline at the bottom of each cell, full body, the ponytail, headband tails and the whole sword inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- NO slash trails, no fire arcs, no smoke, no sparks, no dust, no glow on the turbo (the effect is a separate sheet); only the small flame on the blade like the reference
- check every frame: exactly 2 arms and 2 hands, only ONE sword
```
### #RN4 – efectul skill-ului (turbo + tăietura uriașă de foc) pe negru (atașate: 1 = `preview/60fps/RN4_ref1_fire_style.png` = `img/sheets/ronin/m5_11_fx.webp` pe negru, 2 = `preview/60fps/RN4_ref2_position_guide.png` din #RN3) – 1024x1024 ✅ `img/sheets/a60/m5_11/RN4_skill_fire_16.png`
Fumul gri nu se vede pe negru → fum roșu-portocaliu închis cu margini aprinse (ca la #SH4).
```
#RN4 – RONIN – SKILL REDLINE SLASH FIRE EFFECT, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 frames drawn side by side in one picture.
Style: glossy painted 2D mobile game effect, roaring orange-yellow fire with white-hot cores, red-orange glowing edges, flying embers and small dark rocks – like the fire in the first attached image.
IMPORTANT: any smoke must be DARK ORANGE-RED with glowing edges, NOT gray or black – it must be clearly visible on the black background.

Image 1 = EFFECT STYLE: copy only the fire look (the curved fire crescent, the flames, the embers). Do NOT draw any character or sword.
Image 2 = POSITION GUIDE: the gray shape in each numbered cell shows exactly where Ronin is in that frame. Draw the effect AROUND that shape, in the same cell and at the same scale. Inside the gray shape leave it BLACK (he is added later on top). Do NOT draw the gray shape and do NOT draw any person.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Effect, frame by frame (smooth change from one frame to the next):
1-2: almost nothing – 2 or 3 tiny orange sparks at his belt (the turbo)
3-5: a small orange-red glow spins at his belt (turbo revving), a few sparks and thin flame licks along the blade
6-8: the blade (on the LEFT, behind him) is wrapped in growing roaring flames, the turbo glow at his belt gets brighter, embers swirl around him – frame 8 is the strongest charge
9-10: a long trail of fire follows the blade as it swings from behind him, the flames stretch
11: STRIKE – one HUGE curved crescent of fire slashes horizontally to the RIGHT in front of him, from his hands to the right edge of the cell, white-hot core, big burst of embers and small rocks
12-13: the fire crescent breaks into flames and dark orange-red smoke, embers flying to the right
14-15: only a few flames and embers on the ground on the right side, fading
16: almost nothing – 2 or 3 tiny embers

Rules for every cell:
- the effect stays inside its own cell, nothing cut off
- plain flat pure BLACK background (#000000), identical in all cells, no grid lines, no text, no numbers
- only fire, light, smoke, embers and small rocks – no character, no sword, no objects
```

## DOZER BEHEMOTH (`bdozer`, boss capitol – `NBOSS`) – referințe `preview/60fps/DZ*_ref_Dozer_Behemoth_*.png` (`tools/boss_ref.py bdozer …`, sursa `img/sheets/mon2/bdozer.webp`)
Fără INTRO / ENRAGE separate (nu e în `MSPR.x`). `b:'titan'` → skill = POUND (rândul 3). Planșe: #DZ1 ATTACK, #DZ2 SKILL. Apoi la fel: FIRE ENGINE HYDRA (`bhydra`), COMPACTOR KRAKEN (`bkraken`), MIXER COLOSSUS (`bmixer`).
| Planșă | Stare |
|---|---|
| #DZ1 ATTACK (lama izbește solul, impact cadrul 9) | ✅ LIVE v16-504 |
| #DZ2 SKILL (GROUND SLAM, impact cadrul 11) | ✅ LIVE v16-504 |

### #DZ1 – ATTACK – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/DZ1_ref_Dozer_Behemoth_attack.png`
```
#DZ1 – DOZER BEHEMOTH – ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty yellow metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: huge four-legged bulldozer beast, rusty yellow armor plates, a big steel BULLDOZER BLADE as his jaw/face, three curved bone-white horns on the head, glowing orange eyes, a small driver cabin with glowing orange windows on his back, two black exhaust stacks puffing dark smoke, thick armored legs ending in TANK TRACKS. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one heavy BLADE RAM, IN PLACE, facing LEFT, side view, like the old attack strip but smooth.
1-2: standing (same as the reference), smoke puffing
3-6: anticipation (slow) – he leans back on his rear tracks, the front lifts a little, the blade rises, head pulled back, more black smoke from the stacks
7-8: fast lunge forward, front tracks slamming down, head and blade driving forward and down
9: IMPACT – the blade scrapes the ground at the front-LEFT, body stretched forward, a burst of orange sparks and dirt chunks in front of the blade
10-12: follow-through – he holds the low pose, sparks and dust settle
13-16: smooth return to standing (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (only a small lunge forward in 7-12, then back)
- the tracks always on the same ground line at the bottom of each cell, full body, horns, blade and smoke inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```
### #DZ2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/DZ2_ref_Dozer_Behemoth_skill.png`
```
#DZ2 – DOZER BEHEMOTH – SKILL (GROUND SLAM), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, rusty yellow metal – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: huge four-legged bulldozer beast, rusty yellow armor plates, a big steel BULLDOZER BLADE as his jaw/face, three curved bone-white horns on the head, glowing orange eyes, a small driver cabin with glowing orange windows on his back, two black exhaust stacks puffing dark smoke, thick armored legs ending in TANK TRACKS. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a huge charged GROUND SLAM, IN PLACE, facing LEFT, side view, like the old skill strip but smooth.
1-2: standing (same as the reference), smoke puffing
3-6: charge (slow) – the engine revs: thick black smoke blasts from both stacks, the cabin windows and the eyes glow brighter orange, small sparks around the tracks
7-8: he rears up high on his rear tracks, front tracks and blade lifted in the air, head up roaring – frame 8 is the highest point
9-10: he crashes down, the front coming down fast
11: IMPACT – the blade and front tracks smash into the ground at the front-LEFT, a big burst of orange sparks, flying rocks, dirt chunks and dust in front of him, the ground cracks
12-13: dust and rocks fall, he stays low, the glow fades
14-16: smooth return to standing (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- the rear tracks always on the same ground line at the bottom of each cell, full body, horns, blade, smoke and the effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## FIRE ENGINE HYDRA (`bhydra`, boss capitol) – referințe `preview/60fps/HY*_ref_Fire_Engine_Hydra_*.png` (sursa `img/sheets/mon2/bhydra.webp`)
Ca DOZER: fără INTRO / ENRAGE, `b:'titan'` → skill = POUND. Planșe: #HY1 ATTACK, #HY2 SKILL.
| Planșă | Stare |
|---|---|
| #HY1 ATTACK (mușcătura triplă, impact cadrul 9) | ✅ LIVE v16-504 |
| #HY2 SKILL (jeturi de apă, impact cadrul 11) | ✅ LIVE v16-504 |

### #HY1 – ATTACK – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/HY1_ref_Fire_Engine_Hydra_attack.png`
```
#HY1 – FIRE ENGINE HYDRA – ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, fire-truck red and chrome – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: huge four-legged FIRE TRUCK beast, red truck cabin with chrome grille and headlights as the front body, red and blue siren lights on top, yellow pipes and a water tank on the back, armored red legs with big claws, and THREE red mechanical DRAGON HEADS on long segmented hose necks, each head with horns, glowing yellow eyes and a brass nozzle in the mouth. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one fast triple BITE, IN PLACE, facing LEFT, side view, like the old attack strip but smooth.
1-2: standing (same as the reference), sirens on
3-6: anticipation (slow) – the three necks coil back and up, heads pulled back over the cabin, jaws opening, the front legs bracing
7-8: fast strike – the three necks shoot forward and down one after another
9: IMPACT – all three heads fully extended forward-LEFT and low, jaws snapping shut, a burst of orange-yellow sparks in front of the heads
10-12: follow-through – the heads hold low, sparks fade
13-16: smooth return to standing, the necks rising back to the reference pose (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the truck body stays in place, only the necks and heads move a lot)
- the feet always on the same ground line at the bottom of each cell, full body, all three heads and necks inside the cell, nothing cut off
- exactly THREE dragon heads in every frame
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```
### #HY2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/HY2_ref_Fire_Engine_Hydra_skill.png`
```
#HY2 – FIRE ENGINE HYDRA – SKILL (HIGH-PRESSURE BLAST), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, fire-truck red and chrome – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: huge four-legged FIRE TRUCK beast, red truck cabin with chrome grille and headlights as the front body, red and blue siren lights on top, yellow pipes and a water tank on the back, armored red legs with big claws, and THREE red mechanical DRAGON HEADS on long segmented hose necks, each head with horns, glowing yellow eyes and a brass nozzle in the mouth. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a charged triple WATER CANNON blast, IN PLACE, facing LEFT, side view, like the old skill strip but smooth.
1-2: standing (same as the reference), sirens on
3-6: charge (slow) – the sirens flash brighter, the hose necks swell with pressure, the three heads rise and aim forward-down, small white steam puffs from the nozzles
7-8: the heads pull back a little, jaws wide open, a bright white-blue glow builds in the three nozzles – frame 8 is the strongest charge
9-10: three powerful jets of white-blue WATER shoot out forward-down to the LEFT, getting longer
11: IMPACT – the three water jets at full power hit the ground in front-LEFT, a big splash of water, white foam and spray bursting up
12-13: the jets thin out, water drops and mist fall
14-16: smooth return to standing, the necks back to the reference pose (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the truck body does NOT travel across the cell)
- the feet always on the same ground line at the bottom of each cell, full body, all three heads, necks, the water jets and the splash inside the cell, nothing cut off
- exactly THREE dragon heads in every frame
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## COMPACTOR KRAKEN (`bkraken`, boss capitol) – referințe `preview/60fps/KR*_ref_Compactor_Kraken_*.png` (sursa `img/sheets/mon2/bkraken.webp`)
Ca DOZER: fără INTRO / ENRAGE, skill = POUND. Corpul e verde-măsliniu → în prompt „mai închis decât fundalul” (decupare). Planșe: #KR1 ATTACK, #KR2 SKILL.
| Planșă | Stare |
|---|---|
| #KR1 ATTACK (biciul tentaculului, impact cadrul 9) | ✅ LIVE v16-504 (grila neagră ștearsă) |
| #KR2 SKILL (TRASH QUAKE, impact cadrul 11) | ✅ LIVE v16-504 |

### #KR1 – ATTACK – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/KR1_ref_Compactor_Kraken_attack.png`
```
#KR1 – COMPACTOR KRAKEN – ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, dirty olive-green metal, rust and brass – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: huge GARBAGE TRUCK monster, dull dirty OLIVE-GREEN truck body with a white recycling symbol, the front of the truck is a giant mouth with sharp yellowish teeth, angry glowing yellow eyes, orange warning lights on top, black garbage bags piled on the back, red tail lights, and several thick segmented metal TENTACLES (dark steel with brass bands) as legs and arms, the front tentacle ends in a claw. Keep his body the same dull olive green as the reference, clearly darker than the bright background. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one heavy TENTACLE WHIP, IN PLACE, facing LEFT, side view, like the old attack strip but smooth.
1-2: standing (same as the reference), lights blinking
3-6: anticipation (slow) – the front tentacle rises up and curls back over the cabin, the mouth opens, the body leans back
7-8: fast swing – the tentacle whips forward and down in a big arc
9: IMPACT – the tentacle claw slams the ground at the front-LEFT, fully stretched, a burst of orange-yellow sparks and dirt chunks
10-12: follow-through – the tentacle stays on the ground, sparks and dust settle
13-16: smooth return to standing, the tentacle curling back to the reference pose (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the truck body stays in place, only the tentacle moves a lot)
- the tentacle feet always on the same ground line at the bottom of each cell, full body, the whole tentacle and the effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```
### #KR2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/KR2_ref_Compactor_Kraken_skill.png`
```
#KR2 – COMPACTOR KRAKEN – SKILL (TRASH QUAKE), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, dirty olive-green metal, rust and brass – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: huge GARBAGE TRUCK monster, dull dirty OLIVE-GREEN truck body with a white recycling symbol, the front of the truck is a giant mouth with sharp yellowish teeth, angry glowing yellow eyes, orange warning lights on top, black garbage bags piled on the back, red tail lights, and several thick segmented metal TENTACLES (dark steel with brass bands) as legs and arms. Keep his body the same dull olive green as the reference, clearly darker than the bright background. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a huge charged GROUND SMASH with all tentacles, IN PLACE, facing LEFT, side view, like the old skill strip but smooth.
1-2: standing (same as the reference), lights blinking
3-6: charge (slow) – the warning lights flash bright orange, the giant mouth opens wide and roars, the body rises up on the tentacles, the garbage on the back shakes
7-8: all front tentacles lift high in the air, body reared up – frame 8 is the highest point
9-10: the tentacles and the body crash down fast
11: IMPACT – all tentacles smash the ground at once, a big burst of orange sparks, dust and flying garbage (old tires, cans, scrap pieces) bursting up in front-LEFT
12-13: garbage and dust fall back down, he stays low
14-16: smooth return to standing (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- the rear tentacle feet always on the same ground line at the bottom of each cell, full body, all tentacles and the effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## MIXER COLOSSUS (`bmixer`, boss capitol) – referințe `preview/60fps/MX*_ref_Mixer_Colossus_*.png` (sursa `img/sheets/mon2/bmixer.webp`)
Ca DOZER: fără INTRO / ENRAGE, skill = POUND. Planșe: #MX1 ATTACK, #MX2 SKILL.
| Planșă | Stare |
|---|---|
| #MX1 ATTACK (pumn de beton, impact cadrul 9) | ✅ LIVE v16-504 |
| #MX2 SKILL (CEMENT FLOOD, impact cadrul 11) | ✅ LIVE v16-504 |

### #MX1 – ATTACK – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/MX1_ref_Mixer_Colossus_attack.png`
```
#MX1 – MIXER COLOSSUS – ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, orange truck metal and gray concrete – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: huge golem built from a CEMENT MIXER TRUCK, an orange truck cabin as his head with glowing blue windows as eyes and orange warning lights on top, a big orange-and-white striped mixer DRUM as his belly, massive arms and legs made of cracked gray CONCRETE blocks, giant concrete fists, a chute on the right arm dripping wet gray cement, pipes and hoses on his back. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one heavy straight PUNCH with the left concrete fist, IN PLACE, facing LEFT, side view, like the old attack strip but smooth.
1-2: standing (same as the reference)
3-6: anticipation (slow) – he twists his body back, the fist pulled back beside the drum, shoulders turning, knees bending
7-8: fast punch forward, the body turning, the arm extending
9: IMPACT – the concrete fist fully extended forward-LEFT, arm straight, a burst of gray concrete dust and small chunks in front of the fist
10-12: follow-through – he holds the punch, the dust spreads and fades
13-16: smooth return to standing (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (only a small step forward in 7-12, then back)
- the feet always on the same ground line at the bottom of each cell, full body, both fists and the warning lights inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```
### #MX2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/MX2_ref_Mixer_Colossus_skill.png`
```
#MX2 – MIXER COLOSSUS – SKILL (CEMENT FLOOD), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, orange truck metal and gray concrete – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: huge golem built from a CEMENT MIXER TRUCK, an orange truck cabin as his head with glowing blue windows as eyes and orange warning lights on top, a big orange-and-white striped mixer DRUM as his belly, massive arms and legs made of cracked gray CONCRETE blocks, giant concrete fists, a chute on the right arm dripping wet gray cement, pipes and hoses on his back. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a charged CEMENT FLOOD, IN PLACE, facing LEFT, side view, like the old skill strip but smooth.
1-2: standing (same as the reference)
3-6: charge (slow) – the striped drum spins faster and faster (the stripes turn), the warning lights flash, the eyes glow brighter blue, he lifts the chute arm and points it forward-down
7-8: wet cement starts pouring from the chute, he leans forward, bracing
9-10: a thick stream of wet gray CEMENT gushes out of the chute down to the ground in front of him, getting bigger
11: IMPACT – the cement wave hits the ground at the front-LEFT and spreads out in a big heavy gray splash, with chunks and drops flying
12-13: the stream thins, the gray cement puddle spreads and settles
14-16: smooth return to standing, the drum slowing down (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- the feet always on the same ground line at the bottom of each cell, full body, the chute, the cement stream and the splash inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## TURBO WASP (`wasp`, mini-boss: TURBO / TOXIC / FROST / NEON / MAGMA WASP = aceeași foaie cu altă culoare) – referințe `preview/60fps/TB*_ref_Turbo_Wasp_*.png` (`tools/boss_ref.py wasp …`)
Nu are INTRO / ENRAGE (nu e boss de capitol). Rânduri sacadate (`mon60_report.json`): mers/zbor (1), atac (2), skill (3), moarte (5). Planșe: #TB1 ATTACK, #TB2 SKILL; zborul și moartea doar dacă tot se văd sacadate după (cod nou în `boss16_build` pentru rândurile 1 și 5).
| Planșă | Stare |
|---|---|
| #TB1 ATTACK (înțepătura cu acul, impact cadrul 9) | ✅ `img/sheets/a60/wasp/TB1_attack_16.png` |
| #TB2 SKILL (turbo albastru + țâșnire, impact cadrul 11) | ✅ `img/sheets/a60/wasp/TB2_skill_16.png` – LIVE v16-503 |

### #TB1 – ATTACK – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/TB1_ref_Turbo_Wasp_attack.png`
```
#TB1 – TURBO WASP – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, metal and yellow-black stripes – exactly like the attached image.

Use the attached image as the exact character reference (top = the monster, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: giant mechanical wasp, yellow-and-black striped metal body, big glowing blue eyes, curved antennae, sharp mandibles, a silver TURBOCHARGER in the middle of the body, a chrome exhaust pipe on the back puffing small white smoke, two big silver metal wings, six thin dark metal legs, and a long striped tail ending in a sharp glowing blue STINGER. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: one fast STINGER STAB, flying IN PLACE, facing LEFT, side view, like the old attack strip but smooth. The wings are always beating (blurred a little).
1-2: hovering (same as the reference)
3-6: anticipation (slow) – he rises a little and pulls back, the tail curls forward under his body, stinger aimed down-left, legs pulled in
7-8: fast dive forward-down, body tilting, tail swinging forward
9: IMPACT – the tail fully thrust down-LEFT, stinger pointing at the enemy, body tilted, a short bright cyan swoosh arc along the stinger path
10-12: follow-through – he holds the stab a moment, the swoosh fades
13-16: smooth return to hovering (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the wasp centered on the same pivot point (he moves only a little up/down/forward)
- the body always at about the same hover height in each cell, full body, wings, antennae and stinger inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #TB2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/TB2_ref_Turbo_Wasp_skill.png`
```
#TB2 – TURBO WASP – SKILL (TURBO STING), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, metal and yellow-black stripes – exactly like the attached image.

Use the attached image as the exact character reference (top = the monster, bottom strip = his OLD 8-frame skill, only as a guide for the motion). Do NOT redesign him: giant mechanical wasp, yellow-and-black striped metal body, big glowing blue eyes, curved antennae, sharp mandibles, a silver TURBOCHARGER in the middle of the body, a chrome exhaust pipe on the back puffing small white smoke, two big silver metal wings, six thin dark metal legs, and a long striped tail ending in a sharp glowing blue STINGER. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a charged TURBO STING, flying IN PLACE, facing LEFT, side view, like the old skill strip but smooth. The wings are always beating (blurred a little).
1-2: hovering (same as the reference)
3-6: charge (slow) – the turbocharger glows brighter and brighter blue and spins, cyan wind rings swirl around his body, he pulls back and up, tail curling forward
7-8: the charge is full – the turbo glows bright cyan, cyan lightning crackles around him, body tense
9-10: he shoots forward-down, body stretched, tail swinging forward, cyan wind streaks behind him
11: IMPACT – the tail fully thrust down-LEFT, the stinger glowing bright cyan with a big cyan energy spike in front of it, a burst of white-gray dust under him
12-13: follow-through – he holds the pose, the cyan glow and dust fade
14-16: smooth return to hovering, the turbo back to normal (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the wasp centered on the same pivot point (he moves only a little up/down/forward)
- the body always at about the same hover height in each cell, full body, wings, antennae, stinger and the effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows
- every frame is a different pose, the motion flows evenly from frame to frame
```

## ACID TANKER (`gtanker`) – referințe `preview/60fps/AT*_ref_Acid_Tanker_*.png` (`tools/boss_ref.py`) – ✅ LIVE v16-488
**Fond MAGENTA (#FF00FF)** – acidul e verde și s-ar fi șters cu fondul verde. Tăiere: `BG=mag python3 tools/boss16_cut.py <planșa> /tmp/c_X` (cheie magenta + despill doar pe margini), apoi ca la ceilalți: `boss16_build.py gtanker /tmp/c_AT1_attack /tmp/c_AT2_skill /tmp/c_AT3_intro /tmp/c_AT4_enrage` → `MSPR.gtanker.n16`, `mon60.py gtanker_16 gtanker` (MON60 injectat între `/*MON60*/` și `/*END*/`), `gtanker_x60` scos. Planșele: `img/sheets/a60/gtanker/`.
| Planșă | Stare |
|---|---|
| #AT1 ATTACK (scuipat de acid, impact cadrul 9) | ✅ LIVE v16-488 |
| #AT2 SKILL (val de acid, impact cadrul 11) | ✅ LIVE v16-488 |
| #AT3 INTRO (trezire, 16 = poza de referință) | ✅ LIVE v16-488 |
| #AT4 ENRAGE (1-8 o dată, 9-16 buclă) | ✅ LIVE v16-488 |

Prompturile = aceeași structură ca #JT1-#JT4 / #OE1-#OE4, cu descrierea: „monster tanker truck, rusty red truck cab as the head with angry glowing green eyes and a huge jaw of long jagged fangs, two black exhaust stacks puffing black smoke, a big rusty steel tank on his back with a yellow skull-and-crossbones hazard label and glowing green acid windows, a curved pipe on top at the back, two short clawed metal legs under the cab, the back of the tank on four big truck wheels (two axles), green acid dripping from the tank” și linia de fond „plain flat pure MAGENTA background (#FF00FF)”. Mișcări: #AT1 cabina se ridică, gura se deschide, jet de acid în jos-stânga pe 9, baltă care se stinge; #AT2 rezervorul se umflă și strălucește, val de acid jos pe 11 (nu acoperă capul / rezervorul); #AT3 adormit (ochi stinși) → se ridică → răget cu acid; #AT4 acidul fierbe → explozie acid + foc pe 7 → buclă cu contur roșu-portocaliu 9-16.

## OMEGA ENGINE (`gomega`) – referințe `preview/60fps/OE*_ref_Omega_Engine_*.png` (idle-ul vechi iese din celulă → `REF=60,668,320,170 python3 tools/boss_ref.py …`, poza din rândul HIT)
| Planșă | Stare |
|---|---|
| #OE1 ATTACK (flacără scurtă, impact cadrul 9) | ✅ LIVE v16-486 |
| #OE2 SKILL (supraîncărcare motor, impact cadrul 11) | ✅ LIVE v16-486 |
| #OE3 INTRO (pornire motor rece, 16 = poza de referință) | ✅ LIVE v16-486 |
| #OE4 ENRAGE (1-8 o dată, 9-16 buclă) | ✅ LIVE v16-486 |

### #OE1 – ATTACK – 1024x1024 (4×4, celule 256×256)
```
#OE1 – OMEGA ENGINE – BASIC ATTACK, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, dark metal with glowing lava – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame attack, only as a guide for the motion). Do NOT redesign him: huge four-legged mechanical demon bull, black-and-rust armored head with two big curved horns, glowing orange eyes and a jaw full of fangs glowing with lava, a chrome V8 engine block on his back with two exhaust stacks spitting fire and black smoke, a big turbocharger on his hip, glowing orange lava cracks in his dark armor and chest, chains, heavy claws. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: a short FIRE BREATH from the jaws, facing LEFT, side view, like the old attack strip but smooth.
1-2: ready stance (same as the reference)
3-6: anticipation (slow) – he lowers his head, the chest and lava cracks glow brighter, the exhaust stacks puff bigger flames, his jaws start to open with fire inside
7-8: he thrusts his head forward, jaws wide open, a small flame bursts out
9: IMPACT – a short powerful cone of orange-yellow fire blasts forward to the LEFT from his mouth (short, it stays inside the cell), sparks and embers
10-12: the flame shrinks and fades, embers float, smoke from the mouth
13-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, exhaust flames, smoke and the fire cone inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows, no frames or borders
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #OE2 – SKILL – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/OE2_ref_Omega_Engine_skill.png`
```
#OE2 – OMEGA ENGINE – SKILL (ENGINE OVERLOAD), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, dark metal with glowing lava – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 8-frame skill, only as a guide for the motion and the effects). Do NOT redesign him: huge four-legged mechanical demon bull, black-and-rust armored head with two big curved horns, glowing orange eyes and a jaw full of fangs glowing with lava, a chrome V8 engine block on his back with two exhaust stacks spitting fire and black smoke, a big turbocharger on his hip, glowing orange lava cracks in his dark armor and chest, chains, heavy claws. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: his engine OVERLOADS and explodes in a burst of fire around him, facing LEFT, side view, like the old skill strip but smooth.
1-2: ready stance (same as the reference)
3-6: revving up (slow) – he plants his feet wide and lowers his head, the turbo spins, the lava cracks and chest glow brighter and brighter, the engine block shakes, the exhaust flames grow tall
7-8: the engine on his back glows white-hot, small pistons start to pop up, he raises his head and roars
9-10: he stomps the ground with his front legs, bright cracks of light burst out of his armor
11: IMPACT – ENGINE OVERLOAD: a big explosion of orange fire bursts out all around his body, with flying pistons, gears and bolts, and a ring of fire on the ground around him
12-13: the explosion fades into flames and smoke, a few gears and pistons fall back down
14-16: smooth return to the ready stance (frame 16 = frame 1)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, flames, smoke, gears and effects inside the cell, nothing cut off
- the boss stays clearly visible through the explosion (do not cover his head and body completely)
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows, no frames or borders
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #OE3 – INTRO – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/OE3_ref_Omega_Engine_intro.png`
```
#OE3 – OMEGA ENGINE – INTRO (WAKE UP), 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, dark metal with glowing lava – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame intro, only as a guide for the motion). Do NOT redesign him: huge four-legged mechanical demon bull, black-and-rust armored head with two big curved horns, glowing orange eyes and a jaw full of fangs glowing with lava, a chrome V8 engine block on his back with two exhaust stacks spitting fire and black smoke, a big turbocharger on his hip, glowing orange lava cracks in his dark armor and chest, chains, heavy claws. Same proportions and colors in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom.
Poses: the boss WAKES UP like a cold engine starting, facing LEFT, side view, like the old intro strip but smooth.
1-3: dormant – lying low with his belly on the ground, head down, eyes OFF, the lava cracks dark and cold (dark grey armor), no fire, no smoke
4-5: ignition – a first puff of black smoke from the exhaust stacks, the eyes flicker on orange, the chest starts to glow faintly
6-9: the lava cracks light up one by one from the chest outward, he pushes himself up onto his four legs and stands tall, the turbo starts spinning, small flames from the stacks
10-11: he lowers his head and paws the ground with a front hoof, sparks at the claw
12-13: he ROARS to the LEFT, the exhaust stacks shoot tall flames, a ring of fire bursts on the ground around his feet
14-16: the fire ring fades and he settles into the ready stance of the reference (frame 16 = exactly the reference pose)

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, flames, smoke and effects inside the cell, nothing cut off (the lying frames are lower, but still on the same baseline)
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows, no frames or borders
- every frame is a different pose, the motion flows evenly from frame to frame
```

### #OE4 – ENRAGE – 1024x1024 (4×4, celule 256×256) – referință `preview/60fps/OE4_ref_Omega_Engine_enrage.png`
```
#OE4 – OMEGA ENGINE – ENRAGE, 16 frames – Torque Empire
OUTPUT: ONE single still PNG image 1024x1024 (a sprite sheet). NOT a GIF, NOT a video, NOT an animation file – all 16 poses drawn side by side in one picture.
Style: glossy painted 2D mobile game art, bold dark outlines, rich cel shading, dark metal with glowing lava – exactly like the attached image.

Use the attached image as the exact character reference (top = the boss, bottom strip = his OLD 6-frame enrage, only as a guide for the colors and effects). Do NOT redesign him: huge four-legged mechanical demon bull, black-and-rust armored head with two big curved horns, glowing eyes and a jaw full of fangs, a chrome V8 engine block on his back with two exhaust stacks, a big turbocharger on his hip, lava cracks in his dark armor and chest, chains, heavy claws. Same proportions in every frame.

Create ONE sprite sheet: a 4x4 grid (16 frames), all cells the same size, read left to right, top to bottom. Facing LEFT, side view.
PART 1 – frames 1-8: he gets ANGRY (plays once)
1: ready stance exactly like the reference
2-4: the engine revs into the red zone: the lava cracks spread over his whole body and glow bright red-orange, his eyes turn red, the turbo glows hot, white steam hisses from the joints
5-6: he lowers his head, horns forward, front legs braced, shaking with power, the exhaust flames grow
7: RAGE BURST – he rears up and roars, his whole armor bursts into flames, huge fire columns blast from both exhaust stacks, a wave of fire around him
8: he lands back in a low charging stance, his body covered in red-orange flames and glowing cracks
PART 2 – frames 9-16: ENRAGED IDLE LOOP (repeats while he is enraged)
9-16: low charging stance like frame 8, breathing heavily (body goes slightly down and up once over the 8 frames), flames dance over his back and horns, tall flickering fire from the exhaust stacks, embers rising, the turbo glowing. Frame 16 flows smoothly back into frame 9 (seamless loop). Keep the body in the same place, only small movements.

Rules for every cell:
- same camera, same scale, the boss centered on the same pivot point (the body does NOT travel across the cell)
- feet always on the same baseline at the bottom of each cell, full body, horns, flames, smoke and effects inside the cell, nothing cut off
- plain flat pure green background (#00FF00), identical in all cells, no grid lines, no text, no numbers, no ground shadows, no frames or borders
- every frame is a different pose, the motion flows evenly from frame to frame
```
