#!/usr/bin/env python3
"""Demo video of a battle at a true 60 fps (for Marius, NOT part of the game).

  python3 tools/battle_demo.py --team m5_0,m5_1,m5_2,m5_3,m5_6 --stage 300 --secs 25 --out /tmp/demo

The sandbox has no graphics chip, so the game cannot run 60 fps in real time here. Instead the page clock
(performance.now + requestAnimationFrame) is replaced by a fake clock that moves exactly 1/60 s per frame,
and every frame is screenshotted → the MP4 is what a phone at 60 fps shows. Full test account (all heroes),
works on a COPY of the repo (TEST_ACC on), nothing in the game is changed.
"""
import argparse, os, re, shutil, subprocess, sys, tempfile, time, socket, asyncio, json

FAKE = r"""(()=>{const rn=performance.now.bind(performance),rr=window.requestAnimationFrame.bind(window),rc=window.cancelAnimationFrame.bind(window);
let fake=false,T=0,q=new Map(),id=1e7;
performance.now=()=>fake?T:rn();
window.requestAnimationFrame=cb=>{if(!fake)return rr(cb);const i=id++;q.set(i,cb);return i;};
window.cancelAnimationFrame=i=>{if(q.has(i))q.delete(i);else rc(i);};
window.__fakeOn=()=>{T=rn();fake=true;};
window.__step=n=>{for(let k=0;k<n;k++){T+=1000/60;const c=[...q.values()];q.clear();for(const f of c){try{f(T);}catch(e){console.error(e);}}}};})();"""


def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


async def run(a, root):
    from playwright.async_api import async_playwright
    port = free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port)], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); errs = []
    fr = os.path.join(a.out, 'fr'); shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            ctx = await b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block')
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append('PAGE: ' + str(e)[:200]))
            await pg.add_init_script("Object.defineProperty(navigator,'deviceMemory',{get:()=>8});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});try{localStorage.setItem('te_hd','1')}catch(e){}")
            await pg.add_init_script(FAKE)
            await pg.goto(f'http://127.0.0.1:{port}/')
            for _ in range(120):
                try:
                    if await pg.evaluate("document.getElementById('loader').classList.contains('hide')"): break
                    await pg.mouse.click(180, 720)
                except Exception: pass   # the page may reload once while loading
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(2500)
            await pg.evaluate('__fakeOn()')
            if a.mon: await pg.evaluate(f"window.__DEV.hm(0);window.__DEV.towerW({json.dumps(a.mon.split(','))},{a.mul})")   # 6 dec: un val de test (ex. bossul titan)
            else: await pg.evaluate(f"window.__DEV.hm(0);window.__DEV.startBattle({a.stage},{json.dumps(a.team.split(','))})")
            try: await pg.evaluate(f"(()=>{{const B=window.__DEV.getB();B.spd={a.spd};}})()")
            except Exception: pass
            n = int(a.secs * 60); last = None
            for i in range(n):
                r = await pg.evaluate(f'__step(1);(()=>{{const B=window.__DEV.getB();for(const m of B.mons)if(!m._dm){{m._dm=1;m.hp*={a.hp};m.max*={a.hp};}}return B.res||0;}})()')
                if a.enr and i == int(a.enr * 60): await pg.evaluate("(()=>{for(const m of window.__DEV.getB().mons)if(m.boss)m.enr=true;})()")
                if r and last is None: last = i
                await pg.screenshot(path=f'{fr}/{i:05d}.jpg', type='jpeg', quality=88)
                if i % 60 == 0:
                    st = await pg.evaluate("(()=>{const B=window.__DEV.getB();return {res:B.res||null,lo:(typeof LOWRES!=='undefined')?LOWRES:null,h:B.heroes.filter(h=>!h.dead).length,m:B.mons.filter(m=>!m.dead).length,w:B.wave}})()")
                    print(i // 60, st, flush=True)
                if last is not None and i > last + 150: break
            await b.close()
    finally:
        srv.terminate()
    mp4 = os.path.join(a.out, 'battle_60fps.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '60', '-i', f'{fr}/%05d.jpg', '-vf', 'scale=720:1600',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'veryfast', mp4], check=True)
    print('errors:', errs[:5]); print(mp4)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--team', default='m5_0,m5_1,m5_2,m5_3,m5_6'); ap.add_argument('--stage', type=int, default=300)
    ap.add_argument('--secs', type=float, default=25); ap.add_argument('--spd', type=float, default=1); ap.add_argument('--hp', type=float, default=1, help='demo only: monsters get ×hp life so the fight lasts')
    ap.add_argument('--out', default='/tmp/demo')
    ap.add_argument('--mon', default='', help='6 dec: test wave instead of a stage, e.g. titan (towerW)'); ap.add_argument('--mul', type=float, default=.2)
    ap.add_argument('--enr', type=float, default=0, help='force ENRAGE on the boss after N seconds')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    tmp = tempfile.mkdtemp(prefix='te_demo_'); root = os.path.join(tmp, 'g')
    shutil.copytree(repo, root, ignore=shutil.ignore_patterns('.git', 'store', 'server', 'img/sheets', 'preview'))
    sec = os.path.join(root, 'secure.js'); s = open(sec, encoding='utf8').read()
    s = re.sub(r'^const TEST_MODE = .*$', 'const TEST_MODE = true;', s, flags=re.M)
    s = re.sub(r'^const TEST_ACC = .*$', 'const TEST_ACC = true;', s, flags=re.M)
    open(sec, 'w', encoding='utf8').write(s)
    asyncio.run(run(a, root)); shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
