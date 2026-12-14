import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("ah_access_token")?.value;
  const profileCookie = cookieStore.get("ah_user_profile")?.value;

  if (!accessToken || !profileCookie) {
    return NextResponse.json({ authenticated: false });
  }

  let user;
  try {
    user = JSON.parse(profileCookie);
  } catch {
    return NextResponse.json(
      { authenticated: false, message: "The saved account profile is invalid." },
      { status: 401 }
    );
  }

  if (
    !user ||
    typeof user !== "object" ||
    typeof user.name !== "string" ||
    typeof user.email !== "string"
  ) {
    return NextResponse.json(
      { authenticated: false, message: "The saved account profile is invalid." },
      { status: 401 }
    );
  }

  return NextResponse.json({ authenticated: true, user });
}

export async function POST() {
  const response = NextResponse.json({ success: true });
  const cookieOptions = { httpOnly: true, path: "/" };

  response.cookies.set("ah_access_token", "", { ...cookieOptions, maxAge: 0 });
  response.cookies.set("ah_refresh_token", "", { ...cookieOptions, maxAge: 0 });
  response.cookies.set("ah_user_profile", "", { ...cookieOptions, maxAge: 0 });

  return response;
}
