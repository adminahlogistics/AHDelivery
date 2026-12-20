import {
  methodNotAllowed,
  proxyBackendRequest,
} from "@/lib/backendProxy";

export async function GET(request) {
  return proxyBackendRequest(request, "/api/admin/riders");
}

export async function PATCH(request) {
  return proxyBackendRequest(request, "/api/admin/riders");
}

export async function POST() {
  return Response.json(
    {
      success: false,
      message:
        "The backend does not support POST /api/admin/riders. Invite a rider with POST /api/admin/riders/invite instead.",
    },
    { status: 405, headers: { Allow: "GET, PATCH" } }
  );
}

export async function PUT() {
  return methodNotAllowed(["GET", "PATCH"]);
}

export async function DELETE() {
  return methodNotAllowed(["GET", "PATCH"]);
}
