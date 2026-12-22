const normalize = (email) => String(email ?? "").trim().toLowerCase();

/** Who gets the newsletter: each address once, in the order they signed up. */
export function recipients(signups) {
  return [...new Set(signups.map((s) => normalize(s.email)).filter(Boolean))];
}

/** The link that takes one reader off the list. */
export function unsubscribeUrl(email, origin = "https://mugs.example") {
  return `${origin}/unsubscribe?email=${encodeURIComponent(normalize(email))}`;
}

/** Take an address off the list, matching case-insensitively and ignoring spaces. */
export function unsubscribe(signups, email) {
  const target = normalize(email);
  if (!target) return false;
  let removed = false;
  for (let i = signups.length - 1; i >= 0; i--) {
    if (normalize(signups[i].email) === target) {
      signups.splice(i, 1);
      removed = true;
    }
  }
  return removed;
}

/** One letter for each reader, with their own unsubscribe link. */
export function letters(signups, { subject, text }, origin = "https://mugs.example") {
  return recipients(signups).map((to) => ({
    to,
    subject,
    text: `${text}\n\nUnsubscribe: ${unsubscribeUrl(to, origin)}`,
  }));
}
