// Pinterest görsellerini (1000 × 1500) ve toplu yükleme CSV'sini üretir.
// Kullanım: node scripts/pinterest/build.mjs [--start=2027-01-04] [--only=flora-urun]
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";
import { pins, tones } from "./pins.mjs";

const run = promisify(execFile);
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const start = arg("start") ?? "2027-01-04";
const only = arg("only");
const root = path.resolve(import.meta.dirname, "../..");
const site = "https://www.arzudan.com.tr";
const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "djdr5d78";
const outDir = path.join(root, "public/pinterest");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pins-"));

if (Number.isNaN(Date.parse(start))) throw new Error(`Geçersiz tarih: ${start}`);
const ids = new Set(pins.map((p) => p.id));
if (ids.size !== pins.length) throw new Error("Tekrarlanan pin id'si var");
for (const p of pins) {
  if (p.title.length > 100 || p.description.length > 500) throw new Error(`${p.id}: metin Pinterest sınırını aşıyor`);
}

const query = `*[_type=="product"]{name,"slug":slug.current,"images":[image.asset->url]+coalesce(gallery[].asset->url,[])}`;
const response = await fetch(`https://${project}.api.sanity.io/v2025-01-01/data/query/production?perspective=published&query=${encodeURIComponent(query)}`);
if (!response.ok) throw new Error(`Sanity ${response.status}`);
const catalog = new Map((await response.json()).result.map((p) => [p.slug.replace(/^\/+/, ""), { ...p, images: [...new Set(p.images.filter(Boolean))] }]));

const sources = new Map();
async function photo(slug, index, [left, top, width], outWidth, outHeight, name) {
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
const fonts = "node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond";
const face = (subset, range, kind) => `@font-face{font-family:C;font-weight:300 700;font-style:${kind};src:url(${asset(`${fonts}-${subset}-wght-${kind}.woff2`)});unicode-range:${range}}`;
const latinExt = "U+0100-0130,U+0132-02AF,U+1E00-1EFF";
const latin = "U+0000-00FF,U+0131,U+2000-206F";
const css = `${["normal", "italic"].map((k) => face("latin", latin, k) + face("latin-ext", latinExt, k)).join("")}
*{box-sizing:border-box;margin:0}body{position:relative;width:1000px;height:1500px;overflow:hidden;font-family:C;background:#fdf9f2;color:#741616}
img{display:block}p{font-weight:500;letter-spacing:-.015em}
.product{padding:0 40px}.product h1{height:290px;font-weight:400;font-size:270px;line-height:290px;letter-spacing:-.04em;margin-left:-8px;padding-top:8px}
.product .row{height:114px;display:flex;align-items:center;justify-content:space-between}.product p{font-size:46px;letter-spacing:0}
.product .logo{width:128px}
.cream{background:#f6eee2}.sand{background:#eadfd0}.blush{background:#f3e4e2}
.burgundy{background:#741616}.clay{background:#8f2d2d}.sage{background:#4f5846}
.burgundy,.clay,.sage{color:#fdf9f2}.burgundy .logo,.clay .logo,.sage .logo,.full .logo{filter:brightness(0) invert(1)}
.full{color:#fdf9f2}.shade{position:absolute;inset:auto 0 0;height:760px;background:linear-gradient(to top,rgba(28,12,10,.86),rgba(28,12,10,.62) 38%,rgba(28,12,10,.22) 72%,transparent)}
.full p{position:absolute;left:52px;right:52px;bottom:150px;font-size:124px;line-height:.92;letter-spacing:-.03em;text-wrap:balance}
.full .logo{position:absolute;left:52px;bottom:44px;width:128px}
.full.top .shade{inset:0 0 auto;transform:scaleY(-1)}.full.top p{top:52px;bottom:auto}.full.top .logo{top:318px;bottom:auto}
.trio p{position:absolute;left:36px;right:36px;top:40px;font-size:122px;line-height:.92;letter-spacing:-.035em;text-wrap:balance}
.trio .grid{position:absolute;left:40px;bottom:114px;display:grid;grid-template:512px 512px/580px 324px;gap:16px}.trio .grid img:first-child{grid-row:span 2}
.trio .logo{position:absolute;left:40px;bottom:22px;width:112px}`;

const logo = `<img class="logo" src="${asset("public/images/arzudan-logo.png")}">`;

async function html(pin) {
  if (pin.type === "trio") {
    const cells = await Promise.all(pin.items.map(([slug, i, crop], n) => photo(slug, i, crop, n ? 324 : 580, n ? 512 : 1040, `${pin.id}-${n}.png`)));
    return `<body class="trio"><p>${pin.line}</p><div class="grid">${cells.map((src) => `<img src="${src}">`).join("")}</div>${logo}`;
  }
  if (pin.type === "product") {
    const src = await photo(pin.slug, pin.photo, pin.crop, 920, 1096, `${pin.id}.png`);
    return `<body class="product ${tones[pin.slug] ?? "cream"}"><h1>${catalog.get(pin.slug).name}</h1><img src="${src}"><div class="row"><p>${pin.line}</p>${logo}</div>`;
  }
  const src = await photo(pin.slug, pin.photo, pin.crop, 1000, 1500, `${pin.id}.png`);
  return `<body class="full ${pin.textAt ?? ""}"><img src="${src}"><div class="shade"></div><p>${pin.line}</p>${logo}`;
}

fs.mkdirSync(outDir, { recursive: true });
try {
  const queue = pins.filter((p) => !only || p.id === only);
  if (!queue.length) throw new Error(`Pin bulunamadı: ${only}`);
  // Her işçi kendi Chrome profiliyle çalışır.
  await Promise.all([0, 1, 2, 3].map(async (worker) => {
    for (let pin = queue.shift(); pin; pin = queue.shift()) {
      const page = path.join(tmp, `${pin.id}.html`);
      const shot = path.join(tmp, `${pin.id}-shot.png`);
      fs.writeFileSync(page, `<!doctype html><html lang="tr"><meta charset="utf-8"><style>${css}</style>${await html(pin)}`);
      await run(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
        "--window-size=1000,1500", "--virtual-time-budget=3000", `--user-data-dir=${path.join(tmp, `profile-${worker}`)}`, `--screenshot=${shot}`, pathToFileURL(page).href], { timeout: 60000 });
      await sharp(shot).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(outDir, `${pin.id}.jpg`));
      console.log(pin.id);
    }
  }));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

// Günde iki pin: 12.00 ve 20.00 (Türkiye). Pinterest tarihi UTC bekliyor.
const publishDate = (n) => {
  const d = new Date(`${start}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Math.floor(n / 2));
  d.setUTCHours(n % 2 ? 17 : 9);
  return d.toISOString().slice(0, 19);
};
const link = (pin) => {
  const url = new URL(pin.path ?? `/urunler/${pin.slug}`, site);
  for (const [k, v] of Object.entries({ source: "pinterest", medium: "organic_social", campaign: "ilk_secki", content: pin.id })) url.searchParams.set(`utm_${k}`, v);
  return url.href;
};
const quote = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
const rows = [
  ["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"],
  ...pins.map((p, n) => [p.title, `${site}/pinterest/${p.id}.jpg`, p.board, "", p.description, link(p), publishDate(n), p.keywords])
];
fs.writeFileSync(path.join(root, "docs/pinterest/pinterest-toplu-yukleme.csv"), rows.map((r) => r.map(quote).join(",")).join("\n") + "\n");
console.log(`${pins.length} pin, ilk ${publishDate(0)}, son ${publishDate(pins.length - 1)} (UTC)`);
