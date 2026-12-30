# Architecture

Angular frontend communicates with the NestJS backend through REST and Socket.IO.

The backend uses TypeORM to access MySQL.

A simulator generates synthetic sensor readings. The backend validates and stores telemetry, evaluates configured rules and creates alerts. The frontend displays monitoring information.

Main modules include authentication, organizations, farms, zones, sensors, telemetry, rules, alerts, audit logs and events.

Server-side authorization and tenant isolation must be verified for every endpoint.
