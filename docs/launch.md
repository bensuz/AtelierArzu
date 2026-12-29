# Arzu’dan launch guide

See [Türkiye compliance review](turkiye-uyum.md) before activation. The seller reports an existing exemption certificate and individual orders via Instagram or email. Its tax provision is unconfirmed. See [INBOX setup and newsletter drafts](inbox/README.md). Verify the actual data location and onward transfers for both products before activation.

**Draft for review. No production approval.** The site remains a catalogue. Instagram DM works independently. The website does not accept orders, collect payment, create accounts or publish bank details. The three future email templates have no triggers.

## Production domain

Before release, connect both `www.arzudan.com.tr` and `arzudan.com.tr` to the production project and verify HTTPS. Remove any conflicting www-to-apex redirects. Check that the apex and `arzudan.vercel.app` redirect permanently to the same path and query on www. Verify the new origin in Sanity Studio’s CORS settings if required.

After release, check [robots.txt](https://www.arzudan.com.tr/robots.txt) and submit [sitemap.xml](https://www.arzudan.com.tr/sitemap.xml) in Search Console. Check product and blog canonical URLs and update the GA4 stream URL.

## Readiness check

Run `npm run check:launch` with production environment values. This checks configuration and published legal copy. Only an enabled newsletter needs database checks. It never sends credentials to Notify or tests real delivery. Test authentication, firewall enforcement and delivery separately with approval.

## Configuration

Copy missing keys from [the environment example](../.env.example) into the deployment secret store. Keep preview and production secrets separate. Rebuild after changing public values or form visibility. The API also checks its flags on each request.

| Variable | Value or action |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Set `https://www.arzudan.com.tr` in Production for canonical URLs, sitemap, form origin checks and newsletter links. |
| NEXT_PUBLIC_INSTAGRAM_HANDLE | zuzununcantasi supplies both the public profile and DM URL. |
| NEXT_PUBLIC_BUSINESS_CITY | Verify the existing Ankara setting or use a single hyphen to hide. |
| NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET | Keep existing catalogue configuration. The API version defaults to 2025-01-01 unless NEXT_PUBLIC_SANITY_API_VERSION is set. |
| SELLER_LEGAL_NAME, SELLER_BUSINESS_ADDRESS, SELLER_KEP_EMAIL | Existing public business disclosure fields. Leave blank until approved for publication. Never use private contact details. |
| LEGAL_APPROVED, DATA_TRANSFERS_APPROVED, IYS_READY, ENQUIRIES_ENABLED, NEWSLETTER_ENABLED | All default to false. Both legal and transfer approvals are required for either channel. Newsletter also requires IYS_READY. A published KVKK notice is also required. |
| DATABASE_URL | Only for newsletter consent records and sync. Enquiries require no database. |
| CONTACT_SECRET | Stable random server secret, at least 32 characters. Rotation invalidates pending links and rate keys. |
| CONTACT_RATE_LIMIT_ID | Server-only ID of a published Vercel Firewall SDK rule. Check plan and billing before activation. See [configuration](inbox/README.md). |
| INBOX_NOTIFY_TOKEN | Optional valid Notify bearer token without the Bearer prefix. Replace before expiry. |
| INBOX_NOTIFY_EMAIL, INBOX_NOTIFY_PASSWORD | Alternative dedicated Notify login for the official token endpoint. Keep these separate from marketing credentials. |
| INBOX_FROM | Activated sender. Use the monitored business address. The documented send payload has no Reply-To field. |
| BUSINESS_EMAIL | Internal destination. Use the confirmed business mailbox `iletisim@arzudan.com.tr` after testing delivery. |
| INBOX_LIST_ID | One dedicated, initially empty marketing list for eligible addresses. |
| INBOX_API_TOKEN | Private sync job only. Inject a fresh bearer token with INBOX contact and list permissions. |
| INBOX_ACCOUNT_EMAIL, INBOX_ACCOUNT_PASSWORD | Alternative for the isolated job only when no token is supplied. Use a dedicated account permitted to authenticate through /token. |
| CONSENT_VERSION | Approved, immutable consent and notice revision. Change it with the wording and archive prior versions. |
| TEST_DATABASE_URL | Disposable local test database only. Omit from hosting. |

No mail secrets belong in public variables, Sanity, frontend bundles or URLs. Existing Sanity documents may retain obsolete contact fields even after the schema change. Review published documents, drafts, dataset permissions and old hosting variables before launch. Remove obsolete data under the approved retention process. No CMS records were edited here.

## INBOX and mail routing

1. Verify the sending domain and sender in both INBOX Notify and INBOX. Use only DNS names, values and priorities shown in the account. Check DKIM, SPF and DMARC alignment. Do not replace existing inbound MX or create competing SPF policies.
2. Cloudflare Email Routing already forwards the business alias to the private Gmail mailbox. Preserve MX and existing authentication records. Do not add the private destination to the application.
3. Disable tracking for transactional messages. Preserve the URL fragment in confirmation links. A 202 response means Notify accepted the business notification but the acknowledgement was unconfirmed. Acceptance does not establish delivery.
4. Create a dedicated list. Test contact lookup, adding a new contact, opt-out and suppression in a separate approved workspace before scheduling the job. See the [provider API reference](https://reference.useinbox.com/).

## Newsletter database and İYS operations

- Apply [schema.sql](../lib/contact/schema.sql) once using a migration role. Limit application privileges to necessary table reads and writes. Restrict access to the consent ledger, encrypt backups and test restoration. No enquiry body is stored here. Enquiry text exists in provider and mailbox systems. Exclude POST bodies, tokens, addresses and links from request logging.
- Only the newsletter uses database limits and expiry cleanup. Schedule hourly `DELETE FROM contact_limits WHERE expires <= now()` and `DELETE FROM newsletter_pending WHERE requested <= now() - interval '24 hours'`. Enquiries use Vercel Firewall. Exclude form bodies and credentials from logs. Never automatically retry a send after an ambiguous failure.
- Both unchecked marketing choices and an explicit confirmation POST within 24 hours are required. A newer request replaces the pending token. A GET is inert. Confirmations remain in the private database until an operator verifies and records İYS acceptance. No enquiry is exported.
- Use the [Turkish operations guide](inbox/README.md) for the private command, handling withdrawals and two automation drafts. Run the sync independently of the web server. No scheduler or third-party account was configured. Pause campaigns on failures, unresolved review items or missing evidence. Keep processing refusals when new signups are paused.

## Legal review and missing information

- Confirm the legal spelling of the seller and controller name, legal status, applicable registrations, full service and return addresses, phone and KEP if applicable. The published district is a location only. Confirm business and tax arrangements, invoicing, applicable exemption evidence, and bank transfer readiness privately before any sales. No exemption is assumed.
- Review the [five Turkish drafts](hukuki-taslaklar.md), [pre-contract form](on-bilgilendirme.md) and [distance contract](mesafeli-satis.md). Complete price and tax disclosures, shipping areas, carriers, delivery commitments, cancellation, return address and costs, refunds, exceptions, dispute routes and evidence of acceptance with Turkish counsel. See [Ministry distance sales guidance](https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/mesafeli-sozlesmeler-hakkinda-bilgilendirme).
- Map processors and onward transfers for hosting, logs, database, backups, Sanity/CDN, INBOX and INBOX Notify, Gmail or forwarding providers and Meta. Check roles, locations, processing agreements, security, data minimisation, retention and deletion, incident handling and rights procedures. Confirm each processing ground and KVKK article 9 transfer mechanism before use. A vendor DPA or marketing checkbox alone does not establish a transfer basis. If using Turkish standard contracts, check the appropriate module and the five-business-day notification requirement. See [KVKK notice duties](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-), [transfer guidance](https://www.kvkk.gov.tr/Icerik/8043/Standart-Sozlesme-Bildirim-Modulu-Hakkinda-Kamuoyu-Duyurusu) and [cookie guide](https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/fb193dbb-b159-4221-8a7b-3addc083d33f.pdf).
- Verify İYS registration, brand, sender classification, evidence retention, withdrawal channels, confirmation notice timing and any separate KVKK consent needed before enabling marketing. Add any separately required consent before launch. Two separate unchecked boxes cover marketing data processing and commercial email permission. Neither applies to enquiries. See [Ministry İYS guidance](https://ticaret.gov.tr/haberler/entegratorluk-yetkisi-basin-aciklamasi) and [commercial messaging regulation](https://kayseri.ticaret.gov.tr/yayinlar/tuketici/ticari-iletisim-ve-ticari-elektronik-iletiler-hakkinda-yonetmelik).

## Launch checklist

- [ ] Review all five local sections in docs/hukuki-taslaklar.md before setting LEGAL_APPROVED. That switch enables completed local sections. Sanity Site Ayarları takes priority. Remove a superseded local copy before unpublishing a Sanity field. Never use the switch to bypass incomplete review. Verify /bilgiler/kvkk, /bilgiler/gizlilik, /bilgiler/cerezler, /bilgiler/teslimat-ve-iade and /bilgiler/satis-ve-siparis. Check actual production cookies before and after consent.
- [ ] Verify domain, redirects, existing product URLs, sitemap, canonical tags, social previews and Search Console. Keep old URLs resolving. Confirm Instagram profile and DM ownership.
- [ ] Provision secure database, cleanup, DNS, mailbox, private sync job, audit process and monitoring. Test a non-production environment with separate credentials after approvals. Verify duplicate, timeout, expired token, withdrawal, resubscription and failure recovery paths.
- [ ] Run npm run lint, npm run typecheck, npm test with TEST_DATABASE_URL, and npm run build. Check keyboard and screen reader flows on mobile and desktop.
- [ ] Obtain explicit production approval. Enable each reviewed channel separately and rebuild. Recheck after cache refresh. To suspend, turn off the corresponding flag and rebuild, stop dashboard campaigns and continue processing refusals.

## Verification record

Production build, lint, type checks and tests are local checks. Notify and Firewall interactions use mocked HTTP responses. Only newsletter tests use a disposable PostgreSQL database.

Chromium checks covered the home, contact, Flora product, guide, FAQ and confirmation pages at widths 320, 390, 768 and 1440 px without horizontal overflow. Axe found no remaining issues in the tested form and product CTA scopes at 390 and 1440 px after adjusting panel text contrast. A local browser fixture with intercepted submissions checked enabled forms at 390 px, including native validation, loading, simulated server failure, recovery, product prefill, consent and confirmation. The disabled API returned 503. Source and generated page scans found no retired messaging links or integrations.

Real mail delivery, remote CMS cleanup, domain ownership, external unsubscribe delivery, İYS processing, physical devices and screen readers remain unverified. No production settings were changed.

## File inventory

The ignored local environment file also had its obsolete public phone variable removed. Its site origin is now `https://www.arzudan.com.tr`.

- Updated `.env.example`
- Updated `README.md`
- Added `app/api/contact/route.ts`
- Added `lib/contact/inbox.ts` and `scripts/inbox-sync.mjs`
- Updated `app/blog/[slug]/page.tsx`
- Added `app/bulten/page.tsx`
- Updated `app/canta-olcu-rehberi/page.tsx`
- Updated `app/hakkimizda/page.tsx`
- Updated `app/iletisim/page.tsx`
- Updated `app/page.tsx`
- Updated `app/sik-sorulan-sorular/page.tsx`
- Updated `app/siparis-rehberi/page.tsx`
- Updated `app/urunler/[slug]/page.tsx`
- Updated `app/urunler/page.tsx`
- Added `components/contact-form.tsx`
- Updated `components/footer.tsx`
- Added `components/form.tsx`
- Updated `components/header.tsx`
- Added `components/instagram-button.tsx`
- Updated `components/mobile-menu.tsx`
- Updated `components/sticky-product-cta.tsx`
- Removed the former messaging button component from components/
- Added `docs/hukuki-taslaklar.md`
- Added `docs/launch.md`
- Added `docs/mesafeli-satis.md`
- Added `docs/on-bilgilendirme.md`
- Added `lib/contact/availability.ts`
- Added `lib/contact/config.ts`
- Added `lib/contact/mail.ts`
- Added `lib/contact/schema.sql`
- Added `lib/contact/service.ts`
- Added `lib/contact/shared.ts`
- Updated `lib/faq.ts`
- Updated `lib/policies.ts`
- Updated `lib/sanity.ts`
- Updated `lib/site.ts`
- Updated `package-lock.json`
- Updated `package.json`
- Updated `sanity/schemas/siteSettings.ts`
- Added `tests/contact.test.mjs`
- Updated `tsconfig.json`
