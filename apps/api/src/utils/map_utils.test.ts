import { describe, expect, it } from "vitest";
import { addressFromPreview, lookupMapsLink, parseMapsUrl, parsePlacePage, previewUrlFromPlacePage } from "./map_utils.ts";

describe("parseMapsUrl", () => {
  it("reads name, pin and place id from a place link", () => {
    const info = parseMapsUrl(
      new URL(
        "https://www.google.com/maps/place/Blue+Bottle+Coffee/@37.7955,-122.3937,17z/data=!3m1!4b1!4m6!3m5!1s0x8085806433a9d3b5:0x5ae7c1ba1d4a3c2e!8m2!3d37.79554!4d-122.39372!16s%2Fg%2F1tfz9wzs",
      ),
    );
    expect(info).toMatchObject({
      name: "Blue Bottle Coffee",
      address: "",
      lat: 37.79554,
      lng: -122.39372,
      placeKey: "0x8085806433a9d3b5:0x5ae7c1ba1d4a3c2e",
    });
  });

  it("splits 'Name, address' and decodes accents", () => {
    const info = parseMapsUrl(
      new URL("https://www.google.co.uk/maps/place/Caf%C3%A9+Kitsun%C3%A9,+2+Rue+de+Rivoli,+75004+Paris/@48.85,2.35,17z"),
    );
    expect(info.name).toBe("Café Kitsuné");
    expect(info.address).toBe("2 Rue de Rivoli, 75004 Paris");
  });

  it("reads api=1 search links with a place id", () => {
    const info = parseMapsUrl(
      new URL("https://www.google.com/maps/search/?api=1&query=Prufrock+Coffee,+23+Leather+Lane,+London&query_place_id=ChIJabc123"),
    );
    expect(info).toMatchObject({ name: "Prufrock Coffee", address: "23 Leather Lane, London", placeKey: "ChIJabc123" });
  });
});

describe("parsePlacePage", () => {
  it("reads 'Name · Address' from meta tags", () => {
    const html = `<html><head><meta content="Prufrock Coffee · 23-25 Leather Ln, London EC1N 7TE" itemprop="name"></head></html>`;
    expect(parsePlacePage(html)).toEqual({ name: "Prufrock Coffee", address: "23-25 Leather Ln, London EC1N 7TE" });
  });

  it("falls back to og:title and decodes entities", () => {
    const html = `<meta property="og:title" content="Tom&#39;s Caf&amp;e · 1 High St">`;
    expect(parsePlacePage(html)).toEqual({ name: "Tom's Caf&e", address: "1 High St" });
  });
});

describe("lookupMapsLink", () => {
  it("follows a short link and fills the address from the place page", async () => {
    const full =
      "https://www.google.com/maps/place/Prufrock+Coffee/@51.5197,-0.1095,17z/data=!4m6!3m5!1s0x48761b4e:0x1234abcd!8m2!3d51.51975!4d-0.10955";
    const calls: string[] = [];
    const fakeFetch: typeof fetch = async (input) => {
      const url = String(input);
      calls.push(url);
      if (url.startsWith("https://maps.app.goo.gl/")) {
        return new Response(null, { status: 302, headers: { location: full } });
      }
      return new Response(`<meta content="Prufrock Coffee · 23-25 Leather Ln, London" itemprop="name">`, {
        status: 200,
      });
    };

    const info = await lookupMapsLink("https://maps.app.goo.gl/AbCdEf123", fakeFetch);
    expect(info).toMatchObject({
      name: "Prufrock Coffee",
      address: "23-25 Leather Ln, London",
      lat: 51.51975,
      lng: -0.10955,
      placeKey: "0x48761b4e:0x1234abcd",
      mapsUrl: full,
    });
    expect(calls[0]).toBe("https://maps.app.goo.gl/AbCdEf123");
  });

  it("still works from the URL alone when the page can't be read", async () => {
    const offline: typeof fetch = async () => {
      throw new Error("offline");
    };
    const info = await lookupMapsLink("https://www.google.com/maps/place/Drip/@1.5,2.5,17z", offline);
    expect(info).toMatchObject({ name: "Drip", address: "", lat: 1.5, lng: 2.5 });
  });

  it("explains when a short link can't be opened", async () => {
    const offline: typeof fetch = async () => {
      throw new Error("offline");
    };
    await expect(lookupMapsLink("https://maps.app.goo.gl/xyz", offline)).rejects.toThrow(/Couldn't reach/);
  });
});

describe("address from Google's preview data", () => {
  const html = `<html><head><meta content="Google Maps" itemprop="name"><title>  Google Maps</title>
    <link href="/maps/preview/place?authuser=0&amp;hl=en&amp;q=Hearthe&amp;pb=%211m17" as="fetch"></head></html>`;
  const preview = `)]}'\n[null,[],null,null,null,null,["id","token",["16 Douglas St","Stanmore NSW 2048","Australia"]]]`;

  it("finds the preview URL in the place page", () => {
    expect(previewUrlFromPlacePage(html)?.toString()).toBe(
      "https://www.google.com/maps/preview/place?authuser=0&hl=en&q=Hearthe&pb=%211m17",
    );
    expect(parsePlacePage(html)).toEqual({ name: "", address: "" });
  });

  it("reads the address lines from the preview JSON", () => {
    expect(addressFromPreview(preview)).toBe("16 Douglas St, Stanmore NSW 2048, Australia");
    expect(addressFromPreview("not json")).toBe("");
    expect(addressFromPreview(")]}'\n[]")).toBe("");
  });

  it("resolves a short link without a browser User-Agent, then fills the address", async () => {
    const full =
      "https://www.google.com/maps/place/Hearthe/@-33.88,151.14,15z/data=!4m6!3m5!1s0x6b12:0xe4e3!8m2!3d-33.8937931!4d151.1645689";
    const shortLinkAgents: (string | null)[] = [];
    let previewCalls = 0;
    const fakeFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.startsWith("https://maps.app.goo.gl/")) {
        shortLinkAgents.push(new Headers(init?.headers).get("user-agent"));
        return new Response(null, { status: 302, headers: { location: full } });
      }
      if (url.includes("/maps/preview/place")) {
        previewCalls++;
        // First answer is the unreadable binary variant; the retry gets JSON.
        return previewCalls === 1
          ? new Response("\x01\x9d@(", { headers: { "content-type": "application/octet-stream" } })
          : new Response(preview, { headers: { "content-type": "application/json; charset=UTF-8" } });
      }
      return new Response(html, { headers: { "content-type": "text/html" } });
    };

    const info = await lookupMapsLink("https://maps.app.goo.gl/a8ZrKLxntXtFtCHVA", fakeFetch);
    expect(shortLinkAgents).toEqual([null]);
    expect(info).toMatchObject({ name: "Hearthe", address: "16 Douglas St, Stanmore NSW 2048, Australia" });
    expect(previewCalls).toBe(2);
  });
});
