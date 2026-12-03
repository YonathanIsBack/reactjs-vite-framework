---
name: reactjs-vite-framework
description: Understand and follow the coding patterns, structure, and rules of the ReactJS Vite framework. Use when adding a new module (list/form/detail/edit CRUD), wiring routes and sidebar entries, editing shared table/pagination components, or extending the API layer. This skill teaches the exact conventions, file layout, and shared helpers this codebase expects so new code matches existing patterns.
---

# ReactJS Vite Framework

Point of Sale style admin SPA. React 19 + TypeScript (strict) + Vite 8 + MUI v9 + React Router v7 +
Day.js. All data comes from an external REST API through `fetchWithAuth`. No state store, no CSS
modules, no abstraction layers beyond what exists.

## Commands

| Purpose | Command |
|---|---|
| Dev server | `npm run dev` |
| Typecheck + build | `npm run build` (`tsc && vite build`) |
| Typecheck only | `npm run typecheck` (`tsc --noEmit`) |
| Preview build | `npm run preview` |

`tsconfig` sets `noUnusedLocals` and `noUnusedParameters`. Dead variables fail the build. Run
`tsc --noEmit` after every change; it must pass clean.

## Environment

- `VITE_API_URL` — API base URL, default `''` (relative). Read in `src/constants/Url.ts`.
- `VITE_BASE_PATH` — app base path, default `/`. Used by `vite.config.ts` (`base`),
  `BrowserRouter basename={import.meta.env.BASE_URL}`, and `import.meta.env.BASE_URL` for assets.
- `VITE_APP_NAME` — display name on the login screen.

## Directory Structure

- `src/constants` — `Type.ts` (API interfaces + `Column` / `ColumnOption`), `Url.ts` (endpoints),
  `RoutePath.ts`, `ColumnType.ts`.
- `src/commons` — shared components: `Layout`, `Sidebar`, `TableData`, `TableRow*`,
  `AuditTrailTable`, `DialogModal`, `Title`, `DatePickerField`, `ImagePreview`, `TimeInformation`.
- `src/hooks` — `useDebounce`.
- `src/utils` — `fetchWithAuth`, `formatToCurrency`.
- `src/table-columns` — one column definition per table (`XColumns.tsx`).
- `src/pages/<feature>/` — `XPage` (list), `XFormPage` (create), `XDetailPage`, `XEditPage`.
  Simple admin pages used by the framework live at `src/pages/` root (`UserPage.tsx`,
  `UserDetailPage.tsx`).
- `src/App.tsx` — all routes. `src/commons/Layout.tsx` shells `Sidebar` + `<Outlet />`.

`category` and `user` are the reference examples. Copy them.

## Coding Conventions

- Function components, no classes. `export default` at file end.
- `function Name(): JSX.Element`-style arrow-free components; explicit prop interface per component.
- Handlers named `handle<Action>` (`handleSubmit`, `handleDelete`, `handleChange`).
- Booleans as `is<Thing>` / `show<Thing>`; state setters paired.
- Full, meaningful names. No abbreviations.
- No comments anywhere, in code or JSX.
- Prettier: single quotes, semicolons, 2-space, trailing commas, 100 cols.

## API Layer

- Always use `fetchWithAuth` (adds `Bearer` token from `localStorage`; on 401 clears storage and
  redirects to login). The raw login POST is the only exception (no token yet).
- Endpoints composed from `BASE_API_URL` in `src/constants/Url.ts`; add new ones as `API_<ENTITY>`.
- List responses: `{ code, message, <key>: [...], pagination: { page, limit, total, totalPages } }`.
  The collection key varies — pass it as `responseKey` to `TableData` (default `items`).
- Detail responses are wrapped (`data.item`, `data.category`, `data.user`). Unwrap with a fallback
  (`data.category ?? data`) and redirect to the list on 404.
- Any PUT must send the loaded `rowversion`.
- Errors surface through `DialogModal` (`errorModal` state); success through a second `DialogModal`
  (`successModal` state).
- Dates sent as ISO strings (`dayjs.toISOString()`); rendered in tables as `DD/MM/YYYY`.

## TableData (core list component)

Props: `url`, `columns`, `dataKey`, `responseKey?` (default `items`), plus optional `onDetail`,
`onEdit`, `onDelete`, `onChecklist`, `auditTrailUrl`, `disabled`, `refreshKey`.
- Server-driven: sends `?page=N&limit=10` (`PAGE_SIZE`) and `&searchParam=` (debounced 500ms,
  resets page to 1). Renders MUI `Pagination` from `pagination.totalPages`.
- `refreshKey` is a counter — bump it (`setRefreshKey((prev) => prev + 1)`) to refetch after mutations.
- `disabled` overlays a spinner.
- Column types (`src/constants/ColumnType.ts`): `TEXT`, `CURRENCY`, `DATE`, `IMAGE`, `CHECKLIST`,
  `ACTION`.
- `Column`: `columName` (camelCase API key), `label`, `columnType`, `alignment`
  (`'Left' | 'Right' | 'Center'`), `flex` (width weight), `parentKey` (read from nested object),
  `option`, `formatter`.
- `option` is a static object or a function receiving the row (conditional action buttons):
  ```ts
  option: (category) => ({ detail: true, edit: true, delete: true })
  ```
- When `auditTrailUrl` is provided, an Audit Trail icon appears in the action cell and opens
  `AuditTrailTable` in a dialog.
- Action cell order: detail, edit, delete, audit trail.

## Detail Page Pattern

- Header fields rendered above the tabs, then MUI `Tabs`. Simple entities need no tabs — render
  fields then `TimeInformation` at the end.
- Tabs bodies are `{tabValue === n && (...)}`. Inline sub-detail views use a `Back to List` button.
- Sub-item tables get `url=.../<entity>/${id}/<sub>` and a dedicated column file.
- Status gating: when `status !== 'CREATED'`, hide New and disable edit/delete — gate both the
  button and the column `option`.
- Audit trail endpoint: `<resource>/${id}/audit-trail`.
- Operations from `<resource>/${id}/operation`; POST `{ rowversion, operationName,
  additionalInformation? }`.
- Append `TimeInformation` at the end of every detail page.

## Form / Edit Page Pattern

- `Title` → padded `Box` → inputs stacked with `sx={{ mb: 2 }}` → green `Save` button.
- Create uses `loading` + absolute overlay `CircularProgress`; edit uses `loading` (spinner) and a
  separate `submitting` for the overlay.
- On success navigate to the detail page (create may go to list) and show `DialogModal` on error.
- Option lists load with `fetchWithAuth` in `useEffect`, rendered with `Autocomplete`.
- Edit loads the record, seeds `form` and `rowversion`, sends `rowversion` on PUT.

## Shared Components

- `DatePickerField` — wraps MUI X `DatePicker`; opens on field click, closes on outside click / Esc /
  selection. Use it instead of raw `DatePicker`; pass `format="DD/MM/YYYY"`.
- `AuditTrailTable` — takes `url`, expects `auditTrails`.
- `DialogModal` — `open` / `onClose` / `title` / `message`.
- `ImagePreview` — thumbnail that opens a `Dialog`.
- `TimeInformation` — Created At / Updated At block.
- `TableRow*` — per-type cells used by `TableData`.

## Styling

- Use CSS variables from `src/index.css`: `--color-primary`, `--color-primary-hover`,
  `--color-secondary`, `--color-neutral-muted`, `--color-bg-warm`, `--color-white`,
  `--font-heading`, `--font-body`.
- Prefer MUI `sx`. No separate CSS modules. `theme.ts` only sets the Inter font family.
- Create/save buttons: `variant="contained"` with `bgcolor: 'green'`. Operations use the brand primary.
- Labels: `Typography variant="caption"` in `grey.500`; values `variant="body1"`.
- Pages fill height: `display: 'flex'`, `flexDirection: 'column'`, `height: '100%'`.

## Adding a New Menu (checklist)

1. Interface in `src/constants/Type.ts`; endpoint in `src/constants/Url.ts` (`API_<ENTITY>`).
2. Routes in `src/constants/RoutePath.ts` (`X`, `X_NEW`, `X_DETAIL(id)`, `X_EDIT(id)`) and in
   `src/App.tsx` inside the `Layout` route.
3. Column file in `src/table-columns/XColumns.tsx`.
4. Four pages under `src/pages/<folder>/`.
5. Entry in `menuSections` in `src/commons/Sidebar.tsx` under the right section.

## Rules

- Keep changes minimal; mirror the existing `category` / `user` feature.
- Name functions, parameters and variables fully. No abbreviations.
- Keep pages responsive and PWA-friendly.
- Run `tsc --noEmit` after changes; it must pass clean.
- No comments.
- Do not add dependencies for what MUI, the standard library, or an existing util already covers.
- Do not introduce state libraries, CSS frameworks, or abstraction layers that do not already exist.
