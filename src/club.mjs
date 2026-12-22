/** What the coffee club costs a member each month, in cents. `member.since` is the date they joined: before 2027 keeps the old price. */
export function clubPrice(member) {
  return member.since < "2027-01-01" ? 900 : 1200;
}

/**
 * The next renewal after `date`, one month on, on the day of the month the member joined (`since`).
 * A month without that day renews on its last one. Dates are "YYYY-MM-DD".
 */
export function nextRenewal(date, since = date) {
  const d = new Date(date);
  const day = new Date(since).getUTCDate();
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 2, 0)).getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + 1, Math.min(day, lastDay));
  return d.toISOString().slice(0, 10);
}
