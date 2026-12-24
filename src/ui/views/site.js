// The website around the player: the header on every page, the footer with the company's details, and the About, Apps,
// Privacy, Support, Terms, Licence, Source and Third-party pages in the visitor's language.
import { t, language } from '../../core/i18n.js';
import { pageText, COMPANY, APP_STORE, EMAIL, SOURCE, APPLE_SOURCE, WEB_SOURCE, VERSION } from '../../core/pages.js';
import { h, icon, link, outLink } from '../dom.js';

export { APP_STORE, EMAIL, SOURCE, APPLE_SOURCE, VERSION };

export const siteNav = () => h('header.site.glass', null,
  h('a.brand', { href: '/', 'aria-label': 'Akroasi' }, h('img', { src: '/icons/icon-192.png', alt: '', width: '28', height: '28' }), h('span', null, 'Akroasi')),
  h('nav', { 'aria-label': t('Website') }, link('/', '', t('Player')), link('/about', '', t('About')), link('/apps', '', t('Apps')), link('/support', '', pageText('support', language()).title)));

export const footer = () => h('footer.footer', null,
  h('nav', { 'aria-label': t('About') }, link('/privacy', '', t('Privacy Policy')), link('/terms', '', t('Terms of Service')), link('/licence', '', t('Licence')), link('/source', '', t('Source code')), outLink(WEB_SOURCE, '', 'GitHub'),
    link('/third-party', '', t('Credits')), outLink('https://meltemiapps.co.uk/akroasi/', '', 'meltemiapps.co.uk/akroasi'), outLink('https://meltemiapps.co.uk', '', 'Meltemi Apps'), h('a', { href: 'mailto:' + EMAIL }, EMAIL)),
  h('p', null, COMPANY[language()] || COMPANY.en));

export function infoPage(name) {
  const p = pageText(name, language()), text = h('div.prose');
  text.innerHTML = p.html; // our own words, from core/pages
  return { el: h('article.narrow.info', { 'data-page': name }, h('h1', null, p.title), text), title: p.title };
}

export function notFound() {
  return { el: h('div.state', null, icon('circle-help'), h('h1', null, t('This page doesn’t exist')), link('/', 'prime', t('Listen Now'))), title: t('This page doesn’t exist') };
}
