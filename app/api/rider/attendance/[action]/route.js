import { methodNotAllowed, notFound, proxyBackendRequest } from "@/lib/backendProxy";

export async function POST(request, context) {
  const { action } = await context.params;
  if (!["check-in", "check-out"].includes(action)) return notFound();
  return proxyBackendRequest(request, `/api/rider/attendance/${action}`);
}

export async function GET() {
  return methodNotAllowed(["POST"]);
}

export async function PATCH() {
  return methodNotAllowed(["POST"]);
}
