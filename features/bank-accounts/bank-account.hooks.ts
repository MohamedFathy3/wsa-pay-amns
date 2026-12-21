import { queryKeys } from "@/shared/api/query-keys";
import { useCrud } from "@/shared/api/use-crud";
import { bankAccountService } from "./bank-account.service";

export const useBankAccounts = (view: { page: number; deleted: boolean }) =>
  useCrud(bankAccountService, queryKeys.bankAccounts, view);
