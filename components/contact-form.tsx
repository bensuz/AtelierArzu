import { available } from "@/lib/contact/availability";
import { siteConfig } from "@/lib/site";
import { disclaimer } from "@/lib/contact/shared";
import { Form } from "./form";

export async function Newsletter() {
  const enabled = await available(true);
  if (!enabled) return null;
  return (
    <section
      aria-labelledby="newsletter-title"
      className="w-full border-t border-charcoal/10 bg-cream text-charcoal"
    >
      <div className="mx-auto grid max-w-7xl items-start gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-8 lg:px-8 lg:py-6">
        <div>
          <h2 id="newsletter-title" className="font-serif text-3xl text-burgundy">
            Arzu’dan haberler
          </h2>
          <p className="mt-1 text-sm text-charcoal/75">
            Yeni koleksiyonlardan ilk siz haberdar olun.
          </p>
        </div>
        <Form kind="newsletter" />
      </div>
    </section>
  );
}

export async function ContactForm({ product }: { product?: string }) {
  const enabled = await available(false);
  if (!enabled) {
    const subject = product ? product + " hakkında bilgi" : "Bilgi talebi";
    return (
      <section className="mt-6 text-sm leading-6">
        <a className="focus-ring text-link break-all" href={`mailto:${siteConfig.publicEmail}?subject=${encodeURIComponent(subject)}`}>
          {product ? "E-posta ile bilgi al" : siteConfig.publicEmail}
        </a>
        <p className="mt-2">{disclaimer}</p>
      </section>
    );
  }
  const form = (
    <section className="mt-8 max-w-xl">
      <h2 className="font-serif text-3xl">{product ? "Ürün hakkında yazın" : "Bizimle İletişime Geç"}</h2>
      <Form kind="enquiry" product={product} />
    </section>
  );
  if (!product) return form;
  return (
    <details className="mt-4">
      <summary className="focus-ring cursor-pointer font-medium text-burgundy">Ürün Hakkında Bilgi Al</summary>
      {form}
    </details>
  );
}
