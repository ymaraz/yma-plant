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

  const title = data.title || 'YmaPlan';

  const options = {
    body: data.body || data.message || 'יש לך התראה חדשה',
    dir: 'rtl',
    lang: 'he',
    vibrate: [200, 100, 200],
    data: {
      url: self.location.origin + '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients.openWindow(self.location.origin + '/')
  );
});
