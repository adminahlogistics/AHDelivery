import { proxyBackendRequest } from "@/lib/backendProxy";

export const runtime = "nodejs";

// Every rider in one unpaged list, for the assign dropdown.
export async function GET(request) {
  return proxyBackendRequest(request, "/api/delivery-bookings/riders");
}
