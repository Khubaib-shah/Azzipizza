import { initializeApp, getApps } from "firebase/app";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    "AIzaSyB9s4cnW_JSUrnoFlwVqw4rVO1LsUNDOYM",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    "azzipizza-notifications.firebaseapp.com",
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || "azzipizza-notifications",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "azzipizza-notifications.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "789086201041",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:789086201041:web:dc00351670de731c7cd1f0",
};

const VAPID_KEY =
  import.meta.env.VITE_FIREBASE_VAPID_KEY ||
  "BCaPSxTQnZZRUQ0Vjhet545I5y7nQn7Ip_2Whv08C5k1dtSPEuKqMwGgPncX_b3FYbz2cfz94l1XOo5ghvjyFLY";

const FCM_TOKEN_KEY = "azzipizza_customer_fcm_token";

const getFirebaseApp = () => {
  if (getApps().length > 0) return getApps()[0];
  return initializeApp(firebaseConfig);
};

export const getCachedCustomerFcmToken = () => {
  if (typeof window === "undefined" || !("Notification" in window)) return "";
  if (Notification.permission !== "granted") return "";
  return localStorage.getItem(FCM_TOKEN_KEY) || "";
};

export const getCustomerFcmToken = async () => {
  if (typeof window === "undefined" || !("Notification" in window)) return "";
  if (Notification.permission !== "granted") return "";

  try {
    const supported = await isSupported();
    if (!supported) return "";

    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );
    await navigator.serviceWorker.ready;

    const app = getFirebaseApp();
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (token) {
      localStorage.setItem(FCM_TOKEN_KEY, token);
      return token;
    }
    return "";
  } catch (error) {
    console.error("[FCM]: Failed to obtain customer token:", error);
    return localStorage.getItem(FCM_TOKEN_KEY) || "";
  }
};
