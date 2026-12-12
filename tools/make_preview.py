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

# pictures that are new / changed on this branch (not on the live site yet) → copied next to the code, paths rewritten
import subprocess
try:
    chg = subprocess.run(['git', '-C', ROOT, 'diff', '--name-only', '--diff-filter=AM', 'origin/main', '--', 'img'], capture_output=True, text=True, check=True).stdout.split()
except Exception as e:
    sys.exit('make_preview: run "git fetch --depth=1 origin main" first (' + str(e) + ')')
chg = [c for c in chg if not c.startswith('img/sheets/')]
for c in chg:
    os.makedirs(os.path.dirname(os.path.join(out, c)), exist_ok=True); shutil.copy(os.path.join(ROOT, c), os.path.join(out, c))
def newimg(txt):
    for c in chg: txt = txt.replace("'" + c, "'" + pre + '/' + c).replace('"' + c, '"' + pre + '/' + c).replace('(' + c, '(' + pre + '/' + c)
    return txt
for dp, dn, fn in os.walk(out):
    for f in fn:
        if f.endswith('.js'):
            q = os.path.join(dp, f); t = open(q, encoding='utf-8').read(); t2 = newimg(t)
            if t2 != t: open(q, 'w', encoding='utf-8').write(t2)
print('new pictures:', len(chg))

# index.html
html = re.sub(r'(<head[^>]*>)', r'\1<base href="/">', html, count=1)
for s in set(scripts):
    html = html.replace(f'src="{s}"', f'src="{pre}/{s}"')
html = must(html, "if('serviceWorker' in navigator&&location.protocol==='https:')", "if(false)", 1)
html = html.replace('<title>', '<title>PREVIEW · ', 1)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(newimg(html))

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
