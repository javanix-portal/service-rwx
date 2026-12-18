# Rwx recovery checks

Backup/recovery ownership, prerequisites and the validation sequence are defined once in
[platform database recovery](https://github.com/javanix-portal/infrastructure/blob/main/docs/runbooks/database-recovery.md).
This app has no separate backup job or recovery promise.

- Database/role: rwx; namespace/deployment: rwx; app credential Secret: rwx-db.
- Schema defaults to public; rwx.db.schema is supported. Validate media, subscriptions, licenses, settings and provider defaults.
- Verify Flyway validation, sign-in for an existing user, and isolation from a second user. Use the app image matching the recovery point or a schema-compatible newer one.
- Provider API keys and license keys may be stored in plaintext; the backup contains them. Confirm encryption work in the security change before assuming otherwise.

For a disposable local reset, use [local development](../dev-notes.md); a reset is not recovery.
