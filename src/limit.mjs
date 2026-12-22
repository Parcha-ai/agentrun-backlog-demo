/** At most `max` requests from one client in each `windowMs`. */
export function limiter({ max, windowMs, now = Date.now }) {
  const byLastHit = new Map();
  return (client) => {
    const time = now();
    const cutoff = time - windowMs;
    for (const [key, hits] of byLastHit) {
      if (hits.at(-1) > cutoff) break;
      byLastHit.delete(key);
    }
    const hits = (byLastHit.get(client) ?? []).filter(hit => hit > cutoff);
    if (hits.length >= max) return Math.ceil((hits[0] - cutoff) / 1000);
    hits.push(time);
    byLastHit.delete(client);
    byLastHit.set(client, hits);
    return 0;
  };
}
