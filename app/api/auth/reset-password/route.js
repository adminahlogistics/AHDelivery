import { NextResponse } from "next/server";

const RESET_PASSWORD_ENDPOINT =
  "https://ahlogisticsbe.onrender.com/api/auth/reset-password";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const { email, code, password } = payload ?? {};
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    typeof code !== "string" ||
    !/^\d{6}$/.test(code.trim()) ||
    typeof password !== "string" ||
    password.length < 10
  ) {
    return Response.json(
      { message: "A valid email, six-digit code, and password of at least 10 characters are required." },
      { status: 400 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(RESET_PASSWORD_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: normalizedEmail,
        code: code.trim(),
        password,
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the password reset service:", error);
    return Response.json(
      { message: "The password reset service could not be reached." },
      { status: 502 }
    );
  }

  const responseBody = await upstream.text();
  if (!responseBody) {
    return new Response(null, { status: upstream.status });
  }

  let result;
  try {
    result = JSON.parse(responseBody);
  } catch {
    result = null;
  }

  if (upstream.ok && result?.success === true) {
    const response = NextResponse.json(result, { status: upstream.status });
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
      "ah_user_profile",
      "ah_rider_access_token",
      "ah_rider_refresh_token",
    ]) {
      response.cookies.set(cookieName, "", cookieOptions);
    }

    return response;
  }

  const contentType = upstream.headers.get("content-type");
  return new Response(responseBody, {
    status: upstream.status,
    headers: contentType ? { "Content-Type": contentType } : undefined,
  });
}
