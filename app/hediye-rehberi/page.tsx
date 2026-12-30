import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GiftFinder } from "@/components/gift-finder";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SectionHeading } from "@/components/section-heading";
import { giftGuide, occasions } from "@/lib/gift-guides";
import { publicPageMetadata } from "@/lib/metadata";
import { getProducts } from "@/lib/sanity";

export const metadata = publicPageMetadata({
  title: giftGuide.seoTitle,
  description: giftGuide.description,
  path: "/hediye-rehberi"
});

export default async function GiftGuidePage() {
  const catalogue = await getProducts();
  const products = new Map(catalogue.map((product) => [product.slug, product]));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <Breadcrumbs items={[{ href: "/", label: "Ana sayfa" }, { href: "/hediye-rehberi", label: giftGuide.title }]} />
      <SectionHeading as="h1" size="lg" eyebrow="Arzu’nun seçkisi" title={giftGuide.title} description={giftGuide.intro} />
      <GiftFinder products={catalogue.map(({ slug, name, category, priceAmount, price, availability, image, imageDetails, editorial, description }) => ({
        slug, name, category, priceAmount, price, availability, image,
        imageDetails: imageDetails?.slice(0, 1),
        description: editorial?.intro ?? description
      }))} />
      <h2 className="mt-14 font-serif text-4xl">Özel günlere göre keşfedin</h2>
      <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {occasions.map((occasion, index) => {
          const cover = occasion.picks.map(({ slug }) => products.get(slug)).find(Boolean);
          return (
            <Link key={occasion.slug} href={`/${occasion.slug}`} className="group focus-ring rounded-md">
              <div className="image-frame aspect-[4/5]">
                <Image
                  src={cover?.image ?? "/images/blog/hediye-canta.webp"}
                  alt={cover?.imageDetails?.find((item) => item?.url === cover.image)?.alt ?? ""}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1280px) 286px, (min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                  className="product-card-image object-cover"
                />
              </div>
              <h3 className="mt-5 flex items-start justify-between gap-3 font-serif text-3xl leading-tight group-hover:text-burgundy">
                {occasion.title}
                <ArrowUpRight aria-hidden="true" className="mt-2 h-5 w-5 shrink-0 text-burgundy" />
              </h3>
            </Link>
          );
        })}
      </div>
      <section className="mt-16 rounded-lg bg-cream px-6 py-8 sm:px-10">
        <h2 className="font-serif text-3xl">İki model arasında mı kaldınız?</h2>
        <p className="mt-3 max-w-2xl leading-7 text-charcoal/75">
          Askı boyunu, çantanın ağız açıklığını ve günlük kullanımını karşılaştırmak için{" "}
          <Link href="/blog/hediye-icin-orgu-canta-secimi" className="text-link">hediye seçimi notlarımı okuyun</Link>.
        </p>
        <Link href="/urunler" className="btn-secondary mt-6">Tüm çantaları incele</Link>
      </section>
    </div>
  );
}
