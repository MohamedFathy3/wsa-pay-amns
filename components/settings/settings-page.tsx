/* Ledger Atelier Settings: a focused system-configuration page for WSA PAY-owned settlement accounts. */
import { PageHeader } from "@/components/admin/ui";
import { SystemBanksWorkspace } from "@/components/system-bank-workspace";

export function SettingsPage() {
  return <><PageHeader title="Settings" description="Manage WSA PAY system settlement accounts. These accounts belong to the platform and remain separate from member banking details." /><SystemBanksWorkspace /></>;
}
