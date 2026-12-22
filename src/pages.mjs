import { cartTotal, lineTotal } from "./cart.mjs";
import { slug } from "./catalog.mjs";
import { clubPrice, nextRenewal } from "./club.mjs";
import { price } from "./money.mjs";

const safe = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const page = (title, body) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${safe(title)} · Mug Shop</title><link rel="stylesheet" href="/style.css"></head>
<body>
<header><a class="logo" href="/">Mug Shop</a><form action="/search"><input name="q" placeholder="Search"></form><nav><a href="/club">Coffee club</a><a href="/cart">Cart</a></nav></header>
<main>${body}</main>
</body>
</html>`;

const tile = (p) => `<a class="tile" href="/products/${slug(p.name)}"><span class="art">${p.art}</span><b>${safe(p.name)}</b><span>${price(p.price)}</span>${p.stock <= 0 ? `<span class="sold-out">Sold out</span>` : ""}</a>`;
const tiles = (products) => `<div class="tiles">${products.map(tile).join("")}</div>`;

export const homePage = (products) => page("Home", `<h1>Good mugs. Better coffee.</h1>${tiles(products)}`);

export const searchPage = (query, found, suggestions = []) => page("Search", found.length ? `<h1>Results for “${safe(query)}”</h1>${tiles(found)}` : `<h1>No results for “${safe(query)}”</h1><p>Nothing matched your search. Here are a few things from the shop instead.</p>${tiles(suggestions.slice(0, 3))}`);

export const productPage = (p) => page(p.name, `<div class="product"><span class="art">${p.art}</span><div><h1>${safe(p.name)}</h1><p>${safe(p.about)}</p><p class="price">${price(p.price)}</p>${p.stock <= 0 ? `<p class="sold-out">Sold out</p>` : "<button>Add to cart</button>"}</div></div>`);

export const cartPage = (lines) => page("Cart", `<h1>Your cart</h1><table>${lines.map((l) => `<tr><td>${safe(l.product.name)}</td><td>${l.qty}</td><td>${price(l.product.price)}</td><td>${l.discount ? `${l.discount}% off` : ""}</td><td>${price(lineTotal(l))}</td></tr>`).join("")}</table><p class="price">Total ${price(cartTotal(lines))}</p>`);

const day = (date) => date.toISOString().slice(0, 10);

export const clubPage = (members, today) => page("Coffee club", `<h1>The coffee club</h1><p>A new bag of beans each month.</p><p class="price">${price(clubPrice({ since: day(today) }, day(today)))} a month</p><table>${members.map((m) => `<tr><td>${safe(m.name)}</td><td>renews ${nextRenewal(m.renewed, m.since)}</td><td>${price(clubPrice(m, day(today)))}</td></tr>`).join("")}</table>`);

export const missingPage = () => page("Not found", `<h1>We looked everywhere.</h1><p>That page is not in the shop. <a href="/">Go back to the mugs</a>.</p>`);

export const unsubscribePage = (email) => page("Unsubscribe", email ? `<h1>Unsubscribed</h1><p>${safe(email)} has been removed from the newsletter. <a href="/">Go back to the mugs</a>.</p>` : `<h1>Unsubscribe</h1><p>No email address was given. <a href="/">Go back to the mugs</a>.</p>`);
