FROM node:22-alpine AS proves-web
WORKDIR /src
COPY web ./web
COPY proves/llicons.test.mjs ./proves/
RUN node --test proves/llicons.test.mjs && touch /fet

FROM python:3.14-alpine
WORKDIR /app
COPY servidor.py ./
COPY web ./web
# Sense proves verdes no hi ha imatge.
COPY --from=proves-web /fet /tmp/fet
COPY proves/prova_servidor.py ./proves/
RUN python -W ignore proves/prova_servidor.py && chmod -R a+rX /app && rm -rf proves /tmp/fet __pycache__ && mkdir /dades && chown 65532:65532 /dades
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
USER 65532:65532
EXPOSE 8790
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD ["python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8790/salut', timeout=4)"]
ENTRYPOINT ["python", "servidor.py", "--dades", "/dades/plou-lletres.db"]
