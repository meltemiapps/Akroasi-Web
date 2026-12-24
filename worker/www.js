// www.akroasi.online sends everyone to akroasi.online.
export default {
  fetch(request) {
    const url = new URL(request.url)
    return new Response(null, { status: 301, headers: { location: `https://akroasi.online${url.pathname}${url.search}`, 'cache-control': 'max-age=3600' } })
  }
}
