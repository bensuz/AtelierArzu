import type { MetadataRoute } from "next";
import { getBlogPosts, getProducts, getPublishedPolicies } from "@/lib/sanity";
import { occasions } from "@/lib/gift-guides";
import { absoluteUrl } from "@/lib/site";

// Read the published catalogue on request, even when the storefront is cached.
export const dynamic = "force-dynamic";

function imageUrls(paths: string[]) {
  return [...new Set(paths.filter(Boolean).map((path) => absoluteUrl(path).replaceAll("&", "&amp;")))];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts, policies] = await Promise.all([getProducts({ fresh: true }), getBlogPosts(), getPublishedPolicies()]);
  const staticRoutes = ["", "/urunler", "/hakkimizda", "/malzemeler-ve-bakim", "/blog", "/iletisim", "/siparis-rehberi", "/sik-sorulan-sorular", "/canta-olcu-rehberi"];

  staticRoutes.push("/hediye-rehberi", ...occasions.map(({ slug }) => `/${slug}`));

  if (!policies.some((page) => page.slug === "cerezler")) staticRoutes.push("/bilgiler/cerezler");

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route)
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/urunler/${product.slug}`),
      lastModified: product.updatedAt,
      images: imageUrls([product.image, ...product.gallery])
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.updatedAt ?? post.publishedAt,
      images: imageUrls([post.image])
    })),
    ...policies.map((policy) => ({
      url: absoluteUrl(`/bilgiler/${policy.slug}`),
      lastModified: policy.updatedAt
    }))
  ];
}
