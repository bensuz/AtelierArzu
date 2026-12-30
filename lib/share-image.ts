import covers from "@/lib/share-covers.json";

/** WhatsApp büyük görselleri atlayabildiği için paylaşım kapakları küçük JPEG olarak hazırlanır. */
const size = { width: 1200, height: 630 };
const has = (list: string[], id: string) => list.includes(id);

export type ShareImage = { url: string; alt: string; width?: number; height?: number };

/**
 * Sayfanın hazır kapağını döndürür (scripts/share/build.mjs).
 * Kapağı olmayan yeni ürün ve yazılarda Sanity fotoğrafı aynı ölçüye krem zeminle sığdırılır.
 */
export function shareImage(path: string, image?: { url: string; alt: string }): ShareImage {
  const [section, slug] = path.split("/").filter(Boolean);
  if (section === "urunler" && slug && has(covers.products, slug)) {
    return { url: `/paylasim/${slug}.jpg`, alt: image?.alt ?? "El örgüsü çanta", ...size };
  }
  if (section && !slug && has(covers.pages, section)) {
    return { url: `/paylasim/${section}.jpg`, alt: "Arzu’dan el örgüsü çantalarla hediye seçkisi", ...size };
  }
  const blog = image?.url.match(/^\/images\/blog\/([\w-]+)\.webp$/)?.[1];
  if (image && blog && has(covers.blog, blog)) return { url: `/paylasim/blog-${blog}.jpg`, alt: image.alt, ...size };
  if (image?.url.startsWith("https://cdn.sanity.io/")) {
    const url = new URL(image.url);
    url.search = new URLSearchParams({ w: "1200", h: "630", fit: "fill", bg: "f6eee2", fm: "jpg", q: "80" }).toString();
    return { url: url.href, alt: image.alt, ...size };
  }
  if (image && !image.url.endsWith("/atelier-hero.png")) return image;
  return { url: "/paylasim/genel.jpg", alt: "Arzu’dan el örgüsü çantalar: Flora, Luna ve Marina", ...size };
}
