// 2 dec 2026 (Marius: „să îl faci să cunoască toate jocurile”) – Ember's knowledge.
// Sections from discord/kb/<game>.md (## Title) + ALL Torque Empire in-game NEWS (index.html, automatic).
// For every message we score the sections by the words they share with it and give the AI only the best ones.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const GAME = { 'eternal-ascent': 'Eternal Ascent', 'nova-loot': 'Nova Loot', 'torque-empire': 'Torque Empire' };
const strip = s => s.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\\'/g, "'").replace(/\s+/g, ' ').trim();

function load() {
  const out = [];
  const dir = join(HERE, 'kb');
  if (existsSync(dir)) for (const f of readdirSync(dir)) {
    const key = f.replace(/\.md$/, ''); if (!GAME[key]) continue;
    const parts = readFileSync(join(dir, f), 'utf8').split(/^## /m).slice(1);
    for (const p of parts) { const nl = p.indexOf('\n'); out.push({ game: GAME[key], t: p.slice(0, nl).trim(), b: strip(p.slice(nl + 1)), news: 0 }); }
  }
  const idx = join(HERE, '..', 'index.html');   // Torque Empire: every NEWS item = one section (newest first in the file)
  if (existsSync(idx)) {
    const src = readFileSync(idx, 'utf8');
    const re = /\{id:(\d+),d:'([^']*)',ic:'[^']*',t:'((?:[^'\\]|\\.)*)',l:\[((?:'(?:[^'\\]|\\.)*'\s*,?\s*)*)\]/g;
    let m;
    while ((m = re.exec(src))) {
      const lines = [...m[4].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(x => strip(x[1]));
      out.push({ game: 'Torque Empire', t: `${strip(m[3])} (update news, ${m[2]})`, b: lines.join(' '), news: +m[1] });
    }
  }
  return out;
}
let KB = null;
const STOP = new Set('the and for you your are can how what when where why who with this that from have has not but was were will just get got does did any all its it\'s our out too very more most some there their them then than also into only like about here want know need make please game games ember boss bot hello thanks thank ok'.split(' '));
const words = s => (s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{3,}/g) || []).filter(w => !STOP.has(w));

// game = 'Eternal Ascent' | 'Nova Loot' | 'Torque Empire' | '' (unknown) · max = characters of facts to return
export function facts(text, game = '', max = 4500) {
  if (!KB) { try { KB = load(); } catch (e) { console.log('kb:', e.message); KB = []; } }
  const q = words(text); if (!KB.length) return '';
  const maxNews = Math.max(1, ...KB.map(s => s.news));
  const scored = KB.map(s => {
    const tw = words(s.t), bw = words(s.b);
    let sc = 0;
    for (const w of new Set(q)) {
      const stem = w.slice(0, Math.max(4, w.length - 2));   // ember / embers, drop / drops / dropped
      if (tw.some(x => x.startsWith(stem))) sc += 3;
      if (bw.some(x => x.startsWith(stem))) sc += 1;
    }
    if (game && s.game === game) sc *= 1.6; else if (game) sc *= 0.4;
    if (s.news) sc *= 0.85 + 0.25 * (s.news / maxNews);   // newer news a bit first
    if (!s.news && /^About the game/.test(s.t) && (!game || s.game === game)) sc += 0.5;   // the game's basics are a good default
    return { s, sc };
  }).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc);
  let txt = '', n = 0;
  for (const { s } of scored) {
    const piece = `[${s.game} – ${s.t}] ${s.b}\n`;
    if (txt.length + piece.length > max) { if (n >= 2) break; continue; }
    txt += piece; if (++n >= 6) break;
  }
  return txt.trim();
}
