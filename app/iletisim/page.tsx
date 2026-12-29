import { ContactForm } from "@/components/contact-form";
import { publicPageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { Instagram, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { InstagramButton } from "@/components/instagram-button";
import { instagramUrl, siteConfig } from "@/lib/site";

export const metadata = publicPageMetadata({
  title: "İletişim",
  description:
    "Arzu’dan ile e-posta veya Instagram üzerinden iletişime geçin. Kroşe çanta siparişi, renk ve ölçü soruları için bana yazın.",
  path: "/iletisim"
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <Breadcrumbs items={[{ href: "/", label: "Ana sayfa" }, { href: "/iletisim", label: "İletişim" }]} />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <p className="eyebrow">İletişim</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.98] text-charcoal sm:text-6xl">Bana yazın</h1>
          <p className="mt-6 text-lg leading-8 text-charcoal/80">
            Model, renk veya ölçüyle ilgili sorularınızı bana yazabilirsiniz. İlgilendiğiniz ürünün bağlantısını paylaşırsanız fiyat ve teslimat bilgisini doğrudan iletebilirim.
          </p>
          <div className="mt-8">
            <InstagramButton />
          </div>
          <div className="mt-10 flex flex-wrap gap-5 text-sm">
            <Link href="/siparis-rehberi" className="text-link">Nasıl sipariş verilir?</Link>
            <Link href="/sik-sorulan-sorular" className="text-link">Sık sorulan sorular</Link>
          </div>
        </div>

        <ul className="grid gap-3 self-start sm:grid-cols-2">
          {instagramUrl && (
            <li>
              <a className="focus-ring flex h-full flex-col gap-3 rounded-lg border border-charcoal/10 bg-ivory p-6 hover:border-burgundy/40" href={instagramUrl} target="_blank" rel="me noopener">
                <Instagram aria-hidden="true" className="h-6 w-6 text-burgundy" />
                <span className="font-serif text-2xl text-charcoal">Instagram</span>
                <span className="text-sm text-charcoal/65">@{siteConfig.instagramHandle}</span>
              </a>
            </li>
          )}
          <li className="flex h-full flex-col gap-3 rounded-lg border border-charcoal/10 bg-cream p-6">
            <MapPin aria-hidden="true" className="h-6 w-6 text-burgundy" />
            <span className="font-serif text-2xl text-charcoal">Gönderim</span>
            <span className="text-sm text-charcoal/65">
              {siteConfig.city ? `${siteConfig.city}’dan ` : ""}Türkiye geneline kargo ile gönderim
            </span>
          </li>
        </ul>
      </div>

      <ContactForm />
    </div>
  );
}
