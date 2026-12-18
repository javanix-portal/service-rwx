# Rwx platform parameters

Inherits [application/platform contract v1](https://github.com/javanix-portal/infrastructure/blob/main/docs/contracts/application-platform-v1.md)
and [shared platform requirements](https://github.com/javanix-portal/infrastructure/blob/main/docs/contracts/application-platform-v1.md#verification).
This file supplies service-specific parameters and exceptions. Common ownership, database, OIDC, secret,
ingress and telemetry rules are defined once in infrastructure. Historical contract versions remain in Git history.
The executable names and pins are in deploy/chart/values.yaml, Chart.yaml/Chart.lock and deploy/local/values-local.yaml.
Platform readiness: [infrastructure README](https://github.com/javanix-portal/infrastructure) and its TODO;
service verification/open work remains in this repository's TODO/ROADMAP and OpenSpec changes.

| Parameter | Value |
|---|---|
| Chart, release, namespace, database, role, OIDC client | `rwx` |
| Database Secret | `rwx-db` (`username`, `password`) |
| OIDC Secret | `rwx-oidc` (`client-secret`) |
| Platform database credential Secret | `pg-rwx` in `persistence` |
| k3d origin | `http://rwx.localhost:9000` |
| Host bootRun origin | `http://localhost:8080` |

Register each origin with `/api/v1/auth/oidc/callback` and its root as the post-logout redirect.
Register the back-channel logout/account-erasure URI in service-idp for this client.

## Service-specific behaviour

- `rwx.db.schema` defaults to public; alternate schema support is retained and covered by SchemaIsolationTests.
- Hikari default pool size 5, minimum idle 1. Flyway and session tables use the configured schema.
- `datasourceContact` / `rwx.datasource.contact` is required; external provider egress includes Open Library and TMDb.
- CSP image/connect additions include the Open Library/Archive.org/TMDb cover sources; PWA worker/manifest sources
  and cache headers remain app requirements. See the [platform spec](openspec/specs/platform/spec.md).
- One replica until the data-source rate limiter and scheduler-lock work permit more.
- Measured resources: request 320Mi / 250m CPU, memory limit 448Mi; heap cap 128m.
  Measurement context: [footprint](footprint.md); chart/image values are the executable settings.
- Future license-key encryption and Web Push key material must use property-file secrets; names belong to those changes.
- Provider secret/query log protection is covered by ProviderClientsTests.
- Local commands: [dev-notes](dev-notes.md); [observability](runbooks/observability.md);
  [database restore](runbooks/db-restore.md).
