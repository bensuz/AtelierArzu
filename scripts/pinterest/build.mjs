// Pinterest görsellerini (1000 × 1500) ve toplu yükleme CSV'sini üretir.
// Kullanım: node scripts/pinterest/build.mjs [--start=2027-01-04] [--only=flora-urun]
import fs from "node:fs";
import path from "node:path";
import { pins, tones } from "./pins.mjs";
import { baseCss, catalog, logo, photo, renderAll, root } from "./render.mjs";

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const start = arg("start") ?? "2027-01-04";
const only = arg("only");
const site = "https://www.arzudan.com.tr";
const outDir = path.join(root, "public/pinterest");

if (Number.isNaN(Date.parse(start))) throw new Error(`Geçersiz tarih: ${start}`);
const ids = new Set(pins.map((p) => p.id));
if (ids.size !== pins.length) throw new Error("Tekrarlanan pin id'si var");
for (const p of pins) {
  if (p.title.length > 100 || p.description.length > 500) throw new Error(`${p.id}: metin Pinterest sınırını aşıyor`);
}

const css = `${baseCss}
body{position:relative;width:1000px;height:1500px;overflow:hidden;font-family:C;background:#fdf9f2;color:#741616}
p{font-weight:500;letter-spacing:-.015em}
.product{padding:0 40px}.product h1{height:290px;font-weight:400;font-size:270px;line-height:290px;letter-spacing:-.04em;margin-left:-8px;padding-top:8px}
.product .row{height:114px;display:flex;align-items:center;justify-content:space-between}.product p{font-size:46px;letter-spacing:0}
.product .logo{width:128px}
.full{color:#fdf9f2}.shade{position:absolute;inset:auto 0 0;height:760px;background:linear-gradient(to top,rgba(28,12,10,.86),rgba(28,12,10,.62) 38%,rgba(28,12,10,.22) 72%,transparent)}
.full p{position:absolute;left:52px;right:52px;bottom:150px;font-size:124px;line-height:.92;letter-spacing:-.03em;text-wrap:balance}
.full .logo{position:absolute;left:52px;bottom:44px;width:128px}
.full.top .shade{inset:0 0 auto;transform:scaleY(-1)}.full.top p{top:52px;bottom:auto}.full.top .logo{top:318px;bottom:auto}
.trio p{position:absolute;left:36px;right:36px;top:40px;font-size:122px;line-height:.92;letter-spacing:-.035em;text-wrap:balance}
.trio .grid{position:absolute;left:40px;bottom:114px;display:grid;grid-template:512px 512px/580px 324px;gap:16px}.trio .grid img:first-child{grid-row:span 2}
.trio .logo{position:absolute;left:40px;bottom:22px;width:112px}`;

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

const selected = pins.filter((p) => !only || p.id === only);
if (!selected.length) throw new Error(`Pin bulunamadı: ${only}`);
await renderAll(selected, { width: 1000, height: 1500, css, html, outDir, quality: 88 });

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
