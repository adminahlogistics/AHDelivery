import AcceptAdminInviteForm from "@/components/AcceptAdminInviteForm";

export default async function AcceptAdminInvitePage({ searchParams }) {
  const params = await searchParams;
  const token = typeof params?.token === "string" ? params.token : "";

  return <AcceptAdminInviteForm token={token} />;
}
