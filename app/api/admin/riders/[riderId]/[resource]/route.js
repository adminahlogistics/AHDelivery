import {
  methodNotAllowed,
  notFound,
  proxyBackendRequest,
} from "@/lib/backendProxy";

const methods = {
  account: ["PUT"],
  zone: ["PUT"],
  deliveries: ["GET"],
  performance: ["GET"],
  statistics: ["GET"],
  ratings: ["GET"],
  reviews: ["GET"],
  notifications: ["POST"],
  messages: ["POST"],
  "document-reminder": ["POST"],
};

async function handle(request, context) {
  const { riderId, resource } = await context.params;
  if (
    !/^[A-Za-z0-9_-]{1,100}$/.test(riderId) ||
    !methods[resource]?.includes(request.method)
  ) {
    return notFound();
  }
  return proxyBackendRequest(
    request,
    `/api/admin/riders/${encodeURIComponent(riderId)}/${encodeURIComponent(resource)}`
  );
}

export async function GET(request, context) {
  return handle(request, context);
}

export async function POST(request, context) {
  return handle(request, context);
}

export async function PUT(request, context) {
  return handle(request, context);
}

export async function PATCH() {
  return methodNotAllowed(["GET", "POST", "PUT"]);
}
