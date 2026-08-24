"use client";

/* Module action hook: documented record mutations and form persistence with uniform Toast feedback. */
import { useState } from "react";
import { toast } from "sonner";
import type { ApiRecord } from "@/lib/api/types";
import type { ModuleDefinition } from "@/components/admin/module-registry";
import { countryService } from "@/lib/services/directory-service";
import { moduleService } from "@/lib/services/module-service";
import { walletService } from "@/lib/services/wallet-service";
import type { ModalMode, RecordAction } from "./module-types";

export function useModuleActions({ key, config, reload }: { key: string; config: ModuleDefinition; reload: (page?: number) => Promise<void> }) {
  const [saving, setSaving] = useState(false); const [modal, setModal] = useState<ModalMode>(null); const [editing, setEditing] = useState<ApiRecord | null>(null);
  const close = () => { setModal(null); setEditing(null); }; const openCreate = () => { setEditing(null); setModal("create"); }; const openEdit = (row: ApiRecord) => { setEditing(row); setModal("edit"); };
  async function mutate(action: RecordAction, row: ApiRecord) { const id = row.id; if (!id) return; const labels = { delete: "delete", restore: "restore", force: "permanently delete", approve: "approve", toggle: "change the active state of" }; setSaving(true); try { if (action === "approve") await walletService.approve(String(id)); if (action === "toggle") { if (key === "countries") await countryService.setActive(String(id), !Boolean(row.active)); else await moduleService.update(`/api/setting/${id}/active`, { active: !Boolean(row.active) }); } if (action === "delete") await moduleService.remove(`${config.base}/delete`, [id]); if (action === "restore") await moduleService.restore(`${config.base}/restore`, [id]); if (action === "force") await moduleService.remove(`${config.base}/forceDelete`, [id]); toast.success("Operation confirmed", { description: `The API completed: ${labels[action]} this record.` }); await reload(); } catch (reason) { toast.error("Operation was not completed", { description: reason instanceof Error ? reason.message : "The API rejected this action." }); } finally { setSaving(false); } }
  async function saveForm(values: ApiRecord) { if (!config.base) return; setSaving(true); try { const cleaned = Object.fromEntries(Object.entries(values).filter(([name, value]) => !(name === "password" && !value) && value !== undefined)); if (key === "roles" && typeof cleaned.permissions === "string") cleaned.permissions = cleaned.permissions.split(",").map((item) => item.trim()).filter(Boolean); if (key === "settings" && cleaned.image instanceof File) { const form = new FormData(); Object.entries(cleaned).forEach(([name, value]) => { if (value instanceof File || typeof value === "string") form.set(name, value); }); modal === "edit" && editing?.id ? await moduleService.update(`${config.base}/${editing.id}`, form) : await moduleService.create(config.base, form); } else if (modal === "edit" && editing?.id) await moduleService.update(`${config.base}/${editing.id}`, cleaned); else await moduleService.create(config.base, cleaned); close(); toast.success("Record saved", { description: "The API confirmed the changes." }); await reload(1); } catch (reason) { toast.error("Record was not saved", { description: reason instanceof Error ? reason.message : "The API rejected the submitted data." }); } finally { setSaving(false); } }
  return { saving, modal, editing, close, openCreate, openEdit, mutate, saveForm };
}
