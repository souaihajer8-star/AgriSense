$files = @{
"README.md" = @"
# AgriSense
GreenTech platform for monitoring simulated agricultural sensors.

## Stack
- Angular and TypeScript
- NestJS and TypeScript
- MySQL 8
- TypeORM
- Socket.IO
- Docker Compose

## Features
- Authentication and role-based access
- Organizations, farms and zones
- Virtual sensors and telemetry
- Rules and alerts
- Incident management
- Audit logs
- Analytics and CSV export
- Rule-based irrigation recommendations
- Swagger API documentation

## Local execution
Run: docker compose up -d --build

Frontend: http://localhost:4200
Backend: http://localhost:3000
Swagger: http://localhost:3000/api/docs

Data is simulated. Some requirements remain incomplete; see LIMITATIONS.md.
"@

"HOW_TO_USE.md" = @"
# How to Use

1. Configure environment variables using .env.example.
2. Run docker compose up -d.
3. Open http://localhost:4200.
4. Open Swagger at http://localhost:3000/api/docs.
5. Use the application pages for farms, zones, devices, alerts, audit logs and analytics.
6. Stop with docker compose stop.

MySQL data is stored in a Docker volume. Do not use docker compose down -v unless you intend to delete the database volume.
"@

"ARCHITECTURE.md" = @"
# Architecture

Angular frontend communicates with the NestJS backend through REST and Socket.IO.

The backend uses TypeORM to access MySQL.

A simulator generates synthetic sensor readings. The backend validates and stores telemetry, evaluates configured rules and creates alerts. The frontend displays monitoring information.

Main modules include authentication, organizations, farms, zones, sensors, telemetry, rules, alerts, audit logs and events.

Server-side authorization and tenant isolation must be verified for every endpoint.
"@

"DATABASE.md" = @"
# Database

AgriSense uses MySQL 8 with TypeORM.

The domain includes users, organizations, farms, zones, sensors, telemetry readings, rules, alerts and audit logs.

MySQL data persists through a Docker named volume.

Entity definitions are available in backend/src. Verify versioned migrations and reproducible seed data before production deployment.

Never commit real database credentials.
"@

"API.md" = @"
# API

Local base URL: http://localhost:3000

Swagger UI: http://localhost:3000/api/docs

The NestJS backend exposes endpoints for authentication, organizations, farms, zones, sensors, telemetry, rules, alerts and audit logs.

Global request validation is enabled. Protected endpoints use JWT authentication.

Review endpoint schemas, response examples, errors and authorization requirements before treating the API reference as complete.
"@

"SECURITY.md" = @"
# Security

Current mechanisms include JWT authentication, bcryptjs password handling, role-based authorization, request validation and selected audit logging.

Production recommendations:
- Use HTTPS.
- Rotate exposed credentials.
- Restrict CORS to trusted frontend origins.
- Do not expose MySQL publicly.
- Use strong secrets.
- Review tenant isolation.
- Restrict audit log access.
- Add rate limiting.
- Never commit .env files or secrets.

This is not a formal security audit.
"@

"DEPLOYMENT.md" = @"
# Deployment

Local deployment uses Docker Compose.

Start: docker compose up -d --build
Inspect: docker compose ps
Stop: docker compose stop

Production requires HTTPS, persistent database storage, secure environment variables, restricted CORS, backups, monitoring and rollback procedures.

Local Docker startup has been verified. Public cloud deployment is not confirmed.
"@

"TESTING.md" = @"
# Testing

Backend tests: npm test -- --runInBand
Backend build: npm run build
Frontend build: npm run build

Latest recorded backend test result: 1 test passed and 6 suites failed. Failures included ESM module loading and missing repository providers.

The target of 25 meaningful automated tests and a load-test report has not been demonstrated. Rerun tests after fixing the test configuration.
"@

"AI_USAGE.md" = @"
# AI Usage Disclosure

ChatGPT (OpenAI) was used for technical guidance, troubleshooting and documentation assistance.

Suggested code and configuration changes were reviewed and applied by the developer. Local builds, Docker startup and Swagger access were manually checked.

AI-generated suggestions may be incomplete or incorrect. Features must be independently verified.
"@

"LIMITATIONS.md" = @"
# Limitations

- Latest Jest run: 1 test passed, 6 suites failed.
- At least 25 meaningful automated tests have not been demonstrated.
- Full Swagger schemas and examples need review.
- Crops management module has not been confirmed.
- Versioned migrations and reproducible seeds need verification.
- Full tenant isolation needs testing.
- Offline sensor alerts and escalation need verification.
- Recommendations are rule-based, not AI-generated.
- Water savings calculations need validation.
- Public cloud deployment and HTTPS are not confirmed.
- Load testing and accessibility evidence are not confirmed.
- Simulator configuration and all required scenarios need verification.

See the source code and assessment brief for the complete implementation status.
"@
}

foreach ($name in $files.Keys) {
    Set-Content -Path $name -Value $files[$name] -Encoding UTF8
}

Write-Host "AgriSense documentation files created."