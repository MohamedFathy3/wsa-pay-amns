import type { z } from "zod";
import { networkOf } from "@/features/networks/network.model";
import { walletModel } from "@/features/wallets/wallet.model";
import { asRecord, asRecords, rawRecord, text } from "@/shared/api/fields";
import type { Tone } from "@/shared/ui/badge";

export function memberTone(status: string): Tone {
  if (["approved", "active"].includes(status)) return "success";
  if (status === "pending") return "warning";
  return "neutral";
}

export const memberModel = rawRecord.transform(row => {
  const country = asRecord(row.country);
  return {
    id: text(row.id),
    name: text(row.displayName, row.display_name, row.name) || "Unnamed member",
    companyName: text(row.name),
    companyEmail: text(row.email_company),
    loginEmail: text(row.email),
    phone: text(row.phone),
    status: text(row.status).toLowerCase() || "pending",
    country: text(country.name, row.country_name),
    network: networkOf(row.network),
    address: [row.address_one, row.address_two, row.city, row.state]
      .map(part => text(part))
      .filter(Boolean)
      .join(", "),
    administrator: [row.first_name_administrator, row.last_name_administrator]
      .map(part => text(part))
      .filter(Boolean)
      .join(" "),
    /**
     * Only `real_balances` are open wallets; `balances` merely lists supported
     * currencies. null means this endpoint did not include them.
     */
    wallets: Array.isArray(row.real_balances)
      ? asRecords(row.real_balances).map(item => walletModel.parse(item))
      : null,
    subAccounts: asRecords(row.subAccounts ?? row.sub_accounts).map(item => ({
      id: text(item.id),
      name: text(item.displayName, item.display_name, item.name),
      email: text(item.email),
      phone: text(item.phone),
    })),
    bankAccounts: asRecords(row.bankAccounts ?? row.bank_accounts).map(
      item => ({
        id: text(item.id),
        name: text(item.account_name),
        number: text(item.account_number),
        bank: text(item.bank_name),
        country: text(item.bank_country),
        swift: text(item.swift),
      })
    ),
  };
});
export type Member = z.output<typeof memberModel>;
