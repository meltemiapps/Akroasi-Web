// Pieces shared by the pages: rows, tiles, sheets, menus, pills and notices.
import { t, formatRelative, formatMinutes, formatPercent } from '../core/i18n.js';
import { formatTime } from '../core/time.js';
import { h, add, clear, icon, button, link, artwork, meter } from './dom.js';
import { app } from './context.js';
import { showPath, episodePath } from '../core/links.js';

// Notices

let toastEl, toastTimer;
export function toast(text, action, ms = 4000) {
  if (!toastEl) { toastEl = h('div.toast.glass', { role: 'status', 'aria-live': 'polite' }); document.body.appendChild(toastEl); }
  clear(toastEl);
  add(toastEl, [h('span', null, text), action && button('link', { press: () => { hide(); action.run(); } }, action.label)]);
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  const hide = () => toastEl.classList.remove('on');
  toastTimer = setTimeout(hide, ms);
}

/** An empty or error state: icon, title, words, and a button or two. */
export const state = (glyph, title, text, ...actions) => h('div.state', null, icon(glyph), title && h('h2', null, title), text && h('p', null, text), actions.length ? h('div.btns', null, actions) : null);
export const spinner = (label) => h('div.state.loading', { role: 'status' }, h('span.spin', { 'aria-hidden': 'true' }), h('span.hidden', null, label || t('Loading…')));

export const sectionHeader = (title, trailing, id) => h('div.section-head', { id }, h('h2', null, title), trailing !== undefined && trailing !== '' && h('span', null, trailing));

/** The segmented glass pill of the Apple app. */
export function pills(options, selected, choose, label) {
  return h('div.pills.glass', { role: 'tablist', 'aria-label': label }, options.map(([value, name]) => button('pill' + (value === selected ? '.on' : ''), { role: 'tab', 'aria-selected': value === selected ? 'true' : 'false', 'data-key': 'pill-' + value, press: () => choose(value) }, name)));
}

// Sheets and menus

const openSheets = [];
/** A glass sheet over the page. Returns { el, close }. Escape and the backdrop close it; focus comes back afterwards. */
export function sheet(title, body, o = {}) {
  const back = document.activeElement;
  const dlg = h('dialog.sheet' + (o.cls ? '.' + o.cls : ''), { 'aria-label': title });
  const close = () => { if (!dlg.open) return; dlg.close(); };
  dlg.addEventListener('close', () => { dlg.remove(); openSheets.splice(openSheets.indexOf(api), 1); if (o.onclose) o.onclose(); if (back && back.isConnected) back.focus({ preventScroll: true }); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  const head = o.bare ? null : h('div.sheet-head', null, h('h2', null, title), button('icon.glass', { label: t('Close'), press: close, 'data-key': 'close-sheet' }, icon('x')));
  add(dlg, [h('div.sheet-body.glass', null, head, h('div.sheet-content', null, body))]);
  document.body.appendChild(dlg);
  dlg.showModal();
  const api = { el: dlg, close };
  openSheets.push(api);
  return api;
}
export const closeSheets = () => openSheets.slice().forEach((s) => s.close());
export const sheetOpen = () => openSheets.length > 0;

/** A small menu by its button. items: { label, glyph, run, danger, on } (falsy items are skipped). */
export function menu(anchor, items, title) {
  const list = items.filter(Boolean);
  const pop = h('div.menu.glass', { role: 'menu', 'aria-label': title || '' });
  const close = () => { pop.remove(); document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc, true); anchor.setAttribute('aria-expanded', 'false'); anchor.focus({ preventScroll: true }); };
  const away = (e) => { if (!pop.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) close(); };
  const esc = (e) => {
    const all = [...pop.querySelectorAll('button')], i = all.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus(); }
  };
  list.forEach((it) => pop.appendChild(button('menu-item' + (it.danger ? '.danger' : '') + (it.on ? '.on' : ''), { role: it.on !== undefined ? 'menuitemradio' : 'menuitem', 'aria-checked': it.on !== undefined ? String(!!it.on) : undefined, press: () => { close(); it.run(); } }, it.glyph ? icon(it.glyph) : it.on !== undefined ? (it.on ? icon('check') : h('span.icon')) : null, h('span', null, it.label))));
  (anchor.closest('dialog') || document.body).appendChild(pop);
  const r = anchor.getBoundingClientRect(), w = Math.min(300, innerWidth - 16);
  pop.style.minWidth = Math.min(w, Math.max(200, r.width)) + 'px';
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
  const below = r.bottom + 6, h0 = pop.offsetHeight;
  pop.style.top = (below + h0 > innerHeight - 8 && r.top - h0 - 6 > 8 ? r.top - h0 - 6 : Math.min(below, innerHeight - h0 - 8)) + 'px';
  anchor.setAttribute('aria-expanded', 'true');
  setTimeout(() => { document.addEventListener('pointerdown', away, true); document.addEventListener('keydown', esc, true); const f = pop.querySelector('button'); if (f) f.focus(); });
  return close;
}

/** A labelled input. */
export function field(label, o = {}) {
  const id = 'f-' + Math.random().toString(36).slice(2);
  const input = h(o.multiline ? 'textarea' : 'input', Object.assign({ id, type: o.multiline ? undefined : o.type || 'text', autocomplete: o.autocomplete || 'off', spellcheck: 'false', autocapitalize: 'off', value: o.value || '', placeholder: o.placeholder, inputmode: o.inputmode, enterkeyhint: o.enter, 'aria-describedby': o.note ? id + '-n' : undefined }, o.attrs));
  if (o.input) input.addEventListener('input', () => o.input(input.value));
  if (o.done) input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !o.multiline) { e.preventDefault(); o.done(input.value); } });
  const el = h('label.field', { for: id }, h('span', null, label), input, o.note && h('small', { id: id + '-n' }, o.note));
  el.input = input;
  return el;
}

/** A switch row, as a native checkbox. */
export function toggle(label, on, change, note) {
  const box = h('input', { type: 'checkbox', role: 'switch', checked: on ? true : undefined });
  box.addEventListener('change', () => change(box.checked));
  return h('label.row.card.toggle', null, h('span.row-text', null, h('b', null, label), note && h('small', null, note)), box);
}

// Episodes and shows

export const showTitleOf = (ep) => { const s = app.library.showOf(ep); return s ? s.title : ''; };
export const episodeHref = (ep) => episodePath(ep.feedURL, ep.guid);
export const showHref = (show) => showPath(show.feedURL);
export const episodeArt = (ep) => { const s = app.library.showOf(ep); return ep.image || (s && (s.art || s.image)); };

export function episodeMeta(ep) {
  const L = app.library, parts = [];
  if (ep.published) parts.push(formatRelative(ep.published));
  if (L.isInProgress(ep)) parts.push(t('%@ left', formatTime(L.remaining(ep))));
  else if (L.duration(ep) > 0) parts.push(formatMinutes(L.duration(ep)));
  if (L.isPlayed(ep)) parts.push(t('Played'));
  if (ep.chaptersURL) parts.push(t('Chapters'));
  if (ep.transcripts && ep.transcripts.length) parts.push(t('Transcript'));
  return parts.join(' · ');
}

/** The Play button of a row: plays, or pauses when this episode is the one playing. */
export function playButton(ep, o = {}) {
  const p = app.player, current = p.episode && p.episode.key === ep.key, playing = current && p.isPlaying;
  return button('play-circle' + (playing ? '.playing' : ''), { label: playing ? t('Pause') : t('Play %@', ep.title), 'data-key': 'play-' + ep.key, 'data-play': ep.key, 'data-title': ep.title, press: (e) => { e.stopPropagation(); if (current) p.toggle(); else app.play(ep, o.options); } }, icon(playing ? 'pause' : 'play'));
}

export function episodeActions(ep, o = {}) {
  const L = app.library, followed = !!L.shows[ep.feedURL], show = L.showOf(ep);
  return [
    { label: t('Play'), glyph: 'play', run: () => app.play(ep) },
    followed && { label: t('Play Next'), glyph: 'list-start', run: () => { L.enqueue(ep, true); toast(t('Play Next')); } },
    followed && !L.isQueued(ep) && { label: t('Add to Up Next'), glyph: 'list-plus', run: () => { L.enqueue(ep, false); toast(t('Added to Up Next')); } },
    L.isQueued(ep) && { label: t('Remove from Up Next'), glyph: 'list-x', run: () => L.dequeue(ep) },
    o.queue && L.queueKeys.indexOf(ep.key) > 0 && { label: t('Move up'), glyph: 'arrow-up', run: () => L.moveInQueue(ep, -1) },
    o.queue && L.queueKeys.indexOf(ep.key) < L.queueKeys.length - 1 && { label: t('Move down'), glyph: 'arrow-down', run: () => L.moveInQueue(ep, 1) },
    followed && (L.isPlayed(ep) ? { label: t('Mark as Unplayed'), glyph: 'circle', run: () => L.setPlayed(ep, false) } : { label: t('Mark as Played'), glyph: 'circle-check', run: () => L.setPlayed(ep, true) }),
    { label: t('Share Episode'), glyph: 'share', run: () => app.share(ep.title, app.service.episodeLink(ep)) },
    !o.inShow && show && { label: show.title, glyph: 'library-big', run: () => app.go(showHref(show)) },
  ];
}

export function moreButton(ep, o) {
  return button('icon.more', { label: t('More'), 'aria-haspopup': 'menu', 'data-key': 'more-' + ep.key, press: (e) => { e.stopPropagation(); menu(e.currentTarget, episodeActions(ep, o), ep.title); } }, icon('ellipsis'));
}

/** A card row: artwork, show, title, details and progress, with Play and More beside it. */
export function episodeRow(ep, o = {}) {
  const L = app.library, showArt = o.art !== false;
  const info = link(episodeHref(ep), 'row-main',
    showArt && artwork(episodeArt(ep), showTitleOf(ep) || ep.title, 56),
    h('span.row-text', null,
      showArt && h('small.show', null, showTitleOf(ep)),
      h('b', null, ep.title),
      h('small', null, episodeMeta(ep)),
      L.isInProgress(ep) && meter(L.progress(ep), t('%@ played', formatPercent(L.progress(ep))))));
  return h('div.row.card.episode' + (L.isPlayed(ep) ? '.played' : ''), { 'data-key': 'ep-' + ep.key }, info, playButton(ep), moreButton(ep, o));
}

export function showTile(show, o = {}) {
  const n = app.library.shows[show.feedURL] ? app.library.unplayedCount(show) : 0;
  return link(showHref(show), 'tile' + (show.favourite ? '.fav' : ''), artwork(show.art || show.image, show.title, o.size || 150), h('b', null, show.title), h('small', null, o.sub !== undefined ? o.sub : n ? t('%lld new', n) : t('Up to date')));
}

/** A directory result: open it to preview, follow in one tap, or play its newest episode. */
export function resultTile(r, o = {}) {
  const followed = app.library.show(r.feedURL);
  const play = button('play-circle.on-art', { label: t('Play %@', r.title), 'data-key': 'latest-' + r.feedURL, press: async (e) => {
    e.preventDefault(); e.stopPropagation();
    const b = e.currentTarget; b.classList.add('busy');
    try { await app.service.playLatest(r); } catch (err) { toast(t('Couldn\'t load this podcast')); } finally { b.classList.remove('busy'); }
  } }, icon('play'));
  return h('div.tile.result', { 'data-key': 'r-' + r.feedURL },
    h('a.tile-link', { href: showPath(r.feedURL, null), onclick: (e) => { e.preventDefault(); app.openResult(r); } }, h('span.art-wrap', null, artwork(r.artwork, r.title, o.size || 150)), h('b', null, r.title), h('small', null, r.author || r.genre || '')),
    play, followed && h('span.badge.following', null, icon('check'), t('Following')));
}

export function resultRow(r) {
  const followed = !!app.library.show(r.feedURL);
  const follow = button(followed ? 'chip.on' : 'chip.prime', { label: followed ? t('Following %@', r.title) : t('Follow %@', r.title), 'aria-pressed': String(followed), 'data-key': 'follow-' + r.feedURL, press: async (e) => {
    e.stopPropagation();
    if (followed) { app.go(showPath(r.feedURL)); return; }
    const b = e.currentTarget; b.disabled = true;
    try { app.service.follow(await app.service.openFeed(r.feedURL, { art: r.artwork, indexID: r.indexID })); toast(t('Added to your library.')); } catch (err) { b.disabled = false; toast(t('Couldn\'t load this podcast')); }
  } }, followed ? t('Following') : t('Follow'));
  return h('div.row.card.result', { 'data-key': 'r-' + r.feedURL },
    h('a.row-main', { href: showPath(r.feedURL), onclick: (e) => { e.preventDefault(); app.openResult(r); } }, artwork(r.artwork, r.title, 56),
      h('span.row-text', null, h('b', null, r.title), h('small', null, [r.author, r.genre].filter(Boolean).join(' · ')), r.valueEnabled && h('span.badge', null, icon('zap'), t('Value')))),
    follow);
}

export const shelf = (items, label) => h('div.shelf', { role: 'list', 'aria-label': label }, items.map((i) => h('div', { role: 'listitem' }, i)));
export const grid = (items) => h('div.grid', null, items);
