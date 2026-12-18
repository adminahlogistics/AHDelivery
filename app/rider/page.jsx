import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/accessControl";
import RiderDashboardContent from "./RiderDashboard";

export default async function RiderPortalPage() {
  const access = await requireRole("rider");
  if (!access.authorized) redirect("/login");

  const profileCookie = (await cookies()).get("ah_user_profile")?.value;
  let user;
  try {
    user = profileCookie ? JSON.parse(profileCookie) : null;
  } catch {
    redirect("/login");
  }

  if (
    !user ||
    typeof user.name !== "string" ||
    typeof user.email !== "string" ||
    typeof user.role !== "string" ||
    user.role.trim().toLowerCase() !== "rider"
  ) {
    redirect("/login");
  }

  return <RiderDashboardContent user={user} />;
}
