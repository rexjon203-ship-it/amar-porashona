/* Amar Porashona — push service worker.
   Registered with scope ./push/ so it never touches the offline cache worker.
   It wakes up even when the app is completely closed. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data.json(); } catch (e) {
    try { data = { title: 'Amar Porashona', body: event.data.text() }; } catch (e2) {}
  }
  var title = data.title || 'Amar Porashona';
  var body = data.body || 'You have a deadline coming up.';
  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',
    badge: './icon-96.png',
    tag: data.tag || 'amarporashona-reminder',
    renotify: true,
    vibrate: [90, 60, 90],
    data: { url: data.url || './', ts: Date.now() }
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.location.origin) === 0) return list[i].focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});
