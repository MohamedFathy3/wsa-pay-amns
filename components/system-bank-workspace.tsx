"use client";

/* Ledger Atelier: system settlement accounts are recorded as a dedicated register, never conflated with a member dossier. */
import { FormEvent, useState } from "react";
import { Building2, Landmark, LoaderCircle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { ApiRecord } from "@/lib/api/types";
import { systemBankService } from "@/lib/services/system-bank-service";

type BankFields = {
  account_name: string; account_type: string; account_number: string; bank_name: string; bank_country: string;
  beneficiary_bank: string; beneficiary_bank_address: string; swift: string; routing_number: string;
  beneficiary_name: string; beneficiary_address: string; beneficiary_account_number: string;
};

const initialValues: BankFields = { account_name: "", account_type: "AccountNumber", account_number: "", bank_name: "", bank_country: "", beneficiary_bank: "", beneficiary_bank_address: "", swift: "", routing_number: "", beneficiary_name: "", beneficiary_address: "", beneficiary_account_number: "" };
const fields: Array<[keyof BankFields, string]> = [["account_name", "Account name"], ["account_type", "Account type"], ["account_number", "Account number"], ["bank_name", "Bank name"], ["bank_country", "Bank country"], ["beneficiary_bank", "Beneficiary bank"], ["beneficiary_bank_address", "Beneficiary bank address"], ["swift", "SWIFT"], ["routing_number", "Routing number"], ["beneficiary_name", "Beneficiary name"], ["beneficiary_address", "Beneficiary address"], ["beneficiary_account_number", "Beneficiary account number"]];

export function SystemBanksWorkspace() {
  const [open, setOpen] = useState(false); const [saving, setSaving] = useState(false);
  async function save(values: ApiRecord) { setSaving(true); try { await systemBankService.create(values); toast.success("System bank account saved", { description: "The API confirmed the settlement account." }); setOpen(false); } catch (reason) { toast.error("Bank account was not saved", { description: reason instanceof Error ? reason.message : "The API rejected the supplied details." }); } finally { setSaving(false); } }
  return <><section className="system-bank-register"><article className="ledger-panel system-bank-hero"><span className="stamp"><Landmark size={19} /></span><div><p className="section-kicker">SYSTEM SETTLEMENT REGISTER</p><h2>WSA PAY bank accounts</h2><p>Register an account belonging to the WSA PAY system. This workspace is separate from member bank details and only submits the documented bank-account contract.</p></div><button className="primary-action" onClick={() => setOpen(true)}><Plus size={16} /> Add system account</button></article><article className="ledger-panel system-bank-note"><Building2 size={19} /><div><b>System-level account</b><p>Use this form for WSA PAY beneficiary and settlement details. Member accounts remain visible inside each member dossier.</p></div></article></section>{open && <SystemBankForm saving={saving} onClose={() => setOpen(false)} onSave={save} />}</>;
}

function SystemBankForm({ saving, onClose, onSave }: { saving: boolean; onClose: () => void; onSave: (values: ApiRecord) => Promise<void> }) {
  const [values, setValues] = useState<BankFields>(initialValues); const update = (key: keyof BankFields, value: string) => setValues((current) => ({ ...current, [key]: value }));
  function submit(event: FormEvent) { event.preventDefault(); onSave(values); }
  return <div className="modal-backdrop" role="presentation"><form className="record-modal system-bank-modal" onSubmit={submit}><div className="modal-header"><div><p className="section-kicker">SYSTEM BANK ACCOUNT</p><h2>Register settlement account</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div><p className="modal-intro">Every field below is required and is submitted exactly as specified by the `/api/bank-account` contract.</p><div className="form-grid bank-form-grid">{fields.map(([key, label]) => <label key={key} className="field-label modal-field">{label}{key === "account_type" ? <select value={values[key]} onChange={(event) => update(key, event.target.value)}><option>AccountNumber</option><option>IBAN</option></select> : <input required value={values[key]} onChange={(event) => update(key, event.target.value)} />}</label>)}</div><div className="modal-footer"><button type="button" className="quiet-action" onClick={onClose}>Cancel</button><button type="submit" className="primary-action" disabled={saving}>{saving ? <><LoaderCircle className="spin" size={15} /> Saving…</> : "Save system account"}</button></div></form></div>;
}
