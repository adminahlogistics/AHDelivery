import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_ROLES = new Set([
  "admin",
  "administrator",
  "operations",
  "customer support",
  "finance",
  "super admin",
]);

function normalizeRole(role) {
  return typeof role === "string"
    ? role.trim().toLowerCase().replace(/[_-]+/g, " ")
    : "";
}

export function isDevelopmentDemoMode() {
  return process.env.NODE_ENV === "development";
}

export async function requireRole(role) {
  if (isDevelopmentDemoMode()) {
    return { authorized: true, role };
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("ah_access_token")?.value;
  const profileCookie = cookieStore.get("ah_user_profile")?.value;

  if (!accessToken || !profileCookie) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, message: "Sign in to access this resource." },
        { status: 401 }
      ),
    };
  }

  let user;
  try {
    user = JSON.parse(profileCookie);
  } catch {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, message: "Your session is invalid. Please sign in again." },
        { status: 401 }
      ),
    };
  }

  const userRole = normalizeRole(user?.role);
  if (!user || typeof user !== "object" || !userRole) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, message: "Your session is invalid. Please sign in again." },
        { status: 401 }
      ),
    };
  }

  const requiredRole = normalizeRole(role);
  const authorized =
    requiredRole === "admin"
      ? ADMIN_ROLES.has(userRole)
      : userRole === requiredRole;

  if (!authorized) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, message: "You do not have permission to access this resource." },
        { status: 403 }
      ),
    };
  }

  return { authorized: true, role: userRole };
}