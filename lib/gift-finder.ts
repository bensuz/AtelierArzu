import type { Product } from "./types";

export const recipients = {
  partner: "Sevgilim",
  mother: "Annem",
  friend: "Arkadaşım",
  self: "Kendim"
};

export const styles = {
  natural: "Sade ve doğal",
  bright: "Renkli ve enerjik",
  classic: "Klasik ve zarif",
  romantic: "Romantik"
};

export const budgets = {
  low: "1.500 TL’ye kadar",
  mid: "1.500 TL üzeri – 2.000 TL",
  high: "2.000 TL üzeri",
  any: "Fark etmez"
};

export type Recipient = keyof typeof recipients;
export type Style = keyof typeof styles;
export type Budget = keyof typeof budgets;

type Profile = {
  styles: Style[];
  recipients: Recipient[];
  reason: string;
};

// Yeni ürünler için katalogdaki slug'ı kullanın. Fiyat ve stok burada tutulmaz.
const profiles: Partial<Record<string, Profile>> = {
  flora: {
    styles: ["romantic", "bright"], recipients: ["partner", "mother"],
    reason: "Renk renk çiçekler gövdeden omuz askısına kadar devam ediyor."
  },
  kakao: {
    styles: ["natural", "classic"], recipients: ["mother", "self"],
    reason: "Tek renk kahverengi örgüye küçük kare ajurlar hareket katıyor."
  },
  livia: {
    styles: ["romantic", "classic"], recipients: ["friend", "self"],
    reason: "Gri ve pembe yelpazeler, ince bir desen sevenler için."
  },
  luna: {
    styles: ["romantic", "bright"], recipients: ["partner"],
    reason: "Kırmızıyı sevenlere, kenarı kabartılı yuvarlak bir omuz çantası."
  },
  marina: {
    styles: ["natural", "bright"], recipients: ["mother", "friend"],
    reason: "Kum rengi örgü, lacivert dalgalar ve ahşap boncuklu bir kordon."
  },
  mila: {
    styles: ["classic", "romantic"], recipients: ["partner", "self"],
    reason: "Taba örgü ve altın tonunda zincir, özellikle akşam davetleri için."
  },
  oliva: {
    styles: ["bright", "natural"], recipients: ["friend", "mother"],
    reason: "Önden zeytin yeşili, yandan bakınca pembe ve mavi çizgili."
  },
  rosso: {
    styles: ["bright"], recipients: ["friend", "self"],
    reason: "Nar çiçeği kırmızısı ve açık file dokusuyla yazı sevenlere."
  },
  siena: {
    styles: ["natural", "classic"], recipients: ["mother"],
    reason: "Ekru ve kahverengi çizgilerin arasında küçük bir örgü çiçek var."
  },
  terra: {
    styles: ["natural", "romantic"], recipients: ["partner", "self"],
    reason: "Kiremit tonları, krem çizgiler ve kapağın ucunda ince bir püskül."
  },
  viola: {
    styles: ["classic", "bright"], recipients: ["friend", "partner"],
    reason: "Elde taşınan bir çanta sevenlere mor örgü ve kısa, sarmalı sap."
  }
};

function inBudget(price: number, budget: Budget) {
  switch (budget) {
    case "low": return price <= 1500;
    case "mid": return price > 1500 && price <= 2000;
    case "high": return price > 2000;
    case "any": return true;
  }
}

export function findGifts<T extends Pick<Product, "slug" | "priceAmount" | "availability">>(
  products: T[], recipient: Recipient, style: Style, budget: Budget
) {
  return products.flatMap((product) => {
    const { priceAmount, availability, slug } = product;
    if (availability === "Tükendi" || !priceAmount || priceAmount <= 0 ||
        !Number.isFinite(priceAmount) || !inBudget(priceAmount, budget)) return [];
    const profile = profiles[slug];
    const matchesStyle = profile?.styles.includes(style) ?? false;
    const score = (matchesStyle ? 8 : 0) + (profile?.recipients.includes(recipient) ? 4 : 0)
      + (profile?.styles[0] === style ? 2 : 0) + (availability === "Hazır" ? 1 : 0);
    return [{ product, reason: profile?.reason, matchesStyle, score }];
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}
