import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request) {
  return proxyBackendRequest(request, "/api/rider/onboarding");
}

export async function PATCH(request) {
  return proxyBackendRequest(request, "/api/rider/onboarding");
}

export async function POST() {
  return methodNotAllowed(["GET", "PATCH"]);
}

export async function PUT() {
  return methodNotAllowed(["GET", "PATCH"]);
}
