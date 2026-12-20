import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function POST(request) {
  return proxyBackendRequest(request, "/api/admin/riders/bulk-notifications");
}

export async function GET() {
  return methodNotAllowed(["POST"]);
}

export async function PATCH() {
  return methodNotAllowed(["POST"]);
}
