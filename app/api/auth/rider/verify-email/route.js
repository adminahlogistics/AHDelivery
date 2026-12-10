import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const VERIFY_ENDPOINT =
  "https://ahlogisticsbe.onrender.com/api/auth/rider/verify-email";

export async function POST(request) {
  let payload;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const { code } = payload ?? {};
  if (typeof code !== "string" || !code.trim()) {
    return Response.json({ message: "Verification code is required." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("ah_rider_access_token")?.value;
  if (!accessToken) {
    return Response.json(
      { message: "Your rider verification session has expired. Please register again." },
      { status: 401 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(VERIFY_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ code: code.trim() }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { message: "The rider verification service could not be reached. Please try again." },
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

  const { accessToken: _accessToken, refreshToken: _refreshToken, ...publicResult } =
    result && typeof result === "object" && !Array.isArray(result) ? result : {};

  return NextResponse.json(publicResult, { status: upstream.status });
}
