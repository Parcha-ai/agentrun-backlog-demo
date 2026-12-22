const normalize = (email) => String(email ?? "").trim().toLowerCase();

/** Who gets the newsletter: each address once, in the order they signed up. */
export function recipients(signups) {
  return [...new Set(signups.map((s) => normalize(s.email)).filter(Boolean))];
}

/** The unsubscribe link for one address. */
export function unsubscribeUrl(email) {
  return `/unsubscribe?email=${encodeURIComponent(normalize(email))}`;
}

/** Remove an address from the signup list. Returns true if it was on the list. */
export function unsubscribe(signups, email) {
  const target = normalize(email);
  if (!target) return false;
  let removed = false;
  for (let i = signups.length - 1; i >= 0; i -= 1) {
    if (normalize(signups[i].email) === target) {
      signups.splice(i, 1);
      removed = true;
    }
  }
  return removed;
}

/** One letter for each reader, with its own unsubscribe link. */
export function letters(signups, { subject, text }) {
  return recipients(signups).map((to) => {
    const link = unsubscribeUrl(to);
    return {
      to,
      subject,
      text: `${text}\n\nUnsubscribe: ${link}`,
      unsubscribe: link,
    };
  });
}
