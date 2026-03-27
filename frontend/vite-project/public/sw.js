self.addEventListener("push", (event) => {
  console.log("[SW] Push event received");
  let data = event.data.json();

  const options = {
    body: data.body,
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='75' font-size='75'>🔔</text></svg>",
    badge:
      "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='75' font-size='75'>🔔</text></svg>",
    tag: "notification-tag",
    requireInteraction: true,
    vibrate: [100, 50, 100, 50, 100],
    silent: false,
    actions: [
      {
        action: "open",
        title: "✅ Open",
      },
      {
        action: "close",
        title: "❌ Close",
      },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options).then(() => {
      console.log("[SW] Notification shown, sending message to clients...");
      // Notify all clients to play notification sound
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((clients) => {
          console.log(`[SW] Found ${clients.length} clients`);
          clients.forEach((client) => {
            console.log(
              "[SW] Sending PLAY_NOTIFICATION_SOUND message to client",
            );
            client.postMessage({
              type: "PLAY_NOTIFICATION_SOUND",
              title: data.title,
              timestamp: new Date().toISOString(),
            });
          });
        });
    }),
  );
});

// Handle notification clicks
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "close") {
    return;
  }

  // Open the app or focus existing window
  event.waitUntil(
    clients.matchAll({ type: "window" }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === "/" && "focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow("/");
    }),
  );
});

// Handle notification close
self.addEventListener("notificationclose", (event) => {
  console.log("Notification closed:", event.notification.tag);
});
