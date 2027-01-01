import LandingHeader from "@/components/LandingHeader";
import CustomerProfile from "@/components/CustomerProfile";
import SessionGuard from "@/components/SessionGuard";

export const metadata = {
  title: "My account | AH Delivery",
};

export default function ProfilePage() {
  return (
    <SessionGuard>
      <LandingHeader />
      <main className="customer-profile-page">
        <CustomerProfile />
      </main>
    </SessionGuard>
  );
}
