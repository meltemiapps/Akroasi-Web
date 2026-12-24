// OPML subscription lists. A TV has no file picker, so the app reads OPML from a web address.
import { cleanURL } from './text.js';

export function parseOPML(xml) {
  const doc = new DOMParser().parseFromString(xml.trim(), 'application/xml');
  if (!doc.documentElement || doc.documentElement.localName.toLowerCase() !== 'opml') throw new Error('not OPML');
  const seen = {}, out = [];
  Array.prototype.forEach.call(doc.getElementsByTagName('*'), (el) => {
    if (el.localName.toLowerCase() !== 'outline') return;
    const a = {};
    Array.prototype.forEach.call(el.attributes, (x) => { a[x.name.toLowerCase()] = x.value; });
    const url = cleanURL(a.xmlurl);
    if (!url || seen[url.toLowerCase()]) return;
    seen[url.toLowerCase()] = true;
    out.push({ title: a.title || a.text || new URL(url).host, feedURL: url, htmlURL: cleanURL(a.htmlurl) });
  });
  return out;
}

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function exportOPML(outlines, title = 'Akroasi subscriptions', date = new Date()) {
  const rows = outlines.map((o) => `    <outline type="rss" text="${escape(o.title)}" title="${escape(o.title)}" xmlUrl="${escape(o.feedURL)}"${o.htmlURL ? ` htmlUrl="${escape(o.htmlURL)}"` : ''}/>\n`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n  <head>\n    <title>${escape(title)}</title>\n    <dateCreated>${date.toUTCString()}</dateCreated>\n  </head>\n  <body>\n${rows}  </body>\n</opml>\n`;
}
