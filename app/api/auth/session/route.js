import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND_URL } from "@/lib/backendProxy";

const ME_ENDPOINT = `${BACKEND_URL}/api/auth/me`;
const REFRESH_ENDPOINT = `${BACKEND_URL}/api/auth/refresh`;

export async function GET() {
  const cookieStore = await cookies();
  const riderSession = Boolean(
    (cookieStore.get("ah_rider_access_token")?.value ||
      cookieStore.get("ah_rider_refresh_token")?.value) &&
      !(cookieStore.get("ah_access_token")?.value ||
        cookieStore.get("ah_refresh_token")?.value)
  );
  const accessCookieName = riderSession
    ? "ah_rider_access_token"
    : "ah_access_token";
  const refreshCookieName = riderSession
    ? "ah_rider_refresh_token"
    : "ah_refresh_token";
  const accessToken = cookieStore.get(accessCookieName)?.value;
  const refreshToken = cookieStore.get(refreshCookieName)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ authenticated: false });
  }

  let result;
  let refreshedTokens;
  try {
    if (accessToken) {
      const meResponse = await fetch(ME_ENDPOINT, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      const meText = await meResponse.text();
      try {
        result = meText ? JSON.parse(meText) : {};
      } catch {
        result = null;
      }

      if (meResponse.ok && result?.success === true) {
        if (
          !result.user ||
          typeof result.user !== "object" ||
          Array.isArray(result.user) ||
          typeof result.user.name !== "string" ||
          typeof result.user.email !== "string"
        ) {
          return NextResponse.json(
            { authenticated: false, message: "The account service returned an invalid profile." },
            { status: 502 }
          );
        }

        const response = NextResponse.json({ authenticated: true, user: result.user });
        response.cookies.set("ah_user_profile", JSON.stringify(result.user), {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });
        return response;
      }

      if (meResponse.status !== 401) {
        return NextResponse.json(
          { authenticated: false, message: result?.message || "Could not check your account." },
          { status: meResponse.status }
        );
      }
    }

    if (!refreshToken) {
      const response = NextResponse.json(
        {
          authenticated: false,
          message:
            result?.message || "Your session has expired. Please sign in again.",
        },
        { status: 401 }
      );
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      };
      response.cookies.set(accessCookieName, "", cookieOptions);
      response.cookies.set(refreshCookieName, "", cookieOptions);
      response.cookies.set("ah_user_profile", "", cookieOptions);
      return response;
    }

    const refreshResponse = await fetch(REFRESH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    const refreshText = await refreshResponse.text();
    try {
      result = refreshText ? JSON.parse(refreshText) : {};
    } catch {
      result = null;
    }

    if (!refreshResponse.ok || result?.success !== true) {
      const response = NextResponse.json(
        {
          authenticated: false,
          message: result?.message || "Your session has expired. Please sign in again.",
        },
        { status: refreshResponse.status }
      );
      if (refreshResponse.status === 401) {
        const cookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 0,
        };
        response.cookies.set(accessCookieName, "", cookieOptions);
        response.cookies.set(refreshCookieName, "", cookieOptions);
        response.cookies.set("ah_user_profile", "", cookieOptions);
      }
      return response;
    }

    if (
      typeof result.accessToken !== "string" ||
      !result.accessToken ||
      typeof result.refreshToken !== "string" ||
      !result.refreshToken ||
      !result.user ||
      typeof result.user !== "object" ||
      Array.isArray(result.user) ||
      typeof result.user.name !== "string" ||
      typeof result.user.email !== "string"
    ) {
      return NextResponse.json(
        { authenticated: false, message: "The session service returned an invalid account." },
        { status: 502 }
      );
    }

    refreshedTokens = {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  } catch (error) {
    console.error("Could not validate the current account:", error);
    return NextResponse.json(
      { authenticated: false, message: "The account service could not be reached." },
      { status: 502 }
    );
  }

  const response = NextResponse.json({ authenticated: true, user: result.user });
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
  response.cookies.set(accessCookieName, refreshedTokens.accessToken, cookieOptions);
  response.cookies.set(refreshCookieName, refreshedTokens.refreshToken, cookieOptions);
  response.cookies.set("ah_user_profile", JSON.stringify(result.user), cookieOptions);
  return response;
}

export async function POST() {
  const response = NextResponse.json({ success: true });
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
  for (const cookieName of [
    "ah_access_token",
    "ah_refresh_token",
    "ah_rider_access_token",
    "ah_rider_refresh_token",
    "ah_user_profile",
  ]) {
    response.cookies.set(cookieName, "", cookieOptions);
  }

  return response;
}
