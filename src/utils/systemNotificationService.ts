// Service quản lý thông báo bên ngoài hệ thống (Browser Desktop Notifications & Floating Toast)
import { playReminder15MinChime, playGentleBell } from "./notificationSound";

export interface ExternalNotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  sound?: "chime" | "bell" | "none";
  badge?: string;
  data?: Record<string, any>;
  onClick?: () => void;
}

export type NotificationPermissionState = "granted" | "denied" | "default" | "unsupported";

/**
 * Check current Browser Notification permission status
 */
export function getDesktopNotificationPermission(): NotificationPermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission as NotificationPermissionState;
}

/**
 * Request permission for Desktop OS Notifications
 */
export async function requestDesktopNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  try {
    const permission = await Notification.requestPermission();
    return permission as NotificationPermissionState;
  } catch (err) {
    console.warn("Could not request notification permission:", err);
    return Notification.permission as NotificationPermissionState;
  }
}

// Callback listener for internal floating notification system (backup for iframe/restricted environments)
type ToastListener = (toast: {
  id: string;
  title: string;
  body: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
  sound?: string;
}) => void;

const toastListeners: Set<ToastListener> = new Set();

export function subscribeToExternalToasts(listener: ToastListener): () => void {
  toastListeners.add(listener);
  return () => toastListeners.delete(listener);
}

/**
 * Send an external notification for any task/event
 * Dispatches to both OS Desktop Notification (if permitted) AND sound synthesizer AND floating UI
 */
export function sendExternalNotification(
  options: ExternalNotificationOptions,
  toastType: "info" | "success" | "warning" | "error" = "info"
): void {
  // 1. Play sound
  if (options.sound === "chime") {
    playReminder15MinChime();
  } else if (options.sound !== "none") {
    playGentleBell();
  }

  // 2. Dispatch to OS Desktop Notification if supported & granted
  if (typeof window !== "undefined" && "Notification" in window) {
    if (Notification.permission === "granted") {
      try {
        const notif = new Notification(options.title, {
          body: options.body,
          icon: "/favicon.ico",
          tag: options.tag || "qt6-smart-schedule",
          badge: "/favicon.ico",
        });

        notif.onclick = () => {
          window.focus();
          options.onClick?.();
          notif.close();
        };
      } catch (e) {
        console.warn("Native Notification error, falling back to toast:", e);
      }
    }
  }

  // 3. Dispatch to internal floating UI Toast listeners
  const toastId = "notif-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4);
  toastListeners.forEach((listener) => {
    listener({
      id: toastId,
      title: options.title,
      body: options.body,
      type: toastType,
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      sound: options.sound,
    });
  });
}
