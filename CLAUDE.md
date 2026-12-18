# Contributor instructions

Read [portal development standards](https://github.com/javanix-portal/infrastructure/blob/main/docs/standards/development.md)
and [local review rules](docs/REVIEW_LESSONS.md). Shared rules are maintained centrally.

## Workflow and sources

- English in code/docs/specs; no emoji in docs or commits. Change the OpenAPI contract/spec before behavioural code.
- Current requirements: docs/openspec/specs. Proposals/deltas/tasks: docs/openspec/changes. Completed changes remain in changes/archive as history.
- [README](README.md) is the command/documentation entry point; [OpenSpec context](docs/openspec/project.md) maps capabilities.
- Application code is under backend/src/main/java/com/javanix/rwx; frontend/src/api/schema.d.ts is generated and must not be edited.
- Resolve ambiguities in a requirement explicitly. Review rules needing an exception must be discussed and recorded.

## Local constraints

- Read the reminders spec before changing expiry, urgency, scheduler or push behaviour; reminder dates are calendar dates in the user's IANA timezone, instants are UTC.
- datasource owns provider defaults/keys and URL resolution; media consumes its published API. Draft resolvers are qualified by MediaResolver.DRAFT, never exposed in SourceDirectory or settings.
- Keep source errors provider-neutral; an unknown sourceUrl is validation on sourceUrl. ProviderClientsTests protects provider keys and query text from logs.
- Filters/sort are device-local. Offline data synchronization remains planned; the service worker currently caches shell/assets/covers.
- Demo rows are seeded by each module's synchronous UserCreatedEvent listener; rwx.demo-data.enabled disables them in tests.
- Product details belong in docs/openspec/specs and api/openapi.yaml, not another schema or endpoint list here.

## Verification

Backend: run the README checks; narrow a run with ./gradlew test --tests '*ModulesTests' from backend/.
Integration tests use the shared testkit and isolated Testcontainers, never the developer database.
Frontend commands are in frontend/package.json. Signed-in local runs and required environment values are in docs/dev-notes.md.
Chart-specific checks are in deploy/ci; shared checks/versioning/image smoke belong to internal-ci.
A change to shared security, generic errors or testkit belongs in shared-java-libs and is consumed through a version bump.

Shared Claude roles: [product agents](https://github.com/javanix-portal/infrastructure/blob/main/docs/agents.md).
