/* eslint-disable no-restricted-globals */
/* eslint-disable no-undef */

/**
 * BharatSetu AI — Firebase Cloud Messaging Service Worker
 * Handles background push notifications and deep link navigation.
 */

importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

// Firebase config is injected at runtime or uses placeholders.
// In production, the Firebase JS SDK sends the config with the push payload,
// so this initialization primarily ensures the service worker can parse messages.
const firebaseConfig = self.__FIREBASE_CONFIG || {
  apiKey: 'placeholder',
  projectId: 'placeholder',
  messagingSenderId: 'placeholder',
  appId: 'placeholder',
};

try {
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage(function (payload) {
    console.log('[BharatSetu SW] Background message received:', payload);

    const notificationTitle = payload.notification?.title || 'BharatSetu AI';
    const notificationOptions = {
      body: payload.notification?.body || '',
      icon: '/icon.png',
      badge: '/icon.png',
      tag: payload.data?.eventType || 'bharatsetu-notification',
      data: {
        link: payload.data?.link || payload.fcmOptions?.link || '/',
        ...payload.data,
      },
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
  });
} catch (e) {
  console.warn('[BharatSetu SW] Firebase Messaging initialization skipped:', e);
}

// Handle notification click — open the deep link URL
self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  const linkUrl = event.notification.data?.link || '/';
  // Resolve relative URLs against the service worker's origin
  const fullUrl = new URL(linkUrl, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (windowClients) {
      // Try to focus an existing tab with the same origin
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
          client.focus();
          // Navigate the existing tab to the deep link
          if ('navigate' in client) {
            return client.navigate(fullUrl);
          }
          return client;
        }
      }
      // Open a new window/tab if none exists
      if (clients.openWindow) {
        return clients.openWindow(fullUrl);
      }
    })
  );
});
