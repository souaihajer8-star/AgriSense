# Deployment

Local deployment uses Docker Compose.

Start: docker compose up -d --build
Inspect: docker compose ps
Stop: docker compose stop

Production requires HTTPS, persistent database storage, secure environment variables, restricted CORS, backups, monitoring and rollback procedures.

Local Docker startup has been verified. Public cloud deployment is not confirmed.
