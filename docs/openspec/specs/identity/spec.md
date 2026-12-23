# Identity specification

Common OIDC/session/CSRF/logout/header and test requirements are inherited from the
[platform authentication contract](https://github.com/javanix-portal/infrastructure/blob/main/docs/contracts/application-platform-v1.md#shared-authentication-requirements)
and [development standards](https://github.com/javanix-portal/infrastructure/blob/main/docs/standards/development.md#identity-data-and-ui).
This specification owns the application's account model and data lifecycle. The REST shape is api/openapi.yaml;
app-specific public paths/CSP/settings are in docs/infra-contract.md and the runtime configuration.

### Requirement: Account provisioning
The application SHALL map a validated IdP sub to one app-owned user and an oidc credential. First login SHALL
publish UserCreatedEvent once and create the configured demo data.
Returning login SHALL use the same user without reseeding; the display name and avatar come from the current login session, not from stored data. Disabled users SHALL not authenticate.

#### Scenario: First and returning login
- WHEN the same validated sub signs in twice
- THEN one app user exists, the creation event is published once and user changes to sample data survive

### Requirement: Current user abstraction
Domain modules SHALL obtain the acting user only through the shared library's `CurrentUserProvider`, resolved from the security context and local lifecycle row at most once per request, and SHALL NOT read user or credential storage or authentication configuration. A user that no longer exists or is disabled SHALL be treated as not authenticated. When there is no user, the provider SHALL signal not-authenticated, mapped to a 401 problem response.

### Requirement: Current user endpoint
`GET /api/v1/me` SHALL return the user id, display name (the IdP `name` claim, falling back to `preferred_username`) and avatar URL (the `picture` claim, nullable). It SHALL carry no settings.

#### Scenario: Name fallback
- **WHEN** the IdP profile has no `name`
- **THEN** `displayName` is the `preferred_username`

### Requirement: Client cache isolation
The client SHALL keep local data in a database named per user id (`rwx-<userId>`), opened after the current user is known.

#### Scenario: Two users, one device
- **WHEN** user B signs in on a device used by user A
- **THEN** B sees none of A's cached records

### Requirement: Local user identity
The service SHALL use the UUID in the configured portal IdP's OIDC `sub` as `users.id` and as the owner key in service tables. The local `users` row SHALL contain only service-owned lifecycle state (`created_at`, `updated_at`, `disabled_at`), not a copy of profile or credential data. The IdP SHALL own credentials and profile data. The configured issuer is the portal's single IdP; OIDC subjects from different issuers are not interchangeable. A user with `disabled_at` set SHALL NOT be able to log in, and existing sessions SHALL stop authenticating (401).

#### Scenario: First sign-in
- **WHEN** a user signs in through the configured portal IdP
- **THEN** the local owner row is created with `id` equal to the UUID in the OIDC `sub`

### Requirement: Login page and home
The SPA SHALL show, to a signed-out visitor, a login page with a single "Sign in" button (strings in en, ru, uk by device locale) that navigates the browser to `/oauth2/authorization/idp`; a `/login?error` return SHALL show one generic failure message. A signed-in visitor SHALL see the application shell (see `app-shell`).

#### Scenario: Signed-out visit
- **WHEN** `GET /me` returns 401
- **THEN** only the login page is shown, with no other navigation

#### Scenario: Signed-in visit
- **WHEN** `GET /me` returns the user
- **THEN** the application shell is shown and the per-user local database `rwx-<userId>` is opened where it exists

#### Scenario: Logout
- **WHEN** the user taps Sign out
- **THEN** `POST /auth/logout` is called, the browser navigates to the returned URL and the login page is shown after the return

### Requirement: Account data export and deletion
A signed-in user SHALL be able to delete the account (`DELETE /api/v1/me`, from Settings with a confirmation); the user and all of the user's data SHALL be deleted (cascade) and the session ended. Deletion is permanent. Before that, the user SHALL be able to export all own data (`GET /api/v1/me/export`, from Settings): a machine-readable JSON download of the profile, settings and chosen default data sources; media items and reminders join the export in their phases (license keys included then, since it is the owner's own data and the request is authenticated); it never includes a data source API key or session data. The export is a data-portability duty of open sign-up, not a media feature.

#### Scenario: Export
- **WHEN** the user requests the export
- **THEN** the response is 200 with a JSON file containing only that user's live records, and another user's data is never included

#### Scenario: Delete account
- **WHEN** the user confirms account deletion
- **THEN** the response is 204, every row of the user is gone, and later requests with the old session are 401
