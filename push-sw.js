/* Free Web Push handlers, imported by the generated service worker
 * (workbox importScripts in vite.config.ts). Kept as a plain static file so
 * the offline precache/app-shell behavior is completely unchanged.
 * Payload shape: { title, body, url, tag, eventType } — see
 * src/lib/push-notifications.server.ts buildPushPayload(). */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "تنبيه من المزرعة";
  const options = {
    body: data.body || "",
    icon: new URL("icon-192.png", self.registration.scope).href,
    badge: new URL("icon-192.png", self.registration.scope).href,
    dir: "rtl",
    lang: "ar",
    tag: data.tag || "farm-notification",
    renotify: true,
    data: { url: data.url || new URL("notifications", self.registration.scope).href },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target =
    (event.notification.data && event.notification.data.url) ||
    new URL("notifications", self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        const url = new URL(client.url);
        if (url.origin === self.location.origin && "focus" in client) {
          if ("navigate" in client) client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});

/* Push service rotated the subscription: resubscribe with the same key and
 * let the app re-save it on next open (the server also prunes 404/410). */
self.addEventListener("pushsubscriptionchange", (event) => {
  const key =
    event.oldSubscription && event.oldSubscription.options
      ? event.oldSubscription.options.applicationServerKey
      : null;
  if (!key) return;
  event.waitUntil(
    self.registration.pushManager
      .subscribe({ userVisibleOnly: true, applicationServerKey: key })
      .catch(() => {}),
  );
});
