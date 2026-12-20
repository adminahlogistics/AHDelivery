import { proxyBackendRequest } from "@/lib/backendProxy";

export async function POST(request) {
  return proxyBackendRequest(
    request,
    "/api/auth/rider/resend-code",
    ["ah_rider_access_token", "ah_access_token"]
  );
}
