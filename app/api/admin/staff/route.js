import { cookies } from "next/headers";
import { requireRole } from "@/lib/accessControl";

const STAFF_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/admin/staff";

export async function GET() {
  const access = await requireRole("admin");
  if (!access.authorized) return access.response;

  const accessToken = (await cookies()).get("ah_access_token")?.value;
  if (!accessToken) {
    return Response.json(
      { success: false, message: "Sign in with an admin account to view staff." },
      { status: 401 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(STAFF_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the admin staff service:", error);
    return Response.json(
      { success: false, message: "The admin staff service could not be reached." },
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
