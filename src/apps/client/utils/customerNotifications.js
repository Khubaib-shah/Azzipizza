/**
 * Requests browser notification permission for customer order updates.
 */
export const requestCustomerNotificationPermission = async () => {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  if (Notification.permission !== "default") {
    return Notification.permission;
  }

  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
};

/**
 * Displays a browser/service-worker notification when an order status changes
 * to "Out for Delivery" or "Ready for Pickup".
 */
export const showCustomerOrderNotification = async (order) => {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    !order?.orderStatus
  ) {
    return;
  }

  const isOutForDelivery = order.orderStatus === "Out for Delivery";
  const isReadyForPickup = order.orderStatus === "Ready for Pickup";

  if (!isOutForDelivery && !isReadyForPickup) return;

  const title = isOutForDelivery
    ? "Your Azzipizza order is out for delivery!"
    : "Your Azzipizza order is ready for pickup!";

  const body = isOutForDelivery
    ? "Hot and fresh pizza is on the way to you."
    : "You can pick up your order at Via Frassinago 16b, Bologna.";

  const options = {
    body,
    icon: "/favicon/android-chrome-192x192.png",
    badge: "/favicon/favicon-32x32.png",
    tag: `azzipizza-order-${order._id}-${order.orderStatus}`,
    data: { url: "/my-orders" },
  };

  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration?.showNotification) {
        await registration.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch {
    // Fallback if service worker showNotification fails
    try {
      new Notification(title, options);
    } catch {
      // Ignore unsupported notification environments
    }
  }
};
