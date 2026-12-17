// Offline support: app files are served network-first with a cached fallback, so activities open without internet.
// Supabase API calls are never cached here (the app caches the activity list itself and queues progress).
const CACHE = 'amal-v2'
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/amal-logo.jpg', '/favicon.svg'])))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))))
  self.clients.claim()
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  // video is fetched in byte ranges, which the cache cannot store; let the browser handle it
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || e.request.headers.has('range')) return
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(e.request, copy))
        }
        return res
      })
      .catch(() => caches.match(e.request).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('/') : Response.error()))),
  )
})
