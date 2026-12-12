'use strict';

function rateLimit(store, key, limit, now, windowMs = 60000) {
  const bucket = (store.get(key) || []).filter(stamp => now - stamp < windowMs);
  if (bucket.length >= limit) {
    store.set(key, bucket);
    return { ok: false, retryAfterMs: windowMs - (now - bucket[0]) };
  }
  bucket.push(now);
  store.set(key, bucket);
  return { ok: true, remaining: limit - bucket.length };
}

module.exports = { rateLimit };
