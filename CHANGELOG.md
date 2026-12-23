# Changelog

The version of a release is its git tag (`vX.Y.Z`), made when the pull request of the Release button (Actions > release) is merged; write the notes under `

## [Unreleased]

- **Account lifecycle comes from the shared identity library 0.3.0.** The app keeps only a minimal `users` row (id, timestamps, `disabled_at`) behind `PortalAccountStore`; sign-in, the sign-up event, account deletion, erasure on the IdP's notice, the current user and the shared parts of `DELETE /api/v1/me` and `GET /api/v1/me/export` are the library's. `users.id` is now the UUID the IdP issues as OIDC `sub`, and the `credentials` table is gone from `V001__initial_schema.sql` (edited in place: there is no production deployment yet). Display name and avatar come from the current login session instead of stored data. Signing in again after deleting the account gives the same id with fresh defaults.
- Disabling an account takes effect within 5 seconds (`portal.security.account-cache-ttl`), because an active account is trusted for that long between requests; deleting an account still ends its sessions at once.

## [0.2.9] (2026-12-12)

- Privacy Policy and Terms of Use links on the sign-in screen and in Settings > About, from the portal's `apps.json`. `GET /api/v1/portal` is now readable without a session. Needs a `@javanix-portal/widgets` release.
- "Delete account" is portal-wide (RWX, Skill Tree, Pin-map). The dialog is the only confirmation: on confirm the app sends `POST /account/delete` (CSRF header); the identity service has erased the account when it answers 200, then the app goes to the returned redirect (or `/`). On failure the dialog stays open with an error and nothing was deleted. `DELETE /api/v1/me` stays as an API but the UI no longer calls it.
- RWX data is erased when the identity service reports the portal account deleted (`AccountErasure`).

## [0.2.8] (2026-12-11)

- No changes were recorded for this release.

## [0.2.7] (2026-12-11)

- No changes were recorded for this release.

## [0.2.6] (2026-12-11)

- No changes were recorded for this release.

## [0.2.5] (2026-12-11)

- No changes were recorded for this release.

## [0.2.4]

### Changed
- **Settings page unified with the other portal apps** (shared grouped components of `@javanix-portal/widgets` 0.3.6; the page takes the whole content area, the 56rem cap of the settings tab is gone): order is now Language and timezone, Sources, App (when installable), About, Account data, Sign out (phones). About gains the Licence row (AGPL-3.0-or-later); there is no Server version row because the backend has no version endpoint.
- The portal's `apps.json` points at this app's own `/icon.svg` (no copy in `infrastructure` any more).

## [0.2.2]

### Added
- **Single sign-out (OIDC Back-Channel Logout, receiving side).** Signing out of any portal app now ends this app's session too: the identity provider posts a signed `logout_token` to `POST /api/v1/auth/oidc/backchannel-logout` and every session of that user is ended, so another app can no longer stay signed in as the previous user. Comes with `com.javanix.portal:identity` 0.2.0 (was 0.1.3); the sign-in now indexes the session by the IdP subject. **Sessions created before this version are not ended by it**: sign in again once.
- Chart: the NetworkPolicy admits the identity provider's namespace (`networkPolicy.appClientsNamespaceLabels: kubernetes.io/metadata.name: idp`) so its server can reach that endpoint.

### Changed
- The signed-in user (`/me`) is asked again whenever the tab regains focus, so a session that ended elsewhere takes the page to the sign-in screen without a reload (until now only a failing request did).
- The sign-in screen says "Your session has ended. Please sign in again." (en, ru, uk) when a request is answered with 401 for someone who was signed in; before it just appeared. The notice also shows next to a sign-in error.
- Frontend: `@javanix-portal/widgets` 0.3.2 -> 0.3.4. The sign-in screen pieces come from it (`SessionEndedNotice`, `SignInLink`, `SIGN_IN_PATH`), the local `sessionEnded` module is gone. The end-session address was already checked here; it is now the widgets' `safeRedirect`.

### Fixed
- The avatar loads a picture sized to its tile instead of the full-size GitHub image, shows the letter tile while it loads and retries a failed load once, so it no longer stays a letter until the page is refreshed (widgets 0.3.3).

## [0.2.0]

### Added
- Wide screens: the Reminders group in the sidebar carries a dot when anything is expired, and its Subscriptions and Licenses sections carry a count pill after the text (nothing at zero, `99+` above 99). The collapsed rail shows the dot on the bell. The label read out by assistive technology is "N expired". Phones keep the count on the bell in the tab bar.

### Changed
- Reminders table: the Expires column no longer shows the "Forever" badge (the cell stays a dash); cards on phones keep it.
- App icon: one SVG (`frontend/public/icon.svg`, also used by the app switcher and the manifest) replaces the PNG set and `scripts/make-icons.sh`; the HTML prototypes under `docs/design/prototypes` are removed.
- Sidebar (shared widgets 0.3.1): the current entry has no accent bracket on its left edge, the hover fill of a group's sections starts at the same edge as the group's, and a row without an icon steps its text in slightly.
- The database pool keeps one idle connection (`minimum-idle: 1`); the maximum is still `database.poolSize`.
- Frontend: `@davydov-vyacheslav/widgets` 0.3.0 -> 0.3.1, then renamed to `@javanix-portal/widgets` 0.3.2 (the widgets repository moved to the `javanix-portal` organization; the scope follows the owner; imports and the `.npmrc` scope line changed, no change to the components).

### Fixed
- Collapsed sidebar: the flyout of a group opens next to its icon every time (it used to open away from it or at the top on every second opening), and Escape and the arrow keys work after a mouse click (widgets 0.3.1).

### Documentation
- Local run and rehearsal notes point to the portal's `infrastructure/local/redeploy.sh rwx`; the manifest and icon checks in `docs/dev-notes.md` describe the single SVG icon.
