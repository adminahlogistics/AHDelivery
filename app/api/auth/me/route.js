import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ME_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/auth/me";

export async function GET() {
  const cookieStore = await cookies();
  const accessToken =
    cookieStore.get("ah_access_token")?.value ||
    cookieStore.get("ah_rider_access_token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { success: false, message: "Sign in to continue." },
      { status: 401 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(ME_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the account service:", error);
    return NextResponse.json(
      { success: false, message: "The account service could not be reached." },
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
    const contentType = upstream.headers.get("content-type");
    return new Response(responseBody || null, {
      status: upstream.status,
      headers: contentType ? { "Content-Type": contentType } : undefined,
    });
  }

  if (
    !result.user ||
    typeof result.user !== "object" ||
    Array.isArray(result.user) ||
    typeof result.user.id !== "string" ||
    typeof result.user.email !== "string" ||
    typeof result.user.name !== "string"
  ) {
    return NextResponse.json(
      { success: false, message: "The account service returned an invalid profile." },
      { status: 502 }
    );
  }

  const profile = {
    ...result.user,
    id: result.user.id,
    email: result.user.email,
    name: result.user.name,
  };
  const response = NextResponse.json({ success: true, user: profile });
  response.cookies.set("ah_user_profile", JSON.stringify(profile), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return response;
}
