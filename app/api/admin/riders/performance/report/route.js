import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request) {
  return proxyBackendRequest(request, "/api/admin/riders/performance/report");
}

export async function POST() {
  return methodNotAllowed(["GET"]);
}
