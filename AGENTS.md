# Plou lletres: instruccions per a agents

- Tot el text visible, els noms i els comentaris són en **català**. Públic: nens a partir de 8 anys. Frases curtes.
- Sense dependències ni compilació: `servidor.py` (biblioteca estàndard + SQLite) i mòduls ES a `web/js/`.
- `llicons.js`: contingut. Una paraula només pot fer servir tecles ja apreses; ho comprova `proves/llicons.test.mjs`. Passa també un corrector català.
- `entrada.js`: l'única entrada de text. Llegeix el text produït, no les tecles, perquè les tecles mortes (à, é, ï) funcionin a tot arreu. No hi afegeixis lectura de caràcters per `keydown`.
- `teclat.js`: teclat ISO espanyol, dits i explicacions. `pluja.js`: joc en canvas. `app.js`: pantalles. `dibuixos.js`: SVG.
- Les estrelles les calcula el servidor (95 % = 3, 85 % = 2). Només compten Paraules i Pluja.
- `dades/` conté progrés real de jugadors: no l'esborris mai ni el facis servir per a proves.
- Executa les tres proves del README després de cada canvi i mira les captures.
