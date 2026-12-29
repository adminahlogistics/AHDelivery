import { proxyPublicBackendRequest } from "@/lib/backendProxy";

export const runtime = "nodejs";

export async function GET(request) {
  return proxyPublicBackendRequest(request, "/api/delivery-bookings/payment");
}
