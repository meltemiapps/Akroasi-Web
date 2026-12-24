/** Lower-case, without accents (Greek included, final sigma too), trimmed: for search and ranking. */
export function fold(s) {
  return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').trim();
}

const collators = {};
/** Alphabetical order in the listener's language, ignoring case and accents. */
export function compareNames(a, b, locale) {
  const key = locale || 'en';
  if (!collators[key]) collators[key] = new Intl.Collator(key, { sensitivity: 'base', numeric: true });
  return collators[key].compare(a, b);
}

/** A web address, or null. Addresses with stray spaces are encoded rather than dropped. */
export function cleanURL(s) {
  const v = String(s || '').trim();
  if (!v) return null;
  try { return new URL(v).href; } catch (e) { return null; }
}

const isWeb = (u) => /^https?:\/\//i.test(u || '');
export const webURL = (s) => { const u = cleanURL(s); return isWeb(u) ? u : null; };
