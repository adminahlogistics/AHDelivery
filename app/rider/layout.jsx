import SessionGuard from "@/components/SessionGuard";

export default function RiderLayout({ children }) {
  return <SessionGuard>{children}</SessionGuard>;
}
