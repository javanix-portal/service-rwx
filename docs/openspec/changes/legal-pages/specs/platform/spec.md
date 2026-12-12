# platform specification (delta: legal-pages)

## MODIFIED Requirements

### Requirement: Portal runtime configuration
`GET /api/v1/portal` (`{appsUrl}`, nullable, from `portal.apps-url`) SHALL be readable without a session, because the signed-out screen needs it to find `apps.json`; it SHALL contain nothing about users, and every other `/api/**` path except the sign-in paths SHALL still need a session. The legal URLs SHALL NOT be configured in the app; they come from `apps.json`.

#### Scenario: Signed out
- **WHEN** the call has no session
- **THEN** the response is 200

#### Scenario: Other API paths
- **WHEN** a request without a session calls `GET /api/v1/me`
- **THEN** the response is 401
