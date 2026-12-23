"""Servidor de Plou lletres: fitxers estàtics + API JSON amb SQLite. Sense dependències."""
import argparse
import ipaddress
import json
import mimetypes
import os
import re
import sqlite3
import threading
import time
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ARREL = Path(__file__).resolve().parent
WEB = ARREL / "web"
COLORS = {"verd", "blau", "taronja", "lila", "rosa", "turquesa"}
BARRETS = {"cap", "flor", "gorra", "barretina", "busseig", "paraigua", "corona", "mag",
           "bolet", "palla", "astronauta"}
JOCS = {"pluja", "nenufars", "castell", "regata", "cuques", "orquestra", "drac"}
SENSE_ESTRELLES = {"lliure", "repas", "dia"}
MEDALLES = range(60, 201, 20)  # pulsacions per minut
MAX_COS = 64 * 1024

ESQUEMA = """
CREATE TABLE IF NOT EXISTS jugadors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nom TEXT NOT NULL,
  nom_clau TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT 'verd',
  barret TEXT NOT NULL DEFAULT 'cap',
  creat TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS llicons (
  jugador INTEGER NOT NULL REFERENCES jugadors(id) ON DELETE CASCADE,
  llico TEXT NOT NULL,
  estrelles INTEGER NOT NULL,
  precisio REAL NOT NULL,
  ppm REAL NOT NULL,
  cops INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (jugador, llico)
);
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  jugador INTEGER NOT NULL REFERENCES jugadors(id) ON DELETE CASCADE,
  llico TEXT NOT NULL,
  completa INTEGER NOT NULL,
  precisio REAL NOT NULL,
  ppm REAL NOT NULL,
  punts INTEGER NOT NULL,
  segons REAL NOT NULL,
  quan TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  joc TEXT,
  vel REAL NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS sessions_jugador ON sessions(jugador, quan);
CREATE TABLE IF NOT EXISTS encerts (
  jugador INTEGER NOT NULL REFERENCES jugadors(id) ON DELETE CASCADE,
  tipus TEXT NOT NULL CHECK (tipus IN ('tecla','paraula')),
  que TEXT NOT NULL,
  be INTEGER NOT NULL DEFAULT 0,
  malament INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (jugador, tipus, que)
);
"""


class Error(Exception):
    def __init__(self, codi, missatge):
        super().__init__(missatge)
        self.codi = codi


def estrelles(precisio):
    return 3 if precisio >= 0.95 else 2 if precisio >= 0.85 else 1


def nombre(d, clau, maxim):
    v = d.get(clau, 0)
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not 0 <= v <= maxim:
        raise Error(400, f"El valor de {clau} no és vàlid")
    return v


def nom_net(v):
    nom = " ".join(v.split()) if isinstance(v, str) else ""
    if not 1 <= len(nom) <= 16 or not nom.isprintable():
        raise Error(400, "El nom ha de tenir entre 1 i 16 lletres")
    return nom


def tria(v, valids, que):
    if not isinstance(v, str) or v not in valids:
        raise Error(400, f"{que} desconegut")
    return v


class Dades:
    def __init__(self, cami):
        self.cami = str(cami)
        with closing(self.obre()) as c:
            c.execute("PRAGMA journal_mode=WAL")
            c.executescript(ESQUEMA)
            # Bases de dades de la v0.1.0: només hi havia la pluja i no es desava quin joc era.
            columnes = {f["name"] for f in c.execute("PRAGMA table_info(sessions)")}
            for nom, tipus in (("joc", "TEXT"), ("vel", "REAL NOT NULL DEFAULT 0")):
                if nom not in columnes:
                    c.execute(f"ALTER TABLE sessions ADD COLUMN {nom} {tipus}")

    def copia(self):
        """Còpia coherent al costat de la base de dades, perquè el sistema de còpies la pugui llegir en calent."""
        desti, temporal = self.cami + ".copia", self.cami + ".copia.tmp"
        Path(temporal).unlink(missing_ok=True)
        with closing(self.obre()) as c, closing(sqlite3.connect(temporal)) as d:
            c.backup(d)
        os.replace(temporal, desti)

    def obre(self):
        c = sqlite3.connect(self.cami, timeout=10)
        c.row_factory = sqlite3.Row
        c.execute("PRAGMA foreign_keys=ON")
        return c

    def llista(self, c):
        return [dict(f) for f in c.execute(
            "SELECT j.id, j.nom, j.color, j.barret, COALESCE(SUM(l.estrelles),0) AS estrelles "
            "FROM jugadors j LEFT JOIN llicons l ON l.jugador=j.id GROUP BY j.id ORDER BY j.id")]

    def jugador(self, c, jid):
        f = c.execute("SELECT id, nom, color, barret FROM jugadors WHERE id=?", (jid,)).fetchone()
        if not f:
            raise Error(404, "Aquest jugador no existeix")
        j = dict(f)
        j["llicons"] = {r["llico"]: {k: r[k] for k in ("estrelles", "precisio", "ppm", "cops")}
                        for r in c.execute("SELECT * FROM llicons WHERE jugador=?", (jid,))}
        for tipus, clau in (("tecla", "tecles"), ("paraula", "paraules")):
            j[clau] = {r["que"]: [r["be"], r["malament"]] for r in c.execute(
                "SELECT que, be, malament FROM encerts WHERE jugador=? AND tipus=?", (jid, tipus))}
        j["dies"] = {r["dia"]: r["segons"] for r in c.execute(
            "SELECT date(quan) AS dia, SUM(segons) AS segons FROM sessions "
            "WHERE jugador=? AND quan >= date('now','localtime','-13 days') GROUP BY dia", (jid,))}
        j["avui"] = c.execute("SELECT date('now','localtime')").fetchone()[0]
        j["record"] = c.execute(
            "SELECT COALESCE(MAX(punts),0) FROM sessions WHERE jugador=? AND llico='lliure'", (jid,)).fetchone()[0]
        j["ritme"] = [r[0] for r in c.execute(
            "SELECT ppm FROM sessions WHERE jugador=? AND completa=1 AND ppm>0 ORDER BY id", (jid,))]
        # Una sessió completa sense joc és de la v0.1.0: era la pluja.
        j["jocs"] = {r["nom"]: {"cops": r["cops"], "darrer": r["darrer"], "record": r["record"]} for r in c.execute(
            "SELECT COALESCE(joc,'pluja') AS nom, COUNT(*) AS cops, MAX(id) AS darrer, "
            "COALESCE(MAX(CASE WHEN llico='lliure' THEN punts END),0) AS record "
            "FROM sessions WHERE jugador=? AND completa=1 GROUP BY nom", (jid,))}
        f = c.execute("SELECT vel FROM sessions WHERE jugador=? AND joc='regata' AND completa=1 AND vel>0 "
                      "ORDER BY id DESC LIMIT 1", (jid,)).fetchone()
        j["regata"] = f["vel"] if f else 0
        vel = c.execute("SELECT COALESCE(MAX(vel),0) FROM sessions WHERE jugador=? AND completa=1 "
                        "AND llico LIKE 'v-%' AND precisio>=0.9", (jid,)).fetchone()[0]
        j["medalles"] = [m for m in MEDALLES if vel >= m]
        return j

    def crea(self, c, d):
        nom = nom_net(d.get("nom"))
        color = tria(d.get("color", "verd"), COLORS, "Color")
        try:
            r = c.execute("INSERT INTO jugadors(nom, nom_clau, color) VALUES (?,?,?)", (nom, nom.casefold(), color))
        except sqlite3.IntegrityError:
            raise Error(409, "Ja hi ha algú amb aquest nom") from None
        return self.jugador(c, r.lastrowid)

    def canvia(self, c, jid, d):
        self.jugador(c, jid)
        if "color" in d:
            c.execute("UPDATE jugadors SET color=? WHERE id=?", (tria(d["color"], COLORS, "Color"), jid))
        if "barret" in d:
            c.execute("UPDATE jugadors SET barret=? WHERE id=?", (tria(d["barret"], BARRETS, "Barret"), jid))
        return self.jugador(c, jid)

    def esborra(self, c, jid):
        self.jugador(c, jid)
        c.execute("DELETE FROM jugadors WHERE id=?", (jid,))
        return {"fet": True}

    def resultat(self, c, jid, d):
        self.jugador(c, jid)
        llico = d.get("llico")
        if not isinstance(llico, str) or not re.fullmatch(r"[a-z0-9-]{1,20}", llico):
            raise Error(400, "Lliçó desconeguda")
        completa = d.get("completa") is True
        prec, ppm = nombre(d, "precisio", 1), nombre(d, "ppm", 400)
        punts, segons = int(nombre(d, "punts", 10**8)), nombre(d, "segons", 4 * 3600)
        joc = None if d.get("joc") is None else tria(d["joc"], JOCS, "Joc")
        vel = nombre(d, "vel", 2000)
        c.execute("INSERT INTO sessions(jugador,llico,completa,precisio,ppm,punts,segons,joc,vel) "
                  "VALUES (?,?,?,?,?,?,?,?,?)", (jid, llico, completa, prec, ppm, punts, segons, joc, vel))
        for tipus, clau, llarg in (("tecla", "tecles", 1), ("paraula", "paraules", 80)):
            taula = d.get(clau, {})
            if not isinstance(taula, dict) or len(taula) > 300:
                raise Error(400, f"Dades de {clau} no vàlides")
            for que, parell in taula.items():
                if not 1 <= len(que) <= llarg or not isinstance(parell, list) or len(parell) != 2:
                    raise Error(400, f"Dades de {clau} no vàlides")
                p = {"be": parell[0], "malament": parell[1]}
                c.execute("INSERT INTO encerts VALUES (?,?,?,?,?) ON CONFLICT DO UPDATE SET "
                          "be=be+excluded.be, malament=malament+excluded.malament",
                          (jid, tipus, que, int(nombre(p, "be", 10**5)), int(nombre(p, "malament", 10**5))))
        guanyades = 0
        if completa and llico not in SENSE_ESTRELLES:
            guanyades = estrelles(prec)
            c.execute("INSERT INTO llicons(jugador,llico,estrelles,precisio,ppm) VALUES (?,?,?,?,?) "
                      "ON CONFLICT DO UPDATE SET estrelles=MAX(estrelles,excluded.estrelles), "
                      "precisio=MAX(precisio,excluded.precisio), ppm=MAX(ppm,excluded.ppm), cops=cops+1",
                      (jid, llico, guanyades, prec, ppm))
        return {"estrelles": guanyades, "jugador": self.jugador(c, jid)}


def fes_gestor(dades, xarxes=()):
    class Gestor(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        timeout = 30

        def log_message(self, *a):
            pass

        def respon(self, codi, cos, tipus="application/json; charset=utf-8"):
            if not isinstance(cos, bytes):
                cos = json.dumps(cos, ensure_ascii=False).encode()
            self.send_response(codi)
            self.send_header("Content-Type", tipus)
            self.send_header("Content-Length", str(len(cos)))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Security-Policy",
                             "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(cos)

        def cos(self):
            # Exigir JSON obliga el navegador a fer preflight: cap altra web pot escriure aquí.
            if self.headers.get_content_type() != "application/json":
                raise Error(415, "Cal enviar JSON")
            try:
                n = int(self.headers.get("Content-Length", ""))
            except ValueError:
                raise Error(411, "Falta la mida") from None
            if not 0 <= n <= MAX_COS:
                self.close_connection = True
                raise Error(413, "Massa dades")
            try:
                d = json.loads(self.rfile.read(n))
            except ValueError:
                raise Error(400, "JSON no vàlid") from None
            if not isinstance(d, dict):
                raise Error(400, "JSON no vàlid")
            return d

        def api(self, cami):
            m = re.fullmatch(r"/api/jugadors(?:/(\d{1,9})(/resultats)?)?", cami)
            if not m:
                raise Error(404, "No trobat")
            jid, res = int(m[1]) if m[1] else None, bool(m[2])
            v = self.command
            d = self.cos() if v in ("POST", "PATCH") else None
            with closing(dades.obre()) as c, c:
                if v == "GET" and not res:
                    return dades.jugador(c, jid) if jid else dades.llista(c)
                if v == "POST" and jid is None:
                    return dades.crea(c, d)
                if v == "POST" and res:
                    return dades.resultat(c, jid, d)
                if v == "PATCH" and jid and not res:
                    return dades.canvia(c, jid, d)
                if v == "DELETE" and jid and not res:
                    return dades.esborra(c, jid)
            raise Error(405, "Operació no permesa")

        def fitxer(self, cami):
            f = (WEB / unquote(cami).lstrip("/")).resolve()
            if f.is_dir():
                f = f / "index.html"
            if not f.is_relative_to(WEB) or not f.is_file():
                raise Error(404, "No trobat")
            tipus = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
            if tipus.startswith("text/"):
                tipus += "; charset=utf-8"
            self.respon(200, f.read_bytes(), tipus)

        def atén(self):
            try:
                ip = ipaddress.ip_address(self.client_address[0])
                if xarxes and not ip.is_loopback and not any(ip in x for x in xarxes):
                    raise Error(403, "Accés no permès")
                cami = urlsplit(self.path).path
                if cami == "/salut":
                    with closing(dades.obre()) as c:
                        c.execute("SELECT 1 FROM jugadors LIMIT 1").fetchone()
                    self.respon(200, {"estat": "bé"})
                    return
                if cami.startswith("/api/"):
                    self.respon(200, self.api(cami))
                elif self.command in ("GET", "HEAD"):
                    self.fitxer(cami)
                else:
                    raise Error(405, "Operació no permesa")
            except Error as e:
                self.close_connection = self.command not in ("GET", "HEAD")
                self.respon(e.codi, {"error": str(e)})
            except ValueError:
                self.respon(400, {"error": "Petició no vàlida"})
            except ConnectionError:  # el navegador ha marxat abans d'acabar
                self.close_connection = True

        do_GET = do_HEAD = do_POST = do_PATCH = do_DELETE = atén

    return Gestor


class Servidor(ThreadingHTTPServer):
    request_queue_size = 64
    daemon_threads = True


def fes_servidor(host, port, cami, nomes_des_de=""):
    Path(cami).parent.mkdir(parents=True, exist_ok=True)
    xarxes = [ipaddress.ip_network(x.strip()) for x in nomes_des_de.split(",") if x.strip()]
    s = Servidor((host, port), fes_gestor(Dades(cami), xarxes))
    s.dades = Dades(cami)
    return s


def copia_cada_dia(dades):
    while True:
        try:
            dades.copia()
        except (OSError, sqlite3.Error) as e:
            print(f"No s'ha pogut fer la còpia: {e}", flush=True)
        time.sleep(24 * 3600)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--host", default="0.0.0.0")
    a.add_argument("--port", type=int, default=8790)
    a.add_argument("--dades", default=str(ARREL / "dades" / "plou-lletres.db"))
    a.add_argument("--nomes-des-de", default=os.environ.get("PLOU_NOMES_DES_DE", ""),
                   help="xarxes que hi poden entrar, separades per comes (per defecte, totes)")
    o = a.parse_args()
    s = fes_servidor(o.host, o.port, o.dades, o.nomes_des_de)
    threading.Thread(target=copia_cada_dia, args=(s.dades,), daemon=True).start()
    print(f"Plou lletres: http://localhost:{o.port}", flush=True)
    try:
        s.serve_forever()
    except KeyboardInterrupt:
        pass
