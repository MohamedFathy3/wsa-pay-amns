/* Ledger Atelier: a direct identifier route opens an operational dossier rather than a generic row inspector. */
import { MemberDetail } from "@/components/member-detail";

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MemberDetail memberId={id} />;
}
