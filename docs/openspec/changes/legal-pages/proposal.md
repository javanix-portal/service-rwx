# Change: legal-pages

RWX links to the portal's shared Privacy Policy and Terms of Use (details: `infrastructure/portal/README.md`, section "Legal pages"). Owner decisions for all apps: no cookie banner, no analytics, GitHub avatars not proxied.

The links come from the `portal` object of the portal's `apps.json`, rendered by the widgets (`PortalLegalLinks` on the sign-in screen, `AboutGroup appsUrl` in Settings); RWX has no config or legal text. `GET /api/v1/portal` becomes public (still only `appsUrl`) so the signed-out screen can find `apps.json`.

Gate: a `@javanix-portal/widgets` release with those components; the owner bumps the version.

Account deletion is portal-wide (owner): the Settings dialog is the only confirmation; on confirm the app sends `POST /account/delete` (same origin, session cookie, CSRF header `X-XSRF-TOKEN` from the `XSRF-TOKEN` cookie; no `DELETE /api/v1/me` call from the UI). The shared identity library answers 200 `{"redirect": url | null}` after the IdP has already erased the identity, and the back-channel `account-deleted` notice makes the app erase the user (`AccountErasure`); the app then goes to the redirect (http(s) or same-origin, else `/`). Any non-2xx (the library answers 502 `idp_unreachable`) means nothing was deleted: the dialog re-enables with an error and the user can retry. `DELETE /api/v1/me` stays in the API, unused by the UI. Needs the `com.javanix.portal:identity` release that has both (the pinned `0.2.1` has neither). Deltas: `app-shell`, `identity`.
