import { createTheme as createMuiTheme } from '@mui/material/styles';

import { buildPalette } from './core/palette';
import { typography } from './core/typography';
import { components } from './core/components';
import { buildCustomShadows } from './core/custom-shadows';

// `mode` is light or dark; `highContrast` layers the High contrast palette on top
// (Settings → Appearance).
export function createTheme({ mode = 'light', highContrast = false } = {}) {
  return createMuiTheme({
    palette: buildPalette({ mode, highContrast }),
    typography,
    shape: { borderRadius: 8 },
    customShadows: buildCustomShadows(mode),
    components,
  });
}
