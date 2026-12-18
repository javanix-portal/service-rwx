# RWX observability

Signal formats, ports and probes: [platform contract](https://github.com/javanix-portal/infrastructure/blob/main/docs/contracts/application-platform-v1.md#runtime-and-observability).
Collection/local dashboards and production gaps: [platform monitoring](https://github.com/javanix-portal/infrastructure/blob/main/docs/runbooks/observability-stack.md).
The app chart configures no monitoring stack.

```bash
kubectl -n rwx get pods
kubectl -n rwx top pod
kubectl -n rwx logs deploy/rwx --since=1h
kubectl -n rwx port-forward deploy/rwx 8081:8081
```

In another terminal, read localhost:8081/actuator/health/readiness, /actuator/info and /actuator/prometheus.
Metrics carry application=rwx; local log queries use namespace=rwx. Public /actuator paths must not expose management data.
Compare memory with [recorded footprint](../footprint.md) and current chart limits; check pod events for OOM/restarts.
An IdP outage affects new sign-ins; database failure affects readiness. Confirm provider keys/license values and user queries
are absent from logs. App/provider failures are diagnosed in the datasource tests/specs; platform reachability and collectors
are diagnosed using the shared runbook.
