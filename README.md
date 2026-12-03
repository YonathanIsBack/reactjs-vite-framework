# ReactJS Vite Framework

A reusable base framework for admin / point-of-sale style web apps, built with React 19, TypeScript,
Vite 8, and MUI v9. Clone it, point it at your API, and add feature modules without rebuilding the
base (auth, layout, paginated searchable tables, shared cells, form/detail/edit patterns).

## Documentation

- Human guide — [`docs/FRAMEWORK.md`](docs/FRAMEWORK.md)
- Agent skill (coding rules + patterns) — [`docs/AGENT_SKILL.md`](docs/AGENT_SKILL.md)

## Quick Start

```bash
npm install
npm run dev
```

Environment variables (see `docs/FRAMEWORK.md`):

```
VITE_API_URL=https://your-api-url.com
VITE_BASE_PATH=/
VITE_APP_NAME=My App
```

## Commands

| Purpose | Command |
|---|---|
| Dev server | `npm run dev` |
| Typecheck + build | `npm run build` |
| Typecheck only | `npm run typecheck` |
| Preview build | `npm run preview` |

## Reference Modules

- `category` — full CRUD blueprint (list / create / detail / edit). Copy to start a new module.
- `user` — read-only list + detail example.
