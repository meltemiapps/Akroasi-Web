// HTML character references and plain text (port of PodcastCore/HTMLEntities and the tag helpers in Transcripts).

const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: '\u00a0',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026', minus: '\u2212', lsquo: '\u2018', rsquo: '\u2019',
  sbquo: '\u201a', ldquo: '\u201c', rdquo: '\u201d', bdquo: '\u201e', laquo: '\u00ab', raquo: '\u00bb',
  lsaquo: '\u2039', rsaquo: '\u203a', bull: '\u2022', middot: '\u00b7', prime: '\u2032', Prime: '\u2033',
  dagger: '\u2020', Dagger: '\u2021', permil: '\u2030', sect: '\u00a7', para: '\u00b6', copy: '\u00a9',
  reg: '\u00ae', trade: '\u2122', deg: '\u00b0', plusmn: '\u00b1', times: '\u00d7', divide: '\u00f7',
  frac12: '\u00bd', frac14: '\u00bc', frac34: '\u00be', sup1: '\u00b9', sup2: '\u00b2', sup3: '\u00b3',
  micro: '\u00b5', euro: '\u20ac', pound: '\u00a3', yen: '\u00a5', cent: '\u00a2', curren: '\u00a4',
  iexcl: '\u00a1', iquest: '\u00bf', brvbar: '\u00a6', uml: '\u00a8', macr: '\u00af', acute: '\u00b4',
  cedil: '\u00b8', ordf: '\u00aa', ordm: '\u00ba', not: '\u00ac', shy: '\u00ad', ensp: '\u2002',
  emsp: '\u2003', thinsp: '\u2009', zwnj: '\u200c', zwj: '\u200d', larr: '\u2190', rarr: '\u2192',
  uarr: '\u2191', darr: '\u2193', harr: '\u2194', hearts: '\u2665', Agrave: 'À', Aacute: 'Á',
  Acirc: 'Â', Atilde: 'Ã', Auml: 'Ä', Aring: 'Å', AElig: 'Æ', Ccedil: 'Ç',
  Egrave: 'È', Eacute: 'É', Ecirc: 'Ê', Euml: 'Ë', Igrave: 'Ì', Iacute: 'Í',
  Icirc: 'Î', Iuml: 'Ï', ETH: 'Ð', Ntilde: 'Ñ', Ograve: 'Ò', Oacute: 'Ó',
  Ocirc: 'Ô', Otilde: 'Õ', Ouml: 'Ö', Oslash: 'Ø', Ugrave: 'Ù', Uacute: 'Ú',
  Ucirc: 'Û', Uuml: 'Ü', Yacute: 'Ý', THORN: 'Þ', szlig: 'ß', agrave: 'à',
  aacute: 'á', acirc: 'â', atilde: 'ã', auml: 'ä', aring: 'å', aelig: 'æ',
  ccedil: 'ç', egrave: 'è', eacute: 'é', ecirc: 'ê', euml: 'ë', igrave: 'ì',
  iacute: 'í', icirc: 'î', iuml: 'ï', eth: 'ð', ntilde: 'ñ', ograve: 'ò',
  oacute: 'ó', ocirc: 'ô', otilde: 'õ', ouml: 'ö', oslash: 'ø', ugrave: 'ù',
  uacute: 'ú', ucirc: 'û', uuml: 'ü', yacute: 'ý', thorn: 'þ', yuml: 'ÿ',
  OElig: 'Œ', oelig: 'œ', Scaron: 'Š', scaron: 'š', Yuml: 'Ÿ', fnof: 'ƒ',
  circ: 'ˆ', tilde: '˜', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ',
  epsilon: 'ε', lambda: 'λ', mu: 'μ', pi: 'π', sigma: 'σ', omega: 'ω',
  Omega: 'Ω', Delta: 'Δ', Sigma: 'Σ',
};

function reference(body) {
  if (body[0] === '#') {
    const hex = body[1] === 'x' || body[1] === 'X';
    const digits = body.slice(hex ? 2 : 1);
    if (!digits || digits.length > 8 || !(hex ? /^[0-9a-fA-F]+$/ : /^\d+$/).test(digits)) return null;
    const value = parseInt(digits, hex ? 16 : 10);
    if (value === 0 || value > 0x10ffff || (value >= 0xd800 && value <= 0xdfff)) return '\ufffd';
    return String.fromCodePoint(value);
  }
  return Object.prototype.hasOwnProperty.call(NAMED, body) ? NAMED[body] : null;
}

/** One pass, so `&amp;lt;` becomes the text `&lt;`. Unknown references stay as written. */
export function decodeEntities(s) {
  if (s.indexOf('&') < 0) return s;
  return s.replace(/&([^;&]{1,32});/g, (whole, body) => {
    const r = reference(body);
    return r === null ? whole : r;
  });
}

export function stripTags(s) {
  return decodeEntities(String(s || '').replace(/<[^>]+>/g, '')).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
}

/** Block-level tags become paragraph breaks; everything else is stripped. */
export function htmlParagraphs(s) {
  return s.replace(/<\s*(br|\/p|\/div|\/li|\/h\d)\s*\/?>/gi, '\n').split('\n').map((p) => stripTags(p).trim()).filter(Boolean);
}

/** Show notes as plain paragraphs. In HTML raw newlines are whitespace; in plain text they are the breaks. */
export function notesParagraphs(s) {
  const text = String(s || '');
  const isHTML = /<[a-zA-Z/][^>]*>/.test(text);
  return htmlParagraphs(isHTML ? text.replace(/\s*\n\s*/g, ' ') : text);
}
