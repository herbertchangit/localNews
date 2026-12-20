# Local News Channel

A responsive public news site and newsroom management dashboard backed by Express, PostgreSQL, Prisma, JWT/RBAC, and Swagger.

## Run with Docker

```bash
docker compose up --build
```

Open `http://localhost:18080`. The database and demo content are prepared automatically. The newsroom dashboard is at `/newsroom`, API health at `/api/health`, and interactive API documentation at `/api/docs`.

Demo accounts all use `Demo123!`: `admin@local.news`, `editor@local.news`, `reporter@local.news`, and `reader@local.news`.

## Recycling ledger recognition (optional)

Capture or upload a JPEG, PNG or WebP image on the Recycling page. When OCR is enabled, a new image automatically fills empty material rows; existing entries can be replaced with the Recognize material rows button after confirmation. Review all entries before saving. Unreadable numbers remain blank and reported totals are calculated from verified inputs, not from model-generated totals.

To activate recognition, set `RECYCLING_OCR_ENABLED=true` and supply an OpenAI API key through `OPENAI_API_KEY` in the deployment environment (never commit the key). The optional `RECYCLING_OCR_MODEL` defaults to `gpt-5-mini`. Enabling this feature sends captured ledger images to the OpenAI API and incurs API usage charges. The request does not include the account credentials, and response storage is disabled. Manual entry remains available without a key.

For production using the internal Docker network, explicitly add the OCR egress override when enabling the integration:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml -f docker-compose.ocr.yml up -d --build app
```

## Production notes

Set a long random `JWT_SECRET`, use managed PostgreSQL credentials, put the service behind HTTPS, and replace `prisma db push` with versioned migrations before deployment.
