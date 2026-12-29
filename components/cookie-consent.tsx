"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { lifetime, readConsent, removeAnalyticsCookies, saveConsent } from "@/lib/consent";
import { syncAnalytics, trackClick, trackOpen } from "@/lib/analytics";

const changed = "arzudan:consent";
const preferences = "arzudan:preferences";
function subscribe(refresh: () => void) {
  const events = [changed, "pageshow", "focus"];
  for (const event of events) window.addEventListener(event, refresh);
  document.addEventListener("visibilitychange", refresh);
  window.cookieStore?.addEventListener("change", refresh);
  return () => {
    for (const event of events) window.removeEventListener(event, refresh);
    document.removeEventListener("visibilitychange", refresh);
    window.cookieStore?.removeEventListener("change", refresh);
  };
}

const snapshot = () => readConsent()?.analytics ?? null;
const serverSnapshot = () => undefined;

export function CookiePreferencesLink() {
  return (
    <button
      type="button"
      className="footer-link text-ivory"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(preferences))}
    >
      Çerez Tercihleri
    </button>
  );
}

export function CookieConsent({ container }: { container: string | null }) {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const dialog = useRef<HTMLDialogElement>(null);
  const banner = useRef<HTMLElement>(null);
  const [analytics, setAnalytics] = useState(false);
  const [error, setError] = useState(false);
  const studio = pathname === "/studio" || pathname.startsWith("/studio/");
  const visible = choice === null && !studio;

  function open() {
    setAnalytics(readConsent()?.analytics === true);
    dialog.current?.showModal();
  }

  function save(value: boolean) {
    const saved = saveConsent(value);
    setError(!saved);
    if (!value) removeAnalyticsCookies();
    if (saved) dialog.current?.close();
    window.dispatchEvent(new Event(changed));
    syncAnalytics(saved ? container : null);
  }

  useEffect(() => {
    window.addEventListener(preferences, open);
    document.addEventListener("click", trackClick, true);
    document.addEventListener("toggle", trackOpen, true);
    return () => {
      window.removeEventListener(preferences, open);
      document.removeEventListener("click", trackClick, true);
      document.removeEventListener("toggle", trackOpen, true);
    };
  }, []);

  useEffect(() => {
    if (choice === undefined) return;
    const sync = () => syncAnalytics(container);
    sync();
    // Streamed metadata and product markup can commit after the App Router changes path.
    const observer = new MutationObserver(sync);
    if (choice && container && /^\/(urunler|blog)\//.test(pathname)) {
      observer.observe(document.head, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["href"],
      });
      observer.observe(document.getElementById("icerik")!, { childList: true, subtree: true });
    }
    return () => observer.disconnect();
  }, [choice, container, pathname]);

  useEffect(() => {
    if (choice === undefined) return;
    if (!choice) removeAnalyticsCookies();
    let timer: number;
    function check() {
      const stored = readConsent();
      if (stored)
        timer = window.setTimeout(
          check,
          Math.min(86400000, stored.timestamp + lifetime * 1000 - Date.now() + 1),
        );
      else window.dispatchEvent(new Event(changed));
    }
    check();
    return () => window.clearTimeout(timer);
  }, [choice]);

  useEffect(() => {
    const element = banner.current;
    if (!element) return;
    const root = document.documentElement;
    const resize = new ResizeObserver(() =>
      root.style.setProperty("--cookie-space", element.offsetHeight + 16 + "px"),
    );
    resize.observe(element);
    return () => {
      resize.disconnect();
      root.style.removeProperty("--cookie-space");
    };
  }, [visible]);

  if (studio) return null;
  const warning = error && (
    <p role="alert" className="mt-2 text-sm text-burgundy">
      Tercihiniz kaydedilemedi. Lütfen tarayıcınızın çerez ayarlarını kontrol edin.
    </p>
  );
  const button = "btn-secondary min-w-0 !px-2 sm:!px-5";
  return (
    <>
      {visible && (
        <section
          ref={banner}
          aria-labelledby="cookie-heading"
          id="cookie-banner"
          className="fixed inset-x-2 bottom-2 z-50 mx-auto max-h-[60dvh] max-w-6xl overflow-y-auto rounded-lg border border-burgundy/15 bg-ivory p-4 shadow-[0_4px_36px_rgba(43,37,35,0.16)] sm:inset-x-6 sm:bottom-5 sm:p-6 lg:flex lg:items-center lg:gap-8"
        >
          <div className="flex-1">
            <h2 id="cookie-heading" className="font-serif text-2xl leading-tight text-burgundy sm:text-3xl">
              Çerez tercihlerinizi yönetin
            </h2>
            <p className="mt-1.5 text-sm leading-5 text-charcoal/85">
              Web sitemizin düzgün çalışması için gerekli çerezleri kullanıyoruz. Onayınızla,
              ziyaretçilerimizin sitemizi nasıl kullandığını anlamak ve deneyiminizi iyileştirmek için
              analitik çerezlerden de yararlanıyoruz.{" "}
              <Link href="/bilgiler/cerezler" className="text-link" prefetch={false}>
                Çerez Politikası
              </Link>
            </p>
            {warning}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 lg:mt-0">
            <button type="button" className={button} onClick={() => save(true)}>
              Kabul et
            </button>
            <button type="button" className={button} onClick={() => save(false)}>
              Reddet
            </button>
            <button type="button" className={button} aria-haspopup="dialog" onClick={open}>
              Tercihler
            </button>
          </div>
        </section>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="preferences-heading"
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg bg-ivory p-6 text-charcoal shadow-xl backdrop:bg-charcoal/45 sm:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="preferences-heading" className="font-serif text-3xl leading-tight text-burgundy">
            Çerez tercihlerinizi yönetin
          </h2>
          <button
            type="button"
            aria-label="Kapat"
            className="focus-ring -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-cream"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <label className="mt-6 flex items-center justify-between gap-4 border-t border-charcoal/15 py-4">
          <span>
            Zorunlu Çerezler
            <span className="mt-1 block text-sm text-charcoal/75">
              Tercihlerinizi hatırlamak için her zaman açık.
            </span>
          </span>
          <input type="checkbox" checked disabled className="h-5 w-5 shrink-0 accent-burgundy" />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-charcoal/15 py-4">
          <span>
            Analitik Çerezler
            <span className="mt-1 block text-sm text-charcoal/75">
              Hangi sayfaların ve ürünlerin ilgi gördüğünü anlamamıza yardımcı olur.
            </span>
          </span>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
            className="focus-ring h-5 w-5 shrink-0 accent-burgundy"
          />
        </label>
        <Link
          href="/bilgiler/cerezler"
          className="text-link text-sm"
          prefetch={false}
          onClick={() => dialog.current?.close()}
        >
          Çerez Politikası
        </Link>
        {warning}
        <button type="button" className="btn-primary mt-4 w-full" onClick={() => save(analytics)}>
          Tercihlerimi Kaydet
        </button>
      </dialog>
    </>
  );
}
