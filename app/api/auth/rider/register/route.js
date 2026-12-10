import { NextResponse } from "next/server";

const REGISTER_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/auth/rider/register";

export async function POST(request) {
  let payload;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const { name, email, phone, password } = payload ?? {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return Response.json(
      { message: "Name, email, phone, and password are required." },
      { status: 400 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(REGISTER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { message: "The rider registration service could not be reached. Please try again." },
      { status: 502 }
    );
  }

  const responseText = await upstream.text();
  let result;
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    result = {
      message: responseText || "The registration service returned an invalid response.",
    };
  }

  const { accessToken, refreshToken, ...publicResult } =
    result && typeof result === "object" && !Array.isArray(result) ? result : {};

  if (!upstream.ok || result?.success !== true) {
    return NextResponse.json(publicResult, { status: upstream.status });
  }

  if (typeof accessToken !== "string" || !accessToken) {
    return Response.json(
      {
        success: false,
        message: "Your application was received, but we couldn't start email verification. Please contact support.",
      },
      { status: 502 }
    );
  }

  const response = NextResponse.json(publicResult, { status: upstream.status });
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
  response.cookies.set("ah_rider_access_token", accessToken, cookieOptions);

  if (typeof refreshToken === "string" && refreshToken) {
    response.cookies.set("ah_rider_refresh_token", refreshToken, cookieOptions);
  }

  return response;
}
