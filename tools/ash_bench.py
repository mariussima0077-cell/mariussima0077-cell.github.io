"""Usage: python tools/ash_bench.py [path/to/repo] [chromium] [optional screenshot.png]
Runs the built-in test account strictly on loopback. Requires Python Playwright.
"""
import json, sys, re, threading, functools, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
exe = sys.argv[2] if len(sys.argv)>2 else None
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

def run(p):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/'
    browser = p.chromium.launch(executable_path=exe,args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=393,height=873),is_mobile=True,has_touch=True,service_workers='block')
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)[:150]))
    def route(r):
        if not r.request.url.startswith(url):
            return r.abort()
        if r.request.url.split('?')[0] == url+'secure.js':
            body = re.sub(r'^const (TEST_MODE|TEST_ACC) = .*$',r'const \1 = true;', (root/'secure.js').read_text(),flags=re.M)
            return r.fulfill(content_type='application/javascript',body=body)
        return r.continue_()
    page.route('**/*',route)
    page.goto(url,wait_until='domcontentloaded')
    for _ in range(60):
        if page.locator('#loader.hide').count(): break
        page.mouse.click(190,785)
        page.wait_for_timeout(500)
    page.wait_for_timeout(2500)
    page.evaluate("""() => {
        __DEV.hm(0);
        __DEV.startBattle(2499,['m5_0','m5_1','m5_2','m5_3','m5_4','m5_6']);
        __DEV.getB().spd=1;
    }""")
    page.wait_for_function('!__DEV.getB().hold && __DEV.getB().real > 1')
    if len(sys.argv)>3: page.screenshot(path=sys.argv[3])
    result=page.evaluate("""() => new Promise(resolve=>{
        const B=__DEV.getB(), delta=[];
        let start=null, last=null, real=-1;
        // B.real advances only when the battle loop draws. No synthetic clock or frame injection.
        function tick(now){
            if (B.real!==real) {
                if(last!==null)delta.push(now-last);
                real=B.real;
                last=now;
                start??=now;
            }
            if(B.res || B.heroes.some(h=>h.dead) || now-start>=10000){
                delta.sort((a,b)=>a-b);
                const n=delta.length, elapsed=last-start;
                resolve({n,elapsed,fps:n*1000/elapsed,p50:delta[Math.ceil(.50*n)-1],
                    p95:delta[Math.ceil(.95*n)-1],over50:delta.filter(d=>d>50.1).length,
                    stage:B.si,ids:B.heroes.map(h=>h.h.id),count:B.heroes.filter(h=>h.h.gr===5).length,alive:B.heroes.filter(h=>!h.dead).length,low:B.lowRes,low2:B.lowRes2});
            } else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    })""")
    print(json.dumps(dict(**result,errors=errors,version=browser.version)))
    browser.close()
    srv.shutdown()
    assert result['count']==6 and len(set(result['ids']))==6 and result['elapsed']>=9900 and result['alive']==6 and not errors

if __name__=='__main__':
    with sync_playwright() as p: run(p)
