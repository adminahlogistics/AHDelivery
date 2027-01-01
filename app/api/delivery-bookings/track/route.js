import { methodNotAllowed, proxyPublicBackendRequest } from "@/lib/backendProxy";

export async function POST(request) {
  return proxyPublicBackendRequest(request, "/api/delivery-bookings/track");
}

export async function GET() {
  return methodNotAllowed(["POST"]);
}
