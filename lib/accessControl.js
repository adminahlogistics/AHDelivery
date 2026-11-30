import { NextResponse } from "next/server";

export function isDevelopmentDemoMode() {
  return process.env.NODE_ENV === "development";
}

export async function requireRole(role) {
  if (isDevelopmentDemoMode()) {
    return { authorized: true, role };
  }

  return {
    authorized: false,
    response: NextResponse.json(
      { success: false, message: "Authentication is not configured." },
      { status: 503 }
    ),
  };
}