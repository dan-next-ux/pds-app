import '@fontsource/public-sans/400.css';
import '@fontsource/public-sans/500.css';
import '@fontsource/public-sans/600.css';
import '@fontsource/public-sans/700.css';
import '@fontsource/barlow/700.css';
import '@fontsource/roboto-mono/400.css';

import { useMemo } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';

import { createTheme } from './create-theme';
import { useResolvedMode, usePaletteSetting, PaletteSettingProvider } from './palette-setting';

function ThemedApp({ children }) {
  const [paletteName] = usePaletteSetting();
  const mode = useResolvedMode();
  const theme = useMemo(
    () => createTheme({ mode, highContrast: paletteName === 'high-contrast' }),
    [mode, paletteName]
  );

  return (
    <MuiThemeProvider theme={theme}>
      {/* enableColorScheme sets `color-scheme`, so scrollbars and native controls match the mode. */}
      <CssBaseline enableColorScheme />
      {children}
    </MuiThemeProvider>
  );
}

export function ThemeProvider({ children }) {
  return (
    <PaletteSettingProvider>
      <ThemedApp>{children}</ThemedApp>
    </PaletteSettingProvider>
  );
}
