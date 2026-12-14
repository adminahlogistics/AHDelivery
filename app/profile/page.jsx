import LandingHeader from "@/components/LandingHeader";
import CustomerProfile from "@/components/CustomerProfile";

export const metadata = {
  title: "My account | AH Delivery",
};

export default function ProfilePage() {
  return (
    <>
      <LandingHeader />
      <main className="customer-profile-page">
        <CustomerProfile />
      </main>
    </>
  );
}
