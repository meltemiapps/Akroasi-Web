// Search: one box over Apple's podcast directory and the Podcast Index, for shows, hosts, producers and guests.
// A result opens as a preview (nothing is followed until Follow is tapped); "More ways to add" is at the end.
import { t } from '../../core/i18n.js';
import { formatRelative, formatMinutes } from '../../core/i18n.js';
import { h, fill, icon, button, link, artwork } from '../dom.js';
import { app } from '../context.js';
import { resultRow, resultTile, sectionHeader, shelf, spinner, state, toast } from '../parts.js';
import { top } from './common.js';
import { showPath } from '../../core/links.js';

const last = { q: '', value: false, outcome: null };

export function search(initial) {
  const S = app.settings, el = h('div.page.search-page');
  const results = h('div.results', { 'aria-live': 'polite' });
  let value = last.value, timer = 0, asked = 0;
  const input = h('input', { id: 'search', type: 'search', placeholder: t('Shows, hosts or guests'), 'aria-label': t('Search'), autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', value: initial || last.q });
  const canValue = () => !!app.service.index();
  const valueToggle = button('chip' + (value ? '.on' : ''), { 'aria-pressed': String(value), 'data-key': 'value-filter', press: () => { value = !value; last.value = value; valueToggle.classList.toggle('on', value); valueToggle.setAttribute('aria-pressed', String(value)); run(true); } }, icon('zap'), t('Value enabled'));

  const remember = (q) => { const u = q ? '/search?q=' + encodeURIComponent(q) : '/search'; if (location.pathname === '/search' && location.pathname + location.search !== u) history.replaceState(history.state, '', u); };

  function idle() {
    fill(results,
      h('div.hint.card', null, icon('search'), h('div', null, h('b', null, t('Find a podcast')), h('p', null, t('Type a show\'s name, or a host or guest such as “Adam Curry”.')))),
      S.get('appleDirectory') && popular(),
      more());
  }

  function popular() {
    // Space is kept for the shelf while it loads, so the page doesn't jump.
    const box = h('section.popular-box');
    app.service.popular().then((shows) => fill(box, sectionHeader(t('Popular podcasts')), shelf(shows.slice(0, 20).map((r) => resultTile(r, { size: 130 })), t('Popular podcasts'))), () => { fill(box); box.classList.add('empty'); });
    return box;
  }

  function more() {
    return h('section.more-ways', null, sectionHeader(t('More ways to add')), h('div.list', null,
      link('/settings/add', 'row.card', icon('link'), h('span.row-text', null, h('b', null, t('Add with a link')), h('small', null, t('Supports %@', 'RSS, Atom, podcast://, feed://, itpc://, OPML')))),
      link('/settings/import', 'row.card', icon('upload'), h('span.row-text', null, h('b', null, t('Import from another app')), h('small', null, 'OPML')))));
  }

  function draw(q, outcome) {
    if (outcome.allFailed) { fill(results, state('wifi-off', t('You\'re offline'), t('Check your connection and try again.'), button('prime', { press: () => run(true) }, t('Try again')))); return; }
    if (!outcome.shows.length && !outcome.personEpisodes.length) { fill(results, state('search', t('No podcasts found'), t('Nothing matches “%@”. Check the spelling, or try the host\'s name.', q)), more()); return; }
    fill(results,
      outcome.shows.length > 0 && [sectionHeader(t('Podcasts'), String(outcome.shows.length)), h('div.list', null, outcome.shows.map(resultRow))],
      outcome.personEpisodes.length > 0 && [sectionHeader(t('Episodes with %@', q)), h('div.list', null, outcome.personEpisodes.slice(0, 20).map(personEpisode))],
      more());
  }

  async function run(now) {
    clearTimeout(timer);
    const q = input.value.trim();
    remember(q);
    last.q = q;
    if (!q) { last.outcome = null; idle(); return; }
    if (!S.get('appleDirectory') && !app.service.index()) { fill(results, state('search', t('Search is switched off'), t('Turn on “Search Apple\'s podcast directory” in Settings to find shows by name.'))); return; }
    timer = setTimeout(async () => {
      const mine = ++asked;
      fill(results, spinner(t('Searching…')));
      const outcome = await app.service.search(q, value && canValue());
      if (mine !== asked) return;
      last.outcome = { q, value, outcome };
      draw(q, outcome);
    }, now ? 0 : 450);
  }

  input.addEventListener('input', () => run(false));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(true); input.blur(); } });
  fill(el, top(t('Search')),
    h('div.search-bar', null, h('label.search-box.glass', null, icon('search'), input), canValue() && valueToggle),
    results);
  if (last.outcome && last.outcome.q === input.value.trim() && last.outcome.value === value) draw(last.outcome.q, last.outcome.outcome); else run(true);
  return {
    el, title: t('Search'),
    entered: () => { if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); },
    refresh: () => { if (last.outcome && last.outcome.q === input.value.trim()) draw(last.outcome.q, last.outcome.outcome); else if (!input.value.trim()) idle(); },
  };
}

/** An episode a person appears in, from the Podcast Index. Plays straight away; the show opens as a preview. */
function personEpisode(e) {
  const play = button('play-circle', { label: t('Play %@', e.title), 'data-key': 'pe-' + e.id, press: async (ev) => {
    const b = ev.currentTarget; b.classList.add('busy');
    try {
      const show = await app.service.openFeed(e.feedURL, { art: e.image });
      const ep = show.episodes.find((x) => x.guid === e.guid || x.audioURL === e.audioURL);
      if (!ep) throw new Error('missing');
      app.play(ep);
    } catch (err) { toast(t('Couldn\'t load this podcast')); } finally { b.classList.remove('busy'); }
  } }, icon('play'));
  return h('div.row.card.episode', null, link(showPath(e.feedURL), 'row-main', artwork(e.image, e.showTitle, 56), h('span.row-text', null, h('small.show', null, e.showTitle), h('b', null, e.title), h('small', null, [e.published && formatRelative(e.published), e.duration && formatMinutes(e.duration)].filter(Boolean).join(' · ')))), play);
}
