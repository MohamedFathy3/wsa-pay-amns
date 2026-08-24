"use client";

/* User create modal: composes independent application sections and controller state. */
import { LoaderCircle, UserPlus, X } from "lucide-react";
import { AdministratorSection } from "@/components/users/administrator-section";
import { CompanyProfileSection } from "@/components/users/company-profile-section";
import { LogoUploadField } from "@/components/users/logo-upload-field";
import { OperatingProfileSection } from "@/components/users/operating-profile-section";
import { useUserApplication } from "@/components/users/use-user-application";
export function UserCreateForm({ onClose, onCreated }: { onClose: () => void; onCreated: () => Promise<void> }) { const application = useUserApplication(onClose, onCreated); return <div className="modal-backdrop" role="presentation"><form className="record-modal user-create-modal" onSubmit={application.submit}><div className="modal-header"><div><p className="section-kicker">MEMBER APPLICATION</p><h2>Create WSA PAY user</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div><p className="modal-intro">Company name, company email, and administrator email are required. All other application-form fields remain available when needed.</p><CompanyProfileSection values={application.values} onChange={application.update} /><OperatingProfileSection values={application.values} countries={application.countries} onChange={application.update} /><AdministratorSection values={application.values} onChange={application.update} /><LogoUploadField logo={application.logo} onChange={application.setLogo} /><div className="modal-footer"><button type="button" className="quiet-action" onClick={onClose}>Cancel</button><button type="submit" className="primary-action" disabled={application.saving}>{application.saving ? <><LoaderCircle className="spin" size={15} /> Creating…</> : <><UserPlus size={16} /> Create user</>}</button></div></form></div>; }
