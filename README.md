# Plou lletres

Joc web en català per aprendre mecanografia, pensat per a nens a partir de 8 anys.

*A Catalan touch-typing game for children: short finger lessons, then a word rain with the words they have just practised.*

![Mapa del joc](docs/mapa.png)

Cada lliçó té quatre passos:

1. **Dits**: quina tecla és i amb quin dit es prem.
2. **Tecles**: exercicis sense rellotge ni puntuació.
3. **Paraules**: una a una; les fallades tornen a sortir al final.
4. **Pluja**: cauen les paraules que s'acaben de practicar i la granota se les menja.

Són 28 lliçons en 5 mons: fila del mig, fila de dalt, fila de baix, accents i majúscules, i frases. La velocitat de la pluja surt del ritme real de cada jugador. Les estrelles premien la precisió, no la velocitat.

Cada jugador tria el seu nom en començar, sense contrasenya. El progrés es desa a SQLite, a `dades/plou-lletres.db`.

## Engegar-lo

```bash
uv run python servidor.py            # http://localhost:8790
uv run python servidor.py --port 9000 --dades /cami/joc.db
```

Amb Docker:

```bash
docker build -t plou-lletres . && mkdir -p dades && sudo chown 65532 dades
docker run -p 8790:8790 -v ./dades:/dades plou-lletres
```

No té dependències ni compilació. Cal un teclat físic espanyol (ISO).

**No el publiqueu a Internet tal com és**: no té contrasenyes i qualsevol que hi arribi pot veure o esborrar jugadors. Poseu-lo darrere d'un proxy amb autenticació i limiteu l'origen amb `--nomes-des-de` (o `PLOU_NOMES_DES_DE`), per exemple `--nomes-des-de 192.0.2.10/32`.

Cada dia es desa una còpia coherent de la base de dades a `plou-lletres.db.copia`.

| Lliçó | Pluja |
|---|---|
| ![Lliçó](docs/llico.png) | ![Pluja](docs/pluja.png) |

## Proves

```bash
node --test proves/*.test.mjs
uv run python proves/prova_servidor.py
uv run --with playwright python proves/prova_navegador.py [carpeta_captures]   # necessita Google Chrome
```

## Crèdits

Fet per [Oriol Rius](https://oriolrius.cat). La pluja i els sons es basen en [Keyfall](https://github.com/ansuofficial/keyfall) (MIT). Lletres: Andika i Fredoka (OFL, a `web/fonts/`). Projecte personal sense interès comercial.
