/* Module feature contracts: reusable state shared by record hooks, toolbar, and ledger table. */
import type { ApiRecord } from "@/lib/api/types";
export type RecordAction = "delete" | "restore" | "force" | "approve" | "toggle";
export type ModalMode = "create" | "edit" | null;
export type ModuleRecordState = { rows: ApiRecord[]; meta: ApiRecord; columns: string[]; loading: boolean; error: string; search: string; setSearch: (value: string) => void; page: number; lastPage: number; load: (page?: number) => Promise<void> };
