import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { consentRecord } from "./shared.ts";

// INBOX Marketing API. This module is used by the private job, never by the browser.
async function request(path: string, token?: string, body?: object, method = body ? "POST" : "GET") {
  const response = await fetch("https://useapi.useinbox.com/" + path, {
    method,
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (method === "GET" && (response.status === 404 || (response.ok && data.resultCode === 404))) return null;
  if (!response.ok || data.resultStatus !== true) throw new Error("INBOX request declined");
  return data.resultObject;
}

async function accessToken() {
  const e = process.env;
  if (e.INBOX_API_TOKEN) return e.INBOX_API_TOKEN;
  if (!e.INBOX_ACCOUNT_EMAIL || !e.INBOX_ACCOUNT_PASSWORD) throw new Error("Missing INBOX authentication");
  const result = await request("token", undefined, {
    EmailAddress: e.INBOX_ACCOUNT_EMAIL,
    Password: e.INBOX_ACCOUNT_PASSWORD,
  });
  if (typeof result?.access_token !== "string" || !result.access_token)
    throw new Error("INBOX authentication failed");
  return result.access_token as string;
}

export async function syncInbox(sql: postgres.Sql) {
  const e = process.env;
  if (e.LEGAL_APPROVED !== "true" || e.DATA_TRANSFERS_APPROVED !== "true" || !e.INBOX_LIST_ID)
    throw new Error("INBOX sync is disabled");
  const list = encodeURIComponent(e.INBOX_LIST_ID);
  const token = await accessToken();
  const totals = { added: 0, withdrawn: 0, suppressed: 0, review: 0, failed: 0 };
  // Re-read each address under a lock so a concurrent run cannot add it twice.
  const addresses = await sql`SELECT DISTINCT email FROM newsletter_events`;
  for (const { email } of addresses) {
    try {
      await sql.begin(async (tx) => {
        await tx`SELECT pg_advisory_xact_lock(hashtext(${email}))`;
        const [latest] = await tx`SELECT * FROM newsletter_events WHERE email=${email}
          ORDER BY occurred DESC, action DESC LIMIT 1`;
        if (!latest) return;
        const [known] = await tx`SELECT inbox_contact_id FROM newsletter_events WHERE email=${email}
          AND inbox_contact_id IS NOT NULL ORDER BY occurred DESC LIMIT 1`;
        const canAdd =
          e.NEWSLETTER_ENABLED === "true" &&
          e.IYS_READY === "true" &&
          latest.action === "confirmed" &&
          latest.iys_recorded_at &&
          latest.version === e.CONSENT_VERSION &&
          latest.wording === consentRecord &&
          latest.source === "website-double-opt-in";
        if (!known && !canAdd) return;
        const contact = await request(
          "inbox/v1/contacts/" + encodeURIComponent(known?.inbox_contact_id ?? email),
          token,
        );
        if (contact === null) {
          // A deleted contact may have been suppressed. Never recreate it automatically.
          if (known) {
            totals.review++;
            return;
          }
          const id = await request("inbox/v1/contactlists/" + list + "/add", token, { email });
          if (typeof id !== "string" || !id) throw new Error("Missing contact ID");
          await tx`UPDATE newsletter_events SET inbox_contact_id=${id} WHERE id=${latest.id}`;
          totals.added++;
          return;
        }
        if (!contact?.id || contact.email?.toLowerCase() !== email)
          throw new Error("Unexpected INBOX contact");
        if (contact.status === 3 && latest.action !== "withdrawn") {
          await tx`INSERT INTO newsletter_events(id,email,action,source,inbox_contact_id)
            VALUES (${randomUUID()},${email},'withdrawn','inbox',${contact.id})`;
          await tx`DELETE FROM newsletter_pending WHERE email=${email}`;
          totals.withdrawn++;
        } else if (contact.status === 1 && latest.action === "withdrawn") {
          await request(
            "inbox/v1/contacts/" + encodeURIComponent(contact.id) + "/status",
            token,
            { status: 3 },
            "PATCH",
          );
          totals.suppressed++;
        } else if (!known || ![1, 3].includes(contact.status)) {
          // Existing contacts, bounces and spam reports need operator review.
          totals.review++;
        }
      });
    } catch {
      totals.failed++;
    }
  }
  return totals;
}
