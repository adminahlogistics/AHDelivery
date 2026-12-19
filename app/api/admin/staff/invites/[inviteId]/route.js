import { cookies } from "next/headers";
import { requireRole } from "@/lib/accessControl";

const STAFF_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/admin/staff/invites";

export async function DELETE(_request, { params }) {
  const access = await requireRole("admin");
  if (!access.authorized) return access.response;

  const { inviteId } = await params;
  if (typeof inviteId !== "string" || !inviteId.trim()) {
    return Response.json(
      { success: false, message: "A valid invitation ID is required." },
      { status: 400 }
    );
  }

  const accessToken = (await cookies()).get("ah_access_token")?.value;
  if (!accessToken) {
    return Response.json(
      { success: false, message: "Sign in with an admin account to cancel invitations." },
      { status: 401 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(`${STAFF_ENDPOINT}/${encodeURIComponent(inviteId)}`, {
      method: "DELETE",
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
