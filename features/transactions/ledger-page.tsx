import { Card } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/page-header";
import { LedgerPanel } from "./ledger-panel";

export const LedgerPage = ({ pending }: { pending: boolean }) => (
  <>
    <PageHeader
      title="Transaction ledger"
      description="Bank credits, member requests, withdrawals and internal payments."
    />
    <Card>
      <LedgerPanel initialStatus={pending ? "pending" : ""} />
    </Card>
  </>
);
