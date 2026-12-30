// WhatsApp, Instagram ve Facebook bağlantı kapaklarını (1200 × 630) üretir.
// Kullanım: node scripts/share/build.mjs
// Burada olmayan yeni ürünler kapaksız kalmaz, lib/share-image.ts fotoğrafı otomatik küçültür.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { pins, tones } from "../pinterest/pins.mjs";
import { baseCss, catalog, logo, photo, renderAll, root } from "../pinterest/render.mjs";

const tall = {
  flora: ["flora", 0, [170, 0, 823]], siena: ["siena", 0, [160, 0, 850]],
  oliva: ["oliva", 0, [130, 0, 850]], rosso: ["rosso", 0, [170, 0, 850]]
};
const wide = {
  luna: ["luna", 0, [0, 310, 1122]], marina: ["marina", 3, [0, 345, 1122]], livia: ["livia", 0, [0, 250, 1122]],
  kakao: ["kakao", 0, [0, 300, 1086]], terra: ["terra", 0, [0, 430, 1086]], viola: ["viola", 0, [130, 604, 874]]
};
const pages = [
  { id: "genel", line: "El örgüsü çantalar", items: [tall.flora, wide.luna, wide.marina] },
  { id: "hediye-rehberi", line: "Hediye rehberi", items: [tall.rosso, wide.livia, wide.terra] },
  { id: "yilbasi-hediyeleri", line: "Yılbaşı hediyeleri", items: [tall.rosso, wide.luna, wide.viola] },
  { id: "sevgililer-gunu-hediyeleri", line: "Sevgililer Günü hediyeleri", items: [tall.flora, wide.luna, wide.livia] },
  { id: "anneler-gunu-hediyeleri", line: "Anneler Günü hediyeleri", items: [tall.siena, wide.marina, wide.kakao] },
  { id: "dogum-gunu-hediyeleri", line: "Doğum günü hediyeleri", items: [tall.oliva, wide.terra, wide.viola] }
];
// Fotoğraf 590 × 630. crop: [x, y, genişlik]
const crops = {
  flora: [0, 90, 1122], luna: [0, 130, 1122], livia: [0, 40, 1122], marina: [0, 200, 1122], mila: [0, 200, 1122],
  oliva: [0, 80, 1086], rosso: [0, 110, 1086], siena: [0, 80, 1086], terra: [0, 170, 1086], kakao: [0, 150, 1086], viola: [75, 283, 960]
};
const products = pins.filter((p) => p.type === "product" && crops[p.slug]).map((p) => ({ id: p.slug, product: p }));

const css = `${baseCss}
body{width:1200px;height:630px;overflow:hidden;display:flex;font-family:C;color:#741616}
.text{flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:52px 48px 44px}
h1{font-weight:400;font-size:176px;line-height:.9;letter-spacing:-.04em;margin-left:-6px}
p{font-weight:500;line-height:1;text-wrap:balance}.product p{font-size:48px;line-height:1.08;margin-top:26px}.product .logo{width:168px}
.page p{font-size:76px;letter-spacing:-.025em;line-height:.95}.page .logo{width:280px}
.grid{display:grid;grid-template:315px 315px/370px 390px}.grid img:first-child{grid-row:span 2}`;

async function html({ id, product, line, items }) {
  if (product) {
    const src = await photo(product.slug, product.photo, crops[product.slug], 590, 630, `${id}.png`);
    return `<body class="product ${tones[product.slug] ?? "cream"}"><img src="${src}"><div class="text"><div><h1>${catalog.get(product.slug).name}</h1><p>${product.line}</p></div>${logo}</div>`;
  }
  const cells = await Promise.all(items.map(([slug, i, crop], n) => photo(slug, i, crop, n ? 390 : 370, n ? 315 : 630, `${id}-${n}.png`)));
  return `<body class="page cream"><div class="text">${logo}<p>${line}</p></div><div class="grid">${cells.map((src) => `<img src="${src}">`).join("")}</div>`;
}

const outDir = path.join(root, "public/paylasim");
await renderAll([...pages, ...products], { width: 1200, height: 630, css, html, outDir, quality: 82 });

const blogDir = path.join(root, "public/images/blog");
const blog = fs.readdirSync(blogDir).filter((f) => f.endsWith(".webp")).map((f) => path.parse(f).name);
await Promise.all(blog.map((name) => sharp(path.join(blogDir, `${name}.webp`)).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(outDir, `blog-${name}.jpg`))));

const manifest = { pages: pages.map((p) => p.id), products: products.map((p) => p.id), blog };
fs.writeFileSync(path.join(root, "lib/share-covers.json"), `${JSON.stringify(manifest, null, 2)}\n`);
