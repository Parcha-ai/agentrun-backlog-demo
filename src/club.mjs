/**
 * What the coffee club costs a member each month, in cents, on the date `today`. `member.since` is the date they joined.
 * It is $12, but members who joined before 2027 keep $9 through 2027. Dates are "YYYY-MM-DD".
 */
export function clubPrice(member, today) {
  return member.since < "2027-01-01" && today < "2028-01-01" ? 900 : 1200;
}

/** The next renewal after `date`, one month on: on the day of the month they joined (`since`), or the month's last day if it is shorter. Dates are "YYYY-MM-DD". */
export function nextRenewal(date, since = date) {
  const [year, month] = date.split("-").map(Number);
  const joined = Number(since.slice(8, 10));
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(joined, last))).toISOString().slice(0, 10);
}
