/** A product's place in the shop's addresses, from its name. */
export function slug(name) {
  return name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function legacySlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "-");
}

export const bySlug = (products, wanted) => products.find((p) => slug(p.name) === wanted);

const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Products whose name matches what someone typed. */
export function search(products, query) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return products.filter((p) => {
    const name = normalize(p.name);
    return words.every((w) => name.includes(w));
  });
}
