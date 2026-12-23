# Threat review

| Risk | Implemented response | Residual risk and operations |
|---|---|---|
| Anonymous reads or unauthorized updates | No public list, server session check per admin read/write, UUIDs, restricted SQL role and RLS | All invited users share inbox access. A stolen runtime database password has broad access. Never expose it or reuse this role for future customers. |
| Form abuse and spoofing | Strict Zod shape, JSON only, 16 KiB cap, exact origin, same-site cookies, shared atomic counters, production Turnstile hostname/action | Anonymous spam remains possible. Verify platform IP handling, challenge keys and abuse thresholds. Local test mode requires loopback URLs and is disabled on Vercel. |
| Credential theft | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) scrypt N=131072, per-user salt, TOTP protected with AES-GCM, one-time steps, hashed random session IDs, eight-hour HttpOnly strict cookies secure on hosted HTTPS | Protect provisioning files with OS account controls and encryption. MFA cannot prevent all phishing. Rotate credentials on compromise and revoke sessions. Rate caps can also delay valid users. |
| Injection and leakage | Bound queries, React escaping, static email bodies, CSV quoting and formula prefixes, no body logging, no permissive CORS, nonce CSP, frame denial | Inline styles permitted. Review CSP reports, provider log access and CSV handling. Protect endpoints and avoid storing sensitive notes. |
| Lost or duplicated submissions | Stable form UUID, transactional lead and mail insert, row locking, unique target, [provider idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys), four attempts ten minutes apart | Reloads generate fresh IDs. Provider acceptance does not confirm delivery. Inspect failed and stale pending jobs. Reconcile before any manual resend. |

Ten-minute buckets allow 12 inquiry requests per IP, 10 login attempts per IP and 8 per account. Local and unsupported platforms share a fallback bucket. Traffic counts are advisory and can be manipulated. No third-party analytics. Confirm consent before enabling aggregate counts. Audit records cover provisioning, login, changes and exports. No tamper-proof log or separate staff roles.

## Recovery and privacy

Keep inbox out of Supabase public schemas. Review access quarterly. For a compromised account revoke sessions as the operator, rotate factors and review exports. Rotate exposed provider keys, preserve incident evidence privately and assess notification obligations with counsel. Never log tokens.

Approve retention before launch. Suggested review of closed inquiries after 90 days, subject to legal obligations. Review IDs and dependencies, take an authorized backup and use an operator transaction for individual approved deletions. Notes and mail cascade, audit loses lead linkage. Remove exports and processor copies. The scheduled task expires sessions and rate buckets. No automatic lead purge.

Verify [Supabase backup coverage](https://supabase.com/docs/guides/platform/backups) and retention in the actual plan. Keep encrypted offsite logical backups of the inbox schema with independent recovery access. Protect ADMIN_KEY separately. Test restoring roles, schema, data and grants to an isolated project with mail disabled. Verify counts and RLS, invalidate restored sessions and reconcile deleted records and outstanding notifications before switching connections. Agree recovery objectives and document restore times. No recovery drill or professional security assessment has been performed.
