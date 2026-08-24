"use client";

/* Module page: route-level composition of dedicated query, action, toolbar, table, and state components. */
import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SystemBanksWorkspace } from "@/components/system-bank-workspace";
import { UserCreateForm } from "@/components/user-create-form";
import { SettingsPage } from "@/components/settings/settings-page";
import { RecordForm } from "@/components/admin/ui";
import { moduleDefinitions } from "@/components/admin/module-registry";
import { ModuleTable } from "./module-table";
import { ModuleToolbar } from "./module-toolbar";
import { PermissionsPlaceholder, UnsupportedModule } from "./module-states";
import { useModuleActions } from "./use-module-actions";
import { useModuleRecords } from "./use-module-records";

export function ModulePage() { const router = useRouter(); const params = useParams<{ module: string }>(); const key = params.module ?? ""; const config = useMemo(() => moduleDefinitions[key] ?? { title: "Module", description: "This admin route does not yet have a documented Laravel endpoint." }, [key]); const records = useModuleRecords(key, config); const actions = useModuleActions({ key, config, reload: records.load }); const [userCreateOpen, setUserCreateOpen] = useState(false); const isSettings = key === "settings"; return <>{!isSettings && <ModuleToolbar keyName={key} config={config} search={records.search} loading={records.loading} onSearchChange={records.setSearch} onApply={() => records.load(1)} onCreateUser={() => setUserCreateOpen(true)} onCreateRecord={actions.openCreate} />}{isSettings ? <SettingsPage /> : key === "banks" ? <SystemBanksWorkspace /> : key === "roles" ? <PermissionsPlaceholder /> : !config.index ? <UnsupportedModule /> : <ModuleTable keyName={key} config={config} rows={records.rows} columns={records.columns} loading={records.loading} error={records.error} page={records.page} lastPage={records.lastPage} meta={records.meta} onPage={records.load} onAction={actions.mutate} onEdit={actions.openEdit} onOpenMember={(id) => router.push(`/admin/users/${String(id)}`)} />}{actions.modal && <RecordForm mode={actions.modal} initial={actions.editing} fields={config.fields ?? []} saving={actions.saving} onClose={actions.close} onSave={actions.saveForm} />}{userCreateOpen && <UserCreateForm onClose={() => setUserCreateOpen(false)} onCreated={async () => { await records.load(1); }} />}</>; }
