// Now Playing, as a sheet over the page: artwork, timeline with chapter marks, transport, speed and sleep timer, and the
// panels of the Apple app (Chapters, Transcript, People, Value) with Up Next beside them.
import { t, formatRate, formatPercent } from '../../core/i18n.js';
import { formatTime } from '../../core/time.js';
import { tableOfContents } from '../../core/chapters.js';
import { searchTranscript } from '../../core/transcripts.js';
import { RATES } from '../../core/player.js';
import { h, fill, icon, button, outLink, artwork, setArt } from '../dom.js';
import { app } from '../context.js';
import { episodeRow, menu, pills, sheet, state, spinner, toast, toggle, field } from '../parts.js';
import { openBoost, splits, fundingTitle } from './boost.js';
import { showPath } from '../../core/links.js';

const SLEEP = [5, 10, 15, 30, 45, 60];
let now = null;

export const nowIsOpen = () => !!now;
export function closeNow(silent) {
  if (!now) return;
  const n = now;
  now = null;
  n.stop();
  if (n.dlg.open) n.dlg.close();
  n.dlg.remove();
  document.body.classList.remove('now-open');
  if (!silent && history.state && history.state.now) history.back();
  const m = document.querySelector('[data-key="mini-open"]');
  if (m) m.focus({ preventScroll: true });
}
export function focusTranscriptSearch() { if (now) now.findInTranscript(); }

export function openNow() {
  if (now || !app.player.episode) return;
  now = build();
  document.body.appendChild(now.dlg);
  now.dlg.showModal();
  document.body.classList.add('now-open');
  if (!(history.state && history.state.now)) history.pushState(Object.assign({}, history.state, { now: true }), '', location.pathname + location.search);
  const f = now.dlg.querySelector('[data-key="now-play"]');
  if (f) f.focus({ preventScroll: true });
}

function build() {
  const p = app.player, S = app.settings;
  const dlg = h('dialog.now', { 'aria-label': t('Now Playing') });
  const body = h('div.now-body');
  dlg.appendChild(body);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeNow(); });
  let panel = null, forKey = null, search = '', userScrolled = 0, lastCue = -2, sign = '';
  const el = {};

  const header = () => {
    const ep = p.episode, show = p.show, value = ep.value || (show && show.value), funding = (ep.funding || []).concat((show && show.funding) || []);
    return h('div.now-head', null,
      button('icon.glass', { label: t('Close'), 'data-key': 'close-player', press: () => closeNow() }, icon('chevron-down')),
      h('span.now-from', null, show ? h('a', { href: showPath(show.feedURL, show.indexID) }, show.title) : '', ep.number !== null && ep.number !== undefined ? ' · ' + t('Ep. %lld', ep.number) : ''),
      h('div.pill-group.glass', null,
        (value || funding.length > 0) && button('icon', { label: t('Boost'), 'data-key': 'now-boost', press: () => openBoost({ value, show, episode: ep }) }, icon(value ? 'zap' : 'heart')),
        button('icon', { label: t('Share Episode'), 'data-key': 'now-share', press: () => app.share(ep.title, app.service.episodeLink(ep, p.position)) }, icon('share')),
        app.library.shows[ep.feedURL] && button('icon', { label: t('Cut a clip'), 'data-key': 'now-clip', press: () => clipEditor(ep, p.position) }, icon('scissors'))));
  };

  const draw = () => {
    const ep = p.episode;
    if (!ep) { fill(body, state('headphones', t('Nothing playing'), t('Choose an episode to start listening.'))); return; }
    if (forKey !== ep.key) { forKey = ep.key; panel = ep.chaptersURL ? 'chapters' : ep.transcripts.length ? 'transcript' : 'queue'; search = ''; }
    const show = p.show;
    el.art = artwork(p.artwork, show ? show.title : ep.title, 116, 'now-art');
    el.ch = h('span.ch-badge', { hidden: true });
    el.chapter = h('p.chapter');
    el.error = h('div.now-error', { role: 'alert', hidden: true });
    el.marks = h('div.marks', { 'aria-hidden': 'true' });
    el.fillBar = h('div.fill', { 'aria-hidden': 'true' });
    el.range = h('input.scrub', { type: 'range', min: '0', max: '1000', step: '1', value: '0', 'aria-label': t('Playback position'), 'data-key': 'scrub' });
    el.at = h('span.num'); el.left = h('span.num');
    let dragging = false;
    el.range.addEventListener('input', () => { dragging = true; const v = Number(el.range.value) / 1000 * p.duration; el.at.textContent = formatTime(v); el.left.textContent = '-' + formatTime(p.duration - v); paintFill(); });
    el.range.addEventListener('change', () => { dragging = false; if (p.duration) p.seek(Number(el.range.value) / 1000 * p.duration); });
    el.range.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (e.key === 'ArrowLeft') p.skipBack(); else p.skipForward(); } });
    el.isDragging = () => dragging;
    el.transport = h('div.transport');
    el.pills = h('div.now-pills');
    el.panel = h('div.panel', { role: 'tabpanel', tabindex: '-1' });
    el.panel.addEventListener('scroll', () => { userScrolled = Date.now(); }, { passive: true });
    el.panel.addEventListener('wheel', () => { userScrolled = Date.now(); }, { passive: true });
    el.panel.addEventListener('touchmove', () => { userScrolled = Date.now(); }, { passive: true });
    fill(body, header(), h('div.now-grid', null,
      h('section.now-player', null,
        h('div.now-meta', null, h('div.art-box', null, el.art, el.ch), h('div.now-titles', null, el.chapter, h('h2.ep-title', null, ep.title),
          ep.persons.length > 0 && h('p.small', null, ep.persons.map((x) => x.name).join(', ')),
          show && show.locked && h('p.small', { title: t('The publisher has locked this feed against copying to other platforms') }, icon('lock'), ' ', t('Locked feed')))),
        el.error,
        h('div.timeline', null, h('div.track', null, el.fillBar, el.marks), el.range, h('div.times', null, el.at, el.left)),
        el.transport),
      h('section.now-panels', null, el.pills, el.panel)));
    drawPills(); drawPanel(); drawTransport(); drawChapter(); tick();
  };

  const paintFill = () => { el.fillBar.style.transform = `scaleX(${Number(el.range.value) / 1000})`; };

  const panels = () => [['chapters', t('Chapters')], ['transcript', t('Transcript')], ['people', t('People')], ['value', t('Value')], ['queue', t('Up Next')]];
  const drawPills = () => fill(el.pills, pills(panels(), panel, (x) => { panel = x; drawPills(); drawPanel(); el.panel.scrollTop = 0; const b = el.pills.querySelector('.on'); if (b) b.focus(); }, t('Now Playing')));

  const drawPanel = () => { lastCue = -2; fill(el.panel, ...[].concat(PANELS[panel]())); followCue(true); if (panel === 'chapters') centre(el.panel.querySelector('.on')); };

  const centre = (x) => { if (!x) return; const b = el.panel.getBoundingClientRect(), r = x.getBoundingClientRect(); el.panel.scrollTo({ top: el.panel.scrollTop + r.top - b.top - (b.height - r.height) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  const PANELS = {
    chapters() {
      const list = tableOfContents(p.chapters), c = p.chapter;
      if (!p.episode.chaptersURL) return state('list', t('No chapters'), t('This episode doesn\'t publish chapters.'));
      if (!list.length) return spinner();
      return h('div.list.chapters', null, list.map((x, i) => h('div.row.chapter-row' + (c && c.start === x.start ? '.on' : ''), { 'data-at': x.start },
        button('row-main', { 'data-key': 'ch-' + i, 'aria-current': c && c.start === x.start ? 'true' : undefined, press: () => { p.seek(x.start); if (!p.isPlaying) p.resume(); } },
          x.image ? artwork(x.image, x.title, 40) : h('span.ch-num', null, String(i + 1)), h('span.row-text', null, h('b', null, x.title || t('Chapter %lld', i + 1))), h('span.num.small', null, formatTime(x.start))),
        x.url && outLink(x.url, 'icon', icon('external-link'), h('span.hidden', null, t('Open chapter link'))))));
    },
    transcript() {
      const tr = p.transcript;
      if (p.transcriptState === 'loading') return spinner(t('Loading transcript…'));
      if (!tr) return state('captions', t('No transcript'), p.transcriptState === 'failed' ? t('Check your connection and try again.') : t('This episode doesn\'t publish a transcript.'));
      const find = field(t('Search transcript'), { type: 'search', value: search, placeholder: t('Search transcript'), input: (v) => { search = v.trim(); drawCues(); } });
      find.input.id = 'transcript-search';
      find.classList.add('compact');
      el.cues = h('div.cues');
      const out = [find, !tr.timed && h('p.note.small', null, t('Not synced')), el.cues];
      setTimeout(drawCues, 0);
      return out;
    },
    people() {
      const ep = p.episode, show = p.show, people = ep.persons.length ? ep.persons : (show && show.persons) || [], place = ep.location || (show && show.location);
      const out = [];
      if (!people.length) out.push(state('users', t('No credits'), t('The publisher hasn\'t listed hosts or guests.')));
      else out.push(h('div.list', null, people.map((x) => {
        const inner = [artwork(x.image, x.name, 44, 'round'), h('span.row-text', null, h('b', null, x.name), h('small', null, roleName(x.role)))];
        return x.href ? outLink(x.href, 'row.card', inner, icon('external-link')) : h('div.row.card', null, inner);
      })));
      if (place) out.push(h('div.row.card', null, icon('map-pin', 'tint'), h('span.row-text', null, h('b', null, place), h('small', null, t('Location')))));
      return out;
    },
    value() {
      const ep = p.episode, show = p.show, value = ep.value || (show && show.value), links = (ep.funding || []).concat((show && show.funding) || []);
      if (!value && !links.length) return state('heart', t('No support links'), t('This show doesn\'t publish value or funding tags.'));
      return [
        value && h('div.btns', null, button('prime', { 'data-key': 'panel-boost', press: () => openBoost({ value, show, episode: ep }) }, icon('zap'), t('Boost'))),
        value && h('p.small', null, t('Value 4 Value · %@ · splits set by the publisher', value.type.charAt(0).toUpperCase() + value.type.slice(1))),
        value && splits(value, S.get('boostSats')),
        value && h('p.note.small', null, t('Opens your own wallet app. This app never holds money or sees payments.')),
        links.length > 0 && [h('h3', null, t('Support the show')), h('div.list', null, links.map((f) => outLink(f.url, 'row.card', icon('heart'), h('span.row-text', null, h('b', null, fundingTitle(f))), icon('external-link'))))],
      ];
    },
    queue() {
      const list = app.library.queue().filter((e) => e.key !== p.episode.key);
      return [toggle(t('Play next in Up Next automatically'), S.get('autoPlayNext'), (v) => S.set('autoPlayNext', v)),
        list.length ? h('div.list', null, list.map((e) => episodeRow(e, { queue: true }))) : state('list-end', t('Up Next'), t('Up Next is empty.'))];
    },
  };

  const drawCues = () => {
    const tr = p.transcript;
    if (!tr || !el.cues) return;
    const ids = search ? searchTranscript(tr, search) : tr.cues.map((c, i) => i);
    el.cueEls = {};
    fill(el.cues, !ids.length && h('p.note', null, t('Nothing here')), ids.slice(0, 3000).map((i) => {
      const c = tr.cues[i];
      const b = h(tr.timed ? 'button.cue' : 'p.cue', { type: tr.timed ? 'button' : undefined, 'data-key': 'cue-' + i, onclick: tr.timed ? () => { p.seek(c.start); if (!p.isPlaying) p.resume(); userScrolled = 0; } : undefined },
        c.speaker && h('small', null, c.speaker), tr.timed && h('span.num.cue-at', null, formatTime(c.start)), h('span', null, c.text));
      el.cueEls[i] = b;
      return b;
    }));
    lastCue = -2;
    followCue(true);
  };

  /** Highlights the spoken line and keeps it in view, unless the listener is reading elsewhere or searching. */
  const followCue = (force) => {
    if (panel !== 'transcript' || !el.cueEls || !p.transcript) return;
    const i = p.cueIndex;
    if (i === lastCue && !force) return;
    if (el.cueEls[lastCue]) el.cueEls[lastCue].classList.remove('on');
    lastCue = i;
    const x = el.cueEls[i];
    if (!x) return;
    x.classList.add('on');
    if (!search && Date.now() - userScrolled > 4000 && !el.panel.contains(document.activeElement)) centre(x);
  };

  const drawTransport = () => {
    const sleep = p.sleep, hasChapters = p.chapters.length > 0;
    const sleepText = sleep.kind === 'off' ? '' : sleep.kind === 'minutes' ? Math.max(1, Math.ceil((sleep.endsAt - Date.now()) / 60000)) + '′' : '•';
    const sleepLabel = { off: t('Off'), chapter: t('End of chapter'), episode: t('End of episode') }[sleep.kind] || t('%lld minutes', Math.max(1, Math.ceil((sleep.endsAt - Date.now()) / 60000)));
    fill(el.transport,
      button('chip.speed', { label: t('Playback speed'), 'aria-haspopup': 'menu', 'data-key': 'now-speed', press: (e) => speedMenu(e.currentTarget) }, formatRate(p.rate)),
      hasChapters && button('icon', { label: t('Previous Chapter'), 'data-key': 'now-prev', press: () => p.previousChapter() }, icon('skip-back')),
      button('icon.skip', { label: t('Skip back %lld seconds', S.get('skipBack')), 'data-key': 'now-back', press: () => p.skipBack() }, icon('rotate-ccw'), h('span.num', null, String(S.get('skipBack')))),
      button('icon.big-play' + (p.isBuffering && p.isPlaying ? '.busy' : ''), { label: p.isPlaying ? t('Pause') : t('Play'), 'data-key': 'now-play', press: () => p.toggle() }, icon(p.isPlaying ? 'pause' : 'play')),
      button('icon.skip', { label: t('Skip forward %lld seconds', S.get('skipForward')), 'data-key': 'now-fwd', press: () => p.skipForward() }, icon('rotate-cw'), h('span.num', null, String(S.get('skipForward')))),
      hasChapters && button('icon', { label: t('Next Chapter'), 'data-key': 'now-next', press: () => p.nextChapter() }, icon('skip-forward')),
      button('chip.sleep' + (sleep.kind !== 'off' ? '.on' : ''), { label: t('Sleep timer, %@', sleepLabel), 'aria-haspopup': 'menu', 'data-key': 'now-sleep', press: (e) => sleepMenu(e.currentTarget) }, icon('moon'), h('span.num', null, sleepText || t('Off'))));
  };

  const speedMenu = (anchor) => {
    const show = p.show, followed = show && app.library.shows[show.feedURL];
    menu(anchor, RATES.map((r) => ({ label: formatRate(r), on: r === p.rate, run: () => p.setRate(r) })).concat([
      followed && p.rate !== show.speed && { label: t('Use %@ for this show', formatRate(p.rate)), glyph: 'library-big', run: () => { p.rememberRate(); toast(t('Use %@ for this show', formatRate(p.rate))); } },
    ]), t('Playback speed'));
  };
  const sleepMenu = (anchor) => {
    const s = p.sleep;
    menu(anchor, [{ label: t('Off'), on: s.kind === 'off', run: () => p.setSleep('off') }].concat(
      SLEEP.map((m) => ({ label: t('%lld minutes', m), on: s.kind === 'minutes' && s.minutes === m, run: () => p.setSleep('minutes', m) })),
      [p.chapters.length > 0 && { label: t('End of chapter'), on: s.kind === 'chapter', run: () => p.setSleep('chapter') }, { label: t('End of episode'), on: s.kind === 'episode', run: () => p.setSleep('episode') }]), t('Sleep timer'));
  };

  let shownChapter = -2;
  const drawChapter = () => {
    const c = p.chapter, i = p.chapterIndex;
    shownChapter = i;
    setArt(el.art, p.artwork);
    el.chapter.textContent = c ? c.title || t('Chapter %lld', i + 1) : '';
    el.ch.hidden = !c;
    el.ch.textContent = c ? t('CH %lld', i + 1) : '';
    if (c) el.ch.setAttribute('aria-label', t('Chapter %lld', i + 1));
    const ep = p.episode, http = /^http:/i.test(ep.audioURL) && location.protocol === 'https:';
    el.error.hidden = !p.error;
    fill(el.error, p.error && [h('p', null, t('Couldn\'t play this episode. Check your connection and try again.')), h('div.btns', null, button('prime', { press: () => p.resume() }, t('Try again')),
      http && outLink(ep.audioURL, 'secondary', icon('external-link'), t('Open in a new tab')))]);
    fill(el.marks, p.duration ? tableOfContents(p.chapters).slice(0, 120).filter((x) => x.start > 0 && x.start < p.duration).map((x) => h('i', { style: { left: (100 * x.start / p.duration) + '%' } })) : null);
    if (panel === 'chapters') el.panel.querySelectorAll('[data-at]').forEach((r) => { const on = !!c && Number(r.dataset.at) === c.start; r.classList.toggle('on', on); if (on && Date.now() - userScrolled > 4000) centre(r); });
  };

  const tick = () => {
    if (!p.episode || !el.range) return;
    if (!el.isDragging()) {
      el.range.value = String(p.duration ? Math.round(1000 * Math.min(1, p.position / p.duration)) : 0);
      el.at.textContent = formatTime(p.position);
      el.left.textContent = p.isBuffering && p.isPlaying ? '…' : p.duration ? '-' + formatTime(p.remaining) : '';
      el.range.setAttribute('aria-valuetext', formatTime(p.position) + (p.duration ? ' / ' + formatTime(p.duration) : ''));
      paintFill();
    }
    // A seek moves between chapters without a change event.
    if (p.chapterIndex !== shownChapter) drawChapter();
    followCue();
  };

  const changed = () => {
    if (!p.episode) { closeNow(); return; }
    if (forKey !== p.episode.key) { draw(); return; }
    const s = [p.chapters.length, p.transcriptState, app.library.queueKeys.join()].join('|');
    if (s !== sign) { sign = s; const top = el.panel.scrollTop; drawPanel(); el.panel.scrollTop = top; }
    drawTransport(); drawChapter();
  };
  const offs = [p.on('change', changed), p.on('time', tick), app.library.on('change', () => { if (panel === 'queue') drawPanel(); })];
  const clock = setInterval(() => { if (p.sleep.kind === 'minutes') drawTransport(); }, 15000);
  draw();
  sign = [p.chapters.length, p.transcriptState, app.library.queueKeys.join()].join('|');
  return {
    dlg, stop: () => { offs.forEach((f) => f()); clearInterval(clock); },
    findInTranscript: () => { if (panel !== 'transcript') { panel = 'transcript'; drawPills(); drawPanel(); } const s = dlg.querySelector('#transcript-search'); if (s) { s.focus(); s.select(); } },
  };
}

const roleName = (role) => ({ host: t('Host'), guest: t('Guest'), cohost: t('Co-host'), 'co-host': t('Co-host'), producer: t('Producer') }[role] || role.charAt(0).toUpperCase() + role.slice(1));

/** A clip: a title, a start and a length (5 seconds to 5 minutes), heard before it is saved. */
function clipEditor(ep, at) {
  const p = app.player;
  let start = Math.max(0, Math.floor(at - 30)), length = 30, title = (p.chapter && p.chapter.title) || ep.title;
  const body = h('div');
  const draw = (focus) => {
    const step = (label, key, minus, plus) => h('div.row.card.stepper', null, h('output.row-text', { 'aria-live': 'polite' }, h('b', null, label)),
      button('icon', { label: '−', 'data-key': key + '-down', press: () => { minus(); draw(key + '-down'); } }, icon('minus')), button('icon', { label: '+', 'data-key': key + '-up', press: () => { plus(); draw(key + '-up'); } }, icon('plus')));
    fill(body, field(t('Clip title'), { value: title, input: (v) => { title = v; } }),
      step(t('Start %@', formatTime(start)), 'start', () => { start = Math.max(0, start - 5); }, () => { start = Math.min(Math.max(0, p.duration - 5), start + 5); }),
      step(t('Length %lld seconds', length), 'length', () => { length = Math.max(5, length - 5); }, () => { length = Math.min(300, length + 5); }),
      h('div.btns', null, button('secondary', { 'data-key': 'clip-preview', press: () => p.play(ep, { from: start, until: start + length }) }, icon('play'), t('Preview')),
        button('prime', { 'data-key': 'clip-save', press: () => { app.library.addClip(ep, title.trim() || ep.title, start, length); panel.close(); toast(t('Clip saved. Find it in Library › Clips.')); } }, t('Save')),
        button('secondary', { press: () => panel.close() }, t('Cancel'))));
    const b = focus && body.querySelector(`[data-key="${focus}"]`);
    if (b) b.focus();
  };
  draw();
  const panel = sheet(t('New clip'), body, { cls: 'narrow' });
}

export { formatPercent };
