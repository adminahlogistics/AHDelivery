import { cookies } from "next/headers";

const INVITE_ENDPOINT =
  "https://ahlogisticsbe.onrender.com/api/admin/staff/invite";
const ADMIN_ROLES = new Set([
  "operations",
  "customer_support",
  "finance",
  "super_admin",
]);

export async function POST(request) {
  const accessToken = (await cookies()).get("ah_access_token")?.value;
  if (!accessToken) {
    return Response.json(
      { message: "Sign in with an admin account to send an invitation." },
      { status: 401 }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const { name, email, role } = payload ?? {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof role !== "string" ||
    !ADMIN_ROLES.has(role)
  ) {
    return Response.json(
      { message: "Name, email, and a valid admin role are required." },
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
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the admin invitation service:", error);
    return Response.json(
      { message: "The admin invitation service could not be reached." },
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
