# OpenSpec context

Specification structure/workflow: [portal development standards](https://github.com/javanix-portal/infrastructure/blob/main/docs/standards/development.md#specification-workflow).
[README](../../README.md) owns commands/navigation; [roadmap](../ROADMAP.md) owns planned scope;
[API](../../api/openapi.yaml) and Flyway DDL own executable contracts/schema.

## Capabilities

- [app-shell](specs/app-shell/spec.md)
- [datasource](specs/datasource/spec.md)
- [identity](specs/identity/spec.md)
- [media](specs/media/spec.md)
- [offline-sync](specs/offline-sync/spec.md)
- [platform](specs/platform/spec.md)
- [reminders](specs/reminders/spec.md)
- [settings](specs/settings/spec.md)

Open changes live under changes/; completed proposals/tasks under changes/archive/ are historical records.
Resolve ambiguities in iOS-derived requirements before implementing them; the iOS app is a behavioural reference, not an import target.
