// podcast:chapters JSON (application/json+chapters).

export function parseChapters(json) {
  const file = typeof json === 'string' ? JSON.parse(json) : json;
  if (!file || !Array.isArray(file.chapters)) throw new Error('not chapters');
  return file.chapters
    .filter((c) => c && isFinite(c.startTime))
    .map((c) => ({
      start: Math.max(0, Number(c.startTime)), end: c.endTime == null ? null : Number(c.endTime), title: c.title || '',
      image: c.img || null, url: c.url || null, toc: c.toc !== false,
    }))
    .sort((a, b) => a.start - b.start);
}

/** Index of the last item whose `start` is at or before `time`, or -1. O(log n); shared with transcripts. */
export function indexAt(items, time) {
  if (!items.length || time < items[0].start) return -1;
  let lo = 0, hi = items.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (items[mid].start <= time) lo = mid; else hi = mid - 1;
  }
  return lo;
}

/** Artwork carries forward from the latest chapter that has an image. */
export function chapterImageAt(chapters, time) {
  for (let i = indexAt(chapters, time); i >= 0; i--) if (chapters[i].image) return chapters[i].image;
  return null;
}

export const tableOfContents = (chapters) => chapters.filter((c) => c.toc);
