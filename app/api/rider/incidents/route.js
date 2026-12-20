import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request) {
  return proxyBackendRequest(request, "/api/rider/incidents");
}

export async function POST(request) {
  return proxyBackendRequest(request, "/api/rider/incidents");
}

export async function PATCH() {
  return methodNotAllowed(["GET", "POST"]);
}

export async function PUT() {
  return methodNotAllowed(["GET", "POST"]);
}
