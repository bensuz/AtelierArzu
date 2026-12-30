import type { Metadata } from "next";
import { PortableText } from "@portabletext/react";
import { notFound } from "next/navigation";
import { cache } from "react";
import { publicPageMetadata } from "@/lib/metadata";
import { policyPreview } from "@/lib/policy-preview";
import { policyPages } from "@/lib/policies";
import { getPublishedPolicies } from "@/lib/sanity";

const getPolicy = cache(async (slug: string) => {
  if (!policyPages.some((page) => page.slug === slug)) return undefined;
  const published = (
    await getPublishedPolicies().catch((error: unknown) => {
      if (slug === "cerezler") return [];
      throw error;
    })
  ).find((page) => page.slug === slug);
  if (published) return { ...published, draft: false };
  const preview = await policyPreview(slug);
  if (preview) return preview;
  // Keep the banner destination available even before legal copy is published in Studio.
  if (slug === "cerezler") {
    return { slug, title: "Çerez Politikası", draft: false, body: null };
  }
});

type PolicyPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const policy = await getPolicy((await params).slug);
  if (!policy) notFound();
  if (policy.draft) return { title: "Taslak · " + policy.title, robots: { index: false, follow: false } };
  return publicPageMetadata({
    title: policy.title,
    path: `/bilgiler/${policy.slug}`,
    description: policy.slug === "cerezler"
      ? "Arzu’dan sitesinde hangi çerezlerin kullanıldığını, analitik ölçümün nasıl çalıştığını ve çerez tercihlerinizi nasıl değiştirebileceğinizi öğrenin."
      : undefined
  });
}

export default async function PolicyPage({ params }: PolicyPageProps) {
  const policy = await getPolicy((await params).slug);
  if (!policy) notFound();

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      {policy.draft && (
        <p className="mb-6 border-l-2 border-burgundy bg-cream p-4 text-sm text-burgundy">
          Taslak · Yalnızca geliştirme ortamında gösterilir. Hukuki inceleme bekliyor, yürürlükte değildir.
        </p>
      )}
      <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-6xl">{policy.title}</h1>
      <div className="prose prose-lg mt-8 max-w-none prose-headings:font-serif prose-headings:text-ink">
        {policy.body ? (
          <PortableText value={policy.body as never} />
        ) : (
          <>
            <h2>Çerez tercihleri</h2>
            <p>
              Arzu’dan’da çerezleri reddetseniz de ürünleri inceleyebilir ve bizimle iletişime geçebilirsiniz.
              Seçiminizi hatırlamak için tarayıcınıza 180 gün süreyle <code>arzudan_consent</code> adlı
              birinci taraf çerezini kaydederiz. Bu çerez tercihinizi, seçim zamanını ve metin sürümünü
              içerir.
            </p>
            <h2>İsteğe bağlı analitik</h2>
            <p>
              Yalnızca izin verdiğinizde ve ölçüm etkinse Google Tag Manager üzerinden Google Analytics 4
              kullanırız. Sayfa ve ürün görüntülemelerini, ürün seçimlerini, Instagram bağlantılarına
              tıklamaları, bilgi formu kullanımını ve doğrulanan bülten kayıtlarını ölçeriz. Form alanlarının
              içeriklerini analiz verilerine eklemeyiz.
            </p>
            <p>
              Google Analytics, ziyaretleri ve oturumları ayırt etmek için <code>_ga</code> ve{" "}
              <code>_ga_*</code> çerezlerini kullanabilir. Varsayılan süre iki yıldır ve ziyaretle
              yenilenebilir. Google’ın bu verileri işlemesi yurt dışına aktarım içerebilir. Reklam amaçlı
              izinler kapalıdır.
            </p>
            <h2>Tercihinizi değiştirme</h2>
            <p>
              Her sayfanın altındaki “Çerez Tercihleri” ile izninizi geri alabilirsiniz. Ölçüm durur ve
              erişebildiğimiz Google Analytics çerezleri silinir. Tarayıcınızdan tüm çerezleri de
              silebilirsiniz. Bu durumda tercihinizi yeniden sorarız.
            </p>
          </>
        )}
      </div>
    </article>
  );
}
