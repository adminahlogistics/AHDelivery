"use client";

import { useEffect, useState } from "react";
import Loading from "@/components/Loading";
import {
  SESSION_ENDED_EVENT,
  checkSession,
  endSession,
  sessionFetch,
} from "@/lib/session";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_REPORT_MS = 60 * 1000;
const TICK_MS = 5 * 1000;
const LAST_ACTIVITY_KEY = "ah_last_activity";
const ACTIVITY_EVENTS = ["keydown", "mousemove", "pointerdown", "scroll", "touchstart"];

// Wraps every signed-in page: shows it only while the session is alive, and
// signs the person out after 15 minutes without activity in any tab.
export default function SessionGuard({ children }) {
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    let isWatching = false;
    let lastActivity = Date.now();
    let lastReport = 0;

    const getLastActivity = () => {
      try {
        const shared = Number(window.localStorage.getItem(LAST_ACTIVITY_KEY));
        // Ignore a time in the future, left by a clock that has since changed.
        return shared <= Date.now() ? Math.max(lastActivity, shared) : lastActivity;
      } catch {
        return lastActivity;
      }
    };

    const shareActivity = () => {
      try {
        window.localStorage.setItem(LAST_ACTIVITY_KEY, String(getLastActivity()));
      } catch {
        // Storage can be blocked; this tab still keeps its own timer.
      }
    };

    const isIdle = () => Date.now() - getLastActivity() >= IDLE_TIMEOUT_MS;

    // The backend keeps its own 15-minute timer, which only this call restarts.
    const reportActivity = () => {
      if (lastActivity <= lastReport || Date.now() - lastReport < ACTIVITY_REPORT_MS) {
        return;
      }
      lastReport = Date.now();
      sessionFetch("/api/auth/activity", { method: "POST" }).catch(() => {});
    };

    const checkIdle = () => {
      if (!isWatching) return;
      if (isIdle()) {
        endSession();
        return;
      }
      shareActivity();
      reportActivity();
    };

    const recordActivity = () => {
      if (!isWatching) return;
      // Coming back after the limit must not revive the session.
      if (isIdle()) {
        endSession();
        return;
      }
      lastActivity = Date.now();
      reportActivity();
    };

    const verify = async () => {
      const session = await checkSession();
      if (!active) return;
      if (session.status === "signed_out") {
        endSession({ expired: session.expired });
        return;
      }
      if (!isWatching) {
        lastActivity = Date.now();
        isWatching = true;
        setIsAllowed(true);
        reportActivity();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      checkIdle();
      if (isWatching) verify();
    };
    // Back/forward can restore a page that was left after signing out.
    const handlePageShow = (event) => {
      if (event.persisted) window.location.reload();
    };
    const handleEnded = () => {
      isWatching = false;
      setIsAllowed(false);
    };

    verify();
    const interval = window.setInterval(checkIdle, TICK_MS);
    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, recordActivity, { passive: true })
    );
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener(SESSION_ENDED_EVENT, handleEnded);

    return () => {
      active = false;
      window.clearInterval(interval);
      ACTIVITY_EVENTS.forEach((name) =>
        window.removeEventListener(name, recordActivity)
      );
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener(SESSION_ENDED_EVENT, handleEnded);
    };
  }, []);

  return isAllowed ? children : <Loading />;
}
