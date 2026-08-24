"use client";

/* System bank workspace: coordinates the independent register, form, and API submission state. */
import { useState } from "react";
import { toast } from "sonner";
import type { ApiRecord } from "@/lib/api/types";
import { systemBankService } from "@/lib/services/system-bank-service";
import { SystemBankForm } from "@/components/banks/system-bank-form";
import { SystemBankRegister } from "@/components/banks/system-bank-register";
export function SystemBanksWorkspace() { const [open, setOpen] = useState(false); const [saving, setSaving] = useState(false); async function save(values: ApiRecord) { setSaving(true); try { await systemBankService.create(values); toast.success("System bank account saved", { description: "The API confirmed the settlement account." }); setOpen(false); } catch (reason) { toast.error("Bank account was not saved", { description: reason instanceof Error ? reason.message : "The API rejected the supplied details." }); } finally { setSaving(false); } } return <><SystemBankRegister onAdd={() => setOpen(true)} />{open && <SystemBankForm saving={saving} onClose={() => setOpen(false)} onSave={save} />}</>; }
