# AgriSense Frontend (Angular 21)

## Installation
1. Extract this folder into `C:\Users\lenovo\Desktop\agrisense\frontend`.
2. Open CMD in that folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open http://localhost:4200.

## Backend assumptions to verify
- NestJS API: http://localhost:3000
- Login: POST /auth/login with { email, password }
- Token is read from `access_token`, `accessToken`, or `token` and stored as `agrisense_token`.
- GET /sensors, GET /alerts, GET /audit-logs.
- Alert update currently assumes PATCH /alerts/:id/status with { status }. If your controller uses a different route, update `src/app/core/api.service.ts`.
- Socket.IO server at http://localhost:3000 and events: telemetry.created, alert.created, alert.updated.
- Socket handshake sends `auth: { token }`. If your gateway expects a `Bearer ` prefix or another property, adjust `src/app/core/events.service.ts`.

## Notes
This is a starter frontend tailored to the AgriSense API details shared so far. It includes Dashboard, Alerts, Audit Logs, Login, REST API integration, and Socket.IO event listeners. The telemetry GET route and alert status PATCH route should be checked against the actual backend controllers before relying on those specific screens/actions.
