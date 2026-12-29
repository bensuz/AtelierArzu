import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { policyPages, publishableBody } from "./policies.ts";

export async function localPolicies() {
  const document = await readFile(join(process.cwd(), "docs/hukuki-taslaklar.md"), "utf8");
  return policyPages.flatMap((page) => {
    const section = document.split(/^## /m).find((part) => part.startsWith(page.title + "\n"));
    if (!section) return [];
    const body = section.slice(page.title.length).trim().split(/\n\n+/).map((paragraph, index) => ({
      _type: "block",
      _key: String(index),
      style: paragraph.startsWith("### ") ? "h2" : "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "text", marks: [], text: paragraph.replace(/^### /, "") }],
    }));
    return [{ ...page, body, updatedAt: undefined }];
  });
}

export async function approvedLocalPolicies() {
  if (process.env.LEGAL_APPROVED !== "true") return [];
  return (await localPolicies()).filter((page) => publishableBody(page.body));
}

export async function policyPreview(slug: string) {
  if (process.env.NODE_ENV !== "development") return;
  const page = (await localPolicies()).find((entry) => entry.slug === slug);
  if (page) return { ...page, draft: true };
}
