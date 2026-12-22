/** Normalize an email address by trimming surrounding spaces and lowercasing. */
export const normalizeEmail = (email) => String(email).trim().toLowerCase();

/** Who gets the newsletter: each address once, in the order they signed up. */
export function recipients(signups) {
  return [...new Set(signups.map((s) => normalizeEmail(s.email)).filter(Boolean))];
}

/** The unsubscribe link for a reader. */
export function unsubscribeUrl(email, base = "https://mugs.example") {
  return `${base}/unsubscribe?email=${encodeURIComponent(normalizeEmail(email))}`;
}

/** Remove an address from the signup list. */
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

/** One letter for each reader, with their own unsubscribe link. */
export function letters(signups, { subject, text }) {
  return recipients(signups).map((to) => ({
    to,
    subject,
    text: `${text}\n\nUnsubscribe: ${unsubscribeUrl(to)}`,
  }));
}
