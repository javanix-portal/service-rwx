# Open RWX work

Reviewed against current code, API contract and workflows. Completed initial-release, error-translation and documentation tasks
have been removed. This review did not run GitHub CI, a live provider request, a cluster or a physical device.
Implementation checklists stay in `openspec/changes/`; future phases stay in [ROADMAP](ROADMAP.md).

## Delivery and live verification

- [ ] **Enable chart publication:** `.github/workflows/ci.yml` still sets `publish-chart: false`.
  Validate the chart release path and package access before enabling it; initial image releases already exist.
- [ ] **Enable image smoke:** the same workflow sets `smoke: false`. The reusable smoke script does not supply
  `RWX_DATASOURCE_CONTACT` and assumes `/api/v1/info`; adapt the supported smoke interface to RWX's actual startup/API contract,
  then enable it. Fix reusable tooling in internal-ci rather than copying the script.
- [ ] Rehearse the current portal deployment: login/new-user defaults, logout, IdP/app restart, stale-session handling,
  account export and deletion, HTTPS redirects and forwarded headers. Use [deploy](runbooks/deploy.md) and the shared recovery runbook;
  record the environment and results. Verify current GHCR/package access during that rehearsal.
- [ ] Browser-check the implemented CSP/Referrer-Policy with login, switcher/avatar, lists and the installed/offline service worker.
  Check cached covers and console violations; source configuration alone does not establish browser compatibility.
- [ ] Run TMDb search/movie/TV flows with a real key. Existing synthetic fixtures remain useful deterministic tests;
  add representative recorded contract fixtures if the live responses reveal an uncovered case.
- [ ] Define and verify proxy API rate limits with infrastructure. The datasource limiter remains local to one replica;
  a distributed limiter becomes necessary before increasing replicas, not for the supported one-replica deployment.

## Confirmed contract and frontend gaps

- [ ] Localize reminders' server field errors: `ReminderSheet` displays the raw violation `message`.
  Agree stable error codes/mapping in `api/openapi.yaml`, then translate the supported locales.
- [ ] Keep `MAX_EXPIRY` and `MAX_CUSTOM_DAYS` in `ReminderSheet.tsx` aligned with API/database bounds through generated constants
  or a meaningful contract check; they are currently copied literals.
- [ ] Resolve the empty-PATCH inconsistency: settings requires `minProperties: 1` and checks it manually;
  media/reminders allow an empty no-op. Decide the intended contract before changing handlers or schemas.

## Security review

- [ ] Add the missing code-analysis and image-scanning coverage for RWX: the current reusable `app-ci` has neither CodeQL/Semgrep
  nor Trivy. Gitleaks and Dependabot already exist; keep any shared CI implementation in internal-ci.
- [ ] Complete the planned authorization/isolation and OWASP/ZAP review. Include handling of license keys, provider API keys,
  exports and future offline storage; the current plaintext storage is documented rather than an encryption guarantee.

## Browser and device verification

- [ ] Run the current [development smoke checks](dev-notes.md), then exercise installed PWA and Safari on an iPhone:
  OAuth return, media/reminders sheets and native dates with the keyboard, swipe/cancel, nested focus/VoiceOver,
  safe areas, narrow ru/uk layouts and account-export download. Verify install-menu wording in supported locales on the actual device.
- [ ] Check the whole UI in the light theme at tablet/desktop widths in en/ru/uk; previous dark-theme checks do not cover it.
- [ ] Verify the SVG-only icon decision on the supported install targets. Change assets only if that check exposes an unmet product requirement.

## Deferred decisions and future phases

- Prettier enforcement remains an owner decision: a local format command exists, but shared CI does not enforce it.
- Push and offline sync have designs/checklists in `openspec/changes/push-notifications/` and `openspec/changes/offline-sync/`.
  Revalidate those designs against the implemented reminders/media model and migration lifecycle before starting their phases;
  include push rows in deletion coverage when they exist. Do not duplicate those task lists here.
- Local recovery material still exists at `refs/shelf/{full,cut,pre-cleanup}` and `.git/shelf-media-sync.patch`.
  Preserve it in a durable archive/remote before changing machines or discarding this checkout; current changes do not publish it.
- Revisit source-selection UI when a second source exists, build modularization when measurements justify it, and layout offsets
  when another fixed UI region is introduced. These are triggers, not active implementation tasks.
