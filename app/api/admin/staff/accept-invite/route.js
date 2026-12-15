const ACCEPT_INVITE_ENDPOINT =
  "https://ahlogisticsbe.onrender.com/api/admin/staff/accept-invite";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const { token, password } = payload ?? {};
  if (
    typeof token !== "string" ||
    !token.trim() ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return Response.json(
      { message: "A valid invitation token and password of at least 8 characters are required." },
      { status: 400 }
    );
  }

  let upstream;
  try {
    upstream = await fetch(ACCEPT_INVITE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.trim(), password }),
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
