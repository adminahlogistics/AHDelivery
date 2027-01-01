import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

export async function POST(request) {
  return proxyBackendRequest(request, "/api/auth/activity");
}

export async function GET() {
  return methodNotAllowed(["POST"]);
}
