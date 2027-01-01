import { NextResponse } from "next/server";
import { BACKEND_URL } from "@/lib/backendProxy";

const LOGIN_ENDPOINT = `${BACKEND_URL}/api/auth/login`;

export async function POST(request) {
  let payload;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const { email, password } = payload ?? {};
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return Response.json({ message: "Email and password are required." }, { status: 400 });
  }

  let upstream;
  try {
    upstream = await fetch(LOGIN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { message: "The login service could not be reached. Please try again." },
      { status: 502 }
    );
  }

  const responseText = await upstream.text();
  let result;
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    result = {
      message: responseText || "The login service returned an invalid response.",
    };
  }

  const { accessToken, refreshToken, user, ...publicResult } =
    result && typeof result === "object" && !Array.isArray(result) ? result : {};

  if (!upstream.ok || result?.success !== true) {
    return Response.json(publicResult, { status: upstream.status });
  }

  if (
    typeof accessToken !== "string" ||
    !accessToken ||
    !user ||
    typeof user !== "object" ||
    Array.isArray(user) ||
    typeof user.id !== "string" ||
    typeof user.email !== "string" ||
    typeof user.name !== "string"
  ) {
    return Response.json(
      { message: "The login service returned an incomplete account profile." },
      { status: 502 }
    );
  }

  const profile = {
    id: user.id,
    email: user.email,
    name: user.name,
    ...(typeof user.role === "string" ? { role: user.role } : {}),
  };
  const response = NextResponse.json({ success: true, user: profile });
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };

  response.cookies.set("ah_access_token", accessToken, cookieOptions);
  if (typeof refreshToken === "string" && refreshToken) {
    response.cookies.set("ah_refresh_token", refreshToken, cookieOptions);
  } else {
    response.cookies.set("ah_refresh_token", "", { ...cookieOptions, maxAge: 0 });
  }
  response.cookies.set("ah_user_profile", JSON.stringify(profile), cookieOptions);

  return response;
}
