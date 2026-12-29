import { createClient } from "@sanity/client";
import postgres from "postgres";
import { enabled, notifyConfigured } from "../lib/contact/config.ts";
import { approvedLocalPolicies } from "../lib/policy-preview.ts";
import { policyPages, policyQuery, publishableBody } from "../lib/policies.ts";

const env = process.env;
const newsletter = env.NEWSLETTER_ENABLED === "true";
function check(label, ok) {
  console.log(ok ? "OK" : "EKSİK", label);
  if (!ok) process.exitCode = 1;
}

check("Yayın adresi", env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") === "https://www.arzudan.com.tr");
for (const name of ["SELLER_LEGAL_NAME", "SELLER_BUSINESS_ADDRESS", "INBOX_FROM",
  "CONTACT_RATE_LIMIT_ID", "BUSINESS_EMAIL", ...(newsletter ? ["INBOX_LIST_ID", "CONSENT_VERSION"] : [])]) {
  check(name, env[name]?.trim());
}
for (const name of ["LEGAL_APPROVED", "DATA_TRANSFERS_APPROVED", ...(newsletter ? ["IYS_READY"] : [])]) {
  check(name, env[name] === "true");
}
check("CONTACT_SECRET", env.CONTACT_SECRET?.length >= 32);
try {
  const client = createClient({
    projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
    apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
    useCdn: false,
    perspective: "published",
    maxRetries: 0,
  });
  const settings = await client.fetch(policyQuery, {}, { signal: AbortSignal.timeout(10000) });
  const local = await approvedLocalPolicies();
  for (const page of policyPages) {
    check(page.title, publishableBody(settings?.[page.field]) || local.some(entry => entry.slug === page.slug));
  }
} catch {
  check("Sanity bağlantısı ve yayımlanmış belgeler", false);
}

if (newsletter && env.DATABASE_URL) {
  let sql;
  try {
    sql = postgres(env.DATABASE_URL, { max: 1, connect_timeout: 5, prepare: false });
    await sql`SELECT key, hits, expires FROM contact_limits LIMIT 0`;
    await sql`SELECT email, full_name, token_hash, version, wording, requested FROM newsletter_pending LIMIT 0`;
    await sql`SELECT id, email, action, full_name, channel, source, version, wording, requested,
      occurred, iys_recorded_at, inbox_contact_id FROM newsletter_events LIMIT 0`;
    check("PostgreSQL bağlantısı ve tablo yapısı", true);
  } catch {
    check("PostgreSQL bağlantısı ve tablo yapısı", false);
  } finally {
    await sql?.end({ timeout: 1 });
  }
} else if (newsletter) check("DATABASE_URL", false);

check("INBOXNotify API kimlik bilgileri (yalnızca yapılandırma)", notifyConfigured());
check("İletişim yapılandırması ve etkinleştirme", enabled(false));
if (newsletter) check("Bülten yapılandırması ve etkinleştirme", enabled(true));
