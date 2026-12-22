import { price } from "./money.mjs";

function csvField(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Orders as CSV for accounting: a header, then a line for each. */
export function ordersCsv(orders, { from, to } = {}) {
  const rows = ["id,date,customer,total"];
  for (const { id, date, customer, total } of orders) {
    if ((from && date < from) || (to && date > to)) continue;
    rows.push([id, date, customer, price(total)].map(csvField).join(","));
  }
  return rows.join("\n");
}
