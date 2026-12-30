import type { Metadata } from "next";
import { shareImage } from "@/lib/share-image";
import { absoluteUrl, siteConfig } from "@/lib/site";

type PublicPage = {
  title: string;
  description?: string;
  path: string;
  image?: { url: string; alt: string };
  article?: { publishedTime?: string; modifiedTime?: string; authors?: string[] };
};

export function publicPageMetadata({ title, description, path, image, article }: PublicPage): Metadata {
  const url = absoluteUrl(path);
  const shareTitle = `${title} | ${siteConfig.name}`;
  const cover = shareImage(path, image);
  const shareCover = { ...cover, url: absoluteUrl(cover.url) };

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: shareTitle,
      description: description ?? siteConfig.description,
      url,
      siteName: siteConfig.name,
      locale: "tr_TR",
      images: [shareCover],
      ...(article ? { type: "article", ...article } : { type: "website" })
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: description ?? siteConfig.description,
      images: [shareCover]
    }
  };
}
