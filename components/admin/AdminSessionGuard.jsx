"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_EVENTS = ["keydown", "mousemove", "pointerdown", "scroll", "touchstart"];

export default function AdminSessionGuard({ children }) {
  const router = useRouter();

  useEffect(() => {
    let timer;
    let isLoggingOut = false;
    let lastActivity = Date.now();

    const logOut = async () => {
      if (isLoggingOut) return;
      isLoggingOut = true;

      try {
        const response = await fetch("/api/auth/session", {
          method: "POST",
          cache: "no-store",
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.success !== true) {
          console.error("Could not clear the session after inactivity:", result);
        }
      } catch (error) {
        console.error("Could not clear the session after inactivity:", error);
      } finally {
        router.replace("/login?expired=1");
      }
    };

    const scheduleLogout = () => {
      window.clearTimeout(timer);
      const remaining = IDLE_TIMEOUT_MS - (Date.now() - lastActivity);
      timer = window.setTimeout(
        () => {
          if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
            logOut();
          } else {
            scheduleLogout();
          }
        },
        Math.max(remaining, 0)
      );
    };

    const recordActivity = () => {
      if (isLoggingOut) return;
      lastActivity = Date.now();
      scheduleLogout();
    };

    const checkActivityAfterVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
        logOut();
      } else {
        scheduleLogout();
      }
    };

    ACTIVITY_EVENTS.forEach((eventName) =>
      window.addEventListener(eventName, recordActivity, { passive: true })
    );
    document.addEventListener("visibilitychange", checkActivityAfterVisibilityChange);
    scheduleLogout();

    return () => {
      window.clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((eventName) =>
        window.removeEventListener(eventName, recordActivity)
      );
      document.removeEventListener(
        "visibilitychange",
        checkActivityAfterVisibilityChange
      );
    };
  }, [router]);

  return children;
}
