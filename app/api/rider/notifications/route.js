import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request) {
  return proxyBackendRequest(request, "/api/rider/notifications");
}

export async function POST() {
  return methodNotAllowed(["GET"]);
}

export async function PATCH() {
  return methodNotAllowed(["GET"]);
}
