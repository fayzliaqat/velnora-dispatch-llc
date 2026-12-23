# Initial local QA report · 23 December 2026

**Local build verified. Public launch pending.** These results predate the expanded carrier profile and private GitHub push. No public deployment or live email verification. Docker Desktop 28.4 with PostgreSQL 17, Node 24.18, Windows 11 and Chrome. See [setup and commands](../README.md).

## Evidence

| Check | Result |
|---|---|
| Next production build, TypeScript, ESLint, Prettier | Passed. Build uses webpack. |
| npm audit | 0 known vulnerabilities reported. ESLint 9 install emitted an end-of-support warning. Plan a compatible migration. |
| Node unit tests | 6 passed. Calculator, zero/invalid inputs, optional costs, CSV formula escaping, topic gating, dial links and schemas. |
| Integration checks | 2 passed. Real test PostgreSQL queue plus mocked failed/accepted email and idempotency, mocked bot response validation. |
| Playwright | 5 passed in 18.1 seconds on final run. Includes real PostgreSQL test records, MFA sign-in, anonymous denial, filters, notes, status, CSV, session expiry, duplicate requests, origin, limits, invalid/oversized input, network retry, form review and calculator. |
| Local smoke checks | 9 passed including 401 export and genuine HTTP 404. Separate handler check with unreachable local DB returned generic 503. |
| Layout | No horizontal overflow across 12 public routes and login at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px. Internal page links checked against route registry. |
| Accessibility | Tested axe WCAG A/AA tags on these routes at desktop, no violations reported. Browser keyboard test covered Tab, Escape and Enter on skip link and menu. No manual screen-reader certification. |
| Review | Desktop, tablet and phone captures. Corrected wordmark clipping, tablet contrast, excessive FAQ space, visible spam field, optional carrier inputs and missing-page response status. |

[Desktop](screenshots/home1440.webp) · [Tablet](screenshots/home768.webp) · [Phone](screenshots/home390.webp) · [Inquiry](screenshots/get-started1440.webp) · [Calculator](screenshots/resources1440.webp)

## Local mobile Lighthouse

Run `npx lighthouse http://localhost:3000 --chrome-flags="--headless" --output=json --output-path=.local/final.json --quiet` against the production build. One simulated mobile homepage sample after font preloading. Performance 100, accessibility 100, best practices 96 and SEO 69. Indexing deliberately blocked. FCP 0.8s, LCP 1.4s, TBT 40ms, CLS 0, transferred 426 KiB. Previous CLS was 0.103. Budget 500 KiB initial mobile, LCP ≤2.5s and CLS ≤0.1. No field INP data. Measure INP ≤200ms at the 75th percentile after launch. Lighthouse flagged a CSP inspector issue. Check the live widget and browser reports before release, retaining restrictive policy.

## Remaining gates

- Follow [deployment](deployment.md), [owner approvals](owner-checklist.md), [security](security.md) and [annual cost estimate](costs.md). Budget $45/month plus a standard $11.17 annual domain before extras.
- Confirm real TLS pooler, RLS against anonymous provider clients, Turnstile, production headers, DNS, mailbox authentication and actual receipt. No hosted CI run or restoration drill. Email tests measure provider acceptance with a mock only.
- Check physical iOS and Android devices, Safari and Firefox, zoom, assisted navigation, legal language, approved equipment accuracy and any analytics consent. No independent penetration test or compliance claim.
- Protect admin browsing history and redact query strings in hosting logs because searches can contain contact information. Review authentication and provisioning with a security professional. Recovery is operator-assisted. No self-service password reset.
- QA databases remain isolated in local Docker. The main development inbox is independent. No synthetic customers were loaded into a live environment.

## Carrier profile verification

After enabling seven services and five equipment pages, all 26 public routes and login passed the route and responsive checks. All five browser suites, six unit tests, two integration checks, nine smoke checks, lint, formatting, type checking and production build passed locally. Lighthouse scores above refer to the earlier design.
