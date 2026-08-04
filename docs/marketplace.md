# Marketplace

The marketplace is where the community publishes, rates, stars, and downloads
automation templates.

## For creators

### Publish a template

1. Build your template (see [templates.md](templates.md)).
2. Publish via the API (auth required):

```bash
curl -X POST http://localhost:4000/api/v1/marketplace \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{
    "templateId": "tpl-51",
    "name": "My Template",
    "description": "...",
    "category": "Operations",
    "definition": { ... full AutomationTemplate ... }
  }'
```

3. It appears in `GET /api/v1/marketplace`.

### Verified creators

- Earn a **Verified** badge after 3+ accepted contributions.
- Verified items get a badge in the web UI and higher ranking.

## For users

### Star & rate

```bash
curl -X POST http://localhost:4000/api/v1/marketplace/<templateId>/star
curl -X POST http://localhost:4000/api/v1/marketplace/<templateId>/rate \
  -H 'Content-Type: application/json' -d '{"rating": 5}'
```

### Download

```bash
curl -X POST http://localhost:4000/api/v1/marketplace/<templateId>/download
```

The download count is also incremented automatically each time a template runs.

## Sort options

- `trending` — by stars
- `newest` — by publish date
- `downloads` — by download count

Filter by `category` at query time.
