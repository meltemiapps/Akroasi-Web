// Addresses: links people paste to add a show, and the share links of this site (/show/<id>, /episode/<id>).
// A show's id is its Podcast Index feed number when the index knows it, else its feed address in base64url.
import { webURL } from './text.js';

export const SITE = 'https://akroasi.online';

/** podcast://, pcast://, feed://, itpc:// and bare addresses become https; feed:https://… loses its prefix. */
export function feedLink(text) {
  let s = String(text || '').trim();
  if (!s) return null;
  s = s.replace(/^(?:feed|podcast|pcast|itpc|podcasts):(?=https?:\/\/)/i, '');
  s = s.replace(/^(?:feed|podcast|pcast|itpc|podcasts):\/\//i, 'https://');
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
  return webURL(s);
}

const utf8 = (s) => new TextEncoder().encode(s);
export function toBase64URL(s) {
  let bin = '';
  utf8(s).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromBase64URL(s) {
  if (!/^[A-Za-z0-9_-]+$/.test(s || '')) return null;
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch (e) { return null; }
}

/** The path for a show: its index number, or its feed address. */
export function showPath(feedURL, indexID) { return '/show/' + (indexID ? String(indexID) : toBase64URL(feedURL)); }
/** The path for an episode: its index number, or the feed address and the episode's guid. */
export function episodePath(feedURL, guid, indexID) { return '/episode/' + (indexID ? String(indexID) : toBase64URL(feedURL) + '.' + toBase64URL(guid)); }

/** { indexID } or { feedURL } for a /show/ id; null when it is neither. */
export function readShowID(id) {
  if (/^\d{1,12}$/.test(id || '')) return { indexID: Number(id) };
  const url = webURL(fromBase64URL(id));
  return url ? { feedURL: url } : null;
}
/** { indexID } or { feedURL, guid } for an /episode/ id. */
export function readEpisodeID(id) {
  if (/^\d{1,14}$/.test(id || '')) return { indexID: Number(id) };
  const [a, b] = String(id || '').split('.');
  const url = webURL(fromBase64URL(a)), guid = fromBase64URL(b);
  return url && guid ? { feedURL: url, guid } : null;
}

/** http-only audio can't play on an https page. Try the same address over https first. */
export const secureAudio = (url) => String(url || '').replace(/^http:\/\//i, 'https://');

/** A lightning: link for a Lightning address. Node keys (keysend) have no standard link; the page offers to copy them. */
export function lightningLink(recipient) {
  const a = String((recipient && recipient.address) || '').trim();
  return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(a) ? 'lightning:' + a : null;
}
