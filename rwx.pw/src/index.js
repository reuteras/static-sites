// Serves /feeds/it.xml from KV; every other path is a static file in public/.
// raindrop2rss uploads the feed: https://github.com/reuteras/raindrop2rss
const FEED_PATH = '/feeds/it.xml'
const FEED_KEY = 'it.xml'

// public/_headers does not apply to responses made here, so keep these the
// same as there.
const HEADERS = {
  // Not application/atom+xml: browsers would show or download the raw XML
  // instead of running rss.js, which makes the page readable.
  'Content-Type': 'application/xml; charset=utf-8',
  'Cache-Control': 'no-cache',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=()'
}

async function etagOf (body) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', body))
  const hex = Array.from(hash, (byte) => byte.toString(16).padStart(2, '0'))
  return `"${hex.join('').slice(0, 32)}"`
}

// Weak comparison (RFC 9110): Cloudflare turns the ETag into W/"..." when it
// compresses the response.
function matches (ifNoneMatch, etag) {
  return (ifNoneMatch || '')
    .split(',')
    .map((tag) => tag.trim().replace(/^W\//, ''))
    .some((tag) => tag === etag || tag === '*')
}

export default {
  async fetch (request, env) {
    if (new URL(request.url).pathname !== FEED_PATH) {
      return env.ASSETS.fetch(request)
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { ...HEADERS, Allow: 'GET, HEAD' } })
    }
    const body = await env.FEEDS.get(FEED_KEY, 'arrayBuffer')
    if (body === null) {
      // Not 404: feed readers may drop a feed that is gone.
      return new Response(null, { status: 503, headers: { ...HEADERS, 'Retry-After': '3600' } })
    }
    const headers = { ...HEADERS, ETag: await etagOf(body) }
    if (matches(request.headers.get('If-None-Match'), headers.ETag)) {
      return new Response(null, { status: 304, headers })
    }
    return new Response(request.method === 'HEAD' ? null : body, { headers })
  }
}
