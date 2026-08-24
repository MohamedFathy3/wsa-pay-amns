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
