/** A product's place in the shop's addresses, from its name. */
export function slug(name) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function legacySlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "-");
}

export const bySlug = (products, wanted) => products.find((p) => slug(p.name) === wanted);

const fold = (text) => String(text ?? "").normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();

/** Products whose name matches what someone typed. */
export function search(products, query) {
  const words = fold(query).trim().split(/\s+/).filter(Boolean);
  return products.filter((p) => {
    const name = fold(p.name);
    return words.every((w) => name.includes(w));
  });
}
