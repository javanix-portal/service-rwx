# Review lessons

Read [portal development standards](https://github.com/javanix-portal/infrastructure/blob/main/docs/standards/development.md) before writing code.
Common rules are enforced by PortalArchitectureRules from com.javanix.portal:testkit;
ArchitectureTests supplies this app's scopes/exceptions. Frozen baselines only shrink.
Fix shared facilities in shared-java-libs and release them; never copy them back into the app.

## Local rules

- RWX common keeps its own GoneException, DuplicateException, sourceUrl violations and per-user Limits; generic errors belong in portal:web.
- PackageStructureTests checks dependencies inside a module as well as Modulith's cross-module boundaries.
- ProviderClientsTests covers provider-key and query secrecy. WireMock is restricted to external provider HTTP.
- Book/movie flows share parameterized behaviour; do not restore duplicate flows per media kind.
