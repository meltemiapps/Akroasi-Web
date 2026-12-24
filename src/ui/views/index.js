// Every page of the player and the website.
import { t } from '../../core/i18n.js';
import { fill, icon } from '../dom.js';
import { app } from '../context.js';
export { listenNow } from './listen.js';
export { search } from './search.js';
export { library, stations, station } from './library.js';
export { show, episode, openResult } from './show.js';
export { settings, settingsPage } from './settings.js';
export { infoPage, notFound } from './site.js';
export { showID } from './common.js';

/** Brings a row's Play button up to date when playback starts, stops or moves to another episode. */
export function paintPlay(b) {
  const p = app.player, current = p.episode && p.episode.key === b.dataset.play, playing = current && p.isPlaying;
  const big = b.classList.contains('prime');
  if (b.dataset.state === String(playing)) return;
  b.dataset.state = String(playing);
  b.classList.toggle('playing', playing);
  if (big) { fill(b, icon(playing ? 'pause' : 'play'), playing ? t('Pause') : current ? t('Resume') : t('Play')); return; }
  fill(b, icon(playing ? 'pause' : 'play'));
  b.setAttribute('aria-label', playing ? t('Pause') : b.dataset.title ? t('Play %@', b.dataset.title) : t('Play'));
}
