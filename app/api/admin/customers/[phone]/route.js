import { methodNotAllowed, proxyBackendRequest } from "@/lib/backendProxy";

async function handle(request, context) {
  const { phone } = await context.params;
  if (!phone || phone.length > 40) {
    return Response.json(
      { success: false, message: "A valid customer identifier is required." },
      { status: 400 }
    );
  }
  return proxyBackendRequest(
    request,
    `/api/admin/customers/${encodeURIComponent(phone)}`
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
