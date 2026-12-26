# AGENTS.md

Guidance for AI coding agents working in this repository. See the [README](README.md) for the full project overview.

## Project

Listo UI, the Angular port of the Listo design system (a shared grocery list and recipes app for one household, identity "Sticker": warm paper, warm black ink, pink to act, lime for what is taken, die-cut rings on hard offset shadows). It mirrors the "Listo Design System" artifact component for component. It is a publishable Angular 22 component library (`projects/ui`, standalone components, zoneless, signals, prefix `ui`) developed and documented through Storybook. There is no application: Storybook is the only dev surface.

Package manager: **pnpm** (version pinned in the `packageManager` field of package.json). Node 26 (`.nvmrc`).

## Commands

| Command                    | Purpose                                                                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install`             | Install deps                                                                                                                                        |
| `pnpm start`               | Storybook dev server (http://localhost:6006)                                                                                                        |
| `pnpm run test:coverage`   | Unit tests with coverage                                                                                                                            |
| `pnpm run build`           | Library build (`@angular/build:library` -> `dist/ui`)                                                                                               |
| `pnpm run build-storybook` | Static Storybook build (-> `storybook-static/`)                                                                                                     |
| `pnpm run test:storybook`  | Story tests (play functions and axe) in Chromium through the Vitest addon, light and dark (needs Chromium: `pnpm exec playwright install chromium`) |
| `pnpm run lint`            | ESLint (includes Sheriff module-boundary rules)                                                                                                     |
| `pnpm run format:check`    | Prettier check                                                                                                                                      |

Before considering a change done, run the same pipeline as CI: `format:check`, `lint`, `test:coverage`, `build`, `build-storybook`, `test:storybook`.

## Architecture

- `projects/ui/<component>/`: one folder per component and one secondary entry point, declared in the `exports` of `projects/ui/package.json` (`"./<component>": "./<component>/index.ts"`, which the library builder reads), `index.ts` exporting the public symbols, `<name>.ts` + `<name>.spec.ts` + `<name>.stories.ts` co-located, no `.component`/`.directive` suffixes. Consumers import `<package>/<component>`.
- `projects/ui/src/public-api.ts`: the root entry, `export {};` on purpose. It must never re-export an entry, since a root barrel puts every component in the consumer's initial chunk.
- Cross-entry imports in code, specs and stories go through the package path (`<package>/<component>`, mapped by `tsconfig.json` `paths` and by a `viteFinal` alias in `.storybook/main.ts`), never `../<folder>/...`. Imports inside a folder stay relative. A symbol another entry needs is exported from its `index.ts`, so it becomes public.
- `projects/ui/styles/tokens.css`: the design tokens, shipped as a package asset (`dist/ui/styles/tokens.css`). It must stay a **pure token sheet**: no resets, no element styles. Preview-only chrome belongs in `.storybook/preview.css`. `theme.css` holds the Tailwind side (`type-*` text styles, `press`, `glass`, `slap`, `drop`, `rise`, `sheet-in`, `fade-in`, `no-scrollbar`, the focus rule), `fonts.css` and `fonts/` the two WOFF2 faces: all three are package assets.
- `projects/ui/docs/`: Storybook "Foundations" MDX pages (overview, colors, typography).
- `projects/ui/README.md`: the npm page of the published package, copied into `dist/ui` by the library build. Keep it consistent with the root README's setup, and use absolute URLs only (npm does not resolve relative links).
- Module boundaries are enforced at lint time by Sheriff ([sheriff.config.ts](sheriff.config.ts)): **components never import each other unless `depRules` grants it**, and shared building blocks get their own module. Each component folder is a Sheriff module whose `index.ts` is its barrel; private files go in an `internal/` subdirectory.

## Release

- The library version lives in `projects/ui/package.json`. To release: bump it in a pull request together with a `## X.Y.Z` section in `projects/ui/CHANGELOG.md`, merge, then push the tag `vX.Y.Z` on the merge commit. Never run `npm publish` by hand.
- `.github/workflows/release.yml` fires on a `v*` tag: it checks that the tag equals `v` plus the library version and that the commit is on `main`, runs the whole pipeline, publishes `dist/ui` to npm through trusted publishing (OIDC, no token, provenance attached) and creates the GitHub Release from the changelog section.
- npm only accepts a trusted publisher on an existing package: publish the first version once by hand with a token, then register `release.yml` as trusted publisher of the package on npmjs.com.
- Before `npm publish`, `release.yml` writes `repository.type` and `repository.url` into `dist/ui/package.json` from the workflow's own repository: trusted publishing attaches provenance, and npm refuses it (E422) when the package has no `repository.url` matching the repository that publishes.
- `.github/workflows/storybook.yml` deploys the static Storybook to GitHub Pages on every push to `main`; the repository needs Pages enabled with source "GitHub Actions", otherwise the deploy job fails.

## Conventions

- Everything in the repo is written in **English** (code, docs, commit messages).
- Zero comments in code and configuration. A real trap goes in Gotchas below.
- Docs use ASCII punctuation only: straight quotes, `->` for arrows, no dash joining clauses.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org), enforced by commitlint. lint-staged formats and lints staged files on commit.
- OnPush is Angular 22's default change detection: do **not** add `ChangeDetectionStrategy.OnPush` to components.
- Selectors use the `ui` prefix. Prefer attaching to native elements (Material-style): `button[ui-button]`, `a[ui-card]`, `input[ui-input]` (attribute components/directives keep native semantics, a11y and forms support for free); use element selectors (`ui-badge`) only when there is no native host.
- Signal `input()`s + `host: { '[class]': 'classes()' }` with a `computed()` mapping variant/size records to class strings. No decorators (`@Input`, `@HostBinding`).
- Styling is Tailwind-in-template: arbitrary-value utilities consuming the tokens (`bg-(--primary)`, `border-(--border)`). Components never hardcode colors, and never glue a class token to an interpolation (`h-${size}`): a consumer's Tailwind scanner cannot see it, and `projects/ui/src/class-literals.spec.ts` fails on it.
- `verbatimModuleSyntax` is enabled: type-only imports must use `import type { X }` or `import { type X }`.
- `console` is forbidden everywhere (ESLint).
- Dependabot runs monthly with a 7-day cooldown. Minor and patch updates merge themselves through `.github/workflows/dependabot-auto-merge.yml` once the required checks pass, and majors are reviewed by hand. The README names major versions only, since the exact ones live in the manifests Dependabot bumps.

## Storybook

- Stories are CSF3, co-located with their component, with manual `argTypes` (compodoc is not used). Attribute-selector components need a `render` with a `template` and a `moduleMetadata` decorator.
- Test utilities (`fn`, `userEvent`, `within`, `expect`) are imported from the **`storybook/test`** subpath.
- `autodocs` is enabled globally via `tags` in `.storybook/preview.ts`: do not re-tag individual stories.
- The theme switcher is `withThemeByDataAttribute` toggling `data-theme` on `<html>` with `system` (empty attribute, default), `light` and `dark`; tokens resolve via `light-dark()`, and an empty `data-theme` lets `color-scheme: light dark` follow the OS. Never bypass it with story-level colors.
- Story titles are grouped by the design system categories (`Brand/`, `Actions/`, `Forms/`, `Data display/`, `Lists/`, `Feedback/`, `Navigation/`, `Overlays/`), and `storySorts` in `.storybook/main.ts` pins `Foundations` first with `Overview` as the landing page. Extend the `order` list when a group appears.
- Compodoc is off, so every story meta carries `parameters.docs.description.component` (one sentence on what the component is, then `#### When to use`, `#### When not to use`, `#### Accessibility`) and every `argType` a `description`. Use neutral vocabulary (save, delete, draft, email).
- `parameters.a11y.test` is `'error'`: an axe violation fails `test:storybook`. Every story needs an accessible name for its controls.
- The Storybook chrome (`.storybook/manager.ts`) and the Docs pages (`parameters.docs.theme` in `preview.ts`) take their theme from `.storybook/theme.ts` for the OS preference. The two halves agree on purpose; do not try to make the chrome follow the toolbar (neither `setConfig` nor `api.setOptions` re-themes a running manager, and a Docs page never re-renders on a globals change). A manager globals listener is `addons.register('id', (api) => api.on('updateGlobals', ...))`.
- `theme.ts` restates the token colors in hex: editing a color in `tokens.css` means editing its twin in `theme.ts`, and in the inline style of `.storybook/preview-head.html`, which prevents a white flash on preview reload because `preview.css` arrives with the JS bundle.
- Interaction tests are `play` functions, run by `@storybook/addon-vitest` in Vitest browser mode (Chromium through Playwright, `.storybook/vitest.config.mts`) on the stories sources, with no built Storybook needed. Every story tagged `test` (the default) is one test, and an axe violation fails it (`a11y.test: 'error'`). Two Vitest projects run every story: `storybook` and `storybook-dark`, which sets the `theme` global to `dark` through `storybookTest({ initialGlobals })`. A focus guard (`afterEach` annotation in `.storybook/test-run.ts`) focuses every tabbable element of the story with `focusVisible` and fails the story when no outline is drawn on the element, its `::before` or its `::after`. A `play` that needs a real browser and no place in the sidebar lives in a story tagged `['!dev', '!autodocs']`, still run by the addon. `projects/ui/**/*.stories.ts` stays out of `ng test`, which only runs specs.
- Foundations MDX pages live in `projects/ui/docs/` and use `Meta` from `@storybook/addon-docs/blocks`.

## Testing

- Component tests use Angular Testing Library (`render`, `screen`, `userEvent`) with template-string rendering (`render('<button ui-button>...</button>', { imports: [UiButton] })`): query by role or label, not by CSS selectors. jest-dom matchers are set up in `projects/ui/src/test-setup.ts`.
- Cover every variant/size branch of the class-record maps: that is what keeps coverage at its current level.
- Coverage is 100% on branches and lines, 97.27% on statements and 93.33% on functions: the only gap is the query function that `contentChild` compiles to in `field.ts`, which coverage reports as never called. The CI thresholds in `angular.json` (statements 85, branches 80, functions 70, lines 85) are a floor; do not raise them. `*.stories.ts` files are excluded from coverage (`coverageExclude` in `angular.json`).
- Storybook 11 forbids `setProjectAnnotations` in Vitest setup files, so test-only annotations (the focus guard and `layoutAnnotations`, which restores the 1rem body padding of `layout: 'padded'`) live in `.storybook/test-run.ts`, applied from `preview.ts` only once `vitest.setup.ts` has called `markTestRun()`.

## Gotchas

- In Tailwind 4, never pair `outline-none` with a `focus-visible:outline-*` ring on one element: `outline-none` sets `outline-style: none` and the ring only sets the width, so no ring is drawn. A focus ring is an outline, never a box-shadow alone, because forced colors removes shadows.
- TypeScript stays on 6.x (Dependabot ignores `>=7`): TypeScript 7 breaks `typescript-eslint` (via `ts-api-utils`). Do not bump until typescript-eslint supports TS 7. This is also why the Storybook framework is `@storybook/angular-vite`: the webpack `@storybook/angular` peer range only allows TS up to 5.
- `pnpm-workspace.yaml` `allowBuilds` is required for native postinstall scripts (esbuild, ...): do not remove it.
- pnpm holds back versions younger than its `minimumReleaseAge`: a bump that needs a fresh version gets a temporary `minimumReleaseAgeExclude` entry in `pnpm-workspace.yaml`, removed once the version has aged.
- `playwright` comes from the `catalog` of `pnpm-workspace.yaml`, so `playwright install` and the Vitest browser provider use one version. Dependabot does not update catalog entries: bump it by hand along with `@vitest/browser-playwright`.
- GitHub Actions in `.github/workflows/` are pinned by commit SHA with a `# vX.Y.Z` comment (Dependabot keeps them updated): when adding one, pin it the same way.
- The required status check `ci` is the gate job of `ci.yml`, which needs `static`, `unit` and `storybook` and fails unless each result is `success` or `skipped` (`if: always()`, never `!cancelled()`, so a cancelled run turns the gate red). A new CI job must join its `needs`.
- Dependabot groups every npm update in one pull request and every action update in another, because the Storybook, Vite and Playwright families are coupled.
- npm consumers of the published library must add `@source '../node_modules/<pkg>'` to their Tailwind CSS, because templates in `node_modules` are not scanned by default. Keep this documented in both READMEs (root and `projects/ui/README.md`).
- The package name lives in three places that must change together: `name` in `projects/ui/package.json`, the `paths` key in `tsconfig.json`, and every quoted cross-entry import (`'<name>/...'` in specs and stories). Renaming only `package.json` breaks the build (TS6059). `.storybook/main.ts` reads the name from `package.json`.
- `ui-field` keeps the `aria-describedby` the control already has, read once, and appends its hint and error ids to it.
- `field`, `input` and `control` are the reference for a component that depends on other entries: `ui-field` (the DS Field: label, `showLabel`, leading `icon`, `clearable`, hint, error) wraps one projected `input[ui-input]` in the 56px card and finds it through the `UI_CONTROL` token (provided by `UiInput`, which declares the `errors` and `touched` inputs that Angular's `[formField]` fills) and imports it by package path; Sheriff `depRules` grant `field` -> `icon`, `input`, `control` and `input` -> `control`. The text value belongs to the native input (forms, `[formField]` or `(input)`): `ui-field` has no `value` model, and its clear button sets the input to `''` and dispatches a bubbling `input` event. It learns that the input is filled, disabled or required from input, change and focus events and a `MutationObserver`, so a value written by code with no event shows the clear button at the next focus.
- The focus ring of a field is the 3px `--focus` inset shadow on the wrap (`focus-within`), and the input keeps `outline-transparent` on top of the global focus rule, so the focus guard and forced colors still find an outline on the input without drawing a second ring.
- Themed colors are `light-dark(<Papier>, <Vinyle>)` on `:root`, but `light-dark()` only takes colors: relief tokens (`--lift*`, `--outline*`, `--glass-*`) are built from colour tokens (`--die`, `--ink`, `--shadow-ink`, `--glass-edge`), never from a literal, so they follow the scheme. `[data-theme]` sets `color-scheme` on any element, not only `:root`.
- Fonts are never imported through Tailwind's `@import` (the font URLs would not resolve): the consumer, and `.storybook/preview.ts`, import `styles/fonts.css` from the application's own build. The build `assets` in `angular.json` ship `styles/fonts/*.woff2`.
- `ui-icon` is the one place SVG lives: other components render `<ui-icon>` and import it by package path. Aisle colours are data applied through `style` as `var(--<aisle>)`, never a class.
- Components that attach to `button` default the host to `type="button"` in their constructor (a native `<button>` submits forms otherwise) unless the template sets a `type`; `a` hosts never get one. `Check`, `Button` and `Card` show the pattern.
- A dependency edge of the DS graph that is only a type (`Badge` -> `AisleTag` for `Aisle`) still needs its `depRules` entry: Sheriff checks type imports.
- A React behaviour "shown only when the callback is given" becomes an explicit boolean input in Angular, because an output cannot be detected (Toast `closable`).
- A component with a `title` input drops the host's native tooltip with `'[attr.title]': 'null'`, since the static attribute stays on the host element.
- Name a button from its content with sr-only spans (`<span class="sr-only">`) rather than an `aria-label` that differs from the visible text: axe fails it as `label-content-name-mismatch`.
- Alert and Toast render their text after `afterNextRender`, into a live region that is already in the DOM, so that it is announced.
- A merge made with `GITHUB_TOKEN` triggers no `push` workflow, which is why `dependabot-auto-merge.yml` uses the `DEPENDABOT_MERGE_TOKEN` secret when it exists. That secret only reaches runs Dependabot itself triggered, so the job checks `github.actor`: a branch update or a fix pushed by anyone else would otherwise re-arm auto-merge with `GITHUB_TOKEN`, and the merge would never build or deploy `main`.
- `ui-swipe-row` stops the click that ends a swipe with a capture listener added in its constructor, because a `host` listener only runs in the bubble phase, after the projected row was already pressed. A touch swipe is followed by no click, so the guard also expires after 300ms.
- A page can hold hundreds of `ui-swipe-row`, so a closed row stays cheap: it listens to the document only while open and draws the icons of its actions at the first touch. The labels of the actions are always there, for screen readers.
- `ui-swipe-row` ignores a press that starts inside `[data-sort-handle]`, which `ui-sort-handle` sets on its host: without it, one finger would drag and swipe at once.
- The actions of `ui-swipe-row` are transparent at rest, so that no colour bleeds into the rounded corners, and only hide after `--dur-medium` so that the row can settle over them. Never use `display` or `visibility`, which would take them from the keyboard.
- `ui-swipe-row` takes its corners from the box around it (`rounded-[inherit]`), so the box that clips is the one that has the radius.
- A sticky header needs every ancestor up to the scroller to use `overflow: clip`, never `hidden`: `ui-card` with `padding="none"` does so for `ui-aisle-band`.
- `ui-sort-handle` moves the rows (`[data-sort-row]`, siblings in one parent) with inline styles while they are dragged, and takes them off when the list changes: the `@for` must track the item, never the index, and the host puts the row in its new place at once, before any answer of a server. A list that changes under a finger (another device) ends the drag.
- `ui-sheet` with `closeHref` navigates with a full page load (and emits `closed` first): in an app with a router, listen to `(closed)` and route instead. `dismissible` false removes the close control and disables Escape and the scrim.
- The header drag of `ui-sheet` (`sheet/internal/drag.ts`) uses native listeners added in the effect that opens the sheet, so a pointer move runs no change detection. That effect must read no signal but the panel: reading `dismissible` there would run its cleanup and send the sheet away, which is why the drag asks for it through a callback. A drag cancels the entry animation, so `animationend` never fires and the drag marks the sheet as settled itself.
- `ui-item-row` flips its own `checked` model at a press. A parent that binds `[checked]` and keeps the same value does not push it back: it has to write the new value, then the old one.
- `ui-sheet` and a floating `ui-toast` leave through `sendOff` (`motion`): once Angular has removed them, the same nodes go back at the start of their positioned container, inert and marked `data-leaving`, until the animation ends. `animate.leave` does not fit, because it never runs inside a child component of the view being removed, and it would keep the dialog and its focus alive.
- `ui-tab-bar` folds with `translate`, `scale` and `opacity` alone, because Safari repaints the blur on every frame of a `clip-path` or a width. The glass slides left inside a rounded window while the row of tabs slides right by the same amount, so the tabs stay put and the right edge stays round; the ink pill is two caps and a stretched middle. Glass, row, tab and caps must keep the same duration and easing.
- `ui-tab-bar` has four equal columns. Its `scroller` is an input because Listo scrolls inside `main`, never the window. A story that needs the bar to shrink sets a phone viewport, since story tests run wider than 64rem.
