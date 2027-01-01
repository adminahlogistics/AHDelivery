"use client";

import { usePathname } from "next/navigation";
import SessionGuard from "@/components/SessionGuard";

export default function AdminSessionGuard({ children }) {
  // People accepting an invitation do not have an account to sign in to yet.
  if (usePathname() === "/admin/accept-invite") return children;
  return <SessionGuard>{children}</SessionGuard>;
}
