// SHA-1 for the Podcast Index auth header only: packaged TV apps have no WebCrypto.
export function sha1Hex(message) {
  const bytes = unescape(encodeURIComponent(message));
  const words = [], n = bytes.length;
  for (let i = 0; i < n; i++) words[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
  words[n >> 2] |= 0x80 << (24 - (n % 4) * 8);
  const last = (((n + 8) >> 6) + 1) * 16 - 1;
  words[last] = n * 8;
  let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w = new Array(80), rot = (x, k) => (x << k) | (x >>> (32 - k));
  for (let i = 0; i <= last; i += 16) {
    let [a, b, c, d, e] = h;
    for (let t = 0; t < 80; t++) {
      w[t] = t < 16 ? words[i + t] | 0 : rot(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
      const [f, k] = t < 20 ? [(b & c) | (~b & d), 0x5a827999] : t < 40 ? [b ^ c ^ d, 0x6ed9eba1]
        : t < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6];
      const tmp = (rot(a, 5) + f + e + k + w[t]) | 0;
      e = d; d = c; c = rot(b, 30); b = a; a = tmp;
    }
    h = [(h[0] + a) | 0, (h[1] + b) | 0, (h[2] + c) | 0, (h[3] + d) | 0, (h[4] + e) | 0];
  }
  return h.map((x) => ('00000000' + (x >>> 0).toString(16)).slice(-8)).join('');
}
