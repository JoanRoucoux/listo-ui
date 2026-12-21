# listo-ui

Listo UI: the Angular port of the Listo design system (a shared grocery list and recipes app for one household), a publishable component library (`projects/ui`) developed and documented through Storybook. Each component mirrors its design system counterpart: same name, inputs, values, defaults, class strings and ARIA.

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

- Grow the components in `projects/ui/<folder>/`: one folder per component, each its own entry point (`index.ts`, declared in the `exports` of `projects/ui/package.json`), imported as `@joanroucoux/listo-ui/<folder>` (`button`, `badge` and `field` are the reference implementations). `projects/ui/src/public-api.ts` exports nothing on purpose.
- The design tokens live in `projects/ui/styles/tokens.css` and the Tailwind theme (text styles, press, glass and motion utilities) in `projects/ui/styles/theme.css`: components consume them through Tailwind arbitrary values and never hardcode colors. `.storybook/theme.ts` and `.storybook/preview-head.html` restate the same colors in hex, so edit them together.
- The published package is named `@joanroucoux/listo-ui` ([projects/ui/package.json](projects/ui/package.json)); to rename it, change three places together: `name` in that file, the `paths` key in [tsconfig.json](tsconfig.json), and every quoted cross-entry import (`'@joanroucoux/listo-ui/...'` in specs and stories). Renaming only `package.json` breaks the build. Its version is managed in that file, independently of the root version.
- One-time setting, GitHub Pages: in the repository settings, Pages, set the source to "GitHub Actions". Until then the deploy job of `storybook.yml` is red on every push to `main`.
- One-time setting, npm trusted publisher: npm only accepts a trusted publisher on an existing package. Publish the first version once by hand with a token, then register `release.yml` as trusted publisher of the package on npmjs.com. Later releases are made by pushing a `vX.Y.Z` tag that matches `projects/ui/package.json` and `projects/ui/CHANGELOG.md`.

## Publishing and consuming

The publishable artifact is built from `projects/ui` into `dist/ui`. Consumers must:

1. Import the tokens and the theme after Tailwind: `@import 'tailwindcss'; @import '@joanroucoux/listo-ui/styles/tokens.css'; @import '@joanroucoux/listo-ui/styles/theme.css';`
2. Register the package as a Tailwind source (templates in `node_modules` are not scanned by default): `@source '../node_modules/@joanroucoux/listo-ui';`
3. Load the fonts from the application's build, not through Tailwind's `@import`: `import '@joanroucoux/listo-ui/styles/fonts.css';` (Bowlby One SC and Sofia Sans, SIL Open Font License 1.1).
4. Import each component from its entry point: `import { UiButton } from '@joanroucoux/listo-ui/button';`

See [AGENTS.md](AGENTS.md) for the architecture, conventions and testing guidelines.

<sub>Generated from [angular-starter-ui](https://github.com/JoanRoucoux/angular-starter-ui).</sub>
