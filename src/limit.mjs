/** At most `max` requests per client in `windowMs`. Returns seconds to wait, or zero. */
export function limiter({ max, windowMs, now = Date.now }) {
  const seen = new Map();
  let nextSweep = 0;
  return (client) => {
    const time = now();
    const cutoff = time - windowMs;
    if (time >= nextSweep) {
      for (const [key, hits] of seen) {
        if (hits.at(-1) <= cutoff) seen.delete(key);
      }
      nextSweep = time + windowMs;
    }
    const hits = (seen.get(client) ?? []).filter(hit => hit > cutoff);
    if (hits.length >= max) return Math.ceil((hits[0] - cutoff) / 1000);
    hits.push(time);
    seen.set(client, hits);
    return 0;
  };
}
