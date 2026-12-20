import {
  methodNotAllowed,
  notFound,
  proxyBackendRequest,
} from "@/lib/backendProxy";

export async function PUT(request, context) {
  const { documentType } = await context.params;
  if (!/^[A-Za-z][A-Za-z0-9-]{0,40}$/.test(documentType)) {
    return notFound();
  }
  return proxyBackendRequest(
    request,
    `/api/rider/profile/documents/${encodeURIComponent(documentType)}`
  );
}

export async function GET() {
  return methodNotAllowed(["PUT"]);
}

export async function POST() {
  return methodNotAllowed(["PUT"]);
}

export async function PATCH() {
  return methodNotAllowed(["PUT"]);
}

export async function DELETE() {
  return methodNotAllowed(["PUT"]);
}
