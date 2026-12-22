/** What the coffee club costs each month on `date`, in cents. Every member pays the same, whenever they joined. */
export function clubPrice(date) {
  return date < "2027-01-01" ? 900 : 1200;
}

/** The next renewal after `date`, one month on. Dates are "YYYY-MM-DD". */
export function nextRenewal(date) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}
