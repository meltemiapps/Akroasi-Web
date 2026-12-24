// Listen Now: Up Next, Continue Listening and New from your shows, as in the Apple app; popular shows for the
// visitor's region and from Greece, so a first visit can play an episode in two taps with no sign-up.
import { t } from '../../core/i18n.js';
import { h, icon, button, link, outLink } from '../dom.js';
import { app } from '../context.js';
import { episodeRow, resultTile, sectionHeader, shelf, showTile, spinner, state } from '../parts.js';
import { page, top, refreshButton } from './common.js';
import { APP_STORE } from './site.js';

const known = {};
/** The chart for a region, drawn at once when it has already arrived. */
function chart(cc, title, o = {}) {
  const box = h('section.popular', { 'data-region': cc });
  const draw = (shows) => {
    const list = o.hideFollowed ? shows.filter((r) => !app.library.show(r.feedURL)) : shows;
    box.replaceChildren(...(list.length ? [sectionHeader(title), shelf(list.slice(0, 20).map((r) => resultTile(r)), title)] : []));
  };
  if (known[cc]) { draw(known[cc]); return box; }
  if (o.first) box.append(sectionHeader(title), spinner());
  app.service.popular(cc).then((shows) => { known[cc] = shows; draw(shows); }, () => {
    box.replaceChildren(...(o.first ? [state('wifi-off', t('You\'re offline'), t('Check your connection and try again.'), button('prime', { press: () => app.go('/', { replace: true }) }, t('Try again')))] : []));
  });
  return box;
}

function welcome(close) {
  return h('aside.welcome.card', { 'aria-label': t('Welcome to Akroasi') },
    h('img', { src: '/icons/icon-192.png', alt: '', width: '56', height: '56' }),
    h('div', null, h('b', null, t('Welcome to Akroasi')), h('p', null, t('A free, open-source podcast player with no account, no ads and no tracking. Listen right here, or get the apps.')),
      h('p.links', null, link('/about', '', t('About Akroasi')), link('/apps', '', t('Get the apps')), outLink(APP_STORE, '', 'App Store'))),
    button('icon', { label: t('Close'), 'data-key': 'welcome-close', press: close }, icon('x')));
}

export function listenNow() {
  let welcomed = localStorage.getItem('akroasi:welcomed') === '1';
  return page((p) => {
    const L = app.library, S = app.settings, region = app.service.region();
    const queue = L.queue(), progress = L.episodes('inProgress', 10).filter((e) => !L.isQueued(e)).sort((a, b) => L.listening(b).last - L.listening(a).last);
    const fresh = L.episodes('unplayed', 12).filter((e) => !L.isQueued(e)), empty = !L.allShows().length, favourites = L.favourites();
    const out = [top(t('Listen Now'), refreshButton())];
    if (!welcomed) out.push(welcome(() => { welcomed = true; try { localStorage.setItem('akroasi:welcomed', '1'); } catch (e) { /* private window */ } p.refresh(); }));
    out.push(h('p.note.small', null, t('On this device only · no trackers')));
    if (empty) {
      out.push(h('div.search-prompt', null, icon('headphones', 'big'), h('h2', null, t('Find your first podcast')), h('p', null, t('Search by show name, host or guest. No account needed.')),
        button('prime.large', { 'data-key': 'go-search', press: () => app.go('/search') }, icon('search'), t('Search for a podcast'))));
    }
    if (queue.length) out.push(sectionHeader(t('Up Next'), String(queue.length)), h('div.list', null, queue.map((e) => episodeRow(e, { queue: true }))));
    if (progress.length) out.push(sectionHeader(t('Continue Listening')), h('div.list', null, progress.map((e) => episodeRow(e))));
    if (fresh.length) out.push(sectionHeader(t('New from your shows')), h('div.list', null, fresh.slice(0, 8).map((e) => episodeRow(e))));
    if (favourites.length) out.push(sectionHeader(t('Favourites')), shelf(favourites.map((s) => showTile(s, { size: 120 }))));
    if (S.get('appleDirectory')) {
      out.push(chart(region, t('Popular podcasts'), { first: empty, hideFollowed: !empty }));
      if (region !== 'gr') out.push(chart('gr', t('Popular in Greece'), { hideFollowed: !empty }));
    }
    return out;
  }, { title: '' });
}
