import { AwaitingApi } from "@/shared/ui/awaiting-api";
import { PageHeader } from "@/shared/ui/page-header";

export const AuditPage = () => (
  <>
    <PageHeader
      title="Audit log"
      description="A read-only record of administrative changes."
    />
    <AwaitingApi title="Waiting for the audit endpoint">
      The backend does not provide an audit log yet, so there is nothing real to
      show. Money movements are available in the transaction ledger.
    </AwaitingApi>
  </>
);
