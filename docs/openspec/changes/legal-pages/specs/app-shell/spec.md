# app-shell specification (delta: legal-pages)

## ADDED Requirements

### Requirement: Legal links
The signed-out screen SHALL show links to the portal's Privacy Policy and Terms of Use, and Settings > About SHALL show them as rows, when the portal's `apps.json` (found through `GET /api/v1/portal`) has both URLs in its `portal` object; the cached document SHALL make them available offline. The app SHALL NOT hold legal text.

#### Scenario: Signed out
- **WHEN** the signed-out screen is shown and `apps.json` has both URLs
- **THEN** it has the two links with those addresses

#### Scenario: No apps.json or no portal object
- **WHEN** the deployment has no `apps.json`, or it has no URLs
- **THEN** no legal link or row is shown

### Requirement: Portal-wide account deletion
The Delete account dialog (en, ru, uk) is the only confirmation and SHALL say briefly that the deletion covers the whole Javanix portal (RWX, Skill Tree, Pin-map), not just this app, and cannot be undone; that "Export my data" exports only this app's data, so each app in use should be exported before deleting; and that the deletion happens right after confirming, after which the user is taken to the portal page. On confirm the app SHALL NOT call `DELETE /api/v1/me`; it SHALL send `POST /account/delete` with plain `fetch` (same origin, session cookie, CSRF header `X-XSRF-TOKEN`) and keep the dialog busy and disabled while it is in flight, so a second tap does nothing. On 200 `{"redirect": url | null}` it SHALL go to the redirect when it is an http(s) or same-origin URL, else to `/`, keeping the dialog busy and disabled until the page unloads and SHALL NOT show the signed-out screen meanwhile. On any non-2xx or network failure nothing was deleted: the dialog SHALL be enabled again, stay open and show the error "Could not delete the account. Nothing was deleted; try again." (en, ru, uk), and a retry SHALL send a new request. The app's data is erased by the identity service's back-channel notice.

#### Scenario: Confirm
- **WHEN** the user confirms
- **THEN** one `POST /account/delete` with the CSRF header is sent, no `/api/v1` call is made, and on success the browser goes to the redirect (or `/` when it is null or unsafe) while the dialog stays busy without the signed-out screen showing

#### Scenario: Deletion fails
- **WHEN** the request answers non-2xx (for example 502) or the network fails
- **THEN** the dialog stays open, is enabled again and shows the error, and confirming again sends a new request

#### Scenario: Second tap
- **WHEN** the user taps confirm, Cancel, Escape or the scrim again while the request is in flight or after it succeeded
- **THEN** nothing happens
