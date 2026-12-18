# RWX roadmap

Books/movies and reminders, with provider-backed search and an installable PWA shell.
The former iOS application is a behavioural reference; import is out of scope. Current rules are in openspec/specs.
Product philosophy: minimal navigation, no categories/tags, ads, recommendations or content download.

## Existing baseline

Identity/settings, data sources, media/reminders and PWA shell caching are implemented. Portal integration and
release/device verification are tracked by the open changes and TODO.md. Offline data synchronization and push remain planned.
Runtime stack, deployment ownership and dependency policy are shared portal standards; app parameters live in infra-contract.md.

## Planned phases

8. **Polish** — i18n review en/ru/uk, design pass, accessibility, iOS device QA, and a presentable project `README.md` (owner request 2026-11-21: what RWX is, screenshots, features, stack, architecture, quick start; written last so the screenshots show the finished UI), and removal of the old HTML prototypes in `docs/design/prototypes/` (owner request 2026-11-21; see `docs/TODO.md`; a proper prototyping mechanism may come later).

9. **Security and compliance** (owner decision 2026-11-20, last planned phase, before the first deploy) — the security costs deferred earlier and GDPR-style questions: encryption of the license key (AES-GCM with a versioned key set from mounted Secret files, rotation, re-encryption; the column is a plain `license_key` until then), storage of data source API keys, the plaintext license key in the TanStack cache, in IndexedDB (evictable, unencrypted on the device) and in the `/me/export` file, personal data inventory, retention and deletion, secrets handling on the portal, dependency and image scanning, and verification of the shared security configuration plus RWX-specific CSP additions. V001 is edited in place until the first deploy, so this phase must land before it.

10. **Push** (moved after the first deploy on 2026-11-20, owner decision: Web Push needs HTTPS and an installed PWA, so iPhone delivery can only be verified on a deployed instance; V001 is frozen by then, so the table and the setting column are new migrations; the server logic, scheduler and the UI are tested before with a fake push service and on desktop Chrome via localhost) — owns everything about notifications (owner decision 2026-11-18, moved here from Phase 2): the stored preference (`pushNotificationsEnabled` on `UserSettings`/`UpdateSettingsRequest`, column in `user_settings`, export, tests), the Settings notifications switch and i18n keys, the browser permission and subscription flow, the "Blocked" state and Reminders banner, `push_subscriptions` and `/push-subscriptions*` (VAPID key), VAPID delivery, scheduler, notification actions (prolongate). Requirements are parked in `docs/openspec/changes/push-notifications/`.

11. **Offline sync** (`offline-sync`, moved here from phase 5 on 2026-11-20, after the first deploy and its iPhone checks) — the phase that introduces the Dexie cache, the mutation outbox and sync: `/sync/push` and `/sync/pull`, `change_seq` with its trigger, `applied_mutations` and the purge jobs (a new Flyway migration, the first deploy has frozen V001), the shelved implementation in `refs/shelf/full` as the starting point, Dexie stores per user, the outbox and the sync engine, offline drafts, banners, pending dots, Undo through the outbox, eviction recovery, the offline Playwright suite; revisit the plaintext license key in IndexedDB (Security phase 9 decisions). The `offline-sync` change in `docs/openspec/changes/` is re-checked against the code first (delete is confirm-and-wait, no `notifyAt` is stored).

12. **Later / parked** — extra data sources (Goodreads/OMDb were rejected earlier); Import from the iOS app is **dropped**: items will be re-added by name via search; the iOS export is not changed.

Device-specific constraints and outstanding verification live in dev-notes.md and TODO.md. Current schema/API details
belong to Flyway/OpenAPI and the capability specs, not a second model description in this roadmap.
