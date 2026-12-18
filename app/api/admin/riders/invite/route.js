import { cookies } from "next/headers";
import { requireRole } from "@/lib/accessControl";

const INVITE_ENDPOINT =
  "https://ahlogisticsbe.onrender.com/api/admin/riders/invite";

export async function POST(request) {
  const access = await requireRole("admin");
  if (!access.authorized) return access.response;

  const accessToken = (await cookies()).get("ah_access_token")?.value;
  if (!accessToken) {
    return Response.json(
      { success: false, message: "Sign in with an admin account to invite a rider." },
      { status: 401 }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const email =
    typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { success: false, message: "Enter a valid email address." },
      { status: 400 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(INVITE_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the rider invitation service:", error);
    return Response.json(
      { success: false, message: "The rider invitation service could not be reached." },
      { status: 502 }
    );
  }

  const responseBody = await upstream.text();
  if (!responseBody) {
    return new Response(null, { status: upstream.status });
  }

  const contentType = upstream.headers.get("content-type");
  return new Response(responseBody, {
    status: upstream.status,
    headers: contentType ? { "Content-Type": contentType } : undefined,
  });
}
