import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { useNotifications } from "../hooks/useNotifications";
import { playNotificationSound, showCoordinatedToast, subscribeToNotifications } from "@shared/utils/notification-utils";
import { supabase, REALTIME_TOPIC } from "@shared/config/supabase";

const AdminSocketContext = createContext(null);

export const AdminSocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isAudioBlocked, setIsAudioBlocked] = useState(false);
  const channelRef = useRef(null);
  const { setNotifications } = useNotifications();

  // Keep references of registered sub-listeners from individual pages
  const listenersRef = useRef({
    "order:new": new Set(),
    "order:update": new Set(),
    "order:delete": new Set(),
  });

  const registerListener = (event, callback) => {
    if (listenersRef.current[event]) {
      listenersRef.current[event].add(callback);
    }
    return () => {
      if (listenersRef.current[event]) {
        listenersRef.current[event].delete(callback);
      }
    };
  };

  const playAlert = async () => {
    try {
      await playNotificationSound();
      setIsAudioBlocked(false);
    } catch (err) {
      console.error("[Global Socket Audio Error]:", err);
      setIsAudioBlocked(true);
    }
  };

  useEffect(() => {
    const channel = supabase
      .channel(REALTIME_TOPIC)
      .on("broadcast", { event: "order:new" }, ({ payload }) => {
        const newOrder = payload;
        if (newOrder?._id) {
          setNotifications((n) => {
            if (n.some((item) => item.id === newOrder._id)) return n;
            return [...n, { id: newOrder._id, message: "New Order!", items: newOrder }];
          });
        }

        playAlert();
        showCoordinatedToast("New order received!", toast.success);
        listenersRef.current["order:new"].forEach((cb) => cb(newOrder));
      })
      .on("broadcast", { event: "order:update" }, ({ payload }) => {
        listenersRef.current["order:update"].forEach((cb) => cb(payload));
      })
      .on("broadcast", { event: "order:delete" }, ({ payload }) => {
        listenersRef.current["order:delete"].forEach((cb) => cb(payload));
      })
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    channelRef.current = channel;

    const unsubscribeBroadcast = subscribeToNotifications((payload) => {
      console.log("[Realtime]: Foreground sync", payload);
    });

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
      unsubscribeBroadcast();
    };
  }, [setNotifications]);

  const value = {
    socket: channelRef.current,
    isConnected,
    isAudioBlocked,
    setIsAudioBlocked,
    playAlert,
    registerListener,
    emit: (event, payload) =>
      channelRef.current?.send({
        type: "broadcast",
        event,
        payload,
      }),
  };

  return (
    <AdminSocketContext.Provider value={value}>
      {children}
    </AdminSocketContext.Provider>
  );
};

export const useAdminSocket = () => {
  const context = useContext(AdminSocketContext);
  if (!context) {
    throw new Error("useAdminSocket must be used within an AdminSocketProvider");
  }
  return context;
};
