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
