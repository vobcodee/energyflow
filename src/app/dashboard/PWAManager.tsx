"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Smartphone, Loader2, Check, AlertCircle } from "lucide-react";
import { savePushSubscription, sendTestNotification } from "./pushActions";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function PWAManager() {
  const [isSupported, setIsSupported] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const supported = "serviceWorker" in navigator && "PushManager" in window;
      setIsSupported(supported);

      if (supported) {
        // Check current subscription status
        navigator.serviceWorker.ready.then(async (registration) => {
          const subscription = await registration.pushManager.getSubscription();
          setNotificationsEnabled(!!subscription);
        });
      }

      // Listen for PWA installation prompt
      const handleBeforeInstallPrompt = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowInstallBtn(true);
      };

      window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    }
  };

  const toggleNotifications = async () => {
    if (!isSupported) return;
    setIsLoading(true);
    setMessage(null);

    try {
      const registration = await navigator.serviceWorker.ready;

      if (notificationsEnabled) {
        // Unsubscribe
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          await subscription.unsubscribe();
        }
        setNotificationsEnabled(false);
        setMessage({ text: "Notifications disabled.", type: "success" });
      } else {
        // Request Permission
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          throw new Error("Notification permission denied by user.");
        }

        const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidPublicKey) {
          throw new Error("VAPID public key is missing on the client environment.");
        }

        // Subscribe
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });

        // Save to Database
        const res = await savePushSubscription(JSON.stringify(subscription));
        if (!res.success) {
          throw new Error(res.error || "Failed to save push subscription to the server.");
        }

        setNotificationsEnabled(true);
        setMessage({ text: "Bedtime reminders enabled successfully!", type: "success" });
      }
    } catch (err: any) {
      console.error(err);
      setMessage({ text: err.message || "An error occurred.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const triggerTestNotification = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const res = await sendTestNotification();
      if (res.success) {
        setMessage({ text: "Test notification sent! Check your device.", type: "success" });
      } else {
        throw new Error(res.error);
      }
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to send test notification.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] space-y-6">
      <div>
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-400">
          App Settings
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Configure app notifications and local installation.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <div
          className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs leading-relaxed ${
            message.type === "success"
              ? "bg-green-500/10 border-green-500/20 text-green-400"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* PWA Install Button */}
        {showInstallBtn && (
          <button
            onClick={handleInstallClick}
            className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-xs transition-all group"
          >
            <span className="flex items-center gap-2.5">
              <Smartphone className="w-4.5 h-4.5 text-accent" /> Install EnergyFlow App
            </span>
            <span className="text-[10px] text-gray-400 group-hover:text-white transition-colors uppercase font-bold tracking-wider">
              Add to Home Screen
            </span>
          </button>
        )}

        {/* Notifications Setting */}
        {isSupported ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-white">
                  Bedtime Reminders
                </span>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Get notified 30 minutes before your target bedtime.
                </p>
              </div>

              <button
                onClick={toggleNotifications}
                disabled={isLoading}
                className={`p-2 rounded-lg border transition-all ${
                  notificationsEnabled
                    ? "bg-accent/10 border-accent/30 text-accent hover:bg-accent/20"
                    : "bg-white/5 border-white/15 text-gray-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {isLoading ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                ) : notificationsEnabled ? (
                  <Bell className="w-4.5 h-4.5" />
                ) : (
                  <BellOff className="w-4.5 h-4.5" />
                )}
              </button>
            </div>

            {/* Test Notification Button */}
            {notificationsEnabled && (
              <button
                onClick={triggerTestNotification}
                disabled={isLoading}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Send Test Notification
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/20 text-[10px] text-yellow-500 leading-relaxed">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Push notifications are not supported on this browser. For iOS/macOS Safari, ensure the app is installed to the Home Screen first.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
