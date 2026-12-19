import { cookies } from "next/headers";
import { requireRole } from "@/lib/accessControl";

const STAFF_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/admin/staff";
const ADMIN_ROLES = new Set([
  "operations",
  "customer_support",
  "finance",
  "super_admin",
]);
const STAFF_STATUSES = new Set(["active", "inactive"]);

export async function PATCH(request, { params }) {
  const access = await requireRole("admin");
  if (!access.authorized) return access.response;

  const { staffId } = await params;
  if (typeof staffId !== "string" || !staffId.trim()) {
    return Response.json(
      { success: false, message: "A valid staff ID is required." },
      { status: 400 }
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

  const update = {};
  if (payload?.role !== undefined) {
    if (typeof payload.role !== "string" || !ADMIN_ROLES.has(payload.role)) {
      return Response.json(
        { success: false, message: "Choose a valid staff role." },
        { status: 400 }
      );
    }
    update.role = payload.role;
  }
  if (payload?.status !== undefined) {
    if (typeof payload.status !== "string" || !STAFF_STATUSES.has(payload.status)) {
      return Response.json(
        { success: false, message: "Choose a valid staff status." },
        { status: 400 }
      );
    }
    update.status = payload.status;
  }
  if (!Object.keys(update).length) {
    return Response.json(
      { success: false, message: "Choose a role or a status to change." },
      { status: 400 }
    );
  }

  const accessToken = (await cookies()).get("ah_access_token")?.value;
  if (!accessToken) {
    return Response.json(
      { success: false, message: "Sign in with an admin account to update staff." },
      { status: 401 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(`${STAFF_ENDPOINT}/${encodeURIComponent(staffId)}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(update),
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
