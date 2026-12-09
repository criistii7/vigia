/* Vigía · service worker mínimo, solo para avisos.
   En iPhone con iOS 18.4 o posterior no se usa: los avisos llegan en formato «declarativo» y los muestra el sistema.
   Sirve de respaldo para iOS 16.4–18.3 y para otros navegadores. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { notification: { title: 'Vigía', body: e.data ? e.data.text() : '' } }; }
  var n = d.notification || d || {};
  e.waitUntil(self.registration.showNotification(n.title || 'Vigía', {
    body: n.body || '',
    lang: n.lang || 'es-ES',
    dir: n.dir || 'auto',
    silent: !!n.silent,
    icon: 'icon-192.png',
    data: { url: n.navigate || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    for (var i = 0; i < lista.length; i++) {
      var c = lista[i];
      if ('navigate' in c && c.url.indexOf(self.registration.scope) === 0) {
        return c.navigate(url).then(function (w) { return (w || c).focus(); }).catch(function () { return self.clients.openWindow(url); });
      }
    }
    return self.clients.openWindow(url);
  }));
});
