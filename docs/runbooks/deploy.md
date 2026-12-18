# Rwx deployment

Use the [common deployment procedure](https://github.com/javanix-portal/infrastructure/blob/main/docs/runbooks/deploy-application.md).
Application names/Secrets and resource settings: [platform parameters](../infra-contract.md).
Runtime chart inputs: deploy/chart/values.yaml and deploy/local/values-local.yaml.

## App-specific checks

- RWX requires datasourceContact in chart values; validate the provider User-Agent contact and the Open Library/TMDb paths.
- No public info endpoint is promised: read the version through Settings or management build info.
- Check manifest/service-worker cache headers, an installed-PWA launch, and cached-cover behaviour.
- Sign in, create one book/movie and reminder, reload, and confirm provider keys never appear in logs or exports.
- [Footprint](../footprint.md) owns the measured memory context; [observability](observability.md) gives RWX-specific queries.

Database recovery: [app checks](db-restore.md). Release mechanics are maintained in [internal-ci](https://github.com/javanix-portal/internal-ci/blob/main/docs/release.md).
