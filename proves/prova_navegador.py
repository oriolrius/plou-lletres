"""Juga al navegador de veritat. Ús: uv run --with playwright python proves/prova_navegador.py [carpeta_captures]"""
import asyncio, itertools, json, re, subprocess, sys, tempfile, threading, time, urllib.request
from contextlib import closing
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


JOCS = ["castell", "orquestra", "nenufars", "cuques", "regata", "pluja", "drac"]
TOTES = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{ LLICONS }} from '{Path(__file__).resolve().parent.parent}/web/js/llicons.js'; console.log(JSON.stringify(LLICONS.map(l => l.id)))"], capture_output=True, text=True, check=True).stdout)


def fins(llico): return TOTES[:TOTES.index(llico)]


def crea(nom, llicons=(), color="verd", toca=None):
    """`toca`: el joc que ha de sortir a la primera lliçó (els altres ja han sortit)."""
    # Directe a la base de dades i en una sola transacció: per HTTP, preparar els jugadors aturaria totes les proves.
    with closing(S.dades.obre()) as c, c:
        j = S.dades.crea(c, {"nom": nom, "color": color})
        for i, l in enumerate(llicons):
            S.dades.resultat(c, j["id"], {"llico": l, "completa": True, "precisio": [.97, .9, .7][i % 3], "ppm": 8 + i, "punts": 100, "segons": 95,
                "tecles": {"f": [40, 1], "j": [30, 4], "a": [20, 9], "s": [30, 0], "é": [9, 3]}, "paraules": {"girafa": [1, 3], "paraigua": [2, 2]}})
        for x in JOCS:
            if toca and x != toca: S.dades.resultat(c, j["id"], {"llico": "dia", "completa": True, "precisio": .9, "segons": 1, "joc": x})
    return j


class Joc:
    def __init__(self, nav): self.nav = nav
    async def obre(self, w=1366, h=768, jid=None):
        self.c = await self.nav.new_context(viewport={"width": w, "height": h})
        p = self.p = await self.c.new_page(); p.set_default_timeout(20000)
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

    async def juga(self, fins, foto=None, lletres=9999, espera=12):
        """Robot per a tots els jocs: escriu el que demana `data-queda` (la pluja, pel canvas)."""
        if await self.p.query_selector(".pluja"): return await self.pluja(fins, foto)
        n = 0
        while not await self.p.query_selector(fins) and n < lletres:
            c = await self.p.evaluate("document.querySelector('.joc')?.dataset.queda?.[0] || ''")
            if not c: await self.p.wait_for_timeout(12); continue
            await self.p.keyboard.type(c); n += 1; await self.p.wait_for_timeout(espera)
            if foto and n == 22: await self.foto(foto); foto = None
            if foto and n > 22: continue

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
    assert await p.locator(".avui").is_disabled() and await p.locator(".carta").count() == 0
    await p.click(".pas.ara .pedra"); await g.foto("03-postura")
    await p.click(".text .boto")
    await p.keyboard.type("k"); assert "Busca F" in await p.inner_text(".pista")
    await p.keyboard.type("f"); await g.foto("04-teoria"); await p.keyboard.type("ff")
    await p.locator(".tecla-gran", has_text="J").wait_for(); await p.keyboard.type("jjj")
    await p.wait_for_selector(".text-gran"); await p.keyboard.type("x"); assert await p.query_selector(".ll.mal")
    await p.keyboard.press("Escape"); await p.wait_for_selector(".dialeg"); await g.foto("05-pausa")
    a = await g.esperat(); await p.keyboard.type("f"); assert a == await g.esperat(), "la pausa no atura l'entrada"
    await p.keyboard.press("Enter"); await p.wait_for_selector(".dialeg", state="detached")
    await g.practica(".fases .ara[data-f=paraules]"); await g.practica(".abans"); await g.foto("06-abans")
    assert "Castell" in await p.inner_text(".abans")
    await p.keyboard.press("Enter"); await g.juga(".premi", "07-castell"); await g.foto("08-premi")
    assert await p.locator(".tres-estrelles .plena").count() == 3
    # Un altre joc amb les mateixes paraules, i després la lliçó següent canvia de joc
    await p.click(".altre"); assert await p.locator(".dialeg .carta[data-joc=castell]").count() == 0; await g.foto("09-tria-joc"); await p.keyboard.press("Escape")
    await p.click(".seg"); assert "Orquestra" in await p.inner_text(".fases")
    await p.keyboard.press("Escape"); await p.click(".dialeg .suau"); await p.wait_for_selector(".mapa")
    assert "F J" in await p.inner_text(".pas.ara"); await p.click(".avui"); assert "Entrenament" in await p.inner_text(".cap-llico")


async def accents(nav):
    j = crea("Accents", fins("4-1"), "lila"); g = Joc(nav); p = await g.obre(jid=j["id"])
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


async def lliço_amb(nav, joc, i):
    """Cada joc dins d'una lliçó, fins al premi."""
    l = {"drac": "2-6", "regata": "5-1b"}.get(joc, "2-5c")
    j = crea("L" + joc, fins(l), ["verd", "blau", "taronja", "lila", "rosa", "turquesa", "verd"][i], joc); g = Joc(nav); p = await g.obre(jid=j["id"]); await p.evaluate(ESPIA)
    obre = p.locator(f"[data-id='{l}'], [data-obre='{l}']").first; await obre.click()
    await g.practica(".abans"); await p.click(".abans .boto"); await p.wait_for_selector(".joc, .pluja")
    if joc != "pluja":
        assert await p.locator(f".joc-{joc}").count() == 1, f"havia de sortir {joc}"
        await p.keyboard.type("9"); await p.keyboard.press("Escape"); await p.wait_for_selector(".dialeg")
        q = await p.evaluate("document.querySelector('.joc').dataset.queda"); await p.keyboard.type(q[:1] or "a")
        assert q == await p.evaluate("document.querySelector('.joc').dataset.queda"), f"{joc}: la pausa no atura l'entrada"
        await p.keyboard.press("Enter"); await p.wait_for_selector(".dialeg", state="detached")
    await g.juga(".premi", f"40-llico-{joc}"); await g.foto(f"41-premi-{joc}")
    r = json.loads(urllib.request.urlopen(f"{URL}api/jugadors/{j['id']}").read())
    assert l in r["llicons"] and r["jocs"][joc]["cops"] >= 1, joc
    if joc == "drac": assert "Barretina" in await p.inner_text(".regal")
    await g.c.close()


async def sala(nav, joc):
    """Sala de jocs: jugar una estona, perdre i desar el rècord."""
    j = crea("S" + joc, fins("8-9") if joc != "orquestra" else fins("3-1"), "taronja"); g = Joc(nav); p = await g.obre(jid=j["id"]); await p.evaluate(ESPIA)
    await p.click(f".carta[data-joc={joc}]"); await p.click(".abans .boto"); await p.wait_for_selector(".joc, .pluja")
    if joc == "pluja":
        while not (w := await p.evaluate("window.__mots || []")): await p.wait_for_timeout(50)
        await p.keyboard.type(w[-1])
    elif joc in ("regata", "orquestra"): await g.juga(".premi", f"50-sala-{joc}")
    else:
        await g.juga(".premi", f"50-sala-{joc}", 60 if joc in ("drac", "nenufars") else 90)
        if joc == "castell":
            for _ in range(60):
                if await p.query_selector(".premi"): break
                await p.keyboard.type("9"); await p.wait_for_timeout(60)
        elif joc == "cuques":
            for _ in range(3): await p.keyboard.type("9"); await g.juga(".premi", None, len(await p.evaluate("document.querySelector('.joc')?.dataset.queda || ''")))
    if joc == "pluja": await p.keyboard.press("Escape"); await p.click(".dialeg .suau")
    await p.wait_for_selector(".premi", timeout=70000)
    r = json.loads(urllib.request.urlopen(f"{URL}api/jugadors/{j['id']}").read())
    assert joc == "pluja" or r["jocs"][joc]["record"] > 0, joc
    await g.c.close()


async def derrota(nav):
    j = crea("Derrota", fins("2-6")); g = Joc(nav); p = await g.obre(jid=j["id"])
    await p.click("[data-obre='2-6']"); await g.practica(".abans"); await p.click(".abans .boto")
    await p.wait_for_selector(".dialeg", timeout=60000); assert "Gairebé" in await p.inner_text(".dialeg"); await g.foto("14-derrota")
    await p.keyboard.press("Enter"); await p.wait_for_selector(".joc-drac"); assert await p.locator(".cor:not(.buit)").count() == 3


async def dia_i_velocitat(nav):
    j = crea("Dia", fins("v-60"), "rosa"); g = Joc(nav); p = await g.obre(jid=j["id"]); await p.evaluate(ESPIA); await g.foto("60-mapa-final")
    await p.click(".avui"); await g.practica(".abans", "61-entrenament"); await p.click(".abans .boto"); await g.juga(".premi"); await g.foto("62-ronda")
    assert "ronda" in await p.inner_text(".botons") and await p.locator(".tres-estrelles").count() == 0
    await p.click(".alMapa"); await p.click("[data-obre='v-60']"); await g.practica(".abans"); await p.click(".abans .boto"); await g.juga(".premi", "63-velocitat")
    assert "Medalla de" in await p.inner_text(".premi"); await g.foto("64-medalla")
    await p.click(".alMapa"); await p.click("[data-nav=progres]"); assert await p.locator(".medalla.guanyada").count() >= 1; await g.foto("65-progres")


async def sala_llarga(nav, joc, segon):
    """La partida continua amb un segon castell o un segon drac, i es pot acabar des de la pausa."""
    j = crea("G" + joc, fins("3-1"), "blau"); g = Joc(nav); p = await g.obre(jid=j["id"])
    await p.click(f".carta[data-joc={joc}]"); await p.click(".abans .boto"); await p.wait_for_selector(".joc")
    while segon not in await p.inner_text(".marcador"): await g.juga(".premi", None, 20)
    await g.juga(".premi", None, 30); await g.foto(f"51-segon-{joc}"); await p.keyboard.press("Escape"); await p.click(".dialeg .suau"); await p.wait_for_selector(".premi")
    assert "Rècord nou" in await p.inner_text(".premi")


async def mides(nav, nom, w, h):
    j = crea("M" + nom, ["1-1", "1-2", "1-3", "1-4"], "blau")
    if nom:
        g = Joc(nav); p = await g.obre(w, h, j["id"]); await g.foto(f"30-{nom}-mapa")
        for pas in ("mapa", "progres", "granota"):
            await p.click(f"[data-nav={pas}]"); d = await p.evaluate("document.documentElement.scrollWidth - innerWidth"); assert d <= 0, f"{nom}/{pas} desborda {d}px"
        await p.click("[data-nav=mapa]"); await p.click("[data-obre='1-4b']"); await p.click(".surt"); await p.click(".dialeg .suau"); await p.click("[data-id='1-4']"); await g.foto(f"31-{nom}-teoria")
        m = await p.evaluate("(()=>{const r=document.querySelector('.lloc-teclat').getBoundingClientRect(),t=document.querySelector('.explica').getBoundingClientRect(),c=document.querySelector('.cap-llico').getBoundingClientRect();return [innerHeight-r.bottom, r.top-t.bottom, t.top-c.bottom, innerWidth-r.right]})()")
        assert min(m) >= -1, f"{nom}: la lliçó no hi cap {m}"
        if nom != "mobil":
            await p.click(".surt"); await p.click(".dialeg .suau")
            for joc in ("castell", "nenufars", "orquestra", "drac"):
                await p.click(f".carta[data-joc={joc}]"); await p.click(".abans .boto"); await p.wait_for_selector(".joc"); await g.juga(".premi", None, 3); await g.foto(f"32-{nom}-{joc}")
                await p.keyboard.press("Escape"); await p.click(".dialeg .suau"); await p.click(".alMapa")
        await g.c.close()


TORNS = asyncio.Semaphore(12)  # prou per anar de pressa sense ofegar la màquina


async def cronometra(prova, nom):
    async with TORNS: await _cronometra(prova, nom)


async def _cronometra(prova, nom):
    t = time.time()
    try: await prova
    except Exception as e: raise AssertionError(f"[{nom}] {type(e).__name__}: {e}") from e
    print(f"  {nom}: {time.time() - t:.0f} s")


async def main():
    async with async_playwright() as pw:
        # Diversos navegadors: un de sol fa cua amb tantes pàgines dibuixant alhora.
        navs = await asyncio.gather(*(pw.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"]) for _ in range(4)))
        torn = itertools.cycle(navs)
        # Les més llargues, primer.
        proves = {f.__name__: f(next(torn)) for f in (primera, accents, derrota, dia_i_velocitat)}
        proves |= {f"lliçó {x}": lliço_amb(next(torn), x, i) for i, x in enumerate(JOCS)} | {f"sala {x}": sala(next(torn), x) for x in JOCS}
        proves |= {f"sala llarga {x}": sala_llarga(next(torn), x, y) for x, y in (("castell", "Castell 2"), ("drac", "Drac 2"))}
        proves |= {f"mida {n}": mides(next(torn), n, w, h) for n, w, h in (("mobil", 390, 844), ("tauleta", 1024, 768), ("portatil", 1366, 620), ("gran", 1920, 1080))}
        r = await asyncio.gather(*(cronometra(p, n) for n, p in sorted(proves.items(), key=lambda x: not re.match(r'derrota|sala (orq|drac)|dia', x[0]))), return_exceptions=True)
        await asyncio.gather(*(n.close() for n in navs))
    mal = [e for e in r if e]
    for e in mal: print("FALLA:", type(e).__name__, str(e)[:700])
    if ERRORS: print("ERRORS DEL NAVEGADOR:", set(ERRORS))
    S.shutdown(); sys.exit(bool(mal or ERRORS))

asyncio.run(main())
