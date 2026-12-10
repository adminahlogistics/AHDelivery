const REGISTER_ENDPOINT = "https://ahlogisticsbe.onrender.com/api/auth/register";

export async function POST(request) {
  let payload;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const { name, email, password, confirmPassword } = payload ?? {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password ||
    typeof confirmPassword !== "string" ||
    !confirmPassword
  ) {
    return Response.json(
      { message: "Name, email, password, and password confirmation are required." },
      { status: 400 }
    );
  }

  if (password !== confirmPassword) {
    return Response.json({ message: "Passwords do not match." }, { status: 400 });
  }

  let upstream;
  try {
    upstream = await fetch(REGISTER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
      }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { message: "The registration service could not be reached. Please try again." },
      { status: 502 }
    );
  }

  const responseText = await upstream.text();
  let responseBody;
  try {
    responseBody = responseText ? JSON.parse(responseText) : {};
  } catch {
    responseBody = {
      message: responseText || "The registration service returned an invalid response.",
    };
  }

  return Response.json(responseBody, { status: upstream.status });
}
