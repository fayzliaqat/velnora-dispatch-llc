# Velnora Dispatch LLC

A carrier inquiry website with a trip calculator and a private owner inbox. Private GitHub source with a local preview. No paid resources or public deployment.

![Homepage](docs/screenshots/home1440.webp)

## Windows setup

Use Node 24, npm 11, Docker Desktop with Linux containers, Git and Chrome. In PowerShell from this folder on a fresh checkout:

```powershell
npm.cmd ci
npm.cmd run local
npm.cmd run dev
```

Open [localhost](http://localhost:3000) using that hostname for forms. Stop the running preview before starting another server. Local setup creates .env.local with random secrets once, starts PostgreSQL 17 bound to loopback on port 55439 and applies db/001.sql. Keep that file with its database volume. Use `docker compose --env-file .env.local stop` to pause the database.

## Private access

Run `node --env-file=.env.local scripts/admin.mjs you@example.com` with the authorized local email. On a secured computer open the indicated private invite file, store the password in a password manager and enroll its secret as a manual time-based key in an authenticator. Securely remove the file immediately. Do not share or sync it. Visit [/admin/login](http://localhost:3000/admin/login). No default owner exists. Set ADMIN_EMAIL in the private environment to use the invite script without an email argument. Set OWNER_EMAIL separately for owner notifications. Neither variable grants access by itself. See [owner guide](docs/owner.md) for recovery.

## Validation

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
npm.cmd run check
npm.cmd run e2e
npm.cmd audit
node scripts/scan.mjs
npm.cmd run preview
```

In another terminal run `node scripts/smoke.mjs` and optionally `node scripts/screens.mjs`. Build before checking generated types. Avoid rebuilding into an active server's .next directory. Each QA run creates a separate qa_ database and synthetic records, using port 3001. Periodically review local storage. Give CI no production credentials.

## Code map

- app and components contain the pages and forms. lib/pages.ts holds the copy. lib/business.ts owns contact information and the reviewed path list. Add newly approved paths without a leading slash. Update the approval counts in tests/unit.ts, review the menus and rebuild.
- lib/schema.ts holds Zod rules, CSV escaping and calculator math. For 400 loaded miles, 100 empty miles, $1,200 gross, $4 fuel at 5 MPG, $20 tolls, $10 other costs and a hypothetical 5% fee, remaining revenue is $710.
- lib/server.ts and app/api implement PostgreSQL operations, OTPAuth, Cloudflare Turnstile and Resend. Mail remains pending locally. See [.env.example](.env.example) and [deployment](docs/deployment.md).

## Troubleshooting

Check Docker Desktop and docker info on connection errors. Stop the prior local server for port collisions. Check SITE_URL and Turnstile on 403, wait ten minutes after 429 and confirm migrations and database availability on 503. Synchronize your clock and use a fresh MFA code. Check provider logs for actual email delivery.

[Research](docs/research.md) · [Design](docs/design-system.md) · [Security](docs/security.md) · [QA](docs/testing.md) · [Owner approvals](docs/owner-checklist.md) · [Costs](docs/costs.md)
