const SHOP_ORIGIN = "https://mugs.example";

/** Normalize an email address for comparison and delivery. */
export function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

/** Who gets the newsletter: each address once, in the order they signed up. */
export function recipients(signups) {
  return [...new Set(signups.map((s) => normalizeEmail(s.email)).filter(Boolean))];
}

/** The unsubscribe link for one address. */
export function unsubscribeUrl(email) {
  return `${SHOP_ORIGIN}/unsubscribe?email=${encodeURIComponent(normalizeEmail(email))}`;
}

/** Remove every signup matching this address, in place. */
export function unsubscribe(signups, email) {
  const target = normalizeEmail(email);
  if (!target) return false;
  let removed = false;
  for (let i = signups.length - 1; i >= 0; i--) {
    if (normalizeEmail(signups[i].email) === target) {
      signups.splice(i, 1);
      removed = true;
    }
  }
  return removed;
}

/** One letter for each reader. */
export function letters(signups, { subject, text }) {
  return recipients(signups).map((to) => ({
    to,
    subject,
    text: `${text}\n\nUnsubscribe: ${unsubscribeUrl(to)}`,
  }));
}
