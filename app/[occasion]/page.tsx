import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { giftGuide, occasions } from "@/lib/gift-guides";
import { publicPageMetadata } from "@/lib/metadata";
import { getProducts } from "@/lib/sanity";
import { absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return occasions.map(({ slug }) => ({ occasion: slug }));
}

type Props = { params: Promise<{ occasion: string }> };

async function getGuide(params: Props["params"]) {
  const { occasion } = await params;
  const guide = occasions.find(({ slug }) => slug === occasion);
  if (!guide) notFound();
  const products = new Map((await getProducts()).map((product) => [product.slug, product]));
  const picks = guide.picks.flatMap(({ slug, reason }) => {
    const product = products.get(slug);
    return product ? [{ product, reason }] : [];
  });
  return { guide, picks };
}

export async function generateMetadata({ params }: Props) {
  const { guide, picks } = await getGuide(params);
  const cover = picks[0]?.product;
  return publicPageMetadata({
    title: `${guide.title} · El Örgüsü Çantalar`,
    description: guide.description,
    path: `/${guide.slug}`,
    image: cover && { url: cover.image, alt: cover.imageDetails?.[0]?.alt || cover.name }
  });
}

export default async function OccasionPage({ params }: Props) {
  const { guide, picks } = await getGuide(params);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <Breadcrumbs items={[
        { href: "/", label: "Ana sayfa" },
        { href: "/hediye-rehberi", label: giftGuide.title },
        { href: `/${guide.slug}`, label: guide.title }
      ]} />
      <SectionHeading as="h1" size="lg" title={guide.title} description={guide.intro} />
      {picks.length > 0 ? (
        <section className="mt-12">
          <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: guide.title,
            numberOfItems: picks.length,
            itemListElement: picks.map(({ product }, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: product.name,
              url: absoluteUrl(`/urunler/${product.slug}`)
            }))
          }} />
          <h2 className="eyebrow mb-5">Arzu’nun seçkisi</h2>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map(({ product, reason }, index) => (
              <ProductCard key={product.slug} product={product} summary={reason} priority={index === 0}
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" />
            ))}
          </div>
        </section>
      ) : (
        <Link href="/urunler" className="btn-secondary mt-8">Güncel koleksiyonu incele</Link>
      )}
      <section className="mx-auto my-16 max-w-2xl text-center">
        <div className="thread-rule thread-rule-center" aria-hidden="true" />
        <h2 className="eyebrow mt-8">Küçük bir fikir</h2>
        <p className="mt-4 font-serif text-3xl leading-snug">{guide.note}</p>
      </section>
      <section className="rounded-lg bg-cream px-6 py-8 sm:px-10">
        <h2 className="font-serif text-3xl">Hediyeniz ne zaman elinizde olmalı?</h2>
        <p className="mt-3 max-w-2xl leading-7 text-charcoal/75">{giftGuide.shipping}</p>
        <div className="mt-5 flex flex-wrap items-center gap-6">
          <Link href="/iletisim" className="btn-secondary">Arzu’ya yaz</Link>
          <Link href="/siparis-rehberi" className="text-link">Sipariş adımları</Link>
        </div>
      </section>
      <nav aria-label="Diğer hediye fikirleri" className="mt-10 flex flex-wrap gap-6">
        {occasions.filter((item) => item.slug !== guide.slug).map(({ slug, title }) => (
          <Link key={slug} className="text-link" href={`/${slug}`}>{title}</Link>
        ))}
      </nav>
    </div>
  );
}
