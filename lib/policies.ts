export const policyPages = [
  { slug: "teslimat-ve-iade", field: "deliveryAndReturns", title: "Teslimat, İade ve Cayma Hakkı" },
  { slug: "gizlilik", field: "privacyPolicy", title: "Gizlilik Politikası" },
  { slug: "cerezler", field: "cookiePolicy", title: "Çerez Politikası" },
  { slug: "satis-ve-siparis", field: "salesProcess", title: "Satış ve Sipariş Süreci" },
  { slug: "kvkk", field: "privacyNotice", title: "KVKK Aydınlatma Metni" }
] as const;

// A blank Studio block or an editorial placeholder must never unlock live collection.
export function publishableBody(body: unknown): body is unknown[] {
  if (!Array.isArray(body)) return false;
  const text = body.map((block) => {
    if (block?._type !== "block" || !Array.isArray(block.children)) return "";
    return block.children.map((span: { text?: string }) =>
      typeof span?.text === "string" ? span.text : ""
    ).join("");
  }).join("\n").trim();
  return Boolean(text) && !/\[[^\]]+\]|\bTODO\b|^taslak\b|yürürlükte değildir/im.test(text);
}

export const policyQuery = `*[_type == "siteSettings"] | order(_updatedAt desc)[0]{
  ${policyPages.map(({ field }) => field).join(", ")}, "updatedAt": _updatedAt
}`;
