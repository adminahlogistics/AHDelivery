import { proxyPublicBackendRequest } from "@/lib/backendProxy";

export const runtime = "nodejs";

export async function POST(request) {
  return proxyPublicBackendRequest(request, "/api/delivery-bookings/payment/verify");
}
