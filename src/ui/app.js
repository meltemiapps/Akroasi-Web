// The frame around the pages: site header, sidebar or tab bar, the floating mini player and Now Playing, and moving
// between pages without stopping the episode.
import { t, setLanguage, supportedLanguage, pickLanguage, locale, language, formatRate } from '../core/i18n.js';
import { openStore, migrate } from '../core/storage.js';
import { webHTTP, homeRegion } from '../core/net.js';
import { Service } from '../core/service.js';
import { secureAudio, SITE } from '../core/links.js';
import { h, fill, icon, button, link, artwork, setArt } from './dom.js';
import { app } from './context.js';
import { toast, sheetOpen, closeSheets } from './parts.js';
import { openNow, nowIsOpen, closeNow, focusTranscriptSearch } from './views/now.js';
import * as views from './views/index.js';
import { footer, siteNav } from './views/site.js';

const NAME = 'Akroasi';
const ROUTES = [
  [/^\/$/, () => views.listenNow()], [/^\/search$/, (m, q) => views.search(q.get('q') || '')],
  [/^\/library$/, () => views.library('podcasts')], [/^\/library\/(episodes|clips)$/, (m) => views.library(m[1])],
  [/^\/stations$/, () => views.stations()], [/^\/station\/([\w-]+)$/, (m) => views.station(m[1])],
  [/^\/show\/([\w.-]+)$/, (m) => views.show(m[1])], [/^\/episode\/([\w.-]+)$/, (m, q) => views.episode(m[1], q)],
  [/^\/settings$/, () => views.settings()], [/^\/settings\/([\w-]+)$/, (m) => views.settingsPage(m[1])],
  [/^\/now$/, () => { setTimeout(() => app.openNow(), 0); return views.listenNow(); }],
  [/^\/(about|apps|privacy|support|terms|licence|source|third-party)$/, (m) => views.infoPage(m[1])],
  [/^\/license$/, () => { history.replaceState(history.state, '', '/licence'); return views.infoPage('licence'); }],
];

let main, frame, mini, current = null;
const pages = new Map();
let key = 0;

const TABS = () => [['/', 'headphones', t('Listen Now')], ['/library', 'library-big', t('Library')], ['/stations', 'radio', t('Stations')], ['/search', 'search', t('Search')]];
const navLink = ([href, glyph, label], cls) => h('a' + (cls ? '.' + cls : ''), { href, 'data-nav': href, 'aria-label': label }, icon(glyph), h('span', null, label));

function sidebar() {
  const L = app.library;
  const groups = L.showsByCategory(t('Other'));
  return h('nav.sidebar.glass', { 'aria-label': t('Library') },
    link('/', 'brand', h('img', { src: '/icons/icon-192.png', alt: '', width: '32', height: '32' }), NAME),
    navLink(['/', 'headphones', t('Listen Now')]), navLink(['/search', 'search', t('Search')]),
    h('h2', null, t('Library')),
    navLink(['/library', 'layout-grid', t('Podcasts')]), navLink(['/library/episodes', 'list', t('Episodes')]), navLink(['/library/clips', 'scissors', t('Clips')]), navLink(['/stations', 'radio', t('Stations')]),
    groups.map((g) => [h('h2', null, g.category), g.shows.map((s) => h('a.show-link', { href: '/show/' + views.showID(s), 'data-nav': '/show/' + views.showID(s) }, artwork(s.art || s.image, s.title, 22), h('span', null, s.title)))]),
    h('span.grow'),
    navLink(['/settings', 'settings', t('Settings')]));
}

function build() {
  if (frame) frame.remove();
  if (mini) { mini.el.remove(); mini.stop && mini.stop(); }
  main = h('main', { id: 'main', tabindex: '-1' });
  frame = h('div.frame', null,
    h('a.skip-link', { href: '#main', onclick: (e) => { e.preventDefault(); main.focus(); } }, t('Skip to the content')),
    siteNav(), h('div.side-slot'), main,
    h('nav.tabs', { 'aria-label': NAME }, h('div.glass.tab-group', null, TABS().slice(0, 3).map((x) => navLink(x))), h('div.glass.round', null, navLink(TABS()[3]))));
  drawSidebar();
  mini = miniPlayer();
  document.body.append(frame, mini.el);
}
function drawSidebar() { fill(frame.querySelector('.side-slot'), sidebar()); markNav(); }

function markNav() {
  const path = location.pathname;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const to = a.dataset.nav, on = to === path || (to !== '/' && to !== '/library' && path.indexOf(to + '/') === 0) || (to === '/library' && path === '/library');
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  // On a phone, Library's tab stays lit for its sections.
  const tab = document.querySelector('.tabs [data-nav="/library"]');
  if (tab && /^\/library\//.test(path)) tab.classList.add('on');
}

function title() {
  const h1 = current && current.el.querySelector('h1'), name = (current && current.title) || (h1 && h1.textContent.trim());
  document.title = location.pathname === '/' ? `${NAME}: ${t('Podcast Player')}` : name ? `${name} · ${NAME}` : NAME;
}

function route() {
  const path = location.pathname.length > 1 ? location.pathname.replace(/\/$/, '') : '/', q = new URLSearchParams(location.search);
  for (const [pattern, make] of ROUTES) {
    const m = pattern.exec(path);
    if (!m) continue;
    try { return make(m.map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } }), q); } catch (e) { console.error(e); break; }
  }
  return views.notFound();
}

function show(restore) {
  if (current) current.scroll = scrollY;
  const k = history.state && history.state.key;
  let page = restore && k && pages.get(k);
  if (page && page.stale) { discard(page); page = null; }
  if (!page) {
    page = route();
    page.scroll = 0;
    pages.set(k, page);
    if (pages.size > 10) { const [old, gone] = [...pages].find(([, p]) => p !== page) || []; if (gone) { pages.delete(old); discard(gone); } }
  }
  current = page;
  fill(main, page.el, footer());
  markNav();
  title();
  scrollTo(0, restore ? page.scroll : 0);
  if (page.entered) page.entered();
}
function discard(p) { if (p && p.stop) p.stop(); }

export function go(href, o = {}) {
  if (nowIsOpen() && !o.keepNow) closeNow(true);
  closeSheets();
  if (o.replace) history.replaceState({ key: ++key + '-' + Date.now() }, '', href);
  else history.pushState({ key: ++key + '-' + Date.now() }, '', href);
  show(false);
  main.focus({ preventScroll: true });
}

/** Redraws the open page after a library change, keeping the reader's place and focus. */
function refreshPage() {
  pages.forEach((p) => { if (p !== current) p.stale = true; });
  if (!current || !current.refresh) return;
  const at = scrollY, focused = document.activeElement, fkey = focused && main.contains(focused) && (focused.dataset.key || (focused.closest('[data-key]') || {}).dataset?.key);
  current.refresh();
  title();
  scrollTo(0, at);
  if (fkey) { const again = main.querySelector(`[data-key="${CSS.escape(fkey)}"]`); if (again) again.focus({ preventScroll: true }); }
}

// Mini player

function miniPlayer() {
  const p = app.player;
  const art = artwork(null, '', 44), titleEl = h('b'), sub = h('small'), bar = h('i');
  const playBtn = button('icon.play', { label: t('Play'), 'data-key': 'mini-play', press: (e) => { e.stopPropagation(); p.toggle(); } }, icon('play'));
  const speed = button('chip.speed', { label: t('Playback speed %@', formatRate(p.rate)), 'data-key': 'mini-speed', press: (e) => { e.stopPropagation(); const r = [0.8, 1, 1.2, 1.5, 1.75, 2]; p.setRate(r[(r.indexOf(p.rate) + 1) % r.length]); } }, formatRate(1));
  const open = button('mini-open', { 'data-key': 'mini-open', press: () => app.openNow() }, art, h('span.row-text', null, titleEl, sub));
  const el = h('div.mini.glass', { role: 'region', 'aria-label': t('Now Playing'), hidden: true },
    open,
    button('icon', { label: t('Skip back'), 'data-key': 'mini-back', press: () => p.skipBack() }, icon('rotate-ccw')), playBtn,
    button('icon', { label: t('Skip forward'), 'data-key': 'mini-fwd', press: () => p.skipForward() }, icon('rotate-cw')), speed,
    h('span.mini-progress', { 'aria-hidden': 'true' }, bar));
  const draw = () => {
    const ep = p.episode;
    el.hidden = !ep;
    document.body.classList.toggle('has-mini', !!ep);
    if (!ep) return;
    const show = p.show;
    el.dataset.state = p.isPlaying ? 'playing' : 'paused';
    setArt(art, p.artwork);
    art.style.background = '';
    titleEl.textContent = ep.title;
    sub.textContent = (p.chapter && p.chapter.title) || (show ? show.title : '');
    open.setAttribute('aria-label', t('Now Playing: %@', ep.title));
    fill(playBtn, icon(p.isPlaying ? 'pause' : 'play'));
    playBtn.setAttribute('aria-label', p.isPlaying ? t('Pause') : t('Play'));
    playBtn.title = playBtn.getAttribute('aria-label');
    playBtn.classList.toggle('busy', p.isBuffering && p.isPlaying);
    speed.textContent = formatRate(p.rate);
    speed.setAttribute('aria-label', t('Playback speed %@', formatRate(p.rate)));
    tick();
  };
  const tick = () => { bar.style.transform = `scaleX(${p.duration ? Math.min(1, p.position / p.duration) : 0})`; };
  return { el, draw, tick };
}

// Media keys, lock screen and keyboard

function mediaSession() {
  if (!('mediaSession' in navigator)) return;
  const p = app.player, ms = navigator.mediaSession;
  const set = (a, f) => { try { ms.setActionHandler(a, f); } catch (e) { /* not offered by this browser */ } };
  set('play', () => p.resume()); set('pause', () => p.pause()); set('stop', () => p.pause());
  set('seekbackward', (d) => p.seek(p.position - (d.seekOffset || app.settings.get('skipBack'))));
  set('seekforward', (d) => p.seek(p.position + (d.seekOffset || app.settings.get('skipForward'))));
  set('seekto', (d) => p.seek(d.seekTime));
  set('previoustrack', () => (p.chapters.length ? p.previousChapter() : p.skipBack()));
  set('nexttrack', () => (p.chapters.length ? p.nextChapter() : p.skipForward()));
  let sign = '';
  p.on('change', () => {
    const ep = p.episode;
    ms.playbackState = !ep ? 'none' : p.isPlaying ? 'playing' : 'paused';
    if (!ep) return;
    const art = p.artwork, s = [ep.key, art, p.chapterIndex].join('|');
    if (s !== sign && 'MediaMetadata' in window) {
      sign = s;
      const show = p.show;
      ms.metadata = new MediaMetadata({ title: ep.title, artist: (p.chapter && p.chapter.title) || (show ? show.author || show.title : ''), album: show ? show.title : '', artwork: art ? [{ src: art, sizes: '600x600' }] : [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    }
  });
  let last = 0;
  p.on('time', () => {
    if (!ms.setPositionState || !p.duration || Date.now() - last < 1000) return;
    last = Date.now();
    try { ms.setPositionState({ duration: p.duration, playbackRate: p.rate, position: Math.min(p.position, p.duration) }); } catch (e) { /* bad numbers mid-load */ }
  });
}

function keys(e) {
  const p = app.player, typing = e.target.closest('input, textarea, select, [contenteditable]');
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    if (nowIsOpen()) focusTranscriptSearch();
    else { if (location.pathname !== '/search') go('/search'); const s = document.getElementById('search'); if (s) { s.focus(); s.select(); } }
    return;
  }
  if (typing || e.altKey || !p.episode) return;
  if (e.key === ' ' && !e.target.closest('button, a, summary, [role="slider"]') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); p.toggle(); return; }
  if (e.target.closest('[role="slider"], [role="tablist"], .menu')) return;
  const mod = e.metaKey || e.ctrlKey;
  if (e.key === 'ArrowLeft') { e.preventDefault(); if (mod) p.previousChapter(); else p.skipBack(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); if (mod) p.nextChapter(); else p.skipForward(); }
}

// Words and looks

function applyLanguage() {
  const chosen = app.settings.get('language');
  setLanguage(chosen === 'auto' ? pickLanguage(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) : chosen);
  document.documentElement.lang = locale();
  app.library.locale = locale();
}
function applyLook() {
  const S = app.settings, root = document.documentElement;
  root.dataset.look = S.get('skin') === 'light' ? 'light' : 'aegean';
  root.classList.toggle('contrast', !!S.get('highContrast'));
  const tag = document.querySelector('meta[name="theme-color"]');
  if (tag) tag.content = S.get('skin') === 'light' ? '#EEF3F5' : '#1A2D3C';
}
function relaunch() {
  applyLanguage();
  pages.forEach(discard); pages.clear(); current = null;
  closeNow(true);
  build();
  show(false);
}

/** Shares with the system sheet where there is one, else copies the link. */
async function share(title, url) {
  if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast(t('Link copied')); } catch (e) { toast(url, null, 10000); }
}

async function api(path, body, raw) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store' });
  const status = Number(r.headers.get('x-status')) || r.status;
  if (status < 200 || status > 299) { const err = new Error('HTTP ' + status); err.status = status; throw err; }
  return raw ? r.text() : r.json();
}

export async function start() {
  const store = await openStore();
  await migrate(store);
  const audio = new Audio();
  audio.preload = 'metadata';
  // Audio is always fetched straight from the publisher. Plain-http files can't play on a secure page; try https first.
  const source = (u) => (location.protocol === 'https:' ? secureAudio(u) : u);
  const service = new Service({
    http: webHTTP(), store, audio, api, source,
    region: () => homeRegion(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages), language: () => language(), origin: location.hostname === 'akroasi.online' ? SITE : location.origin,
  });
  await service.load();
  Object.assign(app, { service, library: service.library, player: service.player, settings: service.settings, go, share, openNow: () => openNow(), play: (ep, o) => service.play(ep, o), openResult: (r) => views.openResult(r) });
  window.akroasi = app; // for the tests and the curious; holds nothing that isn't already in this browser
  const asked = new URLSearchParams(location.search).get('lang');
  // A ?lang link is a choice, kept like one made in Settings. Without one, a saved choice wins, then the browser's languages.
  const wanted = asked === 'auto' ? 'auto' : supportedLanguage(asked);
  if (wanted) await app.settings.set('language', wanted);
  applyLanguage();
  applyLook();
  if (asked) { const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(history.state, '', u.pathname + u.search); }
  history.scrollRestoration = 'manual';
  if (!history.state || !history.state.key) history.replaceState({ key: 'first-' + Date.now() }, '', location.pathname + location.search);
  document.getElementById('boot')?.remove();
  build();
  show(false);

  let later = 0;
  app.library.on('change', () => { clearTimeout(later); later = setTimeout(() => { drawSidebar(); refreshPage(); }, 40); });
  app.settings.on('change', (k) => {
    if (k === 'language') relaunch();
    else if (k === 'skin' || k === 'highContrast') applyLook();
    else if (k !== 'gpodder') { clearTimeout(later); later = setTimeout(refreshPage, 40); }
  });
  app.player.on('change', () => { mini.draw(); document.querySelectorAll('main [data-play]').forEach((b) => views.paintPlay(b)); });
  app.player.on('time', () => mini.tick());
  mini.draw();
  addEventListener('popstate', (e) => { if (nowIsOpen() && !(e.state && e.state.now)) { closeNow(true); return; } if (sheetOpen()) closeSheets(); show(true); });
  addEventListener('keydown', keys);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download') || a.origin !== location.origin || /\.\w+$/.test(a.pathname) || a.pathname.startsWith('/api/')) return;
    e.preventDefault();
    if (a.pathname + a.search !== location.pathname + location.search) go(a.pathname + a.search);
    else { if (nowIsOpen()) closeNow(); scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  // Positions are kept on every pause, every few seconds while playing, and when the page goes away.
  const keep = () => app.player.save();
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  addEventListener('online', () => { if (app.player.error) app.player.resume(); });
  mediaSession();
  // New episodes when the page opens and every half hour after; sync too, when it is on.
  const refresh = () => { if (navigator.onLine !== false) { service.refreshAll(); service.sync(); } };
  setTimeout(refresh, 1500);
  setInterval(refresh, 30 * 60000);
}

