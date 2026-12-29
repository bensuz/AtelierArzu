import { disclaimer } from "./shared.ts";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function template(subject: string, lines: string[], link?: string) {
  const html = `<main lang="tr" style="max-width:560px;margin:auto;background:#fdf9f2;color:#2b2523;padding:28px;font:16px/1.6 Arial">
    <strong style="font:32px Georgia;color:#741616">Arzu’dan</strong>
    <h1 style="font:26px Georgia">${escapeHtml(subject)}</h1>
    ${lines.map((line) => `<p>${escapeHtml(line).replaceAll("\n", "<br>")}</p>`).join("")}
    ${link ? `<a style="color:#741616" href="${escapeHtml(link)}">Aboneliği doğrula</a>` : ""}
  </main>`;
  return {
    subject: `Arzu’dan | ${subject}`,
    html,
    text: ["Arzu’dan", subject, ...lines, link].filter(Boolean).join("\n\n"),
  };
}

// For future, manually confirmed transactions only. No sending hooks.
export const futureTemplates = {
  order: (reference: string, summary: string) => template("Siparişiniz onaylandı", [reference, summary]),
  payment: (reference: string, amount: string) => template("Ödemeniz alındı", [reference, amount]),
  shipping: (reference: string, carrier: string, tracking: string) =>
    template("Çantanız kargoya verildi", [reference, carrier, `Takip numarası: ${tracking}`]),
};

async function api(path: "token" | "notify/v1/send", body: object, token?: string) {
  const response = await fetch("https://useapi.useinbox.com/" + path, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("INBOXNotify request rejected");
  const result = await response.json();
  if (result?.resultStatus !== true) throw new Error("INBOXNotify acceptance unconfirmed");
  return result.resultObject;
}

// Scope authentication to one form submission. No tokens or customer data are persisted.
export async function notifySession() {
  const env = process.env;
  let token = env.INBOX_NOTIFY_TOKEN?.trim();
  if (!token) {
    if (!env.INBOX_NOTIFY_EMAIL || !env.INBOX_NOTIFY_PASSWORD) throw new Error("Missing Notify credentials");
    const result = await api("token", {
      EmailAddress: env.INBOX_NOTIFY_EMAIL,
      Password: env.INBOX_NOTIFY_PASSWORD,
    });
    if (typeof result?.access_token !== "string" || !result.access_token.trim())
      throw new Error("INBOXNotify authentication failed");
    token = result.access_token;
  }
  return async (to: string, content: ReturnType<typeof template>) => {
    await api("notify/v1/send", {
      from: { name: "Arzu’dan", email: env.INBOX_FROM },
      to: [{ email: to }],
      subject: content.subject,
      htmlContent: content.html,
    }, token);
  };
}

export function acknowledgement() {
  return template("Talebiniz alındı", [
    "Teşekkür ederim. Talebinizi inceleyip size e-posta ile döneceğim.",
    disclaimer,
    "Bu e-posta sipariş veya ödeme onayı değildir. Ürün uygunluğunu, fiyatı, kargo ücretini ve teslim süresini ayrıca görüşeceğiz.",
  ]);
}
