"use client";

import { useRef, useState, type FormEvent } from "react";
import { track, trackingActive } from "@/lib/analytics";
import { consent, disclaimer, marketingConsent } from "@/lib/contact/shared";

type Props = { kind: "newsletter" | "enquiry" | "confirm"; product?: string };

export function Form({ kind, product }: Props) {
  const [error, setError] = useState("");
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const newsletter = kind === "newsletter";
  const enquiry = kind === "enquiry";
  const input =
    "focus-ring mt-1 block w-full rounded-md border border-charcoal/30 bg-ivory p-3 text-base text-charcoal";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const measure = trackingActive();
    const data = new FormData(event.currentTarget);
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await fetch("/api/contact", {
        method: "POST",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(data),
          kind,
          marketingConsent: data.has("marketingConsent"),
          consent: data.has("consent"),
          token: kind === "confirm" ? location.hash.slice(1) : undefined,
        }),
        signal: AbortSignal.timeout(45000),
      });
      if ((result.status === 200 || (enquiry && result.status === 202)) &&
          result.headers.get("X-Contact-Result") === String(result.status)) {
        setDone(result.status);
        if (kind === "confirm") history.replaceState(history.state, "", location.pathname);
        if (measure && enquiry) track({event: "generate_lead"});
        if (measure && kind === "confirm") track({event: "newsletter_signup"});
      }
      else if (result.status === 429)
        setError("Çok fazla deneme yaptınız. Lütfen daha sonra tekrar deneyin.");
      else if (result.status === 409)
        setError("Bu talep kısa süre önce iletildi. Lütfen birkaç dakika bekleyin.");
      else if (kind === "confirm" && [400, 410].includes(result.status))
        setError("Bağlantı geçersiz, kullanılmış veya süresi dolmuş. Gerekirse yeniden kayıt olun.");
      else if (result.status === 502)
        setError("Gönderim doğrulanamadı. Lütfen e-postanızı kontrol edin veya doğrudan bize yazın.");
      else if (result.status === 400) setError("Lütfen e-posta adresinizi ve zorunlu alanları kontrol edin.");
      else setError("İşlem tamamlanamadı. Lütfen daha sonra tekrar deneyin.");
    } catch {
      setError("İşlemin sonucu doğrulanamadı. Tekrar denemeden önce lütfen e-postanızı kontrol edin.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className={newsletter ? "min-w-0 self-center text-sm" : "mt-4 text-sm leading-6"}>
      <p role="status">
        {busy && "İşleniyor…"}
        {done > 0 &&
          (enquiry
            ? done === 202
              ? "Talebiniz iletilmek üzere kabul edildi ancak alındı e-postası gönderilemedi. Tekrar göndermenize gerek yok."
              : "Talebiniz iletilmek üzere kabul edildi. Size e-posta ile döneceğim. Bu bir sipariş onayı değildir."
            : newsletter
              ? "Kaydı tamamlamak için e-postanızdaki bağlantıyı açıp onaylayın."
              : "E-posta adresiniz doğrulandı. Teşekkürler.")}
      </p>
      {!done && (
        <form method="post" action="/api/contact" onSubmit={submit}>
          {enquiry && <p>{disclaimer}</p>}
          <p className="mb-3 text-sm leading-5">
            {enquiry
              ? "Mesajınızı yanıtlamak için iletişim bilgilerinizi kullanırız. "
              : "Bültene katılmak isteğe bağlıdır. "}
            <a className="underline" href="/bilgiler/kvkk" target="_blank" rel="noopener">
              KVKK Aydınlatma Metni (yeni sekme)
            </a>
          </p>
          <fieldset
            disabled={busy}
            className={
              newsletter
                ? "grid min-w-0 gap-3 sm:grid-cols-[1fr_1.2fr_auto] sm:items-center"
                : "mt-3 grid min-w-0 gap-4"
            }
          >
            <input name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {kind !== "confirm" && (
              <label className="min-w-0">
                <span className={newsletter ? "sr-only" : undefined}>Ad soyad</span>
                <input
                  placeholder={newsletter ? "Ad soyad" : undefined}
                  className={newsletter ? input + " !mt-0 h-11 placeholder:text-charcoal/70" : input}
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  pattern=".*\S\s+\S.*"
                  title="Adınızı ve soyadınızı aralarında boşluk bırakarak yazın."
                />
              </label>
            )}
            {kind !== "confirm" && (
              <label className="min-w-0">
                <span className={newsletter ? "sr-only" : undefined}>E-posta adresi</span>
                <input
                  placeholder={newsletter ? "E-posta adresi" : undefined}
                  className={newsletter ? input + " !mt-0 h-11 placeholder:text-charcoal/70" : input}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  pattern=".+@.+\..+"
                  title="Örnek: ad@ornek.com"
                />
              </label>
            )}
            {enquiry && (
              <>
                <label>
                  Ürün {product ? "" : "(isteğe bağlı)"}
                  <input
                    className={input}
                    name="product"
                    defaultValue={product}
                    readOnly={Boolean(product)}
                    maxLength={160}
                  />
                </label>
                <label>
                  Renk veya kişiselleştirme (isteğe bağlı)
                  <input className={input} name="preferences" maxLength={300} />
                </label>
                <label>
                  Mesajınız
                  <textarea
                    className={input}
                    name="message"
                    rows={4}
                    required
                    maxLength={2000}
                    onChange={(event) =>
                      event.target.setCustomValidity(
                        event.target.value.trim() ? "" : "Lütfen mesajınızı yazın.",
                      )
                    }
                  />
                </label>
              </>
            )}
            {newsletter && (
              <>
                <label className="flex items-start gap-2 text-sm leading-5 sm:col-span-full">
                  <input
                    className="focus-ring h-5 w-5 shrink-0"
                    type="checkbox"
                    name="marketingConsent"
                    required
                  />
                  {marketingConsent}
                </label>
                <label className="flex items-start gap-2 text-sm leading-5 sm:col-span-full">
                  <input className="focus-ring h-5 w-5 shrink-0" type="checkbox" name="consent" required />
                  {consent}
                </label>
              </>
            )}
            {kind === "confirm" && (
              <>
                <p>{marketingConsent}</p>
                <p>{consent}</p>
              </>
            )}
            {!enquiry && (
              <p className="text-sm leading-5 sm:col-span-full">
                Her bültendeki bağlantıdan aboneliğinizi sonlandırabilir veya İYS üzerinden ret
                bildirebilirsiniz.
              </p>
            )}
            <button
              className={
                newsletter
                  ? "btn-primary disabled:opacity-70 sm:col-start-3 sm:row-start-1"
                  : "btn-primary justify-self-start"
              }
              type="submit"
            >
              {busy
                ? "İşleniyor…"
                : enquiry
                  ? "Mesajı Gönder"
                  : newsletter
                    ? "Bültene Katıl"
                    : "Aboneliği Doğrula"}
            </button>
          </fieldset>
          <p role="alert" className="mt-2 empty:hidden">
            {error}
          </p>
        </form>
      )}
    </div>
  );
}
