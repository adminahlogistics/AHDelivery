import { notFound, proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request, context) {
  const { riderId } = await context.params;
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(riderId)) return notFound();
  return proxyBackendRequest(
    request,
    `/api/admin/riders/${encodeURIComponent(riderId)}/proof-of-address`
  );
}
