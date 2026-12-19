// Turn a Google Maps link into cafe details (name, address, coordinates) without an API key.
//
// Works in three steps:
//   1. Short share links (maps.app.goo.gl/..., goo.gl/maps/...) are followed to the full URL.
//   2. The full URL is parsed: /maps/place/<name>/@lat,lng and the !3d!4d / !1s parts of `data=`.
//   3. Best effort: the place page is fetched and its meta tags read for the address.
// If step 3 fails (offline, consent page, Google changes the page) we still return what the URL had,
// and the person can type or fix the address before saving.

export type FetchFn = typeof fetch;

export interface PlaceInfo {
  mapsUrl: string;
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  /** Stable id for the place when the link has one, used to stop duplicate cafes. */
  placeKey: string | null;
}

export class MapsLinkError extends Error {}

const SHORT_HOSTS = new Set(["maps.app.goo.gl", "goo.gl", "g.co"]);

function isGoogleHost(host: string) {
  return /^(www\.|maps\.)?google\.[a-z.]+$/.test(host);
}

export function parseUrl(input: string): URL {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new MapsLinkError("That doesn't look like a link");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new MapsLinkError("That doesn't look like a link");
  }
  return url;
}

export function isShortLink(url: URL) {
  const host = url.hostname.toLowerCase();
  if (host === "goo.gl") return url.pathname.startsWith("/maps");
  if (host === "g.co") return url.pathname.startsWith("/kgs");
  return SHORT_HOSTS.has(host);
}

export function isFullMapsLink(url: URL) {
  const host = url.hostname.toLowerCase();
  if (!isGoogleHost(host)) return false;
  return host.startsWith("maps.") || url.pathname.startsWith("/maps");
}

/** Follow a short link's redirects until we reach a full Google Maps URL. */
export async function resolveShortLink(url: URL, fetchFn: FetchFn): Promise<URL> {
  let current = url;
  for (let hop = 0; hop < 6; hop++) {
    if (isFullMapsLink(current)) return current;
    // No browser User-Agent here: for browsers, maps.app.goo.gl answers with a 200 "open in app"
    // page instead of the redirect we need.
    const res = await fetchFn(current, { redirect: "manual", signal: AbortSignal.timeout(6000) });
    const location = res.headers.get("location");
    if (!location) break;
    current = new URL(location, current);
  }
  if (isFullMapsLink(current)) return current;
  throw new MapsLinkError("Couldn't open that short link. Try copying the full Google Maps URL instead");
}

function decodePathPart(part: string) {
  try {
    return decodeURIComponent(part.replace(/\+/g, " ")).trim();
  } catch {
    return part.replace(/\+/g, " ").trim();
  }
}

const LAT_LNG = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

/** Read whatever the full URL itself tells us. No network. */
export function parseMapsUrl(url: URL): PlaceInfo {
  const info: PlaceInfo = {
    mapsUrl: url.toString(),
    name: "",
    address: "",
    lat: null,
    lng: null,
    placeKey: null,
  };
  const path = url.pathname;

  // /maps/place/Blue+Bottle+Coffee/@37.79,-122.39,17z/data=!3m1!4b1!4m6!3m5!1s0x808f...:0x5ae...!8m2!3d37.79!4d-122.39
  const place = path.match(/\/maps\/place\/([^/]+)/);
  const search = path.match(/\/maps\/search\/([^/]+)/);
  const text = place?.[1] ?? search?.[1];
  if (text) {
    const decoded = decodePathPart(text);
    if (!LAT_LNG.test(decoded)) {
      // Links shared from a search are often "Name, street, city".
      const [first, ...rest] = decoded.split(",");
      info.name = first.trim();
      info.address = rest.join(",").trim();
    }
  }

  const at = path.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (at) {
    info.lat = Number(at[1]);
    info.lng = Number(at[2]);
  }
  // !3d / !4d are the place's own pin; more accurate than the map centre after @.
  const pin = url.href.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (pin) {
    info.lat = Number(pin[1]);
    info.lng = Number(pin[2]);
  }

  const feature = url.href.match(/!1s(0x[0-9a-f]+(?::|%3A)0x[0-9a-f]+)/i);
  if (feature) info.placeKey = feature[1].replace("%3A", ":").toLowerCase();

  const params = url.searchParams;
  const placeId = params.get("query_place_id") ?? params.get("place_id");
  if (placeId) info.placeKey = placeId;
  const cid = params.get("cid");
  if (cid && !info.placeKey) info.placeKey = `cid:${cid}`;

  // https://www.google.com/maps/search/?api=1&query=Blue+Bottle+Coffee  or  maps.google.com/?q=...
  const q = params.get("query") ?? params.get("q");
  if (q && !info.name) {
    const ll = q.match(LAT_LNG);
    if (ll) {
      info.lat ??= Number(ll[1]);
      info.lng ??= Number(ll[2]);
    } else {
      const [first, ...rest] = q.split(",");
      info.name = first.trim();
      info.address = rest.join(",").trim();
    }
  }

  return info;
}

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
  // Without this Google sometimes answers in an encoding fetch can't decode, and the body is garbage.
  "Accept-Encoding": "gzip, deflate, br",
  // Skips the EU cookie consent interstitial so we get the place page itself.
  Cookie: "CONSENT=YES+cb; SOCS=CAI",
};

function decodeEntities(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function metaContent(html: string, attr: "property" | "itemprop" | "name", key: string) {
  const re = new RegExp(
    `<meta[^>]*(?:${attr}="${key}"[^>]*content="([^"]*)"|content="([^"]*)"[^>]*${attr}="${key}")`,
    "i",
  );
  const m = html.match(re);
  const value = m?.[1] ?? m?.[2];
  return value ? decodeEntities(value).trim() : "";
}

/**
 * Google's place pages carry "Name · Address" in their title meta tags.
 * Returns empty strings if the page didn't have them.
 */
export function parsePlacePage(html: string): { name: string; address: string } {
  const candidates = [
    metaContent(html, "itemprop", "name"),
    metaContent(html, "property", "og:title"),
    decodeEntities(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "").replace(/\s*-\s*Google Maps\s*$/i, ""),
  ];
  for (const raw of candidates) {
    const c = raw.trim();
    if (!c || /^google maps$/i.test(c)) continue;
    const [name, ...rest] = c.split(" · ");
    return { name: name.trim(), address: rest.join(" · ").trim() };
  }
  return { name: "", address: "" };
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/** Walk into nested arrays by index; undefined if the shape isn't there. */
function at(value: JsonValue | undefined, ...path: number[]): JsonValue | undefined {
  let current = value;
  for (const index of path) {
    if (!Array.isArray(current)) return undefined;
    current = current[index];
  }
  return current;
}

/**
 * The place page's HTML has no address in it; its script loads it from a "/maps/preview/place?..."
 * URL embedded in the page. Return that URL, if present.
 */
export function previewUrlFromPlacePage(html: string): URL | undefined {
  const match = html.match(/"(\/maps\/preview\/place\?[^"]+)"/);
  return match ? new URL(decodeEntities(match[1]), "https://www.google.com") : undefined;
}

/**
 * Read the address from the preview response: JSON prefixed with ")]}'", where the place's
 * address lines sit at [6][2] (e.g. ["16 Douglas St", "Stanmore NSW 2048", "Australia"]).
 */
export function addressFromPreview(body: string): string {
  try {
    const data = JSON.parse(body.replace(/^\)\]\}'\s*/, "")) as JsonValue;
    const lines = at(data, 6, 2);
    if (Array.isArray(lines)) {
      const parts = lines.filter((line): line is string => typeof line === "string" && line.trim() !== "");
      if (parts.length) return parts.join(", ");
    }
    const full = at(data, 6, 39);
    return typeof full === "string" ? full : "";
  } catch {
    return "";
  }
}

/** One try: fetch the place page, then the preview data it points to, for the name and address. */
async function fetchPlaceDetailsOnce(url: URL, fetchFn: FetchFn): Promise<{ name: string; address: string }> {
  const page = await fetchFn(url, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(6000) });
  if (!page.ok) return { name: "", address: "" };
  const html = await page.text();
  const details = parsePlacePage(html);
  if (details.address) return details;

  const previewUrl = previewUrlFromPlacePage(html);
  if (!previewUrl) return details;
  const preview = await fetchFn(previewUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(6000) });
  // Google sometimes answers with an unreadable binary body instead of JSON.
  if (!preview.ok || !preview.headers.get("content-type")?.includes("json")) return details;
  return { ...details, address: addressFromPreview(await preview.text()) };
}

/** Google's answer varies from request to request, so try a few times before giving up. */
const DETAIL_ATTEMPTS = 4;

/** Best effort: the place's name and address from Google's own pages. */
async function fetchPlaceDetails(url: URL, fetchFn: FetchFn): Promise<{ name: string; address: string }> {
  let details = { name: "", address: "" };
  for (let attempt = 0; attempt < DETAIL_ATTEMPTS && !details.address; attempt++) {
    details = await fetchPlaceDetailsOnce(url, fetchFn);
  }
  return details;
}

export async function lookupMapsLink(input: string, fetchFn: FetchFn = fetch): Promise<PlaceInfo> {
  let url = parseUrl(input);
  if (isShortLink(url)) {
    try {
      url = await resolveShortLink(url, fetchFn);
    } catch (err) {
      if (err instanceof MapsLinkError) throw err;
      throw new MapsLinkError("Couldn't reach Google Maps to open that short link");
    }
  } else if (!isFullMapsLink(url)) {
    throw new MapsLinkError("Please paste a Google Maps link (google.com/maps/... or maps.app.goo.gl/...)");
  }

  const info = parseMapsUrl(url);

  if (!info.address || !info.name) {
    try {
      const page = await fetchPlaceDetails(url, fetchFn);
      if (!info.name && page.name) info.name = page.name;
      if (!info.address && page.address) info.address = page.address;
    } catch {
      // Best effort only; the person can fill in the address.
    }
  }

  if (!info.name && info.lat === null) {
    throw new MapsLinkError("Couldn't find a place in that link. Open the cafe in Google Maps and share its link");
  }
  return info;
}
