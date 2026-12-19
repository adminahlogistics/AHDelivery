const FORGOT_PASSWORD_ENDPOINT =
  "https://ahlogisticsbe.onrender.com/api/auth/forgot-password";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const email =
    typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  let upstream;
  try {
    upstream = await fetch(FORGOT_PASSWORD_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach the password recovery service:", error);
    return Response.json(
      { message: "The password recovery service could not be reached." },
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
