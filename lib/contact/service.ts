import { createHmac, randomBytes } from "node:crypto";
import postgres from "postgres";
import { enabled } from "./config.ts";
import { consentRecord, emailPattern } from "./shared.ts";
import { enquiryLimit } from "./limit.ts";
import { acknowledgement, notifySession, template } from "./mail.ts";

let pool: ReturnType<typeof postgres> | undefined;
function database() {
  return (pool ??= postgres(process.env.DATABASE_URL!, {
    max: 3,
    idle_timeout: 10,
    connect_timeout: 5,
    prepare: false,
  }));
}
function hash(value: string) {
  return createHmac("sha256", process.env.CONTACT_SECRET!).update(value).digest("hex");
}

async function allow(key: string, max: number, seconds: number) {
  const sql = database();
  const rows =
    await sql`INSERT INTO contact_limits VALUES (${hash(key)},1,now() + ${seconds} * interval '1 second')
    ON CONFLICT (key) DO UPDATE SET
      hits = CASE WHEN contact_limits.expires <= now() THEN 1 ELSE contact_limits.hits + 1 END,
      expires = CASE WHEN contact_limits.expires <= now() THEN excluded.expires ELSE contact_limits.expires END
    WHERE contact_limits.expires <= now() OR contact_limits.hits < ${max} RETURNING hits`;
  return rows.length > 0;
}

async function requestConsent(email: string, name: string) {
  const sql = database();
  const token = randomBytes(32).toString("hex");
  const url = new URL("/bulten", process.env.NEXT_PUBLIC_SITE_URL);
  url.hash = token;
  await sql`INSERT INTO newsletter_pending(email,full_name,token_hash,version,wording)
    VALUES (${email},${name},${hash(token)},${process.env.CONSENT_VERSION!},${consentRecord})
    ON CONFLICT (email) DO UPDATE SET full_name=excluded.full_name,token_hash=excluded.token_hash,version=excluded.version,wording=excluded.wording,requested=now()`;
  const notify = await notifySession();
  await notify(
    email,
    template(
      "Bülten aboneliğinizi doğrulayın",
      [
        consentRecord,
        "Aboneliğinizi tamamlamak için 24 saat içinde bağlantıyı açıp seçiminizi onaylayın. Bu talep size ait değilse işlem yapmayın.",
        "İzninizi geri çekmek için bu e-postayı yanıtlayabilir veya bültendeki abonelikten çıkma bağlantısını kullanabilirsiniz.",
      ],
      url.href,
    ),
  );
}

async function confirm(token: string) {
  return database().begin(async (sql) => {
    const [pending] = await sql`DELETE FROM newsletter_pending WHERE token_hash=${hash(token)}
      AND version=${process.env.CONSENT_VERSION!} AND wording=${consentRecord}
      AND requested > now() - interval '24 hours' RETURNING *`;
    if (!pending) return 410;
    const { email, version, wording, requested } = pending;
    await sql`INSERT INTO newsletter_events(id,email,full_name,action,source,version,wording,requested)
      VALUES (${hash(token)},${email},${pending.full_name},'confirmed','website-double-opt-in',${version},${wording},${requested})`;
    // Only the private sync job may export a confirmed, İYS-cleared address.
    return 200;
  });
}

const status = (code: number) => new Response(null, { status: code, headers: { "Cache-Control": "no-store", "X-Contact-Result": String(code) } });

export async function submit(request: Request) {
  const env = process.env;
  if (!enabled(false) && !enabled(true)) return status(503);
  if (request.headers.get("origin") !== new URL(env.NEXT_PUBLIC_SITE_URL!).origin) return status(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return status(415);
  if (!request.headers.has("content-length") || Number(request.headers.get("content-length")) > 16384)
    return status(413);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) || ("website" in body && body.website !== "")) return status(400);
  const { kind } = body;
  if (!["newsletter", "confirm", "enquiry"].includes(kind)) return status(400);
  if (!enabled(kind !== "enquiry")) return status(503);
  const field = (key: string): string => (typeof body[key] === "string" ? body[key].trim() : "");
  const email = field("email").toLowerCase();
  const ipHeader = env.VERCEL === "1" ? "x-vercel-forwarded-for" : env.CLIENT_IP_HEADER;
  const ip = ipHeader && request.headers.get(ipHeader)?.split(",")[0].trim();
  try {
    if (kind !== "enquiry" && !(await allow("ip:" + (ip || "shared"), 15, 600))) return status(429);
    if (kind === "confirm") {
      return status(/^[a-f0-9]{64}$/.test(field("token")) ? await confirm(field("token")) : 400);
    }
    if (!emailPattern.test(email) || email.length > 254) return status(400);
    if (kind === "enquiry" && ["product", "preferences"].some(
      key => key in body && typeof body[key] !== "string"
    )) return status(400);
    const fields = ["name", "product", "preferences", "message"].map(field);
    const [name, product, preferences, message] = fields;
    if (fields.some(value => Array.from(value).some(char => char.charCodeAt(0) < 32 && !"\r\n\t".includes(char))) ||
        [name, product, preferences].some(value => /[\r\n]/.test(value))) return status(400);
    if (name.length < 2 || name.length > 100 || !/\S\s+\S/.test(name)) return status(400);
    if (
      kind === "enquiry"
        ? product.length > 160 || preferences.length > 300 || !message || message.length > 2000
        : body.consent !== true || body.marketingConsent !== true
    )
      return status(400);
    if (kind === "enquiry") {
      const allowed = await enquiryLimit(request, hash("recipient:" + email));
      if (allowed !== 200) return status(allowed);
      try {
        const notify = await notifySession();
        await notify(env.BUSINESS_EMAIL!, template("Yeni sipariş talebi", [
          "Bu bir bilgi talebidir. Sipariş kesinleşmedi ve ödeme alınmadı.",
          "Ad soyad: " + name,
          "Yanıt adresi: " + email,
          ...(product ? ["Ürün: " + product] : []),
          ...(preferences ? ["Tercihler: " + preferences] : []),
          "Mesaj: " + message,
        ]));
        try {
          await notify(email, acknowledgement());
        } catch {
          return status(202);
        }
        return status(200);
      } catch {
        return status(502);
      }
    }
    if (!(await allow("email:" + email, 4, 3600))) return status(429);
    const key = hash(JSON.stringify([kind, email]));
    if (!(await allow(key, 1, 120))) return status(409);
    try {
      await requestConsent(email, name);
    } catch {
      await database()`DELETE FROM contact_limits WHERE key=${hash(key)}`;
      return status(502);
    }
    return status(200);
  } catch {
    return status(503);
  }
}
