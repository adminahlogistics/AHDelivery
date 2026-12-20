import {
  methodNotAllowed,
  notFound,
  proxyBackendRequest,
} from "@/lib/backendProxy";

export async function POST(request, context) {
  const { deliveryId, action } = await context.params;
  if (
    !/^[A-Za-z0-9_-]{1,100}$/.test(deliveryId) ||
    !["assign", "reassign"].includes(action)
  ) {
    return notFound();
  }

  return proxyBackendRequest(
    request,
    `/api/admin/deliveries/${encodeURIComponent(deliveryId)}/${action}`
  );
}

export async function GET() {
  return methodNotAllowed(["POST"]);
}

export async function PATCH() {
  return methodNotAllowed(["POST"]);
}

export async function PUT() {
  return methodNotAllowed(["POST"]);
}

export async function DELETE() {
  return methodNotAllowed(["POST"]);
}
