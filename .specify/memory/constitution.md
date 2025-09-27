# ChartKat Constitution

## Core Principles

### I. Frontend-Only Boundary (Non-Negotiable)
- No server-side business logic or persistence in this repo.
- Interact with external services only via browser-safe APIs (`fetch`, WebSockets) respecting CORS.
- Secrets never ship to clients; use public, scoped tokens only.

### II. Performance First
- Lighthouse: Performance ≥ 90 on reference pages; TTI < 3s on mid-tier devices.
- JS budget enforced per route; code-split and lazy-load non-critical features.
- Optimize assets (images, fonts), prefer CSS/HTML over JS when possible.

### III. Accessibility by Default
- Conform to WCAG 2.1 AA; keyboard navigable; logical focus order.
- Provide ARIA where needed; color contrast checks in CI.
- Include automated a11y tests for critical flows.

### IV. Simplicity & Maintainability
- Favor small, typed components; avoid premature abstractions.
- Clear boundaries: UI components, state, utilities, and styles.
- Document complex interactions; keep dependencies minimal.

### V. Observability & Resilience
- Error boundaries catch render/runtime errors and show safe fallbacks.
- Structured console logging in development; redaction for PII.
- Optional client-side reporting hooks (batched, network-safe) with user consent.

## Additional Constraints & Standards
- Tech baseline: TypeScript, modern build tooling (e.g., Vite/ESBuild), component framework (React/Vue/Svelte) consistently across app.
- Browser support: Last 2 evergreen versions; progressive enhancement for older.
- Security: CSP compatible, no `eval`, sanitize any HTML, treat URLs as untrusted, escape user content.
- i18n: All user-facing strings translatable; RTL aware layouts where applicable.
- Theming: System-prefers-color-scheme aware; accessible color palettes.

## Development Workflow
- Branching and commits: Conventional Commits; small, focused PRs.
- CI quality gates: typecheck, lint/format, unit tests, a11y checks, bundle-size guard.
- Testing: Unit for logic, component tests for UI, smoke e2e on critical paths.
- Review: Two-party review for UX or contract changes; screenshots or story links required.
- Releases: Semantic versioning; changelog entries generated from commits; preview deploys per PR.

## Governance
- This constitution supersedes other practices in this repo when conflicted.
- Amendments require a PR including rationale, impact, and migration notes.
- All reviews verify compliance; deviations must be explicitly justified and time-boxed.

**Version**: 1.0.0 | **Ratified**: 2025-09-26 | **Last Amended**: 2025-09-26
