import { checkRateLimit } from "@vercel/firewall";
import { isIP } from "node:net";

// One fixed-window rule with independent IP and pseudonymous recipient buckets.
export async function enquiryLimit(request: Request, recipientKey: string) {
  const rule = process.env.CONTACT_RATE_LIMIT_ID?.trim();
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim();
  if (!rule || !ip || !isIP(ip) || process.env.NODE_ENV !== "production") return 503;
  const host = new URL(process.env.NEXT_PUBLIC_SITE_URL!).host;
  for (const rateLimitKey of ["ip:" + ip, "recipient:" + recipientKey]) {
    const result = await checkRateLimit(rule, {
      headers: { host, "x-real-ip": ip, "x-forwarded-for": ip },
      rateLimitKey,
      timeout: 3000,
    });
    if (result.error) return 503;
    if (result.rateLimited) return 429;
  }
  return 200;
}
