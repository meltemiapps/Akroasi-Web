// A show, followed or opened as a preview from search, a chart or a shared link; and one episode with its notes.
import { t, formatRate, formatDate } from '../../core/i18n.js';
import { notesParagraphs, stripTags } from '../../core/html.js';
import { formatTime } from '../../core/time.js';
import { RATES } from '../../core/player.js';
import { h, fill, icon, button, outLink, artwork } from '../dom.js';
import { app } from '../context.js';
import { episodeRow, episodeActions, menu, sectionHeader, sheet, spinner, state, toast, episodeArt, episodeMeta } from '../parts.js';
import { showPath } from '../../core/links.js';
import { openBoost, fundingTitle } from './boost.js';

/** Results remember their artwork and index number for the page they open. */
const hints = {};
export function openResult(r) {
  hints[r.feedURL] = r;
  app.go(showPath(r.feedURL));
}

function loading(load, draw, title) {
  const el = h('div.page', null, spinner());
  const p = { el, title, refresh: () => {} };
  load().then((x) => { p.refresh = () => fill(el, draw(x, p)); p.refresh(); if (el.isConnected) document.title = (p.title || '') + ' · Akroasi'; }, () => {
    fill(el, state('wifi-off', t('Couldn\'t load this podcast'), t('Check your connection and try again.'), button('prime', { press: () => app.go(location.pathname + location.search, { replace: true }) }, t('Try again'))));
  });
  return p;
}

export function show(id) {
  let feed = null;
  return loading(async () => {
    const s = await app.service.showFromID(id);
    const hint = hints[s.feedURL];
    if (hint) { if (!s.art && hint.artwork) s.art = hint.artwork; if (!s.indexID && hint.indexID) s.indexID = hint.indexID; }
    feed = s.feedURL;
    return s;
  }, (s0, p) => {
    const L = app.library, s = L.show(feed) || L.previews[feed] || s0, followed = !!L.shows[s.feedURL];
    p.title = s.title;
    const value = s.value, funding = s.funding || [];
    const follow = button(followed ? 'secondary' : 'prime', { 'data-key': 'follow', 'aria-pressed': String(followed), press: () => {
      if (followed) { app.go('/library'); return; }
      app.service.follow(s); toast(t('Added to your library.'));
    } }, icon(followed ? 'check' : 'plus'), followed ? t('Following') : t('Follow'));
    const star = followed && button('icon.glass' + (s.favourite ? '.on' : ''), { label: s.favourite ? t('Remove from Favourites') : t('Add to Favourites'), 'aria-pressed': String(!!s.favourite), 'data-key': 'favourite', press: () => L.updateShow(s, { favourite: !s.favourite }) }, icon('star', s.favourite ? 'filled' : ''));
    const more = button('icon.glass', { label: t('Show options'), 'aria-haspopup': 'menu', 'data-key': 'show-menu', press: (e) => menu(e.currentTarget, [
      followed && { label: t('Show Settings'), glyph: 'sliders-horizontal', run: () => showSettings(s) },
      s.link && { label: t('Website'), glyph: 'globe', run: () => window.open(s.link, '_blank', 'noopener,noreferrer') },
      { label: t('Share'), glyph: 'share', run: async () => app.share(s.title, await app.service.showLink(s)) },
      { label: t('Share RSS Link'), glyph: 'rss', run: () => app.share(s.title, s.feedURL) },
      followed && { label: t('Unfollow'), glyph: 'circle-minus', danger: true, run: () => unfollow(s) },
    ], s.title) }, icon('ellipsis'));
    const badges = [
      s.locked && h('span.badge', { title: t('The publisher has locked this feed against copying to other platforms') }, icon('lock'), t('Locked feed')),
      value && h('span.badge.value', null, icon('zap'), t('Value 4 Value')),
      s.hasLiveItem && h('span.badge.live', null, icon('radio-tower'), t('Live')),
      s.location && h('span.badge', null, icon('map-pin'), s.location),
      s.explicit && h('span.badge', null, 'E'),
    ];
    const summary = stripTags(s.summary);
    const about = summary && h('p.summary.clamp', { tabindex: '0', role: 'button', 'aria-expanded': 'false', onclick: (e) => { const on = e.currentTarget.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(on)); }, onkeydown: (e) => { if (e.key === 'Enter') e.currentTarget.click(); } }, summary);
    return [
      h('header.show-head', null, artwork(s.art || s.image, s.title, 140, 'big'), h('div.show-info', null,
        h('h1', null, s.title), s.author && h('p.author', null, s.author), s.categories.length > 0 && h('p.small', null, s.categories.join(' · ')),
        h('div.badges', null, badges),
        h('div.btns', null, follow, (value || funding.length > 0) && button('secondary', { 'data-key': 'show-boost', press: () => openBoost({ value, show: s, episode: null }) }, icon(value ? 'zap' : 'heart'), value ? t('Boost') : t('Support the show')), star, more))),
      about,
      funding.length > 0 && h('div.btns.funding', null, funding.map((f) => outLink(f.url, 'secondary', icon('heart'), fundingTitle(f)))),
      !followed && h('p.note.small', null, t('Preview: nothing is saved until you follow.')),
      s.hasLiveItem && h('p.note.small', null, icon('radio-tower'), t('This show has a live stream. Live streams aren\'t in the episode list yet.')),
      sectionHeader(t('Episodes'), String(s.episodes.length)),
      s.episodes.length ? h('div.list', null, s.episodes.map((e) => episodeRow(e, { art: false, inShow: true }))) : state('list', t('Nothing here')),
    ];
  }, '');
}

function unfollow(s) {
  const box = sheet(t('Unfollow %@?', s.title), [h('p', null, t('Its episodes, positions and clips are removed from this browser.')),
    h('div.btns', null, button('danger', { 'data-key': 'confirm-unfollow', press: () => { box.close(); app.service.unfollow(s); app.go('/library'); } }, t('Unfollow')), button('secondary', { press: () => box.close() }, t('Cancel')))]);
}

export function showSettings(s) {
  const L = app.library;
  const draw = () => {
    const step = (label, key) => h('div.row.card.stepper', { 'data-key': 'step-' + key }, h('output.row-text', { 'aria-live': 'polite' }, h('b', null, label)),
      button('icon', { label: '−5 s', 'data-key': key + '-down', press: () => { L.updateShow(s, { [key]: Math.max(0, (s[key] || 0) - 5) }); redraw(key + '-down'); } }, icon('minus')),
      button('icon', { label: '+5 s', 'data-key': key + '-up', press: () => { L.updateShow(s, { [key]: Math.min(300, (s[key] || 0) + 5) }); redraw(key + '-up'); } }, icon('plus')));
    const speed = h('select', { 'aria-label': t('Speed'), onchange: (e) => L.updateShow(s, { speed: Number(e.target.value) }) },
      h('option', { value: '0', selected: !s.speed ? true : undefined }, t('App default')), RATES.map((r) => h('option', { value: String(r), selected: s.speed === r ? true : undefined }, formatRate(r))));
    return [h('h3', null, t('Playback')), h('label.row.card', null, h('span.row-text', null, h('b', null, t('Speed'))), speed), step(t('Skip intro: %lld s', s.skipIntro || 0), 'skipIntro'), step(t('Skip outro: %lld s', s.skipOutro || 0), 'skipOutro')];
  };
  const body = h('div', null, draw());
  const redraw = (k) => { fill(body, draw()); const b = k && body.querySelector(`[data-key="${k}"]`); if (b) b.focus(); };
  sheet(t('Show settings'), body);
}

export function episode(id, q) {
  let key = null;
  return loading(async () => {
    const { episode: ep } = await app.service.episodeFromID(id);
    key = ep.key;
    const at = Number(q.get('t'));
    if (at > 0) { const length = Number(q.get('d')); setTimeout(() => app.play(ep, { from: at, until: length > 0 ? at + length : null }), 0); }
    return ep;
  }, (ep0, p) => {
    const L = app.library, ep = L.episode(key) || ep0, show = L.showOf(ep), player = app.player;
    p.title = ep.title;
    const current = player.episode && player.episode.key === ep.key;
    const notes = notesParagraphs(ep.summary);
    const numbers = [ep.season && 'S' + ep.season, ep.number !== null && ep.number !== undefined && t('Ep. %lld', ep.number)].filter(Boolean).join(' · ');
    const play = button('prime', { 'data-key': 'episode-play', 'data-play': ep.key, press: () => { if (current) player.toggle(); else app.play(ep); } }, icon(current && player.isPlaying ? 'pause' : 'play'), current && player.isPlaying ? t('Pause') : L.isInProgress(ep) ? t('Resume') : t('Play'));
    const more = button('secondary', { 'aria-haspopup': 'menu', 'data-key': 'episode-more', press: (e) => menu(e.currentTarget, episodeActions(ep, { inShow: false }), ep.title) }, icon('ellipsis'), t('More'));
    return [
      h('header.show-head.episode-head', null, artwork(episodeArt(ep), show ? show.title : ep.title, 110, 'big'), h('div.show-info', null,
        show && h('a.small.show-name', { href: showPath(show.feedURL, show.indexID) }, show.title), h('h1', null, ep.title),
        h('p.small', null, [ep.published && formatDate(ep.published), numbers, episodeMeta(ep)].filter(Boolean).join(' · ')),
        h('div.btns', null, play, more))),
      ep.soundbites.length > 0 && [h('h2', null, t('Soundbites')), h('div.list', null, ep.soundbites.map((b, i) => button('row.card', { 'data-key': 'bite-' + i, press: () => app.play(ep, { from: b.start, until: b.start + b.duration }) }, icon('audio-lines'), h('span.row-text', null, h('b', null, b.title || t('Soundbite')), h('small', null, formatTime(b.start) + ' · ' + t('%lld s', Math.round(b.duration)))))))],
      ep.alternates && ep.alternates.length > 0 && [h('h2', null, t('Other formats')), h('ul.plain', null, ep.alternates.map((a) => h('li.small', null, [a.title, a.type, a.bitrate && Math.round(a.bitrate / 1000) + ' kbps'].filter(Boolean).join(' · '))))],
      h('h2', null, t('Show notes')),
      notes.length ? h('div.notes', null, notes.map((x) => h('p', null, x))) : h('p.note', null, t('Nothing here')),
      ep.link && h('p', null, outLink(ep.link, 'secondary', icon('globe'), t('Website'))),
    ];
  }, '');
}
