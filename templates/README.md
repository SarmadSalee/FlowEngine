# Template Definitions

Community-contributed templates as standalone JSON files. Each JSON file matches
the `AutomationTemplate` contract (see `docs/templates.md`).

Templates defined here are automatically discovered and validated by the
`@flowengine/core` catalog. Core templates live in
`packages/core/src/templates/catalog.ts`; community JSON templates live here.

## Adding a template

1. Create `templates/<slug>.json`.
2. Ensure it passes `pnpm --filter @flowengine/core test`.
3. Open a PR.
