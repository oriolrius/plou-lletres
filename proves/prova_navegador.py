"""Juga al navegador de veritat. Ús: uv run --with playwright python proves/prova_navegador.py [carpeta_captures]"""
import asyncio, json, sys, tempfile, threading, urllib.request
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import servidor

CAP = Path(sys.argv[1]) if len(sys.argv) > 1 else None
tmp = tempfile.TemporaryDirectory()
S = servidor.fes_servidor("127.0.0.1", 0, Path(tmp.name) / "p.db")
threading.Thread(target=S.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{S.server_port}/"
ERRORS = []


def api(cami, dades):
    r = urllib.request.Request(URL + "api/jugadors" + cami, json.dumps(dades).encode(), {"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(r).read())


def crea(nom, llicons=(), color="verd"):
    j = api("", {"nom": nom, "color": color})
    for i, l in enumerate(llicons):
        api(f"/{j['id']}/resultats", {"llico": l, "completa": True, "precisio": [.97, .9, .7][i % 3], "ppm": 8 + i, "punts": 100, "segons": 95,
            "tecles": {"f": [40, 1], "j": [30, 4], "a": [20, 9], "s": [30, 0], "é": [9, 3]}, "paraules": {"girafa": [1, 3], "paraigua": [2, 2]}})
    return j


class Joc:
    def __init__(self, nav): self.nav = nav
    async def obre(self, w=1366, h=768, jid=None):
        self.c = await self.nav.new_context(viewport={"width": w, "height": h})
        p = self.p = await self.c.new_page(); p.set_default_timeout(8000)
        p.on("pageerror", lambda e: ERRORS.append(str(e)))
        p.on("console", lambda m: ERRORS.append(m.text) if m.type == "error" else None)
        await p.goto(URL)
        if jid:
            await p.evaluate("id => sessionStorage.setItem('plou-jugador', id)", str(jid)); await p.reload()
            await p.wait_for_selector(".mapa")
        return p
    async def foto(self, nom):
        if CAP: await self.p.wait_for_timeout(350); await self.p.screenshot(path=str(CAP / f"{nom}.png"))
    async def esperat(self):
        return await self.p.evaluate("(e => e ? (e.classList.contains('esp') ? ' ' : e.textContent) : null)(document.querySelector('.ll.ara'))")
    async def practica(self, fins, foto=None):
        n = 0
        while not await self.p.query_selector(fins):
            c = await self.esperat()
            if c is None: await self.p.wait_for_timeout(20); continue
            await self.p.keyboard.type(c); n += 1
            if foto and n == 12: await self.foto(foto)
            assert n < 900, "la pràctica no acaba"
    async def pluja(self, fins, foto=None):
        """Llegeix les paraules del canvas a través d'un espia de fillText."""
        n = 0
        while not await self.p.query_selector(fins):
            w = await self.p.evaluate("window.__mots || []")
            if w:
                n += 1
                if foto and n == 8: await self.p.wait_for_timeout(1200); await self.foto(foto); continue
                await self.p.keyboard.type(w[-1])
            await self.p.wait_for_timeout(60)

ESPIA = """(() => { const f = CanvasRenderingContext2D.prototype.fillText, c = CanvasRenderingContext2D.prototype.clearRect; let a = [];
CanvasRenderingContext2D.prototype.clearRect = function (...x) { window.__mots = a; a = []; return c.apply(this, x); };
CanvasRenderingContext2D.prototype.fillText = function (t, ...x) { if (this.fillStyle === '#173642' && this.font.includes('Andika') && t) a.push(t); return f.call(this, t, ...x); }; })()"""


async def primera(nav):
    g = Joc(nav); p = await g.obre()
    await p.evaluate(ESPIA)
    await p.wait_for_selector("form, .jugadors")
    if await p.query_selector(".jugador.nou"): await p.click(".jugador.nou")
    await g.foto("01-nou")
    await p.fill("#nom", "Prova"); await p.keyboard.press("Enter")
    await p.wait_for_selector(".mapa"); await g.foto("02-mapa-inici")
    await p.click(".pas.ara"); await g.foto("03-postura")
    await p.click(".text .boto")
    await p.keyboard.type("k"); assert "Busca F" in await p.inner_text(".pista")
    await p.keyboard.type("f"); await g.foto("04-teoria"); await p.keyboard.type("ff")
    await p.locator(".tecla-gran", has_text="J").wait_for(); await p.keyboard.type("jjj")
    await p.wait_for_selector(".text-gran"); await p.keyboard.type("x"); assert await p.query_selector(".ll.mal")
    await p.keyboard.press("Escape"); await p.wait_for_selector(".dialeg"); await g.foto("05-pausa")
    a = await g.esperat(); await p.keyboard.type("f"); assert a == await g.esperat(), "la pausa no atura l'entrada"
    await p.keyboard.press("Enter"); await p.wait_for_selector(".dialeg", state="detached")
    await g.practica(".fases .ara[data-f=paraules]"); await g.practica(".abans"); await g.foto("06-abans")
    await p.keyboard.press("Enter"); await g.pluja(".premi", "07-pluja"); await g.foto("08-premi")
    assert await p.locator(".tres-estrelles .plena").count() == 3
    await p.click(".alMapa"); await p.wait_for_selector(".mapa")
    assert "D K" in await p.inner_text(".pas.ara"); await p.click(".jo"); await p.wait_for_selector(".jugadors")
    assert await p.locator(".jugador[data-id]").count() >= 1
    print("lliçó completa: bé")


async def accents(nav):
    W = ["1-1", "1-2", "1-3", "1-4", "1-5", "1-6", "2-1", "2-2", "2-3", "2-4", "2-5", "2-6", "3-1", "3-2", "3-3", "3-4", "3-5"]
    j = crea("Accents", W, "lila"); g = Joc(nav); p = await g.obre(jid=j["id"]); await p.evaluate(ESPIA)
    await g.foto("10-mapa-avancat")
    await p.click("[data-nav=granota]"); await g.foto("11-granota"); await p.click("[data-barret=barretina]")
    await p.wait_for_selector("[data-barret=barretina][aria-pressed=true]")
    await p.click("[data-nav=progres]"); await g.foto("12-progres")
    await p.click("[data-nav=mapa]"); await p.click("[data-id='4-1']"); await g.foto("13-accent")
    cdp = await g.c.new_cdp_session(p)
    async def morta(ac, lletra):  # com ho fa el sistema: composició i després text
        await cdp.send("Input.imeSetComposition", {"text": ac, "selectionStart": 1, "selectionEnd": 1}); await cdp.send("Input.insertText", {"text": lletra})
    await p.keyboard.type("a"); assert "Primer l'accent" in await p.inner_text(".pista")
    for c in "àèò":
        await p.locator(".tecla-gran", has_text=c.upper()).wait_for()
        for _ in range(3): await morta("`", c); await p.wait_for_timeout(40)
    await p.wait_for_selector(".text-gran")
    c = await g.esperat(); await morta("`", c); await p.wait_for_timeout(60)
    assert await p.locator(".ll.fet").count() == 1, "la tecla morta no avança exactament una lletra"
    await g.practica(".abans"); await p.click(".abans .boto")
    # Pluja sense escriure: s'ha de perdre, i es pot tornar a provar
    await p.wait_for_selector(".dialeg", timeout=45000); assert "xàfec" in await p.inner_text(".dialeg"); await g.foto("14-derrota")
    await p.keyboard.press("Enter"); await p.wait_for_selector(".pluja"); assert await p.locator(".cor:not(.buit)").count() == 3
    print("accents i derrota: bé")


async def frases(nav):
    j = crea("Poble", ["1-4", "1-5", "2-5", "3-3", "4-6"], "taronja"); g = Joc(nav); p = await g.obre(jid=j["id"]); await p.evaluate(ESPIA)
    await p.click("[data-id='5-5']"); await g.practica(".abans", "20-frases"); await p.click(".abans .boto"); await g.pluja(".premi", "21-pluja-nit")
    await p.click(".alMapa"); await p.click(".lliure .boto"); await p.wait_for_selector(".pluja"); await p.wait_for_timeout(2500)
    await p.keyboard.press("Escape"); await p.click(".dialeg .suau"); await p.wait_for_selector(".premi")
    print("frases i pluja lliure: bé")


async def mides(nav):
    j = crea("Mides", ["1-1", "1-2", "1-3", "1-4"], "blau")
    for nom, w, h in (("mobil", 390, 844), ("tauleta", 1024, 768), ("portatil", 1366, 620), ("gran", 1920, 1080)):
        g = Joc(nav); p = await g.obre(w, h, j["id"]); await g.foto(f"30-{nom}-mapa")
        for pas in ("mapa", "progres", "granota"):
            await p.click(f"[data-nav={pas}]"); d = await p.evaluate("document.documentElement.scrollWidth - innerWidth"); assert d <= 0, f"{nom}/{pas} desborda {d}px"
        await p.click("[data-nav=mapa]"); await p.click("[data-id='1-4']"); await g.foto(f"31-{nom}-teoria")
        m = await p.evaluate("(()=>{const r=document.querySelector('.lloc-teclat').getBoundingClientRect(),t=document.querySelector('.explica').getBoundingClientRect(),c=document.querySelector('.cap-llico').getBoundingClientRect();return [innerHeight-r.bottom, r.top-t.bottom, t.top-c.bottom, innerWidth-r.right]})()")
        assert min(m) >= -1, f"{nom}: la lliçó no hi cap {m}"
        await g.c.close()
    print("mides: bé")


async def main():
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
        r = await asyncio.gather(primera(nav), accents(nav), frases(nav), mides(nav), return_exceptions=True)
        await nav.close()
    mal = [e for e in r if e]
    for e in mal: print("FALLA:", type(e).__name__, str(e)[:700])
    if ERRORS: print("ERRORS DEL NAVEGADOR:", set(ERRORS))
    S.shutdown(); sys.exit(bool(mal or ERRORS))

asyncio.run(main())
