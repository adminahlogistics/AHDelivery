import { NextResponse } from "next/server";

const VERIFY_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/auth/verify-email";

export async function POST(request) {
  let payload;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const { email, code } = payload ?? {};
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof code !== "string" ||
    !code.trim()
  ) {
    return Response.json({ message: "Email and verification code are required." }, { status: 400 });
  }

  let upstream;
  try {
    upstream = await fetch(VERIFY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { message: "The verification service could not be reached. Please try again." },
      { status: 502 }
    );
  }

  const responseText = await upstream.text();
  let result;
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    result = {
      message: responseText || "The verification service returned an invalid response.",
    };
  }

  const { accessToken, refreshToken, ...publicResult } =
    result && typeof result === "object" && !Array.isArray(result) ? result : {};
  const response = NextResponse.json(publicResult, { status: upstream.status });

  if (upstream.ok && result?.success === true) {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    };

    if (typeof accessToken === "string" && accessToken) {
      response.cookies.set("ah_access_token", accessToken, cookieOptions);
    }
    if (typeof refreshToken === "string" && refreshToken) {
      response.cookies.set("ah_refresh_token", refreshToken, cookieOptions);
    }
  }

  return response;
}
