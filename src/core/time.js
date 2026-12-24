// Durations, cue timestamps and feed dates (port of PodcastCore/TimeParsing).

export function parseDuration(raw) {
  const s = String(raw == null ? '' : raw).trim();
  if (!s) return null;
  const parts = s.split(':');
  if (parts.length > 3) return null;
  let total = 0;
  for (const part of parts) {
    const p = part.trim();
    if (!/^\d+(\.\d*)?$|^\.\d+$/.test(p)) return null;
    total = total * 60 + parseFloat(p);
  }
  return total;
}

export const parseCueTimestamp = (raw) => parseDuration(String(raw).replace(',', '.'));

const pad = (n) => (n < 10 ? '0' : '') + n;

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h > 0 ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const ZONES = { GMT: 0, UT: 0, UTC: 0, Z: 0, EST: -300, EDT: -240, CST: -360, CDT: -300, MST: -420, MDT: -360, PST: -480, PDT: -420, BST: 60, CET: 60, CEST: 120, EET: 120, EEST: 180 };

/** RSS (RFC 822, with the usual variations) and ISO 8601 dates, as milliseconds, or null. Never engine-dependent. */
export function parseDate(raw) {
  const s = String(raw == null ? '' : raw).trim();
  let m = /^(?:[A-Za-z]+,?\s+)?(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4}|\d{2})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*([A-Za-z]+|[+-]\d{2}:?\d{2})?/.exec(s);
  if (m) {
    const month = MONTHS.indexOf(m[2].toLowerCase());
    if (month < 0) return null;
    const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    return Date.UTC(year, month, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) - zoneMinutes(m[7]) * 60000;
  }
  m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})?)?$/i.exec(s);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) - zoneMinutes(m[7]) * 60000;
  return null;
}

function zoneMinutes(z) {
  if (!z) return 0;
  const m = /^([+-])(\d{2}):?(\d{2})$/.exec(z);
  if (m) return (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]);
  return ZONES[z.toUpperCase()] || 0;
}
