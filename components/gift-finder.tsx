"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Gift, RotateCcw } from "lucide-react";
import { ProductCard, type CardProduct } from "@/components/product-card";
import { budgets, findGifts, recipients, styles, type Budget, type Recipient, type Style } from "@/lib/gift-finder";

type Answers = [] | [Recipient] | [Recipient, Style] | [Recipient, Style, Budget];

function Choices<K extends string>({ options, choose }: {
  options: Record<K, string>;
  choose: (key: K) => void;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {(Object.keys(options) as K[]).map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => choose(key)}
          className="focus-ring group flex min-h-16 items-center justify-between gap-2 rounded-md border border-burgundy/20 bg-ivory px-3 py-3 text-left text-sm font-medium text-burgundy hover:border-burgundy hover:bg-burgundy hover:text-ivory motion-safe:transition-colors sm:px-5 sm:text-base"
        >
          {options[key]}
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 motion-safe:transition-transform group-hover:translate-x-1" />
        </button>
      ))}
    </div>
  );
}

export function GiftFinder({ products }: { products: CardProduct[] }) {
  const [answers, setAnswers] = useState<Answers>([]);
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  function change(next: Answers) {
    setAnswers(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      section.current?.scrollIntoView({ block: "start" });
    });
  }

  function back() {
    if (answers.length === 3) change([answers[0], answers[1]]);
    else if (answers.length === 2) change([answers[0]]);
    else change([]);
  }

  const [recipient, style, budget] = answers;
  const results = recipient && style && budget ? findGifts(products, recipient, style, budget) : [];
  const questions = [
    "Kimin için seçiyoruz?",
    recipient === "self" ? "Hangi tarzı seviyorsunuz?" : "Nasıl bir tarzı var?",
    "Bütçeniz ne kadar?",
    results.length ? "Sizin için seçtiklerim" : "Bu bütçede uygun bir model bulamadım"
  ];

  return (
    <section ref={section} id="hediye-bulucu" aria-labelledby="finder-heading" className="mt-9 rounded-lg bg-cream p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow flex items-center gap-2">
          <Gift className="h-4 w-4" aria-hidden="true" /> Hediye bulucu
        </p>
        {!budget ? (
          <div className="flex items-center gap-3 text-xs text-burgundy">
            <span>{answers.length + 1} / 3</span>
            <div className="flex gap-1" aria-hidden="true">
              {[0, 1, 2].map((step) => (
                <span key={step} className={`h-1 w-5 rounded-full sm:w-9 ${step <= answers.length ? "bg-burgundy" : "bg-burgundy/15"}`} />
              ))}
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => change([])} className="focus-ring flex min-h-11 items-center gap-2 text-sm text-burgundy">
            <RotateCcw aria-hidden="true" className="h-4 w-4" /> Baştan başla
          </button>
        )}
      </div>
      <h2 ref={heading} tabIndex={-1} id="finder-heading" className="mt-4 font-serif text-3xl outline-none sm:text-4xl">
        {questions[answers.length]}
      </h2>
      {recipient && (
        <p className="mt-2 text-sm leading-6 text-charcoal/70">
          {[recipients[recipient], style && styles[style], budget && (budget === "any" ? "Bütçe sınırı yok" : budgets[budget])].filter(Boolean).join(" · ")}
        </p>
      )}
      {!recipient ? (
        <Choices options={recipients} choose={(value) => change([value])} />
      ) : !style ? (
        <Choices options={styles} choose={(value) => change([recipient, value])} />
      ) : !budget ? (
        <Choices options={budgets} choose={(value) => change([recipient, style, value])} />
      ) : (
        <>
          <p role="status" className="mt-3 text-sm leading-6 text-charcoal/80">
            {!results.length ? "Başka bir bütçe seçebilir veya tüm çantalara bakabilirsiniz."
              : results.some((item) => !item.matchesStyle)
                ? "Bütçenize uyan farklı tarzları da ekledim. Bu modelleri alternatif olarak işaretledim."
                : `Seçiminize uyan ${results.length} model buldum.`}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="button" className="btn-secondary" onClick={back}>Bütçeyi değiştir</button>
            <button type="button" className="text-link min-h-11 text-sm" onClick={() => change([recipient])}>Tarzı değiştir</button>
            <Link className="text-link text-sm" href="/urunler">Tüm çantalar</Link>
          </div>
          {results.length > 0 && (
            <div className="mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {results.map(({ product, reason, matchesStyle }) => (
                <ProductCard key={product.slug} product={product} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 42vw, 84vw"
                  summary={matchesStyle ? reason : `Alternatif · ${reason ?? product.description}`} />
              ))}
            </div>
          )}
        </>
      )}
      {recipient && !budget && (
        <button type="button" className="focus-ring mt-3 flex min-h-11 items-center gap-2 text-sm text-burgundy" onClick={back}>
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Geri
        </button>
      )}
    </section>
  );
}
