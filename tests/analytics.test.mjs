import test from "node:test";
import assert from "node:assert/strict";
import { consentCookie, lifetime, parseConsent } from "../lib/consent.ts";
import { syncAnalytics, track } from "../lib/analytics.ts";

const now = Date.now();
const stored = (analytics, options = {}) =>
  consentCookie +
  "=" +
  encodeURIComponent(JSON.stringify({ version: 1, timestamp: now, analytics, ...options }));

test("consent fails closed for missing, invalid, ambiguous, future, stale and expired choices", () => {
  for (const value of [
    "",
    "arzudan_consent=%",
    stored("false"),
    stored(true, { version: 2 }),
    stored(true, { timestamp: now + 1 }),
    stored(true, { timestamp: now - lifetime * 1000 }),
    stored(true) + "; " + stored(false),
  ]) {
    assert.equal(parseConsent(value, now), null);
  }
  for (const choice of [false, true])
    assert.equal(parseConsent("a=b; " + stored(choice), now).analytics, choice);
});

test("one consent-first container, one page per navigation, no pre-consent replay, stop on withdrawal", (t) => {
  const scripts = [];
  let reloads = 0;
  globalThis.window = {};
  globalThis.location = {
    origin: "https://example.test",
    pathname: "/",
    search: "?email=private@example.test",
    hash: "#secret",
    reload: () => reloads++,
  };
  globalThis.document = {
    cookie: "",
    createElement: () => ({}),
    head: { append: (script) => scripts.push(script) },
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.location;
    delete globalThis.document;
  });
  const id = "GTM-TEST";
  syncAnalytics(id);
  track({ event: "generate_lead" });
  document.cookie = stored(false);
  syncAnalytics(id);
  document.cookie = stored(true);
  syncAnalytics(null);
  assert.equal(window.dataLayer, undefined);
  assert.equal(scripts.length, 0);
  syncAnalytics(id);
  syncAnalytics(id);
  const dl = window.dataLayer;
  assert.deepEqual([...dl[0]].slice(0, 2), ["consent", "default"]);
  assert.deepEqual(dl[0][2], {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  assert.deepEqual(dl[1][2], { ...dl[0][2], analytics_storage: "granted" });
  location.pathname = "/iletisim";
  syncAnalytics(id);
  track({ event: "generate_lead" });
  location.pathname = "/";
  syncAnalytics(id);
  assert.equal(scripts.length, 1);
  assert.deepEqual(
    dl.filter((row) => row.event).map((row) => row.event),
    ["gtm.js", "page_view", "page_view", "generate_lead", "page_view"],
  );
  assert.doesNotMatch(JSON.stringify(dl), /private|secret/);
  document.cookie = stored(false);
  syncAnalytics(id);
  const size = dl.length;
  track({ event: "newsletter_signup" });
  assert.equal(dl.length, size);
  assert.equal(reloads, 1);
  assert.equal(dl.at(-1)[2].analytics_storage, "denied");
});
