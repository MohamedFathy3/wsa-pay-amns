"use client";

/* Module record hook: API query, filtering, pagination, and safe column derivation. */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ApiRecord } from "@/lib/api/types";
import type { ModuleDefinition } from "@/components/admin/module-registry";
import { moduleService } from "@/lib/services/module-service";
import { numberValue, unwrapMeta, unwrapRows } from "@/lib/format";
import type { ModuleRecordState } from "./module-types";

export function useModuleRecords(key: string, config: ModuleDefinition): ModuleRecordState {
  const [rows, setRows] = useState<ApiRecord[]>([]); const [meta, setMeta] = useState<ApiRecord>({}); const [loading, setLoading] = useState(Boolean(config.index)); const [error, setError] = useState(""); const [search, setSearch] = useState(""); const [page, setPage] = useState(1);
  const load = useCallback(async (targetPage = page) => { if (!config.index) return; setLoading(true); setError(""); try { const filters: ApiRecord = {}; if (search) filters.search = search; if (config.type) filters.type = config.type; const response = await moduleService.list(config.index, { filters, orderBy: "id", orderByDirection: "desc", perPage: 12, paginate: 1, deleted: false }, targetPage); setRows(unwrapRows(response)); setMeta(unwrapMeta(response)); setPage(targetPage); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load records."); } finally { setLoading(false); } }, [config.index, config.type, page, search]);
  useEffect(() => { setRows([]); setPage(1); if (config.index) load(1); }, [key]);
  const columns = useMemo(() => { const priority = ["id", "name", "display_name", "email", "currency", "amount", "balance", "type", "status", "active", "created_at", "createdAt"]; const keys = new Set<string>(); rows.forEach((row) => Object.keys(row).forEach((field) => { if (!field.toLowerCase().includes("password") && !field.toLowerCase().includes("token") && !field.toLowerCase().includes("permission")) keys.add(field); })); return priority.filter((field) => keys.has(field)).concat([...keys].filter((field) => !priority.includes(field)).slice(0, 6)).slice(0, 7); }, [rows]);
  return { rows, meta, columns, loading, error, search, setSearch, page, lastPage: Math.max(1, numberValue(meta.last_page)), load };
}
