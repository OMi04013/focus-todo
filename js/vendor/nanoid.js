/**
 * vendor/nanoid.js — tiny self-contained ID generator (no npm needed).
 * Generates 21-character URL-safe random IDs, same alphabet as nanoid v4.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';

export function nanoid(size = 21) {
  const bytes = crypto.getRandomValues(new Uint8Array(size));
  return Array.from(bytes, b => ALPHABET[b & 63]).join('');
}
