import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { Bell, X } from "lucide-react";
import { toast } from "react-toastify";
import { requestCustomerNotificationPermission } from "../utils/customerNotifications";

const DISMISS_KEY = "azzipizza-notify-dismissed";
const TRIGGER_KEY = "showInstallPromptAfterOrder";
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export default function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkTrigger = () => {
      if (typeof window === "undefined" || !("Notification" in window)) return;
      if (Notification.permission !== "default") {
        localStorage.removeItem(TRIGGER_KEY);
        return;
      }

      const dismissed = localStorage.getItem(DISMISS_KEY);
      if (dismissed && Date.now() - parseInt(dismissed, 10) < DISMISS_DURATION_MS) {
        localStorage.removeItem(TRIGGER_KEY);
        return;
      }

      if (localStorage.getItem(TRIGGER_KEY) === "true") {
        setTimeout(() => {
          setShowPrompt(true);
          localStorage.removeItem(TRIGGER_KEY);
        }, 600);
      }
    };

    checkTrigger();
    window.addEventListener("focus", checkTrigger);
    return () => window.removeEventListener("focus", checkTrigger);
  }, [location.pathname]);

  const handleAllow = useCallback(async () => {
    setRequesting(true);
    const permission = await requestCustomerNotificationPermission();
    setRequesting(false);
    setShowPrompt(false);

    if (permission === "granted") {
      toast.success("Order notifications enabled!");
    } else if (permission === "denied") {
      toast.info("Notifications are blocked in your browser settings.");
    }
  }, []);

  const handleDismiss = useCallback(() => {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    localStorage.removeItem(TRIGGER_KEY);
    setShowPrompt(false);
  }, []);

  return (
    <AnimatePresence>
      {showPrompt && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[80] bg-black/35 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleDismiss}
          />

          {/* Compact Notification Permission Card */}
          <div className="fixed inset-x-0 bottom-4 z-[85] px-4 flex justify-center pointer-events-none">
            <motion.div
              className="pointer-events-auto w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl border border-red-100 bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Bell className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">
                    Get Order Updates
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                    Allow notifications to get alerted when your pizza is out for delivery.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss notification prompt"
                  className="h-7 w-7 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer shrink-0"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
                >
                  Not now
                </button>
                <button
                  type="button"
                  onClick={handleAllow}
                  disabled={requesting}
                  className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer disabled:opacity-60"
                >
                  <Bell className="size-3.5" />
                  {requesting ? "Enabling..." : "Allow"}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
