import { test } from "node:test";
import assert from "node:assert/strict";
import { publishableBody } from "../lib/policies.ts";

test("reject missing, blank, draft and unfinished policy blocks", () => {
  const block = (...parts) => [{ _type: "block", children: parts.map(text => ({ _type: "span", text })) }];
  for (const body of [null, [], [{}], block("  "), block("Taslak 2"), block("Metin [veri ", "sorumlusu]")]) {
    assert.equal(publishableBody(body), false);
  }
  assert.equal(publishableBody(block("Kişisel verilerinizi korumak için ", "alınan önlemler")), true);
});

test("local text requires explicit review, unfinished sections cannot go live", async () => {
  const { approvedLocalPolicies, localPolicies } = await import("../lib/policy-preview.ts");
  process.env.LEGAL_APPROVED = "false";
  assert.deepEqual(await approvedLocalPolicies(), []);
  const pages = await localPolicies();
  assert.equal(pages.length, 5);
  process.env.LEGAL_APPROVED = "true";
  const approved = await approvedLocalPolicies();
  assert.deepEqual(approved.map(page => page.slug), pages.filter(page => publishableBody(page.body)).map(page => page.slug));
  assert.ok(approved.some(page => page.slug === "teslimat-ve-iade"));
});
