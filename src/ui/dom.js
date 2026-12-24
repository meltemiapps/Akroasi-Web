// Making elements. Text is never parsed as HTML: feeds are other people's words.
import ICONS from './icons.gen.js';

/** h('div.row.card', { onclick, 'aria-label': … }, children…) */
export function h(spec, attributes, ...children) {
  const parts = spec.split('.');
  const el = document.createElement(parts[0] || 'div');
  if (parts.length > 1) el.className = parts.slice(1).join(' ');
  const a = attributes || {};
  Object.keys(a).forEach((k) => {
    const v = a[k];
    if (v === undefined || v === null || v === false) return;
    if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.keys(v).forEach((p) => el.style.setProperty(p, v[p]));
    else if (k === 'value' && 'value' in el) el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  });
  return add(el, children);
}

export function add(el, children) {
  children.forEach((c) => {
    if (Array.isArray(c)) add(el, c);
    else if (c !== null && c !== undefined && c !== false && c !== '') el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  });
  return el;
}

export function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
export const fill = (el, ...children) => add(clear(el), children);

const SVG = 'http://www.w3.org/2000/svg';
/** An icon from the bundled Lucide set. The markup is ours, generated at build time. */
export function icon(name, cls) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon' + (cls ? ' ' + cls : ''));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [k, v] of [['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '2'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) svg.setAttribute(k, v);
  if (__TEST__ && !ICONS[name]) console.error('No icon called ' + name);
  svg.innerHTML = ICONS[name] || ICONS.podcast;
  return svg;
}

/** A button. `o.label` names icon-only buttons for screen readers. */
export function button(spec, o, ...children) {
  const a = Object.assign({ type: 'button' }, o);
  if (a.label) { a['aria-label'] = a.label; if (!a.title) a.title = a.label; delete a.label; }
  if (a.press) { a.onclick = a.press; delete a.press; }
  return h(spec.indexOf('button') === 0 ? spec : 'button.' + spec, a, ...children);
}

/** An in-app link: the shell turns clicks into page changes without stopping playback. */
export const link = (href, cls, ...children) => h('a' + (cls ? '.' + cls : ''), { href }, ...children);
export const outLink = (href, cls, ...children) => h('a' + (cls ? '.' + cls : ''), { href, target: '_blank', rel: 'noopener noreferrer' }, ...children);

/** Deterministic colour for shows without artwork, as in the Apple app. */
const PALETTE = ['#3B5BDB', '#5F3DC4', '#C2410C', '#2B8A3E', '#A61E4D', '#0B7285', '#862E9C', '#8A5A00'];
export function placeholderColor(text) {
  let n = 0;
  for (const ch of String(text || '')) n = (n * 31 + ch.codePointAt(0)) & 0x7fffffff;
  return PALETTE[n % PALETTE.length];
}

/** Artwork from the publisher, loaded only when it scrolls into view; a coloured initial until then or if it fails. */
export function artwork(url, title, size = 56, cls = '') {
  const initial = (String(title || '').trim()[0] || '♪').toLocaleUpperCase();
  const box = h('span.art' + (cls ? '.' + cls : ''), { style: { '--size': size + 'px', background: placeholderColor(title) }, 'aria-hidden': 'true' }, h('span.initial', null, initial));
  setArt(box, url);
  return box;
}
export function setArt(box, url) {
  if (box.dataset.src === (url || '')) return;
  box.dataset.src = url || '';
  const old = box.querySelector('img');
  if (old) old.remove();
  if (!url || !/^https?:\/\//.test(url) && !/^\//.test(url)) return;
  const img = h('img', { alt: '', loading: 'lazy', decoding: 'async', src: url, referrerpolicy: 'no-referrer' });
  img.onerror = () => img.remove();
  img.onload = () => box.classList.add('loaded');
  box.appendChild(img);
}

export const meter = (fraction, label) => h('span.meter', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(fraction * 100)), 'aria-label': label }, h('i', { style: { width: Math.round(Math.max(0, Math.min(1, fraction)) * 100) + '%' } }));
