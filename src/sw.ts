/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

self.skipWaiting();
clientsClaim();

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || []);

// Offline SPA fallback while never intercepting API, WS, or SEO files.
try {
  const navHandler = createHandlerBoundToURL('/index.html');
  registerRoute(
    new NavigationRoute(navHandler, {
      denylist: [/^\/api\//, /^\/ws/, /^\/robots\.txt$/, /^\/sitemap\.xml$/],
    }),
  );
} catch {
  // In dev mode, index.html may not be in __WB_MANIFEST.
}

registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new CacheFirst({
    cacheName: 'google-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'gstatic-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
);

interface SosPushPayload {
  type?: 'sos' | 'sos_resolved' | 'sos_test';
  title?: string;
  body?: string;
  tag?: string;
  sosAlertId?: string;
  url?: string;
  requireInteraction?: boolean;
}

self.addEventListener('push', (event: PushEvent) => {
  let payload: SosPushPayload = {};
  if (event.data) {
    try {
      payload = event.data.json() as SosPushPayload;
    } catch {
      payload = {
        type: 'sos',
        title: 'SOS PANIC ALERT',
        body: event.data.text(),
      };
    }
  }

  const tag = payload.tag || (payload.sosAlertId ? `sos-${payload.sosAlertId}` : 'samleyguard-sos');

  // If the emergency was resolved elsewhere, dismiss the ringing notification cleanly.
  if (payload.type === 'sos_resolved') {
    event.waitUntil(
      self.registration.getNotifications({ tag }).then((notifications) => {
        for (const notification of notifications) {
          notification.close();
        }
      }),
    );
    return;
  }

  const isEmergency = payload.type !== 'sos_test';
  const targetUrl = payload.url || (payload.sosAlertId ? `/company?sosAlertId=${encodeURIComponent(payload.sosAlertId)}` : '/');

  const notificationOptions: NotificationOptions & {
    vibrate?: number[];
    renotify?: boolean;
    actions?: Array<{ action: string; title: string }>;
  } = {
    body: payload.body || 'An emergency SOS alert was triggered. Open SamleyGuardOs immediately.',
    icon: '/pwa-192x192.png',
    badge: '/favicon-32x32.png',
    tag,
    requireInteraction: payload.requireInteraction ?? true,
    renotify: true,
    vibrate: isEmergency
      ? [600, 150, 600, 150, 600, 150, 900, 200, 900]
      : [250, 100, 250],
    data: {
      url: targetUrl,
      sosAlertId: payload.sosAlertId || '',
      type: payload.type || 'sos',
    },
    actions: [
      {
        action: 'open',
        title: isEmergency ? 'Open Alarm & Siren' : 'Open App',
      },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(
      payload.title || 'SOS PANIC ALERT — SamleyGuardOs',
      notificationOptions,
    ),
  );
});

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();
  const data = (event.notification.data || {}) as { url?: string; sosAlertId?: string; type?: string };
  const rawUrl =
    typeof data.url === 'string' && data.url.startsWith('/') && !data.url.startsWith('//')
      ? data.url
      : '/';
  const absoluteTarget = new URL(rawUrl, self.location.origin).toString();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clientList) => {
      for (const client of clientList) {
        if ('focus' in client && client.url.startsWith(self.location.origin)) {
          try {
            client.postMessage({
              type: 'SOS_NOTIFICATION_CLICK',
              sosAlertId: data.sosAlertId || '',
              url: rawUrl,
            });
          } catch {
            // ignore postMessage errors
          }
          if ('navigate' in client && !client.url.includes(rawUrl)) {
            try {
              await client.navigate(absoluteTarget);
            } catch {
              // ignore navigate errors
            }
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(absoluteTarget);
      }
      return undefined;
    }),
  );
});
