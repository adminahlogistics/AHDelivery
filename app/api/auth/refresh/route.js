import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const REFRESH_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/auth/refresh";

export async function POST() {
  const cookieStore = await cookies();
  const usesRiderCookies = Boolean(
    (cookieStore.get("ah_rider_access_token")?.value ||
      cookieStore.get("ah_rider_refresh_token")?.value) &&
      !(cookieStore.get("ah_access_token")?.value ||
        cookieStore.get("ah_refresh_token")?.value)
  );
  const refreshCookieName = usesRiderCookies
    ? "ah_rider_refresh_token"
    : "ah_refresh_token";
  const accessCookieName = usesRiderCookies
    ? "ah_rider_access_token"
    : "ah_access_token";
  const refreshToken = cookieStore.get(refreshCookieName)?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { success: false, message: "Your session has expired. Please sign in again." },
      { status: 401 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(REFRESH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the session refresh service:", error);
    return NextResponse.json(
      { success: false, message: "The session service could not be reached." },
      { status: 502 }
    );
  }

  const responseBody = await upstream.text();
  let result;
  try {
    result = responseBody ? JSON.parse(responseBody) : {};
  } catch {
    result = null;
  }

  if (!upstream.ok || result?.success !== true) {
    const response = NextResponse.json(
      result && typeof result === "object"
        ? result
        : { success: false, message: "The session service returned an invalid response." },
      { status: upstream.status }
    );
    if (upstream.status === 401) {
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
    typeof result.user.id !== "string" ||
    typeof result.user.email !== "string" ||
    typeof result.user.name !== "string"
  ) {
    return NextResponse.json(
      { success: false, message: "The session service returned an incomplete account." },
      { status: 502 }
    );
  }

  const profile = result.user;
  const response = NextResponse.json({ success: true, user: profile });
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
  response.cookies.set(accessCookieName, result.accessToken, cookieOptions);
  response.cookies.set(refreshCookieName, result.refreshToken, cookieOptions);
  response.cookies.set("ah_user_profile", JSON.stringify(profile), cookieOptions);
  return response;
}
