const CACHE = 'workbench-v45';
const ASSETS = [
  './',
  './index.html',
  './go.html',
  './data/iv1.js',
  './data/iv2.js',
  './data/iv3.js',
  './data/iv4.js',
  './data/iv5.js',
  './data/pj.js',
  './data/hr.js',
  './data/boss.js',
  './data/resume.js',
  './data/shishi.js',
  './data/agent.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .then(list => Promise.all(list.map(c => {
        try {
          var u = new URL(c.url);
          u.searchParams.set('__swup', Date.now().toString());
          return c.navigate(u.href).catch(() => {});
        } catch (err) { return Promise.resolve(); }
      })))
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  // 页面导航：网络优先，保证改版后立即生效；断网时回退缓存
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  // 静态资源：缓存优先
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
