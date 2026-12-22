/** Return seconds to wait, or zero if the request is allowed. */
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
    const hits = seen.get(client) ?? [];
    while (hits[0] <= cutoff) hits.shift();
    if (hits.length >= max) return Math.ceil((hits[0] - cutoff) / 1000);
    hits.push(time);
    seen.set(client, hits);
    return 0;
  };
}
