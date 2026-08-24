/* Page header: repeatable ledger heading with optional action slot. */
import type { ReactNode } from "react";
export function PageHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) { return <div className="page-header"><div><p className="section-kicker">WSA PAY ADMIN</p><h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>; }
