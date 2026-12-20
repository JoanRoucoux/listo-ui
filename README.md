# listo-ui

Listo UI: an Angular design system, a publishable component library (`projects/ui`) developed and documented through Storybook.

## Getting started

```bash
pnpm install
pnpm start      # Storybook on http://localhost:6006
```

## Scripts

| Script                     | Description                                                |
| -------------------------- | ---------------------------------------------------------- |
| `pnpm start`               | Storybook dev server                                       |
| `pnpm run build`           | Builds the library into `dist/ui` (Angular Package Format) |
| `pnpm run build-storybook` | Static Storybook build (-> `storybook-static/`)            |
| `pnpm test`                | Unit tests (Vitest)                                        |
| `pnpm run test:coverage`   | Unit tests with coverage report and thresholds             |
| `pnpm run test:storybook`  | Story tests (play functions and axe) in Chromium           |
| `pnpm run lint`            | Lint (ESLint, includes Sheriff module boundaries)          |
| `pnpm run format`          | Format the whole project (Prettier)                        |

## Next steps

- Grow your components in `projects/ui/<folder>/`: one folder per component, each its own entry point (`ng-package.json` + `index.ts`), imported as `listo-ui/<folder>` (`badge`, `button`, `input`, which also holds the textarea, and `field` are the reference implementations). `projects/ui/src/public-api.ts` exports nothing on purpose.
- Make the design tokens yours in `projects/ui/styles/tokens.css`: components consume them through Tailwind arbitrary values and never hardcode colors. `.storybook/theme.ts` and `.storybook/preview-head.html` restate the same colors in hex, so edit them together.
- The published package is named `listo-ui` ([projects/ui/package.json](projects/ui/package.json)); to rename it, change three places together: `name` in that file, the `paths` key in [tsconfig.json](tsconfig.json), and every quoted cross-entry import (`'listo-ui/...'` in specs and stories). Renaming only `package.json` breaks the build. Its version is managed in that file, independently of the root version.
- One-time setting, GitHub Pages: in the repository settings, Pages, set the source to "GitHub Actions". Until then the deploy job of `storybook.yml` is red on every push to `main`.
- One-time setting, npm trusted publisher: npm only accepts a trusted publisher on an existing package. Publish the first version once by hand with a token, then register `release.yml` as trusted publisher of the package on npmjs.com. Later releases are made by pushing a `vX.Y.Z` tag that matches `projects/ui/package.json` and `projects/ui/CHANGELOG.md`.

## Publishing and consuming

The publishable artifact is built from `projects/ui` into `dist/ui`. Consumers must:

1. Import the tokens: `@import 'listo-ui/styles/tokens.css';`
2. Register the package as a Tailwind source (templates in `node_modules` are not scanned by default): `@source '../node_modules/listo-ui';`
3. Import each component from its entry point: `import { UiButton } from 'listo-ui/button';`

See [AGENTS.md](AGENTS.md) for the architecture, conventions and testing guidelines.

<sub>Generated from [angular-starter-ui](https://github.com/JoanRoucoux/angular-starter-ui).</sub>
