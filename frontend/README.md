# RWX frontend

Setup and checks: [repository README](../README.md) and [local development](../docs/dev-notes.md).
Node is pinned by .node-version; scripts are defined in package.json. API types are generated from ../api/openapi.yaml.
VITE_APP_VERSION is supplied by internal-ci at build time; the UI falls back to dev when unset.
The service worker is enabled only in a production build; use the built frontend through the backend for PWA checks.
