import { getPublishedPolicies } from "@/lib/sanity";
import { enabled } from "./config";

export async function available(newsletter: boolean) {
  if (!enabled(newsletter)) return false;
  try {
    return (await getPublishedPolicies()).some((page) => page.slug === "kvkk");
  } catch {
    return false;
  }
}
