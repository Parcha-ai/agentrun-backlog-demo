const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** A price as the shop writes it, from cents. */
export function price(cents) {
  return usd.format(cents / 100);
}
