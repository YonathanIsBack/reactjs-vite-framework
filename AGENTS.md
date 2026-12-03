# ReactJS Vite Framework — Agent Guidelines

## Overview
Admin / POS style SPA base framework. React 19 + TypeScript (strict) + Vite 8 + MUI v9 +
React Router v7 + Day.js. All data comes from an external REST API via `fetchWithAuth`; there is no
local state store. `category` (full CRUD) and `user` (read-only) are the reference examples.

Full agent skill: `docs/AGENT_SKILL.md`. Human guide: `docs/FRAMEWORK.md`.

## Commands
| Purpose | Command |
|---|---|
| Dev server | `npm run dev` |
| Typecheck / build | `npm run build` (`tsc && vite build`) |
| Typecheck only | `npm run typecheck` (`tsc --noEmit`) |
| Preview build | `npm run preview` |

`tsconfig` has `noUnusedLocals` and `noUnusedParameters` — dead variables fail the build.

## Environment
- `VITE_API_URL` — API base URL, default `''` (relative). Read in `src/constants/Url.ts`.
- `VITE_BASE_PATH` — app base path, default `/`. Used by `vite.config.ts` (`base`), `BrowserRouter basename`, and `import.meta.env.BASE_URL` for public assets.
- `VITE_APP_NAME` — name shown on the login screen.

## Directory Structure
- `src/constants` — `Type.ts` (API interfaces + `Column`/`ColumnOption`), `Url.ts` (endpoints), `RoutePath.ts`, `ColumnType.ts`
- `src/commons` — shared components (`Layout`, `Sidebar`, `TableData`, `TableRow*`, `AuditTrailTable`, `DialogModal`, `Title`, `DatePickerField`, `ImagePreview`, `TimeInformation`)
- `src/hooks` — custom hooks (`useDebounce`)
- `src/utils` — `fetchWithAuth`, `formatToCurrency`
- `src/table-columns` — one column definition per table (`XColumns.tsx`)
- `src/pages/<feature>/` — `XPage` (list), `XFormPage` (create), `XDetailPage`, `XEditPage`
- `src/pages/UserPage.tsx`, `UserDetailPage.tsx` sit at the pages root (simple admin pages)
- `src/App.tsx` — all routes; `src/commons/Layout.tsx` + `Sidebar.tsx` shell

## Conventions
- Function components, no classes. `export default` at file end.
- Arrow-free `function Name()` components; explicit prop interfaces per component.
- Handlers named `handle<Action>` (`handleSubmit`, `handleDelete`, `handleChange`).
- Booleans as `is<Thing>` / `show<Thing>`; state setters paired.
- Full, meaningful names — no abbreviations.
- No comments anywhere, in code or JSX.
- Prettier: single quotes, semicolons, 2-space, trailing commas, 100 cols.

## API Layer
- Always use `fetchWithAuth` (adds `Bearer` token; 401 clears storage and redirects to login). Raw login POST is the only exception.
- Endpoints are composed from `BASE_API_URL` in `src/constants/Url.ts`; add new ones as `API_<ENTITY>`.
- List responses are `{ code, message, <key>: [...], pagination: { page, limit, total, totalPages } }`. The collection key varies — pass it as `responseKey` to `TableData`.
- Detail responses are wrapped (`data.item`, `data.category`, `data.user`); unwrap with a fallback (`data.category ?? data`) and redirect to the list on 404.
- Any PUT must send the loaded `rowversion`.
- Errors surface through `DialogModal` (`errorModal` state); success through a second `DialogModal` (`successModal` state).
- Dates are sent as ISO strings (`dayjs.toISOString()`), rendered in tables as `DD/MM/YYYY`.

## TableData (core list component)
Props: `url`, `columns`, `dataKey`, `responseKey`, plus optional `onDetail`, `onEdit`, `onDelete`, `onChecklist`, `auditTrailUrl`, `disabled`, `refreshKey`.
- Server-driven: sends `?page=N&limit=10` (constant `PAGE_SIZE`) and `&searchParam=` (debounced 500ms, resets page to 1). Renders MUI `Pagination` from `pagination.totalPages`.
- `refreshKey` is a counter — bump it (`setRefreshKey((prev) => prev + 1)`) to refetch after mutations.
- `disabled` overlays a spinner.
- Column types (`src/constants/ColumnType.ts`): `TEXT`, `CURRENCY`, `DATE`, `IMAGE`, `CHECKLIST`, `ACTION`.
- `Column`: `columName` (camelCase API key), `label`, `columnType`, `alignment` (`'Left' | 'Right' | 'Center'`), `flex` (width weight), `parentKey` (read from nested object), `option`, `formatter`.
- `option` is a static object or a function receiving the row, for conditional buttons.
- When `auditTrailUrl` is provided, an Audit Trail icon appears in the action cell and opens `AuditTrailTable` in a dialog.
- Action cell order: detail, edit, delete, audit trail.

## Detail Page Pattern
- Header fields rendered above the tabs, then MUI `Tabs`. Simple entities render fields then `TimeInformation`.
- Tab bodies are `{tabValue === n && (...)}`. Inline sub-detail views use a `Back to List` button.
- Sub-item tables get `url=.../<entity>/${id}/<sub>` and a dedicated column file.
- Status gating: when `status !== 'CREATED'`, hide New and disable edit/delete — gate both button and column `option`.
- Audit trail endpoint: `<resource>/${id}/audit-trail`.
- Operations from `<resource>/${id}/operation`; POST `{ rowversion, operationName, additionalInformation? }`.

## Form / Edit Page Pattern
- `Title` → padded `Box` → inputs stacked with `sx={{ mb: 2 }}` → green `Save` button.
- Create uses `loading` + absolute overlay `CircularProgress`; edit uses `loading` and a separate `submitting` overlay.
- On success navigate to the detail page (create may go to list); errors via `DialogModal`.
- Option lists load with `fetchWithAuth` in a `useEffect` and render with `Autocomplete`.

## Shared Components
- `DatePickerField` — wraps MUI X `DatePicker`; opens on field click, closes on outside click/Esc/selection. Use it instead of raw `DatePicker`; pass `format="DD/MM/YYYY"`.
- `AuditTrailTable` — takes `url`, expects `auditTrails`.
- `DialogModal` — `open`/`onClose`/`title`/`message`.
- `ImagePreview` — thumbnail that opens a `Dialog`.
- `TimeInformation` — Created At / Updated At block; append at the end of detail pages.
- `TableRow*` — per-type cells used by `TableData`.

## Styling
- Use CSS variables from `src/index.css`: `--color-primary`, `--color-primary-hover`, `--color-secondary`, `--color-neutral-muted`, `--color-bg-warm`, `--color-white`, `--font-heading`, `--font-body`.
- Prefer MUI `sx`; no separate CSS modules. `theme.ts` only sets the Inter font family.
- Create/save buttons use `variant="contained"` with `bgcolor: 'green'`; operations use the brand primary.
- Labels use `Typography variant="caption"` in `grey.500`; values `variant="body1"`.
- Pages fill height: `display: 'flex'`, `flexDirection: 'column'`, `height: '100%'`.

## Adding a New Menu (checklist)
1. Interface in `src/constants/Type.ts` and endpoint in `src/constants/Url.ts`.
2. Routes in `src/constants/RoutePath.ts` (`X`, `X_NEW`, `X_DETAIL(id)`, `X_EDIT(id)`) and in `src/App.tsx` (inside the `Layout` route).
3. Column file in `src/table-columns/XColumns.tsx`.
4. Four pages under `src/pages/<folder>/`.
5. Entry in `menuSections` in `src/commons/Sidebar.tsx`.

## Rules
- **DO** keep changes minimal and mirror the `category` / `user` example.
- **DO** name functions, parameters and variables fully and meaningfully — no abbreviations.
- **DO** keep pages responsive and PWA-friendly.
- **DO** run `tsc --noEmit` after changes; it must pass clean.
- **DON'T** write comments.
- **DON'T** add new dependencies for what MUI, the standard library, or an existing util already covers.
- **DON'T** introduce state libraries, CSS frameworks, or abstraction layers that do not already exist here.
