/**
 * What the coffee club costs a member each month, in cents, on the date `today`. `member.since` is the date they joined.
 * It is $12, but members who joined before 2027 keep $9 through 2027. Dates are "YYYY-MM-DD".
 */
export function clubPrice(member, today) {
  return member.since < "2027-01-01" && today < "2028-01-01" ? 900 : 1200;
}

/** The next renewal after `date`, one month on. Dates are "YYYY-MM-DD". */
export function nextRenewal(date) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}
