import {
  methodNotAllowed,
  proxyBackendRequest,
} from "@/lib/backendProxy";

async function handle(request, context) {
  const { riderId } = await context.params;
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(riderId)) {
    return Response.json(
      { success: false, message: "A valid rider profile is required." },
      { status: 400 }
    );
  }
  return proxyBackendRequest(
    request,
    `/api/admin/riders/${encodeURIComponent(riderId)}`
  );
}

export async function GET(request, context) {
  return handle(request, context);
}

export async function PATCH(request, context) {
  return handle(request, context);
}

export async function POST() {
  return methodNotAllowed(["GET", "PATCH"]);
}

export async function PUT() {
  return methodNotAllowed(["GET", "PATCH"]);
}

export async function DELETE() {
  return methodNotAllowed(["GET", "PATCH"]);
}
