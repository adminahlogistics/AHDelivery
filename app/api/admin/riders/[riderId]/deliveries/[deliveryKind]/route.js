import {
  methodNotAllowed,
  notFound,
  proxyBackendRequest,
} from "@/lib/backendProxy";

export async function GET(request, context) {
  const { riderId, deliveryKind } = await context.params;
  if (
    !/^[A-Za-z0-9_-]{1,100}$/.test(riderId) ||
    !["active", "completed"].includes(deliveryKind)
  ) {
    return notFound();
  }
  return proxyBackendRequest(
    request,
    `/api/admin/riders/${encodeURIComponent(riderId)}/deliveries/${deliveryKind}`
  );
}

export async function POST() {
  return methodNotAllowed(["GET"]);
}
