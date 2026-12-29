# GTM and GA4 handoff

The site loads only container `GTM-TR7BSXXG`. Configure the existing Google tag for `G-XJMXVKZ09G` in that container. There is no separate GA4 installation or noscript iframe. No dashboard settings have been changed.

## Activation

Set `NEXT_PUBLIC_GTM_ID=GTM-TR7BSXXG` and `NEXT_PUBLIC_ENABLE_ANALYTICS=true` **only in Vercel Production** after the container, privacy notice and data transfers are approved. Keep the flag false in Development and Preview. Vercel must expose [VERCEL_ENV](https://vercel.com/docs/environment-variables/system-environment-variables) automatically. Missing or non-production values fail closed. Rebuild after changing settings. Do not promote a preview build expecting tracking to turn on automatically.

The Turkish banner is usable in all storefront environments. Consent is stored in the host-only `arzudan_consent` cookie for 180 days from the last selection. Changing the consent version in `lib/consent.ts` invalidates prior choices. The technical fallback at /bilgiler/cerezler is superseded by published policy content. Match published disclosures to actual GA settings and review Google processing, retention and transfers before activation.

## GTM workspace

1. Keep one Google tag for the measurement ID, firing once per page on Initialization – All Pages. Set Boolean `send_page_view=false`, `allow_google_signals=false`, and `allow_ad_personalization_signals=false`. Do not add another consent initializer or override the site's consent commands. The app queues denied defaults followed by analytics-only permission before GTM starts. Without permission there is no Google script or event queue. See [Basic consent mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic).
2. Disable GA4 enhanced measurement history page views and automatic form, outbound click and site search tracking. Disable automatic user-provided data collection and remove competing page, history, link and form tags. Do not use URL, referrer, click text, form field or user ID variables. Enable [GA4 data redaction](https://support.google.com/analytics/answer/13544947) as defense in depth. The container can independently access the page, so inspect every tag before publishing. [Manual page views](https://developers.google.com/analytics/devguides/collection/ga4/views)
3. Define Data Layer Variables for `page_location`, `page_referrer`, `page_title`, `method`, `ecommerce.items`, `ecommerce.currency`, and `ecommerce.value`. Use version 2 for nested keys. Map the three page fields on the Google tag and all event tags using shared event settings. Preserve the empty initial referrer. Only site paths are used, with no inbound referrer, search parameters or hash. Filter-only changes and fragment jumps do not create another view. Studio and arbitrary unknown URLs are excluded.
4. For each row create a Custom Event trigger with the exact name and one corresponding GA4 Event tag. Use the existing measurement ID and the same event name. Require `analytics_storage` on analytics tags. Do not fire a second tag for any of these events.

| Event | When | Additional GA4 parameters |
| --- | --- | --- |
| page_view | First consented page and each distinct public pathname transition | Shared page fields |
| view_item | Product detail viewed, including consent given on that page | items, currency, value |
| select_item | Product link selected from a card, hero or editorial feature | items |
| instagram_click | Instagram DM or profile opened | method (dm or profile), product fields if present |
| order_form_open | Product enquiry disclosure opened | Product fields |
| generate_lead | Enquiry accepted, including 202 when only acknowledgement failed | Product fields for product enquiries |
| newsletter_signup | Successful double opt-in confirmation, independent of İYS clearance | No subscriber details |

Map items, currency and value from the matching ecommerce variables above. Omit missing fields. Product metadata comes from the public catalogue, with slug as item_id, name, category and numeric TRY price when present. Value represents catalogue price, never a payment or realized revenue. No purchase tag. [GA4 ecommerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce?client_type=gtm)

## Verification after approval

- Use [GTM Preview](https://support.google.com/tagmanager/answer/6107056) on the approved production origin. Vercel Preview is deliberately blocked. Start with cleared site data and the Network tab open. Tag Assistant can show disconnected until analytics is accepted. Inspect the initial denial separately in a clean browser without debug extensions.
- Before selection, after rejection and on a rejected reload, expect no GTM, Google Analytics collection requests or GA cookies. Verify browsing and the policy link. Accept via preferences. Reconnect Tag Assistant if necessary. In Consent, confirm analytics granted and all three advertising permissions denied. Check exactly one container request per document and one page_view per navigation, including back/forward. Query filters should not add views.
- Open a product, expand its form and follow the Instagram links. In a controlled test with authorized addresses, verify failures send no lead, success sends one, and a newsletter signup fires only after confirming. Inspect event payloads for clean page fields, no form data and no confirmation token. Check that general enquiries do not inherit a previous product.
- In GA4 Admin → Data display → [DebugView](https://support.google.com/analytics/answer/7201382), select your debug device. Use Tag Assistant debug mode or set debug_mode=true only in a temporary, unpublished test workspace. Verify event counts and parameters against the Network tab. Remove debug settings before publishing.
- From Çerez Tercihleri, turn analytics off and save. Verify reload, stored rejection, deletion of accessible _ga and _ga_* cookies, and no further tracking. Repeat with an expired or malformed preference.
