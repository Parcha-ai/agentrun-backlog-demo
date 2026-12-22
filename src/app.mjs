import { readFileSync } from "node:fs";
import { bySlug, legacySlug, search, slug } from "./catalog.mjs";
import { limiter } from "./limit.mjs";
import { normalizeEmail, unsubscribe } from "./newsletter.mjs";
import { ordersCsv } from "./orders.mjs";
import { cartPage, clubPage, homePage, missingPage, productPage, searchPage, unsubscribePage } from "./pages.mjs";

const css = readFileSync(new URL("../public/style.css", import.meta.url), "utf8");
const html = (body, status = 200) => ({ status, headers: { "content-type": "text/html; charset=utf-8" }, body });
const json = (value, status = 200) => ({ status, headers: { "content-type": "application/json" }, body: JSON.stringify(value) });

/** The shop as one function: a request in, an answer out. `data` holds what it sells and has sold. */
export function shop({ products, orders, cart, members, signups = [], now = Date.now }) {
  const retryAfter = limiter({ max: 60, windowMs: 60_000, now });
  return ({ method = "GET", url, client = "someone" }) => {
    const { pathname, searchParams } = new URL(url, "http://shop.local");
    if (method !== "GET") return json({ error: "read only" }, 405);
    if (pathname === "/") return html(homePage(products));
    if (pathname === "/style.css") return { status: 200, headers: { "content-type": "text/css" }, body: css };
    if (pathname === "/search") { const q = searchParams.get("q") ?? ""; return html(searchPage(q, search(products, q), products)); }
    if (pathname === "/cart") return html(cartPage(cart));
    if (pathname === "/club") return html(clubPage(members, new Date(now())));
    if (pathname === "/unsubscribe") {
      const email = normalizeEmail(searchParams.get("email") ?? "");
      if (!email) return html(unsubscribePage(""), 400);
      unsubscribe(signups, email);
      return html(unsubscribePage(email));
    }
    if (pathname === "/admin/orders.csv") {
      const body = ordersCsv(orders, { from: searchParams.get("from"), to: searchParams.get("to") });
      return { status: 200, headers: { "content-type": "text/csv; charset=utf-8" }, body };
    }
    if (pathname.startsWith("/products/")) {
      const wanted = pathname.slice("/products/".length);
      const product = bySlug(products, wanted);
      if (product) return html(productPage(product));
      const legacy = products.find((p) => legacySlug(p.name) === wanted);
      if (!legacy) return html(missingPage(), 404);
      return { status: 301, headers: { location: `/products/${slug(legacy.name)}` }, body: "" };
    }
    if (pathname === "/api/products") {
      const seconds = retryAfter(client);
      if (seconds > 0) {
        const response = json({ error: "too many requests" }, 429);
        response.headers["retry-after"] = String(seconds);
        return response;
      }
      return json(products);
    }
    return html(missingPage(), 404);
  };
}
