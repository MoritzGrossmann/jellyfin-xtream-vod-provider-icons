# Jellyfin Tag Icons

CSS-Plugin für Jellyfin: ersetzt in der Detailansicht von Filmen und Serien bestimmte **Tags**
(Streaming-Anbieter, Qualitätsstufen) durch Icons aus [`icons/`](icons).
Inspiriert von [Druidblack/jellyfin-icon-metadata](https://github.com/Druidblack/jellyfin-icon-metadata).

## Installation

`Dashboard -> Allgemein -> Benutzerdefinierter CSS-Code`:

```css
@import url("https://cdn.jsdelivr.net/gh/MoritzGrossmann/jellyfin-xtream-vod-provider-icons@v1.0.0/tag-icon.css");
```

`@v1.0.0` ist ein Release-Tag. jsDelivr cached Tags dauerhaft und unveränderlich, `@main` dagegen bis zu 12 h (der Browser zusätzlich 7 Tage) - Änderungen kämen dort verzögert an. Die Icons werden mit relativen Pfaden eingebunden, CSS und Icons kommen also immer aus derselben Version.

## Neue Version veröffentlichen

Nach dem Push auf `main` warten, bis die GitHub Action `tag-icon.css` neu gebaut hat (`git pull`), dann:

```powershell
git tag v1.0.1
git push origin v1.0.1
```

Danach in Jellyfin die Versionsnummer in der `@import`-URL anpassen. Die neue URL wurde noch nie geladen, es gibt also keine Cache-Probleme.

## Funktionsweise

CSS kann keinen Text matchen. Jellyfin rendert Tags aber als Link
`#/list?type=tag&tag=<Name>&serverId=...`, daher wird auf das `href` gematcht:

```css
.itemTags a[href*="tag=Netflix&" i] { ... }
```

Leerzeichen im Tag werden zu `%20`, `+` zu `%2B` (z. B. `tag=Disney%2B&`).

## Konfiguration: Tag -> Icon

Das Mapping steht in [`tags.json`](tags.json), `tag-icon.css` wird daraus **generiert**:

```json
{
  "baseUrl": "https://cdn.jsdelivr.net/gh/.../icons",
  "defaultHeight": 25,
  "tags": {
    "Netflix": "netflix.png",
    "RTL+": { "icon": "rtl-plus.png", "height": 20 }
  }
}
```

- Key = Tag-Name genau wie in Jellyfin (Groß/Kleinschreibung egal, Sonderzeichen werden automatisch kodiert).
- Value = Dateiname in `icons/`, oder Objekt mit `icon` und optionaler `height` (px).
- Die Breite wird automatisch aus den PNG-Abmessungen berechnet.

Neuen Tag hinzufügen: Icon nach `icons/` legen, Eintrag in `tags.json` ergänzen, dann pushen. Die GitHub Action [`build-css.yml`](.github/workflows/build-css.yml) baut `tag-icon.css` automatisch neu und committet sie (jsDelivr liefert die eingecheckte Datei aus). Lokal bauen geht auch:

```powershell
npm run build
```

Benötigt Node.js (keine Abhängigkeiten).

## Hinweis

Das Präfix „Tags:“ und die Kommas zwischen den Tags sind normaler Text und bleiben sichtbar.
