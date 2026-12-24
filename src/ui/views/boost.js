// Value 4 Value: who receives what, and a Boost that opens the visitor's own wallet with a lightning: link, or shows a
// code for a wallet on their phone. This site never holds money or keys and can't see whether a payment was made.
import qrcode from 'qrcode-generator';
import { valueShares } from '../../core/feed.js';
import { t, formatPercent } from '../../core/i18n.js';
import { lightningLink } from '../../core/links.js';
import { h, fill, icon, button, outLink, meter } from '../dom.js';
import { app } from '../context.js';
import { sheet, toast, field } from '../parts.js';

export const fundingTitle = (f) => (!f.title || f.title === 'Support' ? t('Support the show') : f.title);
export const sats = (n) => t('%lld sats', n);
export const recipientName = (r) => { const n = !r.name || r.name === 'Recipient' ? t('Recipient') : r.name; return r.isFee ? t('%@ (fee)', n) : n; };

/** A QR code as SVG squares: no images, no HTML strings. */
export function qr(text, label) {
  const code = qrcode(0, 'M');
  code.addData(unescape(encodeURIComponent(text)));
  code.make();
  const n = code.getModuleCount(), ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `-2 -2 ${n + 4} ${n + 4}`);
  svg.setAttribute('class', 'qr');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label || text);
  const path = document.createElementNS(ns, 'path');
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  path.setAttribute('d', d);
  const bg = document.createElementNS(ns, 'rect');
  Object.entries({ x: -2, y: -2, width: n + 4, height: n + 4, fill: '#fff' }).forEach(([k, v]) => bg.setAttribute(k, v));
  svg.append(bg, path);
  return svg;
}

/** Each recipient's share as a bar and a percentage. */
export const splits = (value, total) => h('div.splits', null, valueShares(value).map(({ recipient: r, fraction }) => h('div.split', null,
  h('span.row-text', null, h('b', null, recipientName(r)), h('small', null, total ? formatPercent(fraction) + ' · ' + sats(Math.max(1, Math.round(total * fraction))) : formatPercent(fraction))), meter(fraction, formatPercent(fraction)))));

export function openBoost({ value, show, episode }) {
  const funding = ((episode && episode.funding) || []).concat((show && show.funding) || []);
  let amount = app.settings.get('boostSats'), message = '';
  const body = h('div.boost');
  const record = (r, n) => { app.library.addBoost({ show: show ? show.title : '', episode: episode ? episode.title : '', sats: n, recipient: recipientName(r), message }); };

  const pay = (r, n) => {
    const href = lightningLink(r), name = recipientName(r);
    const panel = sheet(name, [
      href ? [h('p', null, t('Opens your own wallet app. This app never holds money or sees payments.')), qr(href, name), h('p.mono', null, r.address),
        h('div.btns', null, h('a.prime', { href, 'data-key': 'open-wallet', onclick: () => { record(r, n); setTimeout(() => panel.close(), 300); } }, icon('zap'), t('Pay')), button('secondary', { press: () => copy(r.address) }, icon('copy'), t('Copy'))),
        h('p.note.small', null, t('Scan this with your phone to open your wallet for %1$@, then enter %2$lld sats.', name, n))]
        : [h('p', null, t('Node %@', r.address)), qr(r.address, name), r.customKey && r.customValue && h('p.small.mono', null, t('Custom record %@ = %@', r.customKey, r.customValue)),
          h('div.btns', null, button('prime', { 'data-key': 'copy-node', press: () => { copy(r.address); record(r, n); } }, icon('copy'), t('Copy node key'))),
          h('p.note.small', null, t('Scan this to copy the node key for %1$@. In your wallet, choose keysend and send %2$lld sats.', name, n))],
    ], { cls: 'narrow' });
  };

  const draw = () => {
    const shares = value ? valueShares(value) : [], main = shares.filter((s) => !s.recipient.isFee).sort((a, b) => b.recipient.split - a.recipient.split)[0] || shares[0];
    const presets = [100, 500, 1000, 2100, 5000, 10000].concat(app.settings.get('boostSats')).filter((n, i, a) => a.indexOf(n) === i).sort((a, b) => a - b);
    fill(body,
      value && [
        h('p', null, t('Opens your own wallet app. This app never holds money or sees payments.')),
        h('h3', null, t('Your boost')),
        h('div.chips', { role: 'radiogroup', 'aria-label': t('Amount') }, presets.map((n) => button('chip' + (n === amount ? '.on' : ''), { role: 'radio', 'aria-checked': String(n === amount), 'data-key': 'sats-' + n, press: () => { amount = n; draw(); body.querySelector(`[data-key="sats-${n}"]`).focus(); } }, sats(n)))),
        field(t('Message (optional)'), { value: message, input: (v) => { message = v; } }),
        main && h('div.btns', null, button('prime', { 'data-key': 'boost-main', press: () => pay(main.recipient, amount) }, icon('zap'), t('Boost %lld sats with your wallet', amount))),
        h('h3', null, t('Who receives what')),
        h('div.list', null, shares.map(({ recipient: r, fraction }, i) => button('row.card', { 'data-key': 'share-' + i, press: () => pay(r, Math.max(1, Math.round(amount * fraction))) },
          h('span.row-text', null, h('b', null, recipientName(r)), h('small', null, formatPercent(fraction) + ' · ' + sats(Math.max(1, Math.round(amount * fraction))))), meter(fraction), icon('chevron-right')))),
        h('p.note.small', null, t('Splits are set by the publisher in the feed. %@ · %@.', value.type.charAt(0).toUpperCase() + value.type.slice(1), value.method)),
      ],
      funding.length > 0 && [h('h3', null, value ? t('Other ways to support') : t('Support the show')), h('div.list', null, funding.map((f) => outLink(f.url, 'row.card', icon('heart'), h('span.row-text', null, h('b', null, fundingTitle(f)), h('small', null, new URL(f.url).host)), icon('external-link'))))],
    );
  };
  draw();
  sheet(t('Boost'), body);
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(t('Copied')); } catch (e) { toast(text, null, 10000); }
}
