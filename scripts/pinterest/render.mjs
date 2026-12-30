// Pin ve paylaşım kapaklarının ortak parçaları: katalog fotoğrafları, yazı tipi, Chrome ile görsel alma.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
export const root = path.resolve(import.meta.dirname, "../..");
const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "djdr5d78";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pins-"));

const query = `*[_type=="product"]{name,"slug":slug.current,"images":[image.asset->url]+coalesce(gallery[].asset->url,[])}`;
const response = await fetch(`https://${project}.api.sanity.io/v2025-01-01/data/query/production?perspective=published&query=${encodeURIComponent(query)}`);
if (!response.ok) throw new Error(`Sanity ${response.status}`);
export const catalog = new Map((await response.json()).result.map((p) => [p.slug.replace(/^\/+/, ""), { ...p, images: [...new Set(p.images.filter(Boolean))] }]));

const sources = new Map();
export async function photo(slug, index, [left, top, width], outWidth, outHeight, name) {
  const url = catalog.get(slug)?.images[index];
  if (!url) throw new Error(`${slug} için ${index}. görsel yok`);
  if (!sources.has(url)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    sources.set(url, Buffer.from(await r.arrayBuffer()));
  }
  const file = path.join(tmp, name);
  await sharp(sources.get(url))
    .extract({ left, top, width, height: Math.round((width * outHeight) / outWidth) })
    .resize(outWidth, outHeight, { kernel: "lanczos3" })
    .png()
    .toFile(file);
  return pathToFileURL(file).href;
}

const asset = (p) => pathToFileURL(path.join(root, p)).href;
export const logo = `<img class="logo" src="${asset("public/images/arzudan-logo.png")}">`;
const fonts = "node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond";
const face = (subset, range, kind) => `@font-face{font-family:C;font-weight:300 700;font-style:${kind};src:url(${asset(`${fonts}-${subset}-wght-${kind}.woff2`)});unicode-range:${range}}`;
const latinExt = "U+0100-0130,U+0132-02AF,U+1E00-1EFF";
const latin = "U+0000-00FF,U+0131,U+2000-206F";
export const baseCss = `${["normal", "italic"].map((k) => face("latin", latin, k) + face("latin-ext", latinExt, k)).join("")}
*{box-sizing:border-box;margin:0}img{display:block}
.cream{background:#f6eee2}.sand{background:#eadfd0}.blush{background:#f3e4e2}
.burgundy{background:#741616}.clay{background:#8f2d2d}.sage{background:#4f5846}
.burgundy,.clay,.sage{color:#fdf9f2}.burgundy .logo,.clay .logo,.sage .logo,.full .logo{filter:brightness(0) invert(1)}`;

/** items: { id }[]. html(item) gövdeyi döndürür. Dört Chrome yan yana çalışır, geçici dosyalar sonunda silinir. */
export async function renderAll(items, { width, height, css, html, outDir, quality }) {
  const queue = [...items];
  fs.mkdirSync(outDir, { recursive: true });
  try {
    await Promise.all([0, 1, 2, 3].map(async (worker) => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const page = path.join(tmp, `${item.id}.html`);
        const shot = path.join(tmp, `${item.id}-shot.png`);
        fs.writeFileSync(page, `<!doctype html><html lang="tr"><meta charset="utf-8"><style>${css}</style>${await html(item)}`);
        await run(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
          `--window-size=${width},${height}`, "--virtual-time-budget=3000", `--user-data-dir=${path.join(tmp, `profile-${worker}`)}`, `--screenshot=${shot}`, pathToFileURL(page).href], { timeout: 60000 });
        await sharp(shot).jpeg({ quality, mozjpeg: true }).toFile(path.join(outDir, `${item.id}.jpg`));
        console.log(item.id);
      }
    }));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
