import json, sys, tempfile, threading, unittest, urllib.error, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import servidor


class Proves(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.s = servidor.fes_servidor("127.0.0.1", 0, Path(self.tmp.name) / "p.db")
        threading.Thread(target=self.s.serve_forever, kwargs={"poll_interval": .01}, daemon=True).start()

    def tearDown(self):
        self.s.shutdown(); self.s.server_close(); self.tmp.cleanup()

    def crida(self, cami, metode="GET", dades=None, tipus="application/json"):
        r = urllib.request.Request(f"http://127.0.0.1:{self.s.server_port}{cami}", method=metode,
                                   data=None if dades is None else json.dumps(dades).encode(), headers={"Content-Type": tipus})
        try:
            with urllib.request.urlopen(r, timeout=5) as x:
                b = x.read(); return x.status, json.loads(b) if "json" in x.headers["Content-Type"] else b
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def test_jugadors_separats(self):
        a = self.crida("/api/jugadors", "POST", {"nom": " Una "})[1]
        b = self.crida("/api/jugadors", "POST", {"nom": "Altra", "color": "lila"})[1]
        self.assertEqual(a["nom"], "Una")
        self.assertEqual(self.crida("/api/jugadors", "POST", {"nom": "UNA"})[0], 409)
        res = {"llico": "1-1", "completa": True, "precisio": .96, "ppm": 12, "punts": 50, "segons": 90, "tecles": {"f": [9, 1]}, "paraules": {"fj": [1, 0]}}
        c, r = self.crida(f"/api/jugadors/{a['id']}/resultats", "POST", res)
        self.assertEqual((c, r["estrelles"], r["jugador"]["tecles"]), (200, 3, {"f": [9, 1]}))
        r = self.crida(f"/api/jugadors/{a['id']}/resultats", "POST", {**res, "precisio": .5})[1]
        self.assertEqual((r["estrelles"], r["jugador"]["llicons"]["1-1"]["estrelles"], r["jugador"]["tecles"]["f"]), (1, 3, [18, 2]))
        self.assertEqual(r["jugador"]["dies"][r["jugador"]["avui"]], 180)
        self.assertEqual(self.crida(f"/api/jugadors/{b['id']}")[1]["llicons"], {})
        self.assertEqual(self.crida(f"/api/jugadors/{a['id']}", "DELETE")[0], 200)
        self.assertEqual([j["nom"] for j in self.crida("/api/jugadors")[1]], ["Altra"])

    def test_entrades_dolentes(self):
        j = self.crida("/api/jugadors", "POST", {"nom": "X"})[1]["id"]
        for d in ({"nom": ""}, {"nom": "x" * 17}, {"nom": 3}, {"nom": "ok", "color": "negre"}, {"nom": "ok", "color": []}):
            self.assertEqual(self.crida("/api/jugadors", "POST", d)[0], 400)
        for d in ({"llico": "../x"}, {"llico": "1-1", "precisio": 2}, {"llico": "1-1", "segons": -1}, {"llico": "1-1", "tecles": {"f": [1]}}, {"llico": "1-1", "tecles": {"f": [True, 1]}}):
            self.assertEqual(self.crida(f"/api/jugadors/{j}/resultats", "POST", d)[0], 400)
        self.assertEqual(self.crida(f"/api/jugadors/{j}")[1]["dies"], {})
        self.assertEqual(self.crida("/api/jugadors", "POST", {"nom": "ok"}, "text/plain")[0], 415)
        self.assertEqual(self.crida("/api/jugadors/99")[0], 404)

    def test_copia(self):
        import sqlite3
        self.crida("/api/jugadors", "POST", {"nom": "Còpia"})
        self.s.dades.copia(); self.s.dades.copia()
        c = sqlite3.connect(self.s.dades.cami + ".copia")
        self.assertEqual(c.execute("SELECT nom FROM jugadors").fetchall(), [("Còpia",)]); c.close()

    def test_origen(self):
        import ipaddress
        self.assertEqual(self.crida("/salut")[1], {"estat": "bé"})
        g = servidor.fes_gestor(self.s.dades, [ipaddress.ip_network("192.0.2.1/32")])
        for ip, codi in (("192.0.2.1", 200), ("127.0.0.1", 200), ("192.0.2.2", 403)):
            h = object.__new__(g); h.client_address = (ip, 1); h.path = "/api/jugadors"; h.command = "GET"
            rebut = []; h.respon = lambda c, *a: rebut.append(c); h.atén()
            self.assertEqual(rebut, [codi], ip)

    def test_fitxers(self):
        self.assertIn(b"Plou lletres", self.crida("/")[1])
        for c in ("/../servidor.py", "/%2e%2e/servidor.py", "/%2fetc/passwd", "/res"):
            self.assertEqual(self.crida(c)[0], 404)


if __name__ == "__main__":
    unittest.main()
