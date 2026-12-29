export const consentCookie = "arzudan_consent";
export const lifetime = 180 * 24 * 60 * 60;
const version = 1;

export function parseConsent(cookies: string, now = Date.now()) {
  const matches = cookies.split(/;\s*/).filter((entry) => entry.startsWith(consentCookie + "="));
  if (matches.length !== 1) return null;
  try {
    const data = JSON.parse(decodeURIComponent(matches[0].slice(consentCookie.length + 1)));
    if (
      data.version !== version ||
      typeof data.analytics !== "boolean" ||
      !Number.isSafeInteger(data.timestamp) ||
      data.timestamp > now ||
      now - data.timestamp >= lifetime * 1000
    )
      return null;
    return { analytics: data.analytics as boolean, timestamp: data.timestamp as number };
  } catch {
    return null;
  }
}

export function readConsent() {
  try {
    return parseConsent(document.cookie);
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean) {
  const value = encodeURIComponent(JSON.stringify({ version, timestamp: Date.now(), analytics }));
  try {
    document.cookie = `${consentCookie}=${value}; Max-Age=${lifetime}; Path=/; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
  } catch {
    return false;
  }
  return readConsent()?.analytics === analytics;
}

export function removeAnalyticsCookies() {
  try {
    const labels = location.hostname.split(".");
    const domains = ["", ...labels.slice(0, -1).map((_, i) => "; Domain=" + labels.slice(i).join("."))];
    const paths = new Set(["/"]);
    let path = "";
    for (const part of location.pathname.split("/").filter(Boolean)) {
      path += "/" + part;
      paths.add(path);
      paths.add(path + "/");
    }
    for (const cookie of document.cookie.split(/;\s*/)) {
      const name = cookie.split("=")[0];
      if (!/^_ga(?:_.*)?$/.test(name)) continue;
      for (const domain of domains)
        for (const path of paths) {
          document.cookie = `${name}=; Max-Age=0; Path=${path}${domain}; SameSite=Lax`;
        }
    }
  } catch {
    /* Storage may be blocked by the browser. */
  }
}
