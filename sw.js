self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = { body: event.data.text() };
    }
  }

  const title = data.title || 'YMARAZ';

  const options = {
    body: data.body || data.message || 'יש לך התראה חדשה',
    dir: 'auto',
    lang: data.lang || 'he',
    vibrate: [200, 100, 200],
    data: {
      url: self.location.origin + (data.url === '/clock.html' ? data.url : '/')
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients.openWindow(event.notification.data?.url || self.location.origin + '/')
  );
});
