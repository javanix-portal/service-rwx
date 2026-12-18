# Local development

Follow the [shared local workflow](https://github.com/javanix-portal/infrastructure/blob/main/docs/runbooks/local-development.md) for k3d, database forwarding,
loading the ignored environment file, frontend embedding and disposable database reset.

| Parameter | Value |
|---|---|
| App/database/client | rwx |
| Environment template | deploy/local/.env.example |
| Backend URL | http://localhost:8080 |
| Full k3d URL | http://rwx.localhost:9000 |
| bootRun | SPRING_PROFILES_ACTIVE=dev ./gradlew bootRun |

- Set RWX_DATASOURCE_CONTACT (email/URL for the provider User-Agent); startup fails without it.
- Use the dev Spring profile for local runs. Its settings are in backend/src/main/resources/application-dev.yaml.
- Local demo fixture: deploy/local/dev-seed.sql, run against the forwarded database after signing in.

Use frontend/.node-version and the backend toolchain; npm registry setup is owned by
[ui-widgets](https://github.com/javanix-portal/ui-widgets/blob/main/README.md#install-github-packages). Backend tests use Docker/Testcontainers and do not require k3d.

## App-specific checks

Use Settings to exercise provider key save/replace/remove and source errors, language/timezone changes and account export.
Check book/movie and reminder lists against deploy/local/dev-seed.sql. Account deletion is destructive; verify it only
with disposable users and confirm another user's data survives. Behaviour is specified in docs/openspec/specs.

## PWA: trying it locally (desktop Chrome or Edge)

The service worker is off in `npm run dev`; it exists only in a production build, so use `bootRun` with a built frontend (the Spring jar serves it) at `http://localhost:8080` (`localhost` counts as a secure context).

1. Rebuild the frontend, start `bootRun` (see Setup), open `http://localhost:8080`, sign in through the IdP (the sign-in page is the shell as a decoration: dimmed sidebar, large icon, one line, the sign-in button).
2. DevTools > Application: Manifest (name RWX, one SVG icon, no warnings), Service Workers (`sw.js` activated), Cache Storage (precache plus `covers-v1` once covers have loaded).
3. Install: the install icon in the address bar, or Settings > App > "Install app" (the row exists only while the browser offers the install and the app is not installed; it disappears once installed). The installed window must open standalone.
4. Offline: DevTools > Network > Offline, reload. The shell opens and shows "Can't reach the server"; images seen before still show, new ones show the book or movie placeholder. Navigation to `/api/...`, `/actuator/...` and `/oauth2/...` is never answered by the worker.
5. Update: change anything in the frontend, rebuild it and restart `bootRun`, resume or reload the open tab: the toast "A new version is available" appears (the check runs on focus and when the network returns, at most every 30 minutes; DevTools > Service Workers "Update" forces it); Reload applies it. "Update on reload" and "Clear site data" in DevTools reset the state.
6. The app icon is one SVG, `frontend/public/icon.svg` (the one source: the app switcher loads it from `/icon.svg` of this app, no copy in `infrastructure`); there are no PNG icons and no generator script.


## Device checks


Owner checks on a real iPhone once there is an HTTPS deployment (details and reasoning: `docs/openspec/changes/archive/pwa-install/design.md` section 10; the leftovers are tracked in `docs/TODO.md`).

1. Add to Home Screen from Safari: the icon is the full-bleed artwork, no black corners, label "RWX"; the app launches standalone, no Safari chrome.
2. Sign-in inside the standalone app: the IdP's sign-in (GitHub behind it) opens and returns, and the user is signed in in the PWA; the cross-origin hop is now RWX to the portal IdP to GitHub and back. This is the riskiest check: iOS may hand the cross-origin navigation to an in-app browser whose cookies differ from the app's.
3. The session persists after killing and relaunching the app, and after a day.
4. Dark mode: the dark placeholder and the dark `theme-color`; safe-area gutters (status bar, home indicator); ru and uk.
5. Airplane mode, launch: the shell appears from the precache (no "Safari cannot open the page") and shows "Can't reach the server"; covers seen before still show.
6. Update: deploy a second build, resume the app: the toast appears within one resume (or after the 30-minute throttle), Reload applies it; ignoring it, a cold launch has the new version.
7. Settings in standalone: no App row; in Safari (not installed) the "Add to Home Screen" row opens the three steps, whose menu names must match the real iOS wording in en, ru and uk.
8. Add to Home Screen from Chrome or Edge on iOS (16.4+) works through the same steps.
9. Covers: Open Library and TMDb images load under the CSP (no blocked images in the Web Inspector console) and come from the cache on the second launch.
10. Storage eviction: after a week unused the app still launches.

Also from earlier phases: the media screens (safe area at the tab bar and the sticky search row, the add sheet with the keyboard, swipe-to-delete, nested sheets with VoiceOver), the reminders screens (date wheel, 320 px widths in ru and uk, dark contrast of the selected segment) and the account data export download (it may open a share sheet instead of saving).
