import { type ThemeVars, create } from 'storybook/theming';

const PALETTE = {
  light: {
    background: '#f5f0e7',
    foreground: '#1b1813',
    card: '#fefdfb',
    elevated: '#efe6d8',
    border: '#d8d0c3',
    mutedForeground: '#655c54',
    primary: '#d3036a',
  },
  dark: {
    background: '#1b1813',
    foreground: '#f5f0e7',
    card: '#27221c',
    elevated: '#27221c',
    border: '#3a342c',
    mutedForeground: '#b0aaa1',
    primary: '#d3036a',
  },
} as const;

const FONT_BASE = "'Sofia Sans', system-ui, sans-serif";
const FONT_CODE = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const storybookTheme = (scheme: 'light' | 'dark'): ThemeVars => {
  const palette = PALETTE[scheme];

  return create({
    base: scheme,

    colorPrimary: palette.primary,
    colorSecondary: palette.foreground,

    appBg: palette.background,
    appContentBg: palette.card,
    appPreviewBg: palette.background,
    appBorderColor: palette.border,
    appBorderRadius: 8,

    fontBase: FONT_BASE,
    fontCode: FONT_CODE,

    textColor: palette.foreground,
    textInverseColor: palette.background,
    textMutedColor: palette.mutedForeground,

    barBg: palette.card,
    barTextColor: palette.mutedForeground,
    barHoverColor: palette.foreground,
    barSelectedColor: palette.foreground,

    buttonBg: palette.elevated,
    buttonBorder: palette.border,
    booleanBg: palette.elevated,
    booleanSelectedBg: palette.card,

    inputBg: palette.card,
    inputBorder: palette.border,
    inputTextColor: palette.foreground,
    inputBorderRadius: 6,

    brandTitle: 'Listo UI',
    brandUrl: './',
  });
};
