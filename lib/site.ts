const businessCity = process.env.NEXT_PUBLIC_BUSINESS_CITY?.trim();

function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return configured?.replace(/\/+$/, "") || "https://www.arzudan.com.tr";
}

export const siteConfig = {
  name: "Arzu’dan",
  /** ASCII-safe brand name for places where typography is not supported (URLs, file names). */
  slug: "arzudan",
  url: resolveSiteUrl(),
  instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE?.trim().replace(/^@/, "") || "zuzununcantasi",
  publicEmail: "iletisim@arzudan.com.tr",
  /**
   * City shown on the contact page and FAQ. Defaults to the value used on the current site;
   * set NEXT_PUBLIC_BUSINESS_CITY to change it or to "-" to hide it until confirmed.
   */
  city: businessCity === "-" ? undefined : businessCity || "Ankara",
  maker: "Arzu",
  description:
    "El örgüsü omuz çantaları, mini tote, clutch ve yazlık çantalar. Çiçekli, renkli ve sade kroşe modelleri inceleyin, kendinize ya da sevdiklerinize birini seçin."
};

export const instagramUrl = siteConfig.instagramHandle && /^[a-zA-Z0-9._]+$/.test(siteConfig.instagramHandle)
  ? `https://www.instagram.com/${siteConfig.instagramHandle}/`
  : undefined;

export const instagramDm = `https://ig.me/m/${siteConfig.instagramHandle}`;

export function absoluteUrl(path = "") {
  return new URL(path, `${siteConfig.url}/`).toString();
}
