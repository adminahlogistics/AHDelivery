import VerifyEmailForm from "@/components/VerifyEmailForm";

export default async function VerifyEmailPage({ searchParams }) {
  const params = await searchParams;
  const email = typeof params?.email === "string" ? params.email : "";

  return <VerifyEmailForm initialEmail={email} />;
}
