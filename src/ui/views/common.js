// What every page of the player shares: a page object, the title row with its glass pill, and loading async parts.
import { t } from '../../core/i18n.js';
import { h, fill, icon, button, link } from '../dom.js';
import { app } from '../context.js';
import { toast } from '../parts.js';
import { showPath } from '../../core/links.js';

/** A page whose content is drawn by `draw()` and drawn again when the library changes. */
export function page(draw, o = {}) {
  const el = h('div.page' + (o.cls ? '.' + o.cls : ''));
  const p = { el, title: o.title, refresh: () => { fill(el, draw(p)); }, stop: o.stop };
  p.refresh();
  if (o.entered) p.entered = o.entered;
  return p;
}

/** The large title with Settings and Add in one glass pill, as in the Apple app. */
export function top(title, extra) {
  return h('header.page-head', null, h('h1', null, title), h('div.pill-group.glass', null,
    extra,
    button('icon', { label: t('Add a podcast'), 'data-key': 'top-add', press: () => app.go('/search') }, icon('plus')),
    button('icon.phone-only', { label: t('Settings'), 'data-key': 'top-settings', press: () => app.go('/settings') }, icon('settings'))));
}

export const showID = (s) => showPath(s.feedURL, s.indexID).slice(6);

/** Fills `box` when `job` arrives; `fallback` when it fails. Ignores answers that come after the page was left. */
export function later(box, job, draw, fallback) {
  job.then((x) => { if (box.isConnected || !box.dataset.done) { box.dataset.done = '1'; fill(box, draw(x)); } }, (e) => { box.dataset.done = '1'; fill(box, fallback ? fallback(e) : null); });
  return box;
}

export const refreshButton = () => button('icon', { label: t('Refresh all podcasts'), 'data-key': 'refresh-all', press: async (e) => {
  const b = e.currentTarget; b.classList.add('busy');
  const n = await app.service.refreshAll(); b.classList.remove('busy');
  toast(n ? t('%lld couldn\'t be reached', n) : t('Up to date'));
} }, icon('refresh-cw'));

export const back = (href, label) => link(href, 'back-link', icon('chevron-left'), h('span', null, label));
