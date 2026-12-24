// Library (Podcasts by category with favourites first, Episodes, Clips) and Stations, as in the Apple app.
import { t } from '../../core/i18n.js';
import { formatTime } from '../../core/time.js';
import { h, icon, button, link, artwork } from '../dom.js';
import { app } from '../context.js';
import { episodeRow, grid, menu, pills, sectionHeader, sheet, showTile, state, toast, field, toggle, showTitleOf, episodeArt, episodeHref } from '../parts.js';
import { page, top, refreshButton } from './common.js';

const SECTIONS = () => [['podcasts', t('Podcasts')], ['episodes', t('Episodes')], ['clips', t('Clips')]];
let episodeFilter = 'unplayed';

const prompt = () => h('div.search-prompt', null, icon('headphones', 'big'), h('h2', null, t('Find your first podcast')), h('p', null, t('Search by show name, host or guest. No account needed.')),
  button('prime.large', { 'data-key': 'go-search', press: () => app.go('/search') }, icon('search'), t('Search for a podcast')));

export function library(section) {
  return page(() => {
    const L = app.library, out = [top(t('Library'), refreshButton()), pills(SECTIONS(), section, (s) => app.go(s === 'podcasts' ? '/library' : '/library/' + s, { replace: true }), t('Library'))];
    if (section === 'podcasts') {
      const groups = L.showsByCategory(t('Other')), favs = L.favourites(), favStations = L.stations().filter((s) => s.favourite);
      if (!groups.length) out.push(prompt());
      if (favs.length || favStations.length) {
        out.push(sectionHeader(t('Favourites'), undefined, 'favourites'), grid(favs.map((s) => showTile(s))));
        if (favStations.length) out.push(h('div.list', null, favStations.map((s) => link('/station/' + s.id, 'row.card', icon('radio'), h('span.row-text', null, h('b', null, s.name))))));
      }
      groups.forEach((g) => out.push(sectionHeader(g.category, String(g.shows.length)), grid(g.shows.map((s) => showTile(s)))));
    } else if (section === 'episodes') {
      const filters = [['unplayed', t('New')], ['inProgress', t('In Progress')], ['played', t('Played')]];
      const list = L.episodes(episodeFilter, 200);
      out.push(h('div.sub-pills', null, pills(filters, episodeFilter, (f) => { episodeFilter = f; app.go('/library/episodes', { replace: true }); }, t('Episodes'))));
      out.push(list.length ? h('div.list', null, list.map((e) => episodeRow(e))) : state('list', t('Nothing here')));
    } else {
      const clips = L.clips(), bites = L.publisherSoundbites(50);
      out.push(h('p.note.small', null, t('Publisher soundbites from the feed, plus clips you cut yourself. Saved on this device.')));
      if (!clips.length && !bites.length) out.push(state('scissors', t('No clips yet'), t('Use the scissors in Now Playing to cut a clip.')));
      if (clips.length) out.push(sectionHeader(t('Clips'), String(clips.length)), h('div.list', null, clips.map(clipRow)));
      if (bites.length) out.push(sectionHeader(t('Soundbites')), h('div.list', null, bites.map(({ episode: ep, soundbite: b }) => biteRow(ep, b))));
    }
    return out;
  }, { title: section === 'podcasts' ? t('Library') : SECTIONS().find((s) => s[0] === section)[1] });
}

function clipRow(c) {
  const ep = app.library.episode(c.episodeKey);
  if (!ep) return null;
  const play = () => app.play(ep, { from: c.start, until: c.start + c.duration });
  return h('div.row.card.episode', { 'data-key': 'clip-' + c.id },
    button('row-main', { press: play }, artwork(episodeArt(ep), showTitleOf(ep), 56), h('span.row-text', null, h('small.show', null, showTitleOf(ep)), h('b', null, c.title || ep.title), h('small', null, formatTime(c.start) + ' – ' + formatTime(c.start + c.duration) + ' · ' + ep.title))),
    button('play-circle', { label: t('Play clip %@', c.title || ep.title), 'data-key': 'play-clip-' + c.id, press: play }, icon('play')),
    button('icon.more', { label: t('More'), 'aria-haspopup': 'menu', press: (e) => menu(e.currentTarget, [
      { label: t('Share'), glyph: 'share', run: () => app.share(c.title || ep.title, app.service.episodeLink(ep, c.start) + '&d=' + Math.round(c.duration)) },
      { label: ep.title, glyph: 'file-text', run: () => app.go(episodeHref(ep)) },
      { label: t('Delete Clip'), glyph: 'trash-2', danger: true, run: () => app.library.deleteClip(c) },
    ], c.title) }, icon('ellipsis')));
}

function biteRow(ep, b) {
  const play = () => app.play(ep, { from: b.start, until: b.start + b.duration });
  return h('div.row.card.episode', null, button('row-main', { press: play }, artwork(episodeArt(ep), showTitleOf(ep), 56), h('span.row-text', null, h('small.show', null, showTitleOf(ep)), h('b', null, b.title || t('Soundbite')), h('small', null, formatTime(b.start) + ' · ' + t('%lld s', Math.round(b.duration)) + ' · ' + ep.title))),
    button('play-circle', { label: t('Play %@', b.title || t('Soundbite')), press: play }, icon('play')));
}

// Stations

export function stations() {
  return page(() => {
    const list = app.library.stations();
    const add = button('icon', { label: t('New station'), 'data-key': 'new-station', press: () => editStation() }, icon('plus'));
    if (!list.length) return [top(t('Stations'), add), state('radio', t('No stations'), t('A station plays the newest episodes from the shows you pick.'), button('prime', { 'data-key': 'new-station-empty', press: () => editStation() }, icon('plus'), t('New Station')))];
    return [top(t('Stations'), add), h('div.list', null, list.map((s) => h('div.row.card', { 'data-key': 'st-' + s.id },
      link('/station/' + s.id, 'row-main', icon('radio', 'tint'), h('span.row-text', null, h('b', null, s.name), h('small', null, t('%lld shows', s.feeds.length)))),
      button('icon' + (s.favourite ? '.on' : ''), { label: t('Favourite'), 'aria-pressed': String(!!s.favourite), 'data-key': 'fav-' + s.id, press: () => app.library.saveStation(Object.assign({}, s, { favourite: !s.favourite })) }, icon('star', s.favourite ? 'filled' : '')))))];
  }, { title: t('Stations') });
}

export function station(id) {
  return page(() => {
    const L = app.library, s = L.station(id);
    if (!s) return [state('radio', t('Nothing here'), null, link('/stations', 'prime', t('Stations')))];
    const eps = L.stationEpisodes(s);
    const playAll = () => {
      if (!eps.length) return;
      const rest = eps.slice(1).map((e) => e.key);
      L.queueKeys = rest.concat(L.queueKeys.filter((k) => rest.indexOf(k) < 0 && k !== eps[0].key));
      L.saveQueue(); L.changed();
      app.play(eps[0]);
    };
    return [
      h('header.page-head', null, h('h1', null, s.name), h('div.pill-group.glass', null,
        button('icon' + (s.favourite ? '.on' : ''), { label: t('Favourite'), 'aria-pressed': String(!!s.favourite), press: () => L.saveStation(Object.assign({}, s, { favourite: !s.favourite })) }, icon('star', s.favourite ? 'filled' : '')),
        button('icon', { label: t('Edit station'), 'data-key': 'edit-station', press: () => editStation(s) }, icon('pencil')))),
      h('div.btns', null, button('prime', { 'data-key': 'play-all', disabled: !eps.length || undefined, press: playAll }, icon('play'), t('Play All'))),
      eps.length ? h('div.list', null, eps.slice(0, 100).map((e) => episodeRow(e))) : state('radio', t('Nothing here'), t('A station plays the newest episodes from the shows you pick.')),
    ];
  }, { title: t('Stations') });
}

export function editStation(existing) {
  const L = app.library, shows = L.allShows();
  const draft = Object.assign({ name: '', includePlayed: false, feeds: [] }, existing ? JSON.parse(JSON.stringify(existing)) : {});
  const save = h('button.prime', { type: 'button', 'data-key': 'save-station', disabled: !draft.name.trim() || undefined }, t('Save'));
  const name = field(t('Name'), { value: draft.name, input: (v) => { draft.name = v; save.disabled = !v.trim(); } });
  const list = h('div.list', null, shows.length ? shows.map((s) => {
    const box = h('input', { type: 'checkbox', checked: draft.feeds.indexOf(s.feedURL) >= 0 ? true : undefined });
    box.addEventListener('change', () => { draft.feeds = box.checked ? draft.feeds.concat(s.feedURL) : draft.feeds.filter((f) => f !== s.feedURL); });
    return h('label.row.card.check', null, artwork(s.art || s.image, s.title, 36), h('span.row-text', null, h('b', null, s.title)), box);
  }) : h('p.note', null, t('Follow a few shows first.')));
  const panel = sheet(existing ? t('Edit station') : t('New station'), [name, toggle(t('Include played episodes'), draft.includePlayed, (v) => { draft.includePlayed = v; }), h('h3', null, t('Shows')), list,
    h('div.btns.sticky', null, save, button('secondary', { press: () => panel.close() }, t('Cancel')),
      existing && button('danger', { 'data-key': 'delete-station', press: () => { panel.close(); L.deleteStation(existing); app.go('/stations'); } }, icon('trash-2'), t('Delete station')))]);
  save.addEventListener('click', () => {
    const s = L.saveStation(Object.assign({}, draft, { name: draft.name.trim() }));
    panel.close();
    toast(s.name);
    if (!existing) app.go('/station/' + s.id);
  });
  setTimeout(() => name.input.focus(), 50);
}
