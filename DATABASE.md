# Database

AgriSense uses MySQL 8 with TypeORM.

The domain includes users, organizations, farms, zones, sensors, telemetry readings, rules, alerts and audit logs.

MySQL data persists through a Docker named volume.

Entity definitions are available in backend/src. Verify versioned migrations and reproducible seed data before production deployment.

Never commit real database credentials.
