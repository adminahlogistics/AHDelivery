// Browser-side session handling shared by every signed-in area.
export const SESSION_ENDED_EVENT = "ah-session-ended";

let pendingCheck = null;
let hasEnded = false;

async function requestSession() {
  try {
    const response = await fetch("/api/auth/session", { cache: "no-store" });
    const result = await response.json();
    if (response.ok && result.authenticated) {
      return { status: "signed_in", user: result.user };
    }
    if (response.ok || response.status === 401) {
      return { status: "signed_out", expired: response.status === 401 };
    }
    return { status: "unknown", message: result.message };
  } catch {
    return { status: "unknown" };
  }
}

const withSessionLock = (task) =>
  navigator.locks ? navigator.locks.request("ah-session", task) : task();

// Renewing a session swaps its refresh token, and the backend ends the session
// if an old one is reused. So only one check runs at a time, across all tabs.
export function checkSession() {
  if (!pendingCheck) {
    pendingCheck = withSessionLock(requestSession).finally(() => {
      pendingCheck = null;
    });
  }
  return pendingCheck;
}

// Signs the person out and replaces the page, so Back cannot bring it back.
export async function endSession({ expired = true } = {}) {
  if (hasEnded) return;
  hasEnded = true;
  window.dispatchEvent(new Event(SESSION_ENDED_EVENT));

  // Waits for any running check, which could otherwise sign the person back in.
  await withSessionLock(() =>
    fetch("/api/auth/session", { method: "POST" })
  ).catch((error) => console.error("Could not clear the session:", error));
  const params = new URLSearchParams({ next: window.location.pathname });
  if (expired) params.set("expired", "1");
  window.location.replace(`/login?${params}`);
}

// fetch() for signed-in pages: renews the session when it can, and otherwise
// signs the person out instead of leaving an error on the page.
export async function sessionFetch(url, options) {
  const response = await fetch(url, options);
  if (response.status !== 401) return response;

  const session = await checkSession();
  if (session.status === "signed_in") return fetch(url, options);
  if (session.status === "signed_out") {
    endSession({ expired: true });
    // The page is being replaced, so callers have nothing left to show.
    return new Promise(() => {});
  }
  return response;
}
