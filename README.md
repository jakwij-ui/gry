# Gry do nauki

Gry działają w przeglądarce, można je zainstalować na tablecie i używać bez internetu. Postępy zostają wyłącznie na urządzeniu.

- `docs/` to gotowa strona (GitHub Pages). Każda gra ma własny katalog.
- `zrodla/tabliczka/` to kod gry „Wyspy tabliczki mnożenia”.

## Jak zbudować stronę

```
npm i @fontsource-variable/baloo-2
node zrodla/tabliczka/build-web.js node_modules/@fontsource-variable/baloo-2/files <katalog z nagraniami i czasy.json> zrodla/tabliczka/web/ikony docs
```

Nagrania są w `docs/tabliczka/v`, a ich długości w `zrodla/tabliczka/glos/czasy.json`. Skrypt czyści katalog wynikowy, więc nagrania trzeba najpierw skopiować w inne miejsce. Wersja w `sw.js` zmienia się sama po każdej zmianie plików, dzięki czemu tablety pobierają aktualizację.
