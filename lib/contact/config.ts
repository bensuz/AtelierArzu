import { emailPattern } from "./shared.ts";

export function notifyConfigured() {
  const e = process.env;
  return Boolean(e.INBOX_NOTIFY_TOKEN?.trim() ||
    (e.INBOX_NOTIFY_EMAIL && emailPattern.test(e.INBOX_NOTIFY_EMAIL) && e.INBOX_NOTIFY_PASSWORD?.trim()));
}

export function enabled(newsletter: boolean) {
  const e = process.env;
  return Boolean(
    e.VERCEL_ENV === "production" &&
    e.LEGAL_APPROVED === "true" &&
    e.DATA_TRANSFERS_APPROVED === "true" &&
    notifyConfigured() &&
    (e.CONTACT_SECRET?.trim().length ?? 0) >= 32 &&
    e.NEXT_PUBLIC_SITE_URL?.match(/^https:\/\/(?:[a-z0-9-]+\.)+[a-z]{2,}\/?$/i) &&
    [e.INBOX_FROM, e.BUSINESS_EMAIL].every((value) => value && emailPattern.test(value)) &&
    (newsletter
      ? e.DATABASE_URL && e.NEWSLETTER_ENABLED === "true" && e.IYS_READY === "true" && e.INBOX_LIST_ID && e.CONSENT_VERSION
      : e.ENQUIRIES_ENABLED === "true" && e.CONTACT_RATE_LIMIT_ID?.trim()),
  );
}
