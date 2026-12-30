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
