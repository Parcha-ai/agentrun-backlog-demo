/** At most `max` requests from one client in each `windowMs`. */
export function limiter({ max, windowMs, now = Date.now }) {
  const seen = new Map();
  let nextCleanup = 0;
  return (client) => {
    const time = now();
    const cutoff = time - windowMs;
    if (time >= nextCleanup) {
      for (const [key, hits] of seen) {
        if (hits.at(-1) <= cutoff) seen.delete(key);
      }
      nextCleanup = time + windowMs;
    }
    const hits = (seen.get(client) ?? []).filter(hit => hit > cutoff);
    if (hits.length >= max) return Math.ceil((hits[0] - cutoff) / 1000);
    hits.push(time);
    seen.set(client, hits);
    return 0;
  };
}
