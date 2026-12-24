/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB9s4cnW_JSUrnoFlwVqw4rVO1LsUNDOYM",
  authDomain: "azzipizza-notifications.firebaseapp.com",
  projectId: "azzipizza-notifications",
  storageBucket: "azzipizza-notifications.firebasestorage.app",
  messagingSenderId: "789086201041",
  appId: "1:789086201041:web:dc00351670de731c7cd1f0",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title =
    payload?.notification?.title ||
    payload?.data?.title ||
    "Aggiornamento ordine Azzipizza";
  const body =
    payload?.notification?.body ||
    payload?.data?.body ||
    "Lo stato del tuo ordine è stato aggiornato.";

  const options = {
    body,
    icon: "/favicon/android-chrome-192x192.png",
    badge: "/favicon/favicon-32x32.png",
    tag: payload?.data?.orderId
      ? `azzipizza-order-${payload.data.orderId}-${payload.data.orderStatus || "update"}`
      : "azzipizza-order-update",
    data: {
      url: payload?.data?.url || "/my-orders",
    },
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/my-orders";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client) {
              return client.navigate(targetUrl);
            }
            return client;
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});
