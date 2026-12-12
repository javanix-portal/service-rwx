# identity specification (delta: legal-pages)

## ADDED Requirements

### Requirement: Erasure on account deletion at the identity provider
The app SHALL implement the library's `AccountErasure`: `erase(sub)` finds the user by the `oidc` credential whose `external_id` is `sub` and deletes it with the effect of `DELETE /api/v1/me` (the user row, every user-owned table by cascade, every session) in one transaction. It SHALL be idempotent (an unknown `sub` is a no-op) and SHALL let a failure propagate.

#### Scenario: Erase one user
- **WHEN** `erase(sub)` runs for user A while user B exists
- **THEN** all rows and sessions of A are gone and B's data and session are unchanged

#### Scenario: Unknown or repeated subject
- **WHEN** `erase` runs for an unknown `sub`, or twice for the same one
- **THEN** it returns normally and nothing else changes

### Requirement: Account deletion entry point
The app SHALL call its own `POST /account/delete` (same origin, session cookie, CSRF header). The shared identity library has the identity service erase the identity immediately (no second confirmation there) and answers 200 `{"redirect": <url> | null}`; the app's data is erased by the service's back-channel account-deleted notice (`AccountErasure`). Any non-2xx answer (502 `{"error":"idp_unreachable"}` when the identity service cannot be reached) means nothing was deleted. The app SHALL NOT build the identity service address itself. `DELETE /api/v1/me` SHALL remain in the API but the app's UI SHALL NOT call it.

#### Scenario: Deleted
- **WHEN** `POST /account/delete` answers 200
- **THEN** the identity is already erased at the identity service and the app's data follows by the back-channel notice

#### Scenario: Identity service unreachable
- **WHEN** `POST /account/delete` answers 502
- **THEN** nothing was deleted and the user can retry
