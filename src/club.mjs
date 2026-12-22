/** What the coffee club costs a member each month, in cents. `member.since` is the date they joined: whoever joined before 2027 keeps the old price. */
export function clubPrice(member) {
  return member.since < "2027-01-01" ? 900 : 1200;
}

/** The next renewal after `date`, one month on: on the day of the month they joined (`since`), or the month's last day if it is shorter. Dates are "YYYY-MM-DD". */
export function nextRenewal(date, since = date) {
  const [year, month] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(Number(since.slice(8, 10)), lastDay);
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}
