# ReactJS Vite Framework

A reusable base framework for admin / point-of-sale style web apps. Clone it, point it at your API,
and start shipping feature modules immediately without re-building lists, pagination, search,
auth, layout, or the form/detail scaffolding.

Stack: **React 19 + TypeScript (strict) + Vite 8 + MUI v9 + React Router v7 + Day.js**.

## Why this exists

It is a "base framework", not a finished product. The base concerns (API auth wrapper, table with
server pagination + search, shared table cell renderers, form/detail/edit page patterns, sidebar
and layout shell, dialogs, date picker) are already implemented and generic. A new project clones
the repo and adds feature modules on top, following the two working examples that ship with it.

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```
VITE_API_URL=https://your-api-url.com
VITE_BASE_PATH=/
VITE_APP_NAME=My App
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL for the API | empty string (relative URLs) |
| `VITE_BASE_PATH` | Base path the app is served from | `/` |
| `VITE_APP_NAME` | App name shown on the login screen | `ReactJS Vite Framework` |

## Commands

| Purpose | Command |
|---|---|
| Dev server | `npm run dev` |
| Typecheck + build | `npm run build` |
| Typecheck only | `npm run typecheck` |
| Preview production build | `npm run preview` |

Build with overridden env (PowerShell):

```powershell
$env:VITE_API_URL="https://your-api-url.com"; $env:VITE_BASE_PATH="/app/"; npm run build
```

bash:

```bash
VITE_API_URL=https://your-api-url.com VITE_BASE_PATH=/app/ npm run build
```

## Project Structure

```
src/
  main.tsx                 App entry: MUI theme, date adapter, Router
  App.tsx                  All routes (login + Layout-wrapped pages)
  theme.ts                 MUI theme (Inter font)
  index.css                CSS variables + global styles
  constants/
    Type.ts                API interfaces + Column / ColumnOption types
    Url.ts                 BASE_API_URL + API_<ENTITY> endpoints
    RoutePath.ts           Route strings (list/new/detail/edit helpers)
    ColumnType.ts          TEXT / CURRENCY / DATE / IMAGE / CHECKLIST / ACTION
  commons/                 Shared components (see below)
  hooks/
    useDebounce.ts         Debounce helper (used by search)
  utils/
    fetchWithAuth.ts       Auth-aware fetch (Bearer token, 401 → login)
    formatToCurrency.ts    Currency formatter
  table-columns/           One column definition per table
  pages/
    LoginPage.tsx          Login screen
    NotFoundPage.tsx       404
    UserPage.tsx           Simple admin list (read-only example)
    UserDetailPage.tsx
    category/              Full CRUD example: Page/Form/Detail/Edit
docs/
  AGENT_SKILL.md           Coding rules + patterns for AI agents
```

## Base Features (already built)

- **Auth** — `fetchWithAuth` attaches the Bearer token, sends `X-Menu-Url`, and clears storage +
  redirects to `/login` on 401.
- **Layout & navigation** — `Layout` (sidebar + content outlet) and `Sidebar` (sectioned menu with
  active states and logout).
- **`TableData`** — server-driven list: pagination (`?page=&limit=10`), debounced search
  (`?searchParam=`), skeleton + spinner states, per-type cell rendering, action buttons, and an
  audit-trail dialog trigger.
- **Shared cell renderers** — `TableRowText`, `TableRowCurrency`, `TableRowDate`, `TableRowImage`,
  `TableRowChecklist`, `TableRowAction`.
- **Shared dialogs / fields** — `DialogModal` (success/error), `DatePickerField`, `ImagePreview`,
  `TimeInformation`, `AuditTrailTable`.
- **`useDebounce`** and **`formatToCurrency`** utilities.

## Shared Components

| Component | Purpose |
|---|---|
| `Layout` | Sidebar + content shell |
| `Sidebar` | Sectioned navigation menu (edit `menuSections` to add pages) |
| `TableData` | Core server-paginated table |
| `TableRowText/Currency/Date/Image/Checklist/Action` | Per-type table cells used by `TableData` |
| `AuditTrailTable` | Audit history table (expects `auditTrails`) |
| `DialogModal` | Success / error modal |
| `DatePickerField` | Click-to-open MUI X DatePicker |
| `ImagePreview` | Thumbnail with full-screen dialog |
| `TimeInformation` | Created At / Updated At block |

## Example Modules

Two working examples ship so you can see the intended patterns:

- **`category`** — the full CRUD blueprint (list, create, detail, edit) with delete, search,
  pagination, and audit trail. **Copy this folder to start a new module.**
- **`user`** — a read-only list + detail, showing the simpler variant.

## Adding a New Feature Module

1. **Type** — add the interface to `src/constants/Type.ts`.
2. **Endpoint** — add `API_<ENTITY>` to `src/constants/Url.ts`.
3. **Routes** — add entries to `src/constants/RoutePath.ts` and to `src/App.tsx`.
4. **Columns** — create `src/table-columns/<Entity>Columns.tsx`.
5. **Pages** — create `src/pages/<entity>/` with `Page`, `FormPage`, `DetailPage`, `EditPage`
   (copy `src/pages/category/`).
6. **Sidebar** — add an item to `menuSections` in `src/commons/Sidebar.tsx`.

## Conventions (summary)

- Function components, arrow-free, explicit prop interfaces, `export default` at the end.
- Handlers named `handle<Action>`; booleans `is<Thing>` / `show<Thing>`; full names, no abbreviations.
- No comments anywhere.
- All HTTP through `fetchWithAuth`; endpoints from `Url.ts`.
- Detail responses are wrapped — unwrap (`data.category ?? data`) and redirect to the list on 404.
- PUTs must send `rowversion`.
- Errors via a `DialogModal` error state; success via a `DialogModal` success state.
- Styles via MUI `sx` and the CSS variables in `src/index.css`.

For the complete, agent-facing rule set see `docs/AGENT_SKILL.md`.
