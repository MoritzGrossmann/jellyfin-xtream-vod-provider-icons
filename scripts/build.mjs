// Baut tag-icon.css aus tags.json.  Aufruf: node scripts/build.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "tags.json"), "utf8"));
const defaultHeight = config.defaultHeight ?? 25;
// Ohne baseUrl: relative Pfade (relativ zur CSS-Datei). So gehoeren CSS und Icons am CDN immer zur selben Version.
const baseUrl = config.baseUrl ? config.baseUrl.replace(/\/$/, "") : "icons";

// Breite aus den PNG-Abmessungen (IHDR) berechnen, damit nichts verzerrt wird.
function pngSize(file) {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

const blocks = [`/* GENERIERT aus tags.json via "node scripts/build.mjs" - nicht von Hand editieren. */\n`];

for (const [tag, entry] of Object.entries(config.tags)) {
  const { icon, height = defaultHeight } = typeof entry === "string" ? { icon: entry } : entry;
  const file = join(root, "icons", icon);
  if (!existsSync(file)) throw new Error(`Icon fehlt fuer Tag "${tag}": icons/${icon}`);
  const { w, h } = pngSize(file);
  const width = Math.round((height * w) / h);
  // Jellyfin baut den Link mit encodeURIComponent(tag); "&" begrenzt den Wert.
  const sel = `.itemTags a[href*="tag=${encodeURIComponent(tag)}&" i]`;
  blocks.push(`/* ${tag} */
${sel} {
    font-size: 0 !important;
    color: transparent !important;
    background: none !important;
    padding: 0 !important;
}
${sel}::before {
    content: "";
    display: inline-block;
    width: ${width}px;
    height: ${height}px;
    background: url('${baseUrl}/${encodeURI(icon)}') center / contain no-repeat;
    vertical-align: middle;
    margin-right: 5px;
}
.itemTags.focuscontainer-x > ${sel.replace(".itemTags ", "")}:hover,
.itemTags.focuscontainer-x > ${sel.replace(".itemTags ", "")}:focus {
    background: none !important;
    filter: none !important;
    border: none !important;
}
`);
}

const out = join(root, config.output ?? "tag-icon.css");
writeFileSync(out, blocks.join("\n"));
console.log(`${Object.keys(config.tags).length} Tags -> ${out}`);
