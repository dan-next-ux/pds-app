import { alpha } from '@mui/material/styles';

// Minimals v6 default tokens. `error` is overridden to match the PDS Figma file (#EB5C69).

export const grey = {
  50: '#FCFDFD',
  100: '#F9FAFB',
  200: '#F4F6F8',
  300: '#DFE3E8',
  400: '#C4CDD5',
  500: '#919EAB',
  600: '#637381',
  700: '#454F5B',
  800: '#1C252E',
  900: '#141A21',
};

// Monochrome accent: checkboxes, switches, radios, focused fields and primary buttons use
// grey 800 (#1C252E, the text colour) on light surfaces, white on dark (see darkPalette). No brand green.
export const primary = {
  lighter: grey[200],
  light: grey[600],
  main: grey[800],
  dark: grey[900],
  darker: grey[900],
  contrastText: '#FFFFFF',
};

export const secondary = {
  lighter: '#EFD6FF',
  light: '#C684FF',
  main: '#8E33FF',
  dark: '#5119B7',
  darker: '#27097A',
  contrastText: '#FFFFFF',
};

export const info = {
  lighter: '#CAFDF5',
  light: '#61F3F3',
  main: '#00B8D9',
  dark: '#006C9C',
  darker: '#003768',
  contrastText: '#FFFFFF',
};

export const success = {
  lighter: '#D3FCD2',
  light: '#77ED8B',
  main: '#22C55E',
  dark: '#118D57',
  darker: '#065E49',
  contrastText: '#FFFFFF',
};

export const warning = {
  lighter: '#FFF5CC',
  light: '#FFD666',
  main: '#FFAB00',
  dark: '#B76E00',
  darker: '#7A4100',
  contrastText: grey[800],
};

export const error = {
  lighter: '#FDE7E9',
  light: '#F3A0A8',
  main: '#EB5C69',
  dark: '#B23A47',
  darker: '#7A1F2B',
  contrastText: '#FFFFFF',
};

export const common = { black: '#000000', white: '#FFFFFF' };

// Dark navigation surface used by the vertical nav.
export const nav = {
  bg: grey[800],
  text: '#EDEFF2',
  textActive: common.white,
  icon: grey[600],
  iconActive: '#CACCCD',
  activeBg: alpha(common.white, 0.08),
  hoverBg: alpha(common.white, 0.04),
  border: alpha(grey[500], 0.12),
};

// Each colour also gets `deep`: its darkest shade in every mode (fills behind white text).
const withDeep = (color) => ({ ...color, deep: color.darker });

export const palette = {
  mode: 'light',
  // Shades for graphical indicators (progress bars, avatars). Default keeps the brand's
  // bright `main` shades; High contrast uses darker ones (see buildPalette).
  contrast: { name: 'default', indicator: 'main', avatar: 'main' },
  primary: withDeep(primary),
  secondary: withDeep(secondary),
  info: withDeep(info),
  success: withDeep(success),
  warning: withDeep(warning),
  error: withDeep(error),
  grey,
  common,
  nav,
  divider: alpha(grey[500], 0.2),
  // secondary is grey 700 (#454F5B): 8.3:1 on white, 7.7:1 on background.neutral (WCAG AAA).
  // disabled is only for genuinely disabled controls, never for information.
  // heading is the page title (h1) colour.
  text: { primary: grey[800], secondary: grey[700], disabled: grey[500], heading: common.black },
  background: { paper: '#FFFFFF', default: '#FFFFFF', neutral: grey[200] },
  action: {
    active: grey[600],
    hover: alpha(grey[500], 0.08),
    selected: alpha(grey[500], 0.16),
    focus: alpha(grey[500], 0.24),
    disabled: alpha(grey[500], 0.8),
    disabledBackground: alpha(grey[500], 0.24),
    hoverOpacity: 0.08,
    disabledOpacity: 0.48,
  },
};

// Dark mode. Status shades keep their *role*, not their lightness, so screens need no changes:
// - `darker` (status text) and `dark` (bars, field status edge) become the light shades, which
//   stand out on dark surfaces
// - `lighter` (tinted backgrounds) becomes a translucent wash of `main`
// - `deep` stays the darkest shade, for fills behind white text
const forDark = (color) => ({
  ...color,
  light: color.dark,
  dark: color.light,
  darker: color.light,
  lighter: alpha(color.main, 0.16),
  deep: color.darker,
});

const darkPalette = {
  ...palette,
  mode: 'dark',
  // Inverted monochrome accent: white controls with dark ticks and labels.
  primary: { lighter: grey[700], light: grey[400], main: '#FFFFFF', dark: grey[300], darker: '#FFFFFF', contrastText: grey[800], deep: grey[800] },
  secondary: forDark(secondary),
  info: forDark(info),
  success: forDark(success),
  warning: forDark(warning),
  error: forDark(error),
  nav: { ...nav, bg: '#0F141A' },
  // secondary is grey 400 (#C4CDD5): 10.4:1 on paper, 12:1 on background.neutral (WCAG AAA).
  text: { primary: common.white, secondary: grey[400], disabled: grey[600], heading: common.white },
  background: { paper: grey[800], default: grey[900], neutral: grey[900] },
  action: { ...palette.action, active: grey[500] },
};

// High contrast (Settings → Appearance → Palette), on top of light or dark:
// - indicators (progress bars) use the `dark` role: 3:1+ against the surface (WCAG 1.4.11)
// - avatar fills use the deepest shades: 7:1+ behind white initials
// - field outlines and dividers are solid, visible boundaries (3:1+)
// - text.disabled moves towards the text colour so even disabled labels stay legible
export function buildPalette({ mode = 'light', highContrast = false } = {}) {
  const base = mode === 'dark' ? darkPalette : palette;
  if (!highContrast) return base;

  const dark = mode === 'dark';
  return {
    ...base,
    contrast: { name: 'high-contrast', indicator: 'dark', avatar: 'deep', fieldBorder: dark ? grey[500] : grey[600] },
    divider: dark ? grey[600] : grey[500],
    text: { ...base.text, disabled: dark ? grey[500] : grey[600] },
  };
}
