# WSA PAY Admin — Project Structure

> The application separates **route files**, **feature components**, **shared UI**, **API transport**, and **domain services**. UI code must not embed Laravel endpoint strings unless it is declaring feature metadata in the module registry.

| Layer | Location | Responsibility |
|---|---|---|
| Routes | `app/` | Next.js route boundaries only; each route imports its feature page. |
| Admin layout | `components/admin/admin-layout.tsx` | Authenticated navigation shell, sidebar, top bar, and mobile layout. |
| Feature pages | `components/dashboard/`, `components/modules/`, `components/member/` | Dashboard composition, dynamic administration module screen, and member dossier. |
| Shared UI | `components/admin/ui.tsx` | Reusable headers, status states, table cells, and generic record modal. |
| Module metadata | `components/admin/module-registry.ts` | Navigation groups plus documented API-module configuration. |
| HTTP and session | `lib/api/` | Request transport, error parsing, session persistence, and shared API types. |
| Domain services | `lib/services/` | Endpoint-focused services for auth, members, wallets, countries, banks, and administrative records. |

## Service ownership

| Service | API domain |
|---|---|
| `auth-service.ts` | Administrator login, logout, and current session. |
| `member-service.ts` | Member dossier, application form, status, and sub-accounts. |
| `wallet-service.ts` | Wallet creation, funding, withdrawal, history, PDF export, and approvals. |
| `directory-service.ts` | Countries and country active state. |
| `system-bank-service.ts` | WSA PAY system settlement-bank accounts. |
| `module-service.ts` | Shared documented index and CRUD operations for admin modules. |

## Extension rule

When adding a feature, create or extend its domain service first, then its feature component, then import that component from the associated route. This keeps endpoint contracts, UI state, and route composition isolated from one another.

## Member Page widgets

The `components/member/member-page.tsx` file is now a **data and action coordinator** only. Its visual sections and local form states are isolated as follows:

| Widget file | Responsibility |
|---|---|
| `member-profile.tsx` | Identity register, country details, account status, and primary action controls. |
| `member-tabs.tsx` | Section navigation for wallet activity, history, sub-accounts, and banking. |
| `member-wallet-widgets.tsx` | Currency wallet cards, recent movements, filters, export, and history pagination. |
| `member-account-widgets.tsx` | Read-only sub-account and bank-account tables. |
| `member-modals.tsx` | Wallet creation, funding/withdrawal, and sub-account form state and validation. |
| `member-types.ts` | Feature-local tabs, filter contract, supported currencies, statuses, and currency presentation metadata. |

## Complete feature decomposition

| Feature | Route coordinator | Dedicated files |
|---|---|---|
| Login | `app/login/page.tsx` | `auth/login-brand-panel.tsx`, `auth/login-form.tsx`, `auth/use-login-controller.ts` |
| Admin shell | `app/admin/layout.tsx` | `admin/sidebar.tsx`, `admin/topbar.tsx`, `admin/use-admin-session-guard.ts`, `admin/admin-layout.tsx` |
| Dashboard | `dashboard/dashboard-page.tsx` | `use-dashboard-data.ts`, `currency-ribbon.tsx`, `flow-summary.tsx`, `activity-section.tsx`, `attention-queue.tsx`, `recent-transactions.tsx` |
| Generic admin module | `modules/module-page.tsx` | `use-module-records.ts`, `use-module-actions.ts`, `module-toolbar.tsx`, `module-table.tsx`, `module-states.tsx` |
| System Banks | `system-bank-workspace.tsx` | `banks/system-bank-register.tsx`, `banks/system-bank-form.tsx`, `banks/system-bank-types.ts` |
| Settings | `settings/settings-page.tsx` | Reuses the complete system-bank workspace so WSA PAY-owned settlement accounts are configured from Settings. |
| Member application | `user-create-form.tsx` | `users/use-user-application.ts`, `users/company-profile-section.tsx`, `users/operating-profile-section.tsx`, `users/administrator-section.tsx`, `users/logo-upload-field.tsx` |

## Endpoint modules

Each documented endpoint now has a narrowly scoped request module beneath `lib/services/<domain>/`, while compact domain barrels keep consuming UI code readable. This includes independent modules for administrator login/logout/current identity; member list/detail/application/status/sub-account; wallet list/create/transaction/history/PDF/approve; and country list/active state.
