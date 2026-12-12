#!/usr/bin/env python3
"""Build a PRIVATE preview of the current branch for Marius (12 dec 2026: "fără live, dă-mi separat să văd").

Usage:  python3 tools/make_preview.py OUT_DIR URL_PREFIX
  e.g.  python3 tools/make_preview.py /tmp/main/preview/fg/abc123 /preview/fg/abc123

Copies index.html + the game scripts + lang/*.js into OUT_DIR and changes ONLY the copy:
  * <base href="/">  → pictures, sounds, opening.json… come from the live site (same files)
  * the scripts are loaded from URL_PREFIX (the branch version of the code)
  * own save key  'torqueEmpire_preview'  → the real save is never touched
  * no server (anti-cheat / cloud / online off) → nothing is uploaded to the real account
  * no service worker registration (the live game's update logic stays out of it)
Put each preview in a NEW folder (the live service worker caches by path).
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out, pre = sys.argv[1], sys.argv[2].rstrip('/')
os.makedirs(os.path.join(out, 'lang'), exist_ok=True)

html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
scripts = re.findall(r'<script[^>]*\ssrc="([^"]+\.js)"', html)
for s in scripts:
    os.makedirs(os.path.dirname(os.path.join(out, s)) or out, exist_ok=True)
    shutil.copy(os.path.join(ROOT, s), os.path.join(out, s))
for f in os.listdir(os.path.join(ROOT, 'lang')):
    if f.endswith('.js'):
        shutil.copy(os.path.join(ROOT, 'lang', f), os.path.join(out, 'lang', f))

def must(s, a, b, n=None):
    c = s.count(a)
    if c == 0 or (n is not None and c != n):
        sys.exit(f'make_preview: "{a[:60]}" found {c}×')
    return s.replace(a, b)

# index.html
html = re.sub(r'(<head[^>]*>)', r'\1<base href="/">', html, count=1)
for s in set(scripts):
    html = html.replace(f'src="{s}"', f'src="{pre}/{s}"')
html = must(html, "if('serviceWorker' in navigator&&location.protocol==='https:')", "if(false)", 1)
html = html.replace('<title>', '<title>PREVIEW · ', 1)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)

# lang loader → the branch dictionaries
p = os.path.join(out, 'lang', 'i18n.js'); s = open(p, encoding='utf-8').read()
s = must(s, 'src="lang/', f'src="{pre}/lang/')
open(p, 'w', encoding='utf-8').write(s)

# own save, no server
for f in ('secure.js', 'xfer.js'):
    p = os.path.join(out, f); s = open(p, encoding='utf-8').read()
    s = must(s, 'https://torque-guard.torqueempirehelp.workers.dev', 'https://preview.invalid')
    if f == 'secure.js':
        s = must(s, "'torqueEmpire_v15'", "'torqueEmpire_preview'")
    open(p, 'w', encoding='utf-8').write(s)
print('preview ok:', len(scripts), 'scripts →', out)
