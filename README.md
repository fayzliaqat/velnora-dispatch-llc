<div align="center">

<img src="public/dark.svg" alt="Velnora Dispatch LLC" width="390" />

<br /><br />

<h3>YOUR TRUCK. YOUR TERMS.</h3>

<i>Nationwide truck dispatch and round-the-clock driver support for independent carriers and small fleets.</i>

<br /><br />

[![Commercial platform](https://img.shields.io/badge/COMMERCIAL_PLATFORM-111B2B?style=for-the-badge&logo=truck&logoColor=FF812C)](#the-business)
[![Private repository](https://img.shields.io/badge/PRIVATE_REPOSITORY-111B2B?style=for-the-badge&logo=github&logoColor=FF812C)](https://github.com/fayzliaqat/velnora-dispatch-llc)
[![Production build](https://img.shields.io/badge/LOCAL_BUILD-PASSED-277D52?style=for-the-badge)](#quality-assurance)

[![Next.js](https://img.shields.io/badge/Next.js-16-080E18?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-111B2B?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-111B2B?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-111B2B?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Local_DB-111B2B?style=flat-square&logo=docker)](https://www.docker.com/)

[Business](#the-business) · [Experience](#digital-experience) · [Architecture](#system-architecture) · [Development](#local-development) · [Deployment](#production-deployment)

</div>

---

![Velnora Dispatch homepage, showing a cinematic orange semi-truck at dusk](docs/screenshots/home1440.webp)

<div align="center">

**VELNORA DISPATCH LLC** &nbsp; / &nbsp; Sheridan, Wyoming &nbsp; / &nbsp; Nationwide United States

</div>

> [!IMPORTANT]
> **Release status — Pre-launch.** The application has been implemented, tested locally and committed to a private repository. The purchased domain is `velnoradispatch.com`. Production hosting, database connectivity, DNS, live mail and bot verification still require configuration and acceptance testing.

## The business

Velnora Dispatch LLC provides dispatch assistance to American owner-operators and small motor carriers. The website creates a central point for prospective carriers to understand the company's services, examine supported equipment, evaluate the economics of a proposed trip and begin the onboarding conversation with dispatch.

The platform combines a customer-facing commercial website with a private operational inbox. It connects inquiries to action through structured lead records, assigned statuses, internal notes, follow-up dates and email notifications.

| Business information | Details |
| :--- | :--- |
| Legal business name | Velnora Dispatch LLC |
| Business address | 30 N Gould St Ste R, Sheridan, WY 82801 |
| Coverage | Nationwide across the United States |
| Driver support | 24 hours a day, seven days a week |
| Main phone | [+1 (304) 832-9408](tel:+13048329408) |
| Additional line | [+1 (316) 550-0947](tel:+13165500947) |
| Business email | [velnoradispatchllc@gmail.com](mailto:velnoradispatchllc@gmail.com) |
| WhatsApp | [Contact dispatch](https://wa.me/13048329408) |
| Purchased domain | `velnoradispatch.com` |

### Dispatch services

| Service | Carrier needs addressed |
| :--- | :--- |
| Truck dispatch services | Day-to-day coordination, check-ins and appointment updates |
| Load finding & booking | Suitable freight opportunities, pickup and delivery requirements |
| Broker communication | Scheduling, updates and communication with brokers |
| Rate negotiation | Review of offers, operating costs and commercial terms |
| Route & lane planning | Deadhead distance, preferred lanes and home-time planning |
| Invoice & paperwork assistance | Organization of load-related paperwork and invoices |
| 24/7 driver support | Dispatch assistance with delays, appointment changes and missing information |

### Supported equipment

| Equipment | Operational discussion |
| :--- | :--- |
| Dry van | General freight, trailer dimensions and loading requirements |
| Reefer | Temperature requirements and appointment coordination |
| Flatbed | Deck dimensions, securement and loading conditions |
| Step deck | Deck capacity, freight height and route considerations |
| Power only | Trailer collection, compatibility and return requirements |

Box truck inquiries are evaluated according to availability. Services and equipment pages are controlled centrally through the approved business profile.

---

## Digital experience

The visual identity draws on American highway photography, industrial geometry and bold editorial typography. The interface uses a deep midnight palette, signature orange accents and high-contrast labels across desktop, tablet and mobile layouts.

| Desktop experience | Mobile experience |
| :--- | :---: |
| <img src="docs/screenshots/home1440.webp" alt="Desktop homepage" width="620" /> | <img src="docs/screenshots/home390.webp" alt="Mobile homepage" width="230" /> |

### Carrier onboarding

<img src="docs/screenshots/get-started1440.webp" alt="Carrier inquiry form" width="100%" />

The four-stage carrier inquiry form collects contact details, carrier information and dispatch preferences before final review. It uses input validation, consent, optional carrier identifiers and clear confirmation or error states.

The onboarding checklist covers MC authority, DOT number, W-9, certificate of insurance, carrier information form and notice of assignment where applicable. Sensitive documents are handled separately through an approved secure transfer process. The website form begins an inquiry; actual dispatch terms require a separate agreement.

### Trip profitability calculator

<img src="docs/screenshots/resources1440.webp" alt="Trip revenue and cost calculator" width="100%" />

The calculator evaluates a prospective load using carrier-supplied values. All calculations run locally in the browser.

| Example trip | Input |
| :--- | ---: |
| Loaded miles | 400 |
| Deadhead miles | 100 |
| Gross offer | $1,200 |
| Diesel price | $4.00 / gal |
| Fuel economy | 5 MPG |
| Tolls | $20 |
| Other trip expenses | $10 |
| Illustrative dispatch fee | 5% |
| **Estimated remaining revenue** | **$710** |

The example is illustrative and does not represent Velnora's actual fee. Remaining revenue excludes expenses the carrier has not entered.

### Private dispatch inbox

The administrator dashboard supports the daily business workflow.

- Invitation-only access with authenticator-based MFA.
- Real carrier and general contact records.
- Search, filtering, sorting and pagination.
- Follow-up dates, status changes and internal notes.
- Click-to-call and click-to-email actions.
- Notification state and audit history.
- CSV export with formula-injection protection.

| Status | Meaning |
| :--- | :--- |
| New | Inquiry received and awaiting review |
| Contacted | Initial contact has been made |
| Qualified | Carrier fit has been reviewed |
| Follow-up | Requires another conversation or scheduled action |
| Onboarded | Carrier has completed the separate onboarding process |
| Closed | Inquiry has concluded |

---

## System architecture

```mermaid
flowchart TD
    A["Carrier / visitor"] --> B["Next.js commercial website"]
    B --> C["Inquiry validation + rate limiting"]
    C --> D["Cloudflare Turnstile"]
    C --> E["PostgreSQL"]
    E --> F["Transactional notification queue"]
    F --> G["Resend email delivery"]
    G --> H["Business owner inbox"]
    I["Authorized administrator"] --> J["Password + authenticator MFA"]
    J --> K["Private lead dashboard"]
    K --> E
    L["Scheduled job / every 5 min"] --> F
    classDef core fill:#152638,stroke:#FF812C,color:#FFFFFF
    class B,C,E,F,J,K core
```

The application uses a modular Next.js architecture with server-rendered pages, interactive React components and server-side business logic. PostgreSQL stores inquiries and related operational records. Notification jobs are created in the same transaction as new leads, preserving the record if a delivery provider is unavailable.

### Technology stack

| Layer | Technology |
| :--- | :--- |
| Web framework | Next.js App Router |
| Interface | React, CSS, Lucide icons |
| Type system | TypeScript |
| Typography | Barlow Condensed, Manrope |
| Data validation | Zod |
| Storage | PostgreSQL, Postgres.js |
| Authentication | Scrypt, TOTP via OTPAuth, opaque server-side sessions |
| Bot prevention | Cloudflare Turnstile |
| Transactional email | Resend |
| Local infrastructure | Docker Compose |
| Planned managed hosting | Vercel Pro, Supabase PostgreSQL |
| Automated verification | Node test runner, Playwright, axe, ESLint, Prettier |
| Continuous integration | GitHub Actions |

### Request lifecycle

1. A carrier completes a contact or onboarding form.
2. The server validates the origin, content type, request size and schema.
3. Shared rate limits and the production bot challenge are evaluated.
4. The inquiry and notification records are committed atomically.
5. The carrier receives a confirmation after the database operation succeeds.
6. The notification worker attempts delivery and records its state.
7. An authenticated administrator reviews the inquiry, adds follow-up details and updates the status.

### Database model

| Table | Responsibility |
| :--- | :--- |
| `inbox.leads` | Carrier and contact inquiries, status and follow-up |
| `inbox.admins` | Invited administrators and protected credentials |
| `inbox.sessions` | Server-side sessions |
| `inbox.notes` | Internal inquiry notes |
| `inbox.audit` | Administrative activity and status history |
| `inbox.mail` | Persistent notification queue |
| `inbox.limits` | Shared time-bound request counters |
| `inbox.metrics` | Optional aggregate activity metrics |

Schema and grants are maintained in [db/001.sql](db/001.sql).

---

## Security and data protection

| Control | Implementation |
| :--- | :--- |
| Input integrity | Strict server-side schemas and bounded JSON requests |
| Database access | Parameterized queries, restricted runtime role and row-level security |
| Admin authentication | Password hashing, encrypted TOTP secrets and replay prevention |
| Sessions | Random hashed tokens, expiration and secure cookie settings in production |
| Request abuse | Distributed PostgreSQL rate limiting and production Turnstile verification |
| Browser protection | Content Security Policy, frame restrictions and security headers |
| Duplicate protection | Inquiry idempotency and unique queued notifications |
| Email reliability | Persistent job records, bounded retries and provider idempotency |
| Audit trail | Administrative events recorded independently from lead notes |
| Secret management | Environment variables ignored by Git, tracked-file scanning |
| Spreadsheet safety | CSV formula escaping for exported values |

See the [security and threat model](docs/security.md) for residual risks, access review, incident response, backups and data retention. Production TLS, provider configuration and recovery procedures require release testing.

---

## Local development

### Prerequisites

| Requirement | Recommended |
| :--- | :--- |
| Runtime | Node.js 24 |
| Package manager | npm 11 |
| Database | Docker Desktop with Linux containers |
| Version control | Git |
| Test browser | Chrome or Playwright Chromium |

### 1. Install dependencies

```powershell
git clone https://github.com/fayzliaqat/velnora-dispatch-llc.git
Set-Location velnora-dispatch-llc
npm.cmd ci
```

Access to the private repository is required.

### 2. Start the local database

```powershell
npm.cmd run local
```

This creates local secrets if absent, starts PostgreSQL 17 on loopback port 55439 and applies the schema. Keep the private environment file with its database volume.

### 3. Launch the application

```powershell
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Local route | Purpose |
| :--- | :--- |
| [Homepage](http://localhost:3000/) | Public brand and conversion experience |
| [Services](http://localhost:3000/services) | Dispatch service catalog |
| [Truck types](http://localhost:3000/truck-types) | Equipment information |
| [Carrier onboarding](http://localhost:3000/get-started) | Multi-step inquiry |
| [Trip calculator](http://localhost:3000/resources) | Trip cost analysis |
| [Contact](http://localhost:3000/contact) | Direct contact and inquiries |
| [Admin sign-in](http://localhost:3000/admin/login) | Private owner access |

### 4. Provision an administrator

```powershell
node --env-file=.env.local scripts/admin.mjs you@example.com
```

Replace the example with the approved email. The script generates a private invitation file containing the password and TOTP setup key. Save these in a password manager and authenticator, then remove the temporary file securely. The `ADMIN_EMAIL` variable may supply the default invited address. [Owner handbook](docs/owner.md).

### 5. Stop local infrastructure

```powershell
docker compose --env-file .env.local stop
```

This pauses the database while preserving its volume.

### Environment configuration

Use [.env.example](.env.example) as the production configuration reference.

| Variable | Purpose |
| :--- | :--- |
| `SITE_URL` | Canonical application origin |
| `DATABASE_URL` | Restricted PostgreSQL connection |
| `DATABASE_CA` | Certificate authority for database TLS when required |
| `ADMIN_KEY` | 32-byte hex key protecting authenticator secrets |
| `CRON_SECRET` | Independent credential for scheduled jobs |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public bot challenge identifier |
| `TURNSTILE_SECRET` | Private server-side challenge validation key |
| `RESEND_API_KEY` | Transactional mail API credential |
| `MAIL_FROM` | Verified sending address |
| `OWNER_EMAIL` | Private lead notification destination |
| `ADMIN_EMAIL` | Default invitation address |
| `SEND_RECEIPTS` | Enable approved carrier acknowledgments |
| `PUBLIC_LAUNCH` | Enable production search indexing |
| `SEARCH_CONSOLE` | Optional verification token |
| `ANALYTICS` | Optional aggregate activity tracking |

Operator database credentials belong in a separate ignored environment file. Keep production credentials in the hosting provider's sensitive settings.

---

## Production deployment

<div align="center">

[![Vercel](https://img.shields.io/badge/Vercel-Web_%26_API-101827?style=for-the-badge&logo=vercel)](https://vercel.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-101827?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Resend](https://img.shields.io/badge/Resend-Email-101827?style=for-the-badge&logo=resend)](https://resend.com/)
[![Cloudflare](https://img.shields.io/badge/Turnstile-Bot_Protection-101827?style=for-the-badge&logo=cloudflare)](https://www.cloudflare.com/)

</div>

| Destination | Configuration |
| :--- | :--- |
| Canonical domain | `https://velnoradispatch.com` |
| Alternate hostname | `www.velnoradispatch.com` → canonical redirect |
| Source branch | `main` |
| Hosting framework | Next.js |
| Database | Managed PostgreSQL with restricted application role |
| Notification schedule | Every five minutes |
| Email sender | Verified domain or sending subdomain |
| HTTPS | Managed certificate issued after DNS verification |

### Release sequence

- [x] Website, backend and administrator workflow implemented
- [x] Local production build and automated checks passed
- [x] Private repository configured
- [x] Business domain purchased
- [ ] Managed production database configured and migration verified
- [ ] Vercel commercial hosting and environment variables configured
- [ ] Domain DNS, canonical redirect and HTTPS verified
- [ ] Resend domain and email authentication verified
- [ ] Production Turnstile widget configured
- [ ] Administrator invited and real MFA sign-in tested
- [ ] End-to-end live lead delivery and recovery checked
- [ ] Final owner approval and search indexing enabled

**Follow the complete [production deployment guide](docs/deployment.md).** It includes database provisioning, DNS, environment setup, administrator invitation, mailbox configuration, rollback and release verification. Budget estimates are maintained in [hosting and domain costs](docs/costs.md).

---

## Quality assurance

[![Validation workflow](https://github.com/fayzliaqat/velnora-dispatch-llc/actions/workflows/check.yml/badge.svg)](https://github.com/fayzliaqat/velnora-dispatch-llc/actions/workflows/check.yml)

### Verified local results

| Check | Result |
| :--- | :---: |
| Production build | Passed |
| Unit tests | 6 passed |
| Integration checks | 2 passed |
| Playwright suites | 5 passed |
| Smoke checks | 9 passed |
| TypeScript, ESLint, Prettier | Passed |
| Responsive testing | 9 viewport widths |
| Published public routes | 26 checked |

The tests exercise real isolated PostgreSQL records, carrier and contact inquiries, invitation-based MFA, admin authorization, updates, CSV export, duplicate handling and validation. Resend and Turnstile responses were mocked. See [QA results](docs/testing.md).

### Earlier local Lighthouse benchmark

| Performance | Accessibility | Best practices | SEO |
| :---: | :---: | :---: | :---: |
| **100** | **100** | **96** | **69** |

The benchmark was recorded before the expanded carrier profile and under simulated mobile conditions. Search indexing was deliberately disabled. Earlier LCP was 1.4 seconds and CLS was 0. Field performance and the current production site remain to be measured.

### Development commands

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
npm.cmd run check
npm.cmd run e2e
npm.cmd audit
node scripts/scan.mjs
```

Production-like local preview:

```powershell
npm.cmd run preview
```

In another terminal:

```powershell
node scripts/smoke.mjs
```

To regenerate the screenshots after a visual change, run `node scripts/screens.mjs`. Each QA execution creates an isolated test database with synthetic records. GitHub Actions runs validation against local CI infrastructure, using separate development configuration.

---

## Repository structure

```text
velnora-dispatch-llc/
├── app/
│   ├── [[...path]]/        Public route rendering and metadata
│   ├── admin/             Private inbox and login pages
│   ├── api/[action]/      Server-side inquiry and admin operations
│   ├── layout.tsx         Shared global shell
│   ├── style.css          Brand, responsive layouts and UI
│   ├── robots.ts          Search crawler directives
│   └── sitemap.ts         Search discovery
├── components/            Forms, calculator, layout, admin and equipment
├── lib/
│   ├── business.ts        Business information and approved services
│   ├── pages.ts           Public content registry
│   ├── schema.ts          Input validation and calculator logic
│   └── server.ts          Database, authentication and notifications
├── db/001.sql             PostgreSQL schema, RLS and runtime privileges
├── public/                Brand identity, photography and licensed fonts
├── scripts/               Setup, provisioning, QA and smoke checks
├── tests/                 Unit, integration and browser verification
├── docs/                  Deployment, security and business handover
├── .github/workflows/     CI validation
├── .env.example           Environment variable template
├── compose.yaml           Local PostgreSQL infrastructure
└── vercel.json            Production scheduled-job configuration
```

### Maintaining commercial content

Update approved business information in [lib/business.ts](lib/business.ts) and public copy in [lib/pages.ts](lib/pages.ts). Service and equipment routes, navigation and sitemap eligibility follow the approved path list. Review the route tests and rebuild after changes. Fees, policies and agreement language should reflect actual approved commercial terms.

### Documentation library

| Document | Contents |
| :--- | :--- |
| [Requirements](docs/requirements.md) | Project acceptance criteria |
| [Industry research](docs/research.md) | Dispatch, competitor and regulatory research |
| [Architecture](docs/architecture.md) | Application and persistence design |
| [Brand and design system](docs/design-system.md) | Typography, palette, imagery and interaction |
| [Security](docs/security.md) | Threat review, data protection and recovery |
| [Testing](docs/testing.md) | Verified results and outstanding checks |
| [Deployment](docs/deployment.md) | Complete production rollout procedure |
| [Operating costs](docs/costs.md) | Hosting, providers and domain research |
| [Owner handbook](docs/owner.md) | Daily inbox operations and maintenance |
| [Owner checklist](docs/owner-checklist.md) | Business approval and release requirements |
| [Technical decisions](docs/decisions.md) | Project architecture decisions |

### Troubleshooting

| Symptom | Checks |
| :--- | :--- |
| Database unavailable | Docker health, connection URL, TLS and migrations |
| Inquiry returns 403 | Exact site origin and Turnstile configuration |
| Inquiry returns 429 | Wait for the rate window to reset |
| Inquiry returns 503 | Database connectivity and provider configuration |
| Admin sign-in fails | Invited identity, password, synchronized time, fresh TOTP code |
| Notification remains pending | Worker execution, API credentials and verified sender |
| Domain fails verification | Registrar DNS records and propagation |
| Search listing is absent | Launch flag, robots, sitemap and Search Console |

---

<div align="center">

<img src="public/dark.svg" alt="Velnora Dispatch LLC" width="250" />

<br />

**Commercial website and carrier inquiry platform**

Sheridan, Wyoming &nbsp; • &nbsp; Nationwide United States

[Email dispatch](mailto:velnoradispatchllc@gmail.com) &nbsp; • &nbsp; [WhatsApp](https://wa.me/13048329408)

<br />

© Velnora Dispatch LLC. All rights reserved. Proprietary application source. Third-party packages and fonts retain their respective licenses.

</div>
