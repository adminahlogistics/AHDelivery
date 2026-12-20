import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function PATCH(request) {
  return proxyBackendRequest(request, "/api/rider/availability");
}

export async function GET() {
  return methodNotAllowed(["PATCH"]);
}

export async function POST() {
  return methodNotAllowed(["PATCH"]);
}
