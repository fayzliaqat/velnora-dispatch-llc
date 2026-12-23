# Architecture
Next App Router → validated route handlers → restricted PostgreSQL role → transactional outbox → Resend. Separate owner authentication and session checks. Public content is version controlled. Future portals require separate identities and tenant policies. Keep documents in private scoped storage after review, use separate audited jobs for CRM and billing.
