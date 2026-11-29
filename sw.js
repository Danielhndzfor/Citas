// Service worker: hace la app instalable y muestra las notificaciones de Firebase Cloud Messaging.
// La API manda mensajes "data" { title, body, url }; aquí se convierten en notificación.
// No guarda la API en caché: los horarios siempre deben venir frescos del servidor.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { data: { body: event.data?.text() ?? '' } };
  }
  // FCM envuelve los datos en "data"; si viene "notification" también se respeta.
  const d = payload.data ?? {};
  const n = payload.notification ?? {};
  event.waitUntil(
    self.registration.showNotification(d.title || n.title || 'Apártalo', {
      body: d.body || n.body || '',
      icon: '/icon.svg',
      badge: '/icon.svg',
      data: { url: d.url || payload.fcmOptions?.link || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
  // Si la app ya está abierta, la enfoca y navega; si no, abre una ventana nueva.
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const win = list.find((c) => c.url.startsWith(self.location.origin));
      if (win) return win.focus().then(() => win.navigate(url));
      return self.clients.openWindow(url);
    }),
  );
});
