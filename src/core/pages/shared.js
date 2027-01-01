// Facts every language's pages share, and the little HTML helpers they are written with.
export const APP_STORE = 'https://apps.apple.com/app/akroasi-podcast-player/id6843207599';
export const EMAIL = 'support@meltemiapps.co.uk';
export const APPLE_SOURCE = 'https://github.com/meltemiapps/akroasi';
export const SOURCE = '/source/akroasi-web.zip';
export const WEB_SOURCE = 'https://github.com/meltemiapps/Akroasi-Web';
export const VERSION = '1.0.0';
export const UPDATED = '1 January 2027';
/** The voluntary support payment page, run by Stripe. Linked from About and Support only, never from the player. */
export const SUPPORT_URL = 'https://buy.stripe.com/dRm00i1FN62ebbW4f37kc00';
const OFFICE = '5th Floor, 167-169 Great Portland Street, London W1W 5PF';
export const COMPANY = {
  en: `© 2026 Meltemi Apps Ltd. Registered in England and Wales, company number 17618449. Registered office: ${OFFICE}.`,
  el: `© 2026 Meltemi Apps Ltd. Εγγεγραμμένη στην Αγγλία και την Ουαλία, αριθμός εταιρείας 17618449. Έδρα: ${OFFICE}.`,
  'es-MX': `© 2026 Meltemi Apps Ltd. Registrada en Inglaterra y Gales, número de empresa 17618449. Domicilio social: ${OFFICE}.`,
  es: `© 2026 Meltemi Apps Ltd. Registrada en Inglaterra y Gales, número de sociedad 17618449. Domicilio social: ${OFFICE}.`,
  it: `© 2026 Meltemi Apps Ltd. Registrata in Inghilterra e Galles, numero di società 17618449. Sede legale: ${OFFICE}.`,
  fr: `© 2026 Meltemi Apps Ltd. Immatriculée en Angleterre et au pays de Galles, numéro de société 17618449. Siège social : ${OFFICE}.`,
};
/** Apple's badge artwork exists in these languages; Greek has only the App Store badge, so Mac and TV use English. */
export const BADGE_LOCALE = { en: 'en-us', el: 'el-gr', 'es-MX': 'es-mx', es: 'es-es', it: 'it-it', fr: 'fr-fr' };

export const out = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
export const support = (title, text) => `<h2 id="support-akroasi">${title}</h2><p>${text}</p><p><a class="prime" href="${SUPPORT_URL}" target="_blank" rel="noopener noreferrer">${title}</a></p>`;
export const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
export const list = (...items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
export const faq = (items) => items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
export const table = (head, rows) => `<div class="table"><table><thead><tr>${head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

const badgeFile = (kind, lang) => {
  const l = BADGE_LOCALE[lang] || 'en-us';
  const has = { 'download-on-the-app-store': ['en-us', 'el-gr', 'es-mx', 'es-es', 'it-it', 'fr-fr'], 'download-on-the-mac-app-store': ['en-us', 'es-mx', 'es-es', 'it-it', 'fr-fr'], 'download-on-apple-tv': ['en-us', 'es-mx', 'es-es', 'it-it', 'fr-fr'] }[kind];
  return `/badges/${kind}-${has.indexOf(l) >= 0 ? l : 'en-us'}.svg`;
};
/** An official Apple badge, linked to the App Store page, with the alternative text in the page's language. */
export const badge = (kind, lang, alt) => `<a class="badge-link" href="${APP_STORE}" target="_blank" rel="noopener noreferrer"><img src="${badgeFile(kind, lang)}" alt="${alt}" height="44"></a>`;

/** Rows on the Apps page: [name, text, action HTML or a "coming soon" label]. */
export const platforms = (rows) => `<div class="platforms">${rows.map(([name, text, action]) => `<div class="platform card"><div><h2>${name}</h2><p>${text}</p></div><div class="platform-action">${action}</div></div>`).join('')}</div>`;
export const soon = (label) => `<span class="soon">${label}</span>`;

/** Screenshots of the web player, made by scripts/screens.mjs. */
export const shots = (alts) => `<div class="shots">${[['listen', alts[0]], ['now', alts[1]], ['show', alts[2]], ['transcript', alts[3]]].map(([n, a]) => `<figure><img src="/screens/${n}.webp" alt="${a}" width="390" height="844" loading="lazy"></figure>`).join('')}</div>`;

export const GPL = 'https://www.gnu.org/licenses/gpl-3.0.html';
