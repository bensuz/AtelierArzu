import { readConsent, removeAnalyticsCookies } from "./consent.ts";
import type { Product } from "./types";

type Item = {
  item_id: string;
  item_name: string;
  item_category: string;
  price?: number;
};

export function catalogueItem(product: Pick<Product, "slug" | "name" | "category" | "priceAmount">): Item {
  return {
    item_id: product.slug,
    item_name: product.name,
    item_category: product.category,
    price: product.priceAmount,
  };
}

type AnalyticsEvent =
  | { event: "view_item" | "select_item"; item: Item }
  | { event: "instagram_click"; method: "profile" | "dm" }
  | { event: "order_form_open" | "generate_lead" }
  | { event: "newsletter_signup" };

declare global {
  interface Window {
    dataLayer?: unknown[];
    "ga-disable-G-XJMXVKZ09G"?: boolean;
  }
}

const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
let started = false;
let lastPage = "";
let lastItem = "";

// Pass the arguments object expected by Google's command queue, without installing gtag.js.
function command(...args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params -- GTM distinguishes Arguments from arrays.
  if (args.length) window.dataLayer!.push(arguments);
}

const publicRoutes = new Set([
  "/",
  "/urunler",
  "/hakkimizda",
  "/blog",
  "/iletisim",
  "/siparis-rehberi",
  "/malzemeler-ve-bakim",
  "/canta-olcu-rehberi",
  "/sik-sorulan-sorular",
  "/bulten",
  "/bilgiler/kvkk",
  "/bilgiler/cerezler",
  "/bilgiler/gizlilik",
  "/bilgiler/teslimat-ve-iade",
  "/bilgiler/satis-ve-siparis",
]);

// No query, fragment, inbound referrer, document title or arbitrary 404 path.
function pagePath() {
  const path = location.pathname;
  if (publicRoutes.has(path)) return path;
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  if (
    /^\/(urunler|blog)\/[a-z][a-z0-9-]*$/.test(path) &&
    !/\d{7}/.test(path) &&
    canonical &&
    new URL(canonical).pathname === path
  )
    return path;
  return "";
}

function itemFrom(element: Element | null) {
  const raw = element?.getAttribute("data-catalogue-item");
  if (!raw) return;
  try {
    const { item_id, item_name, item_category, price } = JSON.parse(raw);
    if (
      ![item_id, item_name, item_category].every(
        (field) => typeof field === "string" && field.length > 0 && !/@|(?:\d[\s().+-]*){7}/.test(field),
      )
    )
      return;
    return { item_id, item_name, item_category, ...(Number.isFinite(price) && { price }) } as Item;
  } catch {
    return;
  }
}

function currentItem() {
  if (!location.pathname.startsWith("/urunler/")) return;
  for (const node of document.querySelectorAll("#urun-cta[data-catalogue-item]")) {
    const item = itemFrom(node);
    if (item && location.pathname === "/urunler/" + item.item_id) return item;
  }
}

export function trackingActive() {
  return started && readConsent()?.analytics === true && pagePath() === lastPage && !!lastPage;
}

export function track(input: AnalyticsEvent) {
  if (!trackingActive()) return;
  const item = "item" in input ? input.item : input.event === "newsletter_signup" ? undefined : currentItem();
  const ecommerce = item
    ? {
        currency: "TRY",
        ...(item.price !== undefined && { value: item.price }),
        items: [item],
      }
    : null;
  window.dataLayer!.push({
    event: input.event,
    ecommerce,
    method: input.event === "instagram_click" ? input.method : null,
  });
}

export function syncAnalytics(container: string | null) {
  const path = pagePath();
  if (!container || !readConsent()?.analytics) {
    if (started) {
      started = false;
      window["ga-disable-G-XJMXVKZ09G"] = true;
      command("consent", "update", denied);
      removeAnalyticsCookies();
      location.reload();
    }
    return;
  }
  if (!path) {
    if (location.pathname !== lastPage) lastPage = lastItem = "";
    return;
  }
  const page = {
    page_location: location.origin + path,
    page_referrer: lastPage ? location.origin + lastPage : "",
    page_title: path === "/" ? "Arzu’dan" : path.slice(1),
  };
  if (!started) {
    started = true;
    window.dataLayer ??= [];
    command("consent", "default", denied);
    command("consent", "update", { ...denied, analytics_storage: "granted" });
    command("set", { allow_google_signals: false, allow_ad_personalization_signals: false, ...page });
    window.dataLayer.push({ ...page, "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.id = "arzudan-gtm";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(container);
    document.head.append(script);
  }
  if (lastPage !== path) {
    lastPage = path;
    lastItem = "";
    command("set", page);
    window.dataLayer!.push({ event: "page_view", ...page, ecommerce: null, method: null });
  }
  const item = currentItem();
  if (item && lastItem !== item.item_id) {
    lastItem = item.item_id;
    track({ event: "view_item", item });
  }
}

export function trackClick(event: MouseEvent) {
  if (!trackingActive() || !(event.target instanceof Element)) return;
  const link = event.target.closest("a");
  if (!link) return;
  if (link.hostname === "ig.me" || link.hostname === "www.instagram.com") {
    track({ event: "instagram_click", method: link.hostname === "ig.me" ? "dm" : "profile" });
  } else {
    const item = itemFrom(link);
    if (item) track({ event: "select_item", item });
  }
}

export function trackOpen(event: Event) {
  if (
    event.target instanceof HTMLDetailsElement &&
    event.target.open &&
    event.target.matches("#urun-cta details")
  )
    track({ event: "order_form_open" });
}
