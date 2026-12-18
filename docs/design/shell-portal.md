# RWX shell integration

Shared component API and default geometry/accessibility: [ui-widgets](https://github.com/javanix-portal/ui-widgets/blob/main/README.md).
RWX shell requirements: [app-shell spec](../openspec/specs/app-shell/spec.md).
Tokens and app-specific component design: [design system](design-system.md).
The former implementation diary and widget feature requests are maintained in Git history and the producer's TODO.

## App-specific scroll model

 (the main risk, settled)

**Conflict.** Widgets: the page scrolls (`.pw-shell` and `.pw-frame` are `min-height: 100dvh`, the header and sidebar are `position: sticky`). RWX: `h-dvh overflow-hidden` with one scroll region (`main`) that owns per-tab offsets, scroll-to-top on the current tab, the sheet scroll lock (`html[data-scroll-locked] main`), `scrollbar-gutter`, `overscroll-contain` and sticky `top-0` table headers and phone toolbars.

**Decision: contained.** On wide screens the shell is exactly one viewport high, the header and sidebar do not scroll, and the widgets' `main` is the single scroll container. Reasons:
1. The phone already is this model (inner region above the tab bar, which must stay put). One scroll model in the app means `DataTable`, the list toolbars, the offsets and the lock keep working unchanged and phone and wide code do not diverge.
2. Page scroll would put every sticky element at `top: calc(var(--pw-header-h) + env(safe-area-inset-top))`: table header, toolbars, anything added later, all depending on a package-internal variable. In the contained model they stay `top-0`.
3. Per-tab offset memory, scroll to top, the scroll lock (the widgets lock `html` with a different attribute, `data-pw-scroll-locked`, which RWX sheets do not set) and `scrollbar-gutter: stable` are all `main`-based today; page scroll would rewrite them.
4. On iPad and iOS the page does not rubber-band under a fixed header and sidebar (`overscroll-behavior: contain` on the region), which matches the installed-app feel.
Rejected: page scroll with offset variables (above); a package fork (never).

**How, interim (works with the package as it is; no widgets change).** `AppShell` takes `className`, applied to the root (`pw pw-shell`). RWX adds, in `index.css`, after the widgets stylesheet (the class selectors have two classes, so they beat the single-class widgets rules whatever the order):

```css
.rwx-shell { height: 100dvh; overflow: hidden; }
.rwx-shell .pw-frame { height: 100dvh; min-height: 0; }
.rwx-shell .pw-main { overflow-y: auto; overscroll-behavior: contain; min-height: 0;
  padding-right: env(safe-area-inset-right); padding-bottom: env(safe-area-inset-bottom); }
```

Rules that follow:
- The widgets `main` replaces RWX's own `main` on wide screens, so RWX never nests two. RWX's phone layout keeps its own `<main>` region. The tab panes live in one `div` (the "column", `mx-auto max-w-[var(--column-w)]`, unchanged) rendered in both trees.
- **Region ref.** The region is `columnRef.current.closest('main')`, in both trees, so RWX needs no ref into the widgets (ask 1 replaces it with `mainRef`). Offsets (`useRef`) stay above both trees; the restore effect depends on `[tab, wide]` so a breakpoint crossing restores the offset into the new region.
- **No top padding on main** on wide: the header owns the top safe area. RWX's `pt-[env(safe-area-inset-top)]` and left padding apply to the phone region only. Right and bottom insets are kept on wide (iPhone landscape, iPad home indicator); the left inset belongs to the sidebar (ask 3).
- Sticky inside main: table header `top-0` (unchanged), phone toolbars `top-0` (phone only). The table header therefore sits flush under the 1px header line. Page title and toolbar scroll away as today (`desktop.md` section 3).
- `scrollbar-gutter: stable` and `html[data-scroll-locked] main { overflow: hidden }` already match the widgets' `main` (element selector), so a sheet or dialog still freezes the list behind it without layout shift.
- Sidebar: the widgets give it `position: sticky; top: header; max-height: 100dvh - header; overflow-y: auto`. Inside the fixed-height body it simply fills the column and scrolls itself if the window is shorter than the tree (about 400px of tree: only a window under about 460px high).
- Z-order: header 20 above the region content (the sticky table header is 10 and cannot meet it, the scrollers do not overlap), popovers 30, sheets 40, toast 50, confirm dialog and skip link 60 (section 6).
- Dialogs and sheets are viewport-fixed and cover header and sidebar with the scrim, as they covered the sidebar before. The header and sidebar are not made `inert`: the sheets and `ConfirmDialog` already trap Tab and set `aria-modal`.


## Hash routing

 and the skip link

The widgets skip link is `<a href="#<useId>-main">`. RWX routes on `location.hash` (`#/books`): `useTab.onHash` maps any first segment it does not know to Books, so activating the skip link would rewrite the URL and switch the user to Books. Interim (RWX side, F3): `onHash` and `useReminderRoute` treat a hash that does not start with `#/` as a fragment, not a route, and ignore it (an empty hash keeps its "launch tab" meaning). The fragment then simply scrolls to and focuses the `main`. Ask 5 removes the need: the skip link should be a button that focuses `main` (`tabIndex=-1`) without touching the URL.


## Ownership

RWX supplies navigation items/routes, profile actions, runtime appsUrl, language and host theme tokens.
Phones keep the app's bottom navigation/sheets; wide layouts use the shared shell. Specific widgets gaps are tracked
in ui-widgets/TODO.md, and remaining app integration/device verification in ../TODO.md.
