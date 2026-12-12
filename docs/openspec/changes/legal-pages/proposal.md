# Change: legal-pages

RWX links to the portal's shared Privacy Policy and Terms of Use (details: `infrastructure/portal/README.md`, section "Legal pages"). Owner decisions for all apps: no cookie banner, no analytics, GitHub avatars not proxied.

The links come from the `portal` object of the portal's `apps.json`, rendered by the widgets (`PortalLegalLinks` on the sign-in screen, `AboutGroup appsUrl` in Settings); RWX has no config or legal text. `GET /api/v1/portal` becomes public (still only `appsUrl`) so the signed-out screen can find `apps.json`.

Gate: a `@javanix-portal/widgets` release with those components; the owner bumps the version.
