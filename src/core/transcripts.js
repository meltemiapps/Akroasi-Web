// SRT, WebVTT, Podcasting 2.0 JSON (timed), HTML and plain text (untimed) transcripts.
import { parseCueTimestamp } from './time.js';
import { stripTags, htmlParagraphs } from './html.js';
import { indexAt } from './chapters.js';
import { fold } from './text.js';

export function transcriptFormat(mime) {
  switch (String(mime || '').toLowerCase().split(';')[0].trim()) {
    case 'application/srt': case 'application/x-subrip': case 'text/srt': return 'srt';
    case 'text/vtt': return 'vtt';
    case 'application/json': return 'json';
    case 'text/html': return 'html';
    case 'text/plain': return 'plain';
    default: return null;
  }
}

const RANK = { json: 0, vtt: 1, srt: 2, html: 3, plain: 4 };
export const syncRank = (mime) => { const f = transcriptFormat(mime); return f ? RANK[f] : 4; };

/** Preferred language first, then timed formats first. */
export function orderLinks(links, language) {
  const lang = (l) => (language && l.language && l.language.toLowerCase().indexOf(language) === 0 ? 0 : 1);
  return links.slice().sort((a, b) => lang(a) - lang(b) || syncRank(a.type) - syncRank(b.type));
}

export function parseTranscript(text, format) {
  switch (format) {
    case 'srt': return { cues: parseSRT(text), timed: true };
    case 'vtt': return { cues: parseVTT(text), timed: true };
    case 'json': return { cues: parseJSON(text), timed: true };
    case 'html': return { cues: htmlParagraphs(text).map(untimed), timed: false };
    default: return { cues: text.split(/\r?\n|\r/).map((l) => l.trim()).filter(Boolean).map(untimed), timed: false };
  }
}

const untimed = (text) => ({ start: 0, end: 0, speaker: null, text });

function blocks(s) {
  return s.replace(/\r\n?/g, '\n').replace(/\ufeff/g, '').split('\n\n')
    .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length);
}

function timing(line) {
  const parts = line.split('-->');
  if (parts.length !== 2) return null;
  const a = parseCueTimestamp(parts[0].trim()), b = parseCueTimestamp(parts[1].trim().split(/\s+/)[0] || '');
  return a === null || b === null ? null : [a, b];
}

function makeCue(start, end, body) {
  let text = stripTags(body).trim();
  if (!text) return null;
  let speaker = null;
  // The "Speaker: text" convention used by many SRT files.
  const colon = text.indexOf(':');
  if (colon >= 0 && colon <= 32) {
    const name = text.slice(0, colon).trim();
    const first = name.charAt(0);
    if (name && name.split(/\s+/).length <= 4 && first !== first.toLowerCase() && !/\d/.test(name)) {
      speaker = name;
      text = text.slice(colon + 1).trim();
    }
  }
  return { start, end, speaker, text };
}

function parseSRT(s) {
  return blocks(s).map((lines) => {
    const i = lines.findIndex((l) => l.indexOf('-->') >= 0);
    const t = i < 0 ? null : timing(lines[i]);
    return t && makeCue(t[0], t[1], lines.slice(i + 1).join(' '));
  }).filter(Boolean);
}

function parseVTT(s) {
  return blocks(s).map((lines) => {
    if (/^(WEBVTT|NOTE|STYLE|REGION)/.test(lines[0])) return null;
    const i = lines.findIndex((l) => l.indexOf('-->') >= 0);
    const t = i < 0 ? null : timing(lines[i]);
    if (!t) return null;
    let body = lines.slice(i + 1).join(' '), speaker = null;
    const v = /<v(?:\.[^ >]+)? ([^>]+)>/.exec(body);
    if (v) { speaker = v[1].trim(); body = body.replace(v[0], ''); }
    const c = makeCue(t[0], t[1], body);
    if (c && speaker && !c.speaker) c.speaker = speaker;
    return c;
  }).filter(Boolean);
}

/** Many JSON transcripts are word-level: consecutive segments from one speaker are merged into sentences. */
function parseJSON(text) {
  const file = JSON.parse(text);
  if (!file || !Array.isArray(file.segments)) throw new Error('not a transcript');
  const cues = [];
  file.segments.slice().sort((a, b) => a.startTime - b.startTime).forEach((seg) => {
    const body = String(seg.body || '').trim();
    if (!body) return;
    const last = cues[cues.length - 1], speaker = seg.speaker || null;
    if (last && last.speaker === speaker && !/[.?!]$/.test(last.text) && seg.startTime - last.end < 1.5 && last.text.length < 240) {
      last.text += /^[,.;:!?]/.test(body) ? body : ' ' + body;
      last.end = seg.endTime;
    } else {
      cues.push({ start: seg.startTime, end: seg.endTime, speaker, text: body });
    }
  });
  return cues;
}

export const cueIndexAt = (t, time) => (t.timed ? indexAt(t.cues, time) : -1);

/** Case- and accent-insensitive search; returns matching cue indices. */
export function searchTranscript(t, query) {
  const q = fold(query);
  if (!q) return [];
  const out = [];
  t.cues.forEach((c, i) => { if (fold(c.text).indexOf(q) >= 0) out.push(i); });
  return out;
}
