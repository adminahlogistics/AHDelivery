import { cookies } from "next/headers";

export async function getCustomerSession() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("ah_access_token")?.value;
  const profileCookie = cookieStore.get("ah_user_profile")?.value;

  if (!accessToken || !profileCookie) return null;

  try {
    const user = JSON.parse(profileCookie);
    if (
      user &&
      typeof user === "object" &&
      !Array.isArray(user) &&
      user.role === "customer" &&
      typeof user.id === "string" &&
      user.id &&
      typeof user.name === "string" &&
      typeof user.email === "string"
    ) {
      return user;
    }
  } catch {
    return null;
  }

  return null;
}
