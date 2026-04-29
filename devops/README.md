# DevOps

## Layout

```
devops/
├── nginx/
│   ├── edge.conf      # Nginx reverse proxy (ports 80/443)
│   └── certs/         # SSL certs (mounted read-only)
└── README.md
```

## Production deployment

1. Copy and edit the env file with real values:
   ```bash
   cp .env.prod.example .env.prod
   # Set PUBLIC_URL, JWT_SECRET, POSTGRES_PASSWORD
   ```

2. Build & run:
   ```bash
   docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
   ```

3. Health check:
   ```bash
   curl http://your-host/api/health
   ```

4. Enable HTTPS:
   - Issue a certificate from Let's Encrypt (certbot DNS-01 or HTTP-01)
   - Place `fullchain.pem` and `privkey.pem` under `devops/nginx/certs/`
   - Uncomment the `server { listen 443 ssl ... }` block in [edge.conf](nginx/edge.conf)
   - Restart: `docker compose -f docker-compose.prod.yml restart nginx`

## Backup

```bash
# Database
docker compose -f docker-compose.prod.yml exec db \
  pg_dump -U photo photovault | gzip > backup-$(date +%F).sql.gz

# Storage volume
docker run --rm -v photovault_storage_data:/data -v $PWD:/backup alpine \
  tar czf /backup/storage-$(date +%F).tar.gz -C /data .
```

## Scaling tips

- **Storage**: replace local FS with S3 / MinIO (rewrite [storage.service.ts](../backend/src/services/storage.service.ts) using `@aws-sdk/client-s3`).
- **Image queue**: use BullMQ + Redis for heavy thumbnail / re-encode workers.
- **CDN**: put CloudFront / Cloudflare in front of Nginx.
- **Observability**: add Prometheus + Grafana, or an OpenTelemetry SDK.
