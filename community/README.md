# Community Templates

Community-contributed automation templates live here as JSON. They follow the
same `AutomationTemplate` contract documented in `docs/templates.md` and are
validated by `packages/core`.

## Adding a template

1. Create `community/templates/<slug>/template.json`.
2. Include the full contract (name, inputs, outputs, workflow, error handling,
   rate limiting, retry strategy, monitoring).
3. Add a `README.md` describing setup and required API keys.
4. Open a PR. The catalog test suite will validate the shape.

## Extensions

Community extensions (plugins, custom nodes, provider adapters) live in
`community/extensions/`. See `docs/plugins.md`.

## Moderation

- Core maintainers review every community submission.
- Templates that execute arbitrary network requests are sandboxed in the hosted
  environment until verified.
