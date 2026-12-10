import RiderVerifyEmailForm from "@/components/RiderVerifyEmailForm";

export default async function RiderVerifyEmailPage({ searchParams }) {
  const params = await searchParams;
  const email = typeof params?.email === "string" ? params.email : "";

  return <RiderVerifyEmailForm initialEmail={email} />;
}
