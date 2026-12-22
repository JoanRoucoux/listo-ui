# @joanroucoux/listo-ui

Listo UI: the Angular port of the Listo design system, a set of components built on native elements, styled with Tailwind CSS through a light (Papier) and dark (Vinyle) token sheet. Each component mirrors its design system counterpart: same name, inputs, values, defaults and ARIA.

## Installation

```bash
pnpm add @joanroucoux/listo-ui
```

Peer dependencies: `@angular/common` and `@angular/core` 22, and Tailwind CSS 4 in the application.

## Setup

Import the tokens and the theme once, in the application's global stylesheet, after Tailwind. Register the package as a Tailwind source, since Tailwind does not scan `node_modules` by default:

```css
@import 'tailwindcss';
@import '@joanroucoux/listo-ui/styles/tokens.css';
@import '@joanroucoux/listo-ui/styles/theme.css';

@source '../node_modules/@joanroucoux/listo-ui';
```

Screens start at `--page-top` and bars and sheets end with `--safe-bottom`: both follow the iPhone safe areas once the viewport meta has `viewport-fit=cover`.

The theme also sets the base `html` rule (body font, ink color, paper background, no tap highlight).

Load the fonts from the application's own build (a TypeScript import, or a `styles` entry in `angular.json`), never through Tailwind's `@import`, which would not resolve the font files:

```ts
import '@joanroucoux/listo-ui/styles/fonts.css';
```

The active scheme follows the operating system preference. To force one, set `data-theme="light"` or `data-theme="dark"` on `<html>` or on any element.

## Fonts

Bowlby One SC (400) and Sofia Sans (400 to 800, variable) ship as WOFF2 files in `styles/fonts/`, Latin subset. Both families are licensed under the SIL Open Font License 1.1.

## Usage

Each component is its own entry point, and the package root exports nothing:

```ts
import { UiButton } from '@joanroucoux/listo-ui/button';
import { UiCard } from '@joanroucoux/listo-ui/card';
```

```html
<section ui-card aria-label="Courses">
  <button ui-button variant="secondary" size="m" icon="plus">Ajouter</button>
</section>
```

Components attach to native elements, so focus, forms integration and assistive technology support come from the platform.
