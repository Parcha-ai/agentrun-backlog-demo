/** What the coffee club costs a member each month, in cents. `member.since` is the date they joined. */
export function clubPrice(member) {
  return 900;
}

/** The next renewal after `date`, one month on: on the day of `since`, the date they joined, or the month's last day if it is shorter. Dates are "YYYY-MM-DD". */
export function nextRenewal(date, since = date) {
  const [year, month] = date.split("-").map(Number);
  const day = Number(since.slice(8, 10));
  // `month` counts from 1 and Date.UTC from 0, so `month` is the next one and day 0 of `month + 1` is its last.
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, last))).toISOString().slice(0, 10);
}
