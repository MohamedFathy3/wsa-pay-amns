import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/shared/api/api-error";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import { downloadBlob } from "@/shared/lib/download";
import { pagedQuery } from "@/shared/providers/query-provider";
import type { LedgerFilters, LedgerScope } from "./transaction.filters";
import { transactionService } from "./transaction.service";

export const useAllTransactions = () =>
  useQuery({
    queryKey: [...queryKeys.transactions, "all"],
    queryFn: () => transactionService.all(),
  });

export const useLedger = (
  filters: LedgerFilters,
  scope: LedgerScope,
  page: number
) =>
  useQuery({
    queryKey: [...queryKeys.transactions, "page", scope, filters, page],
    queryFn: () => transactionService.page(filters, scope, page),
    ...pagedQuery,
  });

export const useApproveTransaction = () =>
  useApiMutation({
    mutationFn: (id: string) => transactionService.approve(id),
    success: "Transaction approved.",
    invalidate: [queryKeys.transactions, queryKeys.wallets, queryKeys.members],
  });

export const useReceipt = () =>
  useMutation({
    mutationFn: (id: string) => transactionService.receipt(id),
    onSuccess: (blob, id) => downloadBlob(blob, `receipt-${id}.pdf`),
    onError: error => {
      toast.error(errorMessage(error));
    },
  });

export const useStatementPdf = (memberId: string) =>
  useMutation({
    mutationFn: (filters: LedgerFilters) =>
      transactionService.statementPdf(memberId, filters),
    onSuccess: blob => downloadBlob(blob, `member-${memberId}-statement.pdf`),
    onError: error => {
      toast.error(errorMessage(error));
    },
  });
