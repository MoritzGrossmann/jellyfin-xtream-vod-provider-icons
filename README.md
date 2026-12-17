# Jellyfin Tag Icons

CSS-Plugin für Jellyfin: ersetzt in der Detailansicht von Filmen und Serien bestimmte **Tags**
(Streaming-Anbieter, Qualitätsstufen) durch Icons aus [`icons/`](icons).
Inspiriert von [Druidblack/jellyfin-icon-metadata](https://github.com/Druidblack/jellyfin-icon-metadata).

## Installation

`Dashboard -> Allgemein -> Benutzerdefinierter CSS-Code`:

```css
@import url("https://cdn.jsdelivr.net/gh/MoritzGrossmann/jellyfin-xtream-vod-provider-icons@main/tag-icon.css");
```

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
