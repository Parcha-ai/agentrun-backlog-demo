/** What one line comes to, in whole cents. A line is { product, qty, discount? }, with the discount as a percentage. */
export function lineTotal({ product, qty, discount = 0 }) {
  return Math.round((product.price * qty * (100 - discount)) / 100);
}

/** What a cart costs, in cents: the sum of its lines as the cart page shows them. */
export function cartTotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}
