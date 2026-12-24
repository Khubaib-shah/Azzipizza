import { baseUri } from "@shared/config/api";
import {
  getCachedCustomerFcmToken,
  getCustomerFcmToken,
} from "@shared/config/firebase";

export { getCachedCustomerFcmToken };

/**
 * Registers the customer's FCM token against any active orders in localStorage
 * so the backend can send background push notifications even when the browser is closed.
 */
export const registerCustomerFcmForActiveOrders = async () => {
  try {
    const token = await getCustomerFcmToken();
    if (!token) return "";

    const raw = localStorage.getItem("orderHistory");
    const orders = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(orders) || orders.length === 0) return token;

    const activeOrders = orders.filter((o) => {
      const s = String(o?.orderStatus || "").toLowerCase();
      return o?._id && s !== "delivered" && s !== "completed" && s !== "cancelled";
    });

    await Promise.allSettled(
      activeOrders.map((order) =>
        baseUri.post(`/api/orders/${order._id}/fcm-token`, { token })
      )
    );

    return token;
  } catch (error) {
    console.error("[FCM]: Failed to register token for active orders:", error);
    return "";
  }
};

/**
 * Requests browser notification permission and registers FCM background push token if granted.
 */
export const requestCustomerNotificationPermission = async () => {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  let permission = Notification.permission;
  if (permission === "default") {
    try {
      permission = await Notification.requestPermission();
    } catch {
      return Notification.permission;
    }
  }

  if (permission === "granted") {
    await registerCustomerFcmForActiveOrders();
  }

  return permission;
};

/**
 * Displays a foreground/open-tab notification when an order status changes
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
    ? "Il tuo ordine Azzipizza è in consegna!"
    : "Il tuo ordine Azzipizza è pronto per il ritiro!";

  const body = isOutForDelivery
    ? "La tua pizza calda e fresca sta arrivando da te."
    : "Puoi ritirare il tuo ordine in Via Frassinago 16b, Bologna.";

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
    try {
      new Notification(title, options);
    } catch {
      // Ignore unsupported notification environments
    }
  }
};
