import {
  methodNotAllowed,
  notFound,
  proxyBackendRequest,
} from "@/lib/backendProxy";

export async function PATCH(request, context) {
  const { notificationId } = await context.params;
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(notificationId)) return notFound();
  return proxyBackendRequest(
    request,
    `/api/rider/notifications/${encodeURIComponent(notificationId)}/read`
  );
}

export async function GET() {
  return methodNotAllowed(["PATCH"]);
}

export async function POST() {
  return methodNotAllowed(["PATCH"]);
}
