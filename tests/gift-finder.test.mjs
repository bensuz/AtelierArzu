import test from "node:test";
import assert from "node:assert/strict";
import { findGifts, recipients, styles, budgets } from "../lib/gift-finder.ts";

const product = (slug, priceAmount, availability = "Hazır") => ({ slug, priceAmount, availability });
const sample = [
  product("terra", 1500), product("luna", 1500.01), product("mila", 2000),
  product("flora", 2000.01), product("siena", 1850, "Sipariş Üzerine"),
  product("oliva", 1300, "Tükendi"), product("rosso", undefined), product("marina", 0)
];

test("all 64 combinations respect the budget, stock and result limit", () => {
  const groups = { low: ["terra"], mid: ["luna", "mila", "siena"], high: ["flora"] };
  for (const recipient of Object.keys(recipients)) {
    for (const style of Object.keys(styles)) {
      for (const budget of Object.keys(budgets)) {
        const allowed = groups[budget] ?? Object.values(groups).flat();
        const results = findGifts(sample, recipient, style, budget);
        assert.equal(results.length, Math.min(3, allowed.length));
        for (const item of results) assert.ok(allowed.includes(item.product.slug));
      }
    }
  }
});

test("style comes first, recipient helps rank similar models", () => {
  const items = [product("kakao", 1550), product("siena", 1850), product("luna", 1650)];
  const first = (who, style) => findGifts(items, who, style, "any")[0].product.slug;
  assert.equal(first("mother", "romantic"), "luna");
  assert.equal(first("self", "natural"), "kakao");
  assert.equal(first("mother", "natural"), "kakao");
  assert.equal(first("partner", "bright"), "luna");
  const colorful = [product("rosso", 1250), product("oliva", 1350)];
  assert.equal(findGifts(colorful, "mother", "bright", "any")[0].product.slug, "oliva");
  assert.equal(findGifts(colorful, "self", "bright", "any")[0].product.slug, "rosso");
});

test("catalogue changes and empty results never force a more expensive suggestion", () => {
  const items = [product("flora", 2450), product("luna", 1500, "Tükendi")];
  assert.deepEqual(findGifts(items, "partner", "romantic", "low"), []);
  assert.deepEqual(findGifts([], "friend", "natural", "any"), []);
  assert.equal(findGifts([product("new", 1200)], "friend", "bright", "low")[0].matchesStyle, false);
});
