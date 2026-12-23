# Architecture
Next App Router → validated route handlers → restricted PostgreSQL role → transactional outbox → Resend. Separate owner authentication and session checks. Public content is version controlled. Future portals require separate identities and tenant policies. Keep documents in private scoped storage after review, use separate audited jobs for CRM and billing.

## Data boundaries

The optional catch-all resolves only entries in lib/pages.ts. Approved topics feed navigation, sitemap, related links and preselection. The trip calculator operates in client memory. Legal text is marked for review until PUBLIC_LAUNCH. The root reads a per-request nonce from proxy.ts.

Contact and carrier records share an inbox.leads table with a discriminator and validated JSON details. A UUID persists through network retries on the same form. Duplicate database inserts do nothing. Mail rows are inserted only for new leads. Immediate post-response delivery and the five-minute worker share a locking queue. Analytics opt-in configuration sends allowlisted event names to aggregate daily rows.

Private sessions are opaque random tokens. Server components and API handlers both verify session state. Audit events hold status history. Notes remain separate. The dashboard paginates 20 rows and exports all rows, suitable for modest volume. Move exports to a short-lived private asynchronous job if volume grows.

Future e-signatures require independent legal and identity review. Use authenticated, verified event ingestion for external integrations, separate limited roles for dispatchers and carrier users, tenant isolation tests and revocable object access. Do not repurpose initial inquiry consent for marketing.
