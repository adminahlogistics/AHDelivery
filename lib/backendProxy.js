import { cookies } from "next/headers";

export const BACKEND_URL = (
  process.env.AH_BACKEND_URL || "https://ahlogisticsbe.onrender.com"
).replace(/\/+$/, "");

export async function proxyBackendRequest(
  request,
  endpoint,
  cookieNames = ["ah_access_token", "ah_rider_access_token"]
) {
  const cookieStore = await cookies();
  const accessToken = cookieNames
    .map((name) => cookieStore.get(name)?.value)
    .find(Boolean);

  if (!accessToken) {
    return Response.json(
      { success: false, message: "Sign in to access this resource." },
      { status: 401 }
    );
  }

  return forwardToBackend(request, endpoint, accessToken);
}

// For backend endpoints that guests can use, such as checkout.
export function proxyPublicBackendRequest(request, endpoint) {
  return forwardToBackend(request, endpoint);
}

async function forwardToBackend(request, endpoint, accessToken) {
  const headers = new Headers({
    Accept: request.headers.get("accept") || "application/json",
  });
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  let body;

  if (!["GET", "HEAD"].includes(request.method)) {
    const contentType = request.headers.get("content-type") || "";
    try {
      if (contentType.toLowerCase().includes("multipart/form-data")) {
        body = await request.formData();
      } else {
        body = await request.text();
        if (contentType) headers.set("Content-Type", contentType);
      }
    } catch (error) {
      console.error(`Could not read request body for ${endpoint}:`, error);
      return Response.json(
        { success: false, message: "The request body could not be read." },
        { status: 400 }
      );
    }
  }

  const requestUrl = new URL(request.url);
  const targetUrl = `${BACKEND_URL}${endpoint}${requestUrl.search}`;

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
    const responseHeaders = new Headers();
    for (const name of ["content-type", "content-disposition", "cache-control"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    const bodylessStatus = [204, 205, 304].includes(upstream.status);
    return new Response(bodylessStatus ? null : upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error(`Could not reach backend endpoint ${endpoint}:`, error);
    return Response.json(
      { success: false, message: "The service could not be reached. Please try again." },
      { status: 502 }
    );
  }
}

export function methodNotAllowed(allowedMethods) {
  return Response.json(
    {
      success: false,
      message: `This endpoint does not support this method. Allowed methods: ${allowedMethods.join(", ")}.`,
    },
    {
      status: 405,
      headers: { Allow: allowedMethods.join(", ") },
    }
  );
}

export function notFound() {
  return Response.json(
    { success: false, message: "The requested API endpoint is not available." },
    { status: 404 }
  );
}
