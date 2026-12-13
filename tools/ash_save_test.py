"""Synthetic offline migration check. Run python tools/ash_save_test.py [chromium] [baseline git ref].
Uses the baseline HTML and secure.js with the checkout's supporting assets.
Requires Playwright and a local copy of the baseline commit.
"""
import functools
import http.server
from pathlib import Path
import subprocess
import sys
import threading

from playwright.sync_api import sync_playwright


class Handler(http.server.SimpleHTTPRequestHandler):
    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass  # Navigation cancels outstanding image downloads.

    def log_message(self, *_):
        pass


def run(p, exe=None, baseline="75172273ace4d106c23e065b07bf92b467f77106"):
    root = Path(__file__).resolve().parents[1]
    sources = {path: subprocess.check_output(
        ["git", "show", f"{baseline}:{path}"], cwd=root
    ) for path in ("index.html", "secure.js")}
    handler = functools.partial(Handler, directory=str(root))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        browser = p.chromium.launch(executable_path=exe, args=["--enable-unsafe-swiftshader"])
        try:
            page = browser.new_page(service_workers="block", viewport={"width": 360, "height": 780})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))

            def route(r):
                if not r.request.url.startswith(url):
                    return r.abort()
                path = r.request.url[len(url):].split("?")[0]
                if path in sources:
                    return r.fulfill(body=sources[path], content_type=(
                        "text/html; charset=utf-8" if path.endswith(".html") else "application/javascript"))
                return r.continue_()

            page.route("**/*", route)
            page.route_web_socket("**/*", lambda ws: ws.close())
            for phase in ("baseline", "preview", "reload"):
                page.goto(url + "index.html", wait_until="domcontentloaded")
                page.wait_for_function("window.__TE && window.SEC && __TE.G && !!__TE.save")
                if phase == "baseline":
                    page.evaluate("""() => {
                        const {cp,h}=__TE.G;
                        cp.best=47;
                        cp.stars={0:2,1:3,46:1};
                        h.tk=37;
                        h.ct=14;
                        h.pity.m.l=13;
                    }""")
                result = page.evaluate("""() => {
                    const snapshot=g=>[g.cp.best,...[0,1,46].map(i=>g.cp.stars[i]),
                                       g.h.tk,g.h.ct,g.h.pity.m.l];
                    const active=snapshot(__TE.G);
                    __TE.save();
                    return [SEC.TEST_ACC,active,snapshot(JSON.parse(localStorage.getItem(SEC.SAVE_KEY)))];
                }""")
                expected = [47, 2, 3, 1, 37, 14, 13]
                if result != [False, expected, expected] or errors:
                    raise RuntimeError((phase, result, errors))
                print(phase, "PASS", result[1])
                sources.clear()
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        run(playwright, *sys.argv[1:])
