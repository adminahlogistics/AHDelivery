import {
  methodNotAllowed,
  notFound,
  proxyBackendRequest,
} from "@/lib/backendProxy";

async function handle(request, context) {
  const { riderId, documentType } = await context.params;
  if (
    !/^[A-Za-z0-9_-]{1,100}$/.test(riderId) ||
    ![
      "proof-of-address",
      "nin-slip",
      "governmentId",
      "driversLicence",
      "vehicleRegistration",
      "insurance",
    ].includes(documentType)
  ) {
    return notFound();
  }
  return proxyBackendRequest(
    request,
    `/api/admin/riders/${encodeURIComponent(riderId)}/documents/${encodeURIComponent(documentType)}`
  );
}

export async function GET(request, context) {
  return handle(request, context);
}

export async function PUT(request, context) {
  return handle(request, context);
}

export async function POST() {
  return methodNotAllowed(["GET", "PUT"]);
}

export async function PATCH() {
  return methodNotAllowed(["GET", "PUT"]);
}

export async function DELETE() {
  return methodNotAllowed(["GET", "PUT"]);
}
