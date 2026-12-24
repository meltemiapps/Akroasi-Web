// Every request the app's code makes goes through here, so the privacy rules live in one place (PrivacyHTTPClient):
// no cookies, no cache, no referrer, no identifiers, and a fixed Accept-Language.
// A TV's web engine sets its own User-Agent and does not let an app change it; the privacy screen says so.

export class HTTPError extends Error {
  constructor(status) { super('HTTP ' + status); this.status = status; }
}

export class HTTP {
  constructor(fetcher, timeout = 30000) {
    this.fetcher = fetcher || ((u, o) => window.fetch(u, o));
    this.timeout = timeout;
  }

  request(url, options) {
    // A slow answer is left behind rather than cancelled: 2018 engines have no way to abort a request.
    const o = Object.assign({ method: 'GET', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' }, options);
    delete o.timeout;
    o.headers = Object.assign({ 'Accept-Language': 'en' }, o.headers);
    let timer;
    const limit = new Promise((resolve, reject) => { timer = setTimeout(() => reject(new Error('timeout')), (options && options.timeout) || this.timeout); });
    const done = (fn) => (x) => { clearTimeout(timer); return fn(x); };
    return Promise.race([this.fetcher(url, o), limit]).then(
      done((r) => { if (!r.ok && r.status !== 304) throw new HTTPError(r.status); return r; }),
      done((e) => { throw e; }),
    );
  }

  /** The body as text, honouring the encoding the server or the XML declares (older Greek feeds are not all UTF-8). */
  async text(url, options) {
    const r = await this.request(url, options);
    return decodeBody(await r.arrayBuffer(), r.headers.get('Content-Type'));
  }

  async json(url, options) { return JSON.parse(await this.text(url, options)); }

  /** A feed, or null when the publisher answers that nothing changed. */
  async feed(url, validators) {
    const headers = {};
    if (validators && validators.etag) headers['If-None-Match'] = validators.etag;
    if (validators && validators.lastModified) headers['If-Modified-Since'] = validators.lastModified;
    let r;
    try { r = await this.request(url, { headers }); } catch (e) {
      // Some servers refuse the question "has this changed?" outright; then the whole feed is asked for.
      if (e instanceof HTTPError || !Object.keys(headers).length || e.message === 'timeout') throw e;
      r = await this.request(url);
    }
    if (r.status === 304) return null;
    return {
      text: decodeBody(await r.arrayBuffer(), r.headers.get('Content-Type')),
      url: r.url || url,
      validators: { etag: r.headers.get('ETag'), lastModified: r.headers.get('Last-Modified') },
    };
  }
}

export function decodeBody(buffer, contentType) {
  const head = String.fromCharCode.apply(null, new Uint8Array(buffer, 0, Math.min(200, buffer.byteLength)));
  const m = /<\?xml[^>]*encoding=["']([\w-]+)["']/i.exec(head) || /charset=["']?([\w-]+)/i.exec(contentType || '');
  try { return new TextDecoder(m ? m[1] : 'utf-8').decode(buffer); } catch (e) { return new TextDecoder('utf-8').decode(buffer); }
}
