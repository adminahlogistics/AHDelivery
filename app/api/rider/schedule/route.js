import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request) {
  return proxyBackendRequest(request, "/api/rider/schedule");
}

export async function POST() {
  return methodNotAllowed(["GET"]);
}
