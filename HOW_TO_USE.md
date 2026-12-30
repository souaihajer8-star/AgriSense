# How to Use

1. Configure environment variables using .env.example.
2. Run docker compose up -d.
3. Open http://localhost:4200.
4. Open Swagger at http://localhost:3000/api/docs.
5. Use the application pages for farms, zones, devices, alerts, audit logs and analytics.
6. Stop with docker compose stop.

MySQL data is stored in a Docker volume. Do not use docker compose down -v unless you intend to delete the database volume.
