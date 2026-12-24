// The words of the website's pages in the six languages of the app. The build also writes the English ones into the
// HTML, so they can be read without JavaScript. Our own text only: it is set as HTML.
import en from './pages/en.js';
import el from './pages/el.js';
import esMX from './pages/es-MX.js';
import es from './pages/es.js';
import it from './pages/it.js';
import fr from './pages/fr.js';
import { COMPANY, UPDATED } from './pages/shared.js';

export { APP_STORE, EMAIL, SOURCE, WEB_SOURCE, APPLE_SOURCE, VERSION, UPDATED, COMPANY, BADGE_LOCALE } from './pages/shared.js';

const ALL = { en, el, 'es-MX': esMX, es, it, fr };
export const PAGES = Object.keys(en);

/** { title, description, html } for a page; English where a translation is missing. */
export function pageText(name, lang) {
  const set = ALL[lang] || en, entry = set[name] || en[name];
  const [title, description, raw] = typeof entry === 'function' ? entry() : entry;
  // The policy's date is written once, in English; each language shows it in its own way.
  const when = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(UPDATED + ' UTC'));
  return { title, description, html: raw.split(UPDATED).join(when) };
}
export const companyLine = (lang) => COMPANY[lang] || COMPANY.en;
