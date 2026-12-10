import { useMemo, useState, useContext, useCallback, createContext } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';

// The user's appearance choices (Settings → Appearance), kept between visits on this device.

export const PALETTE_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'high-contrast', label: 'High contrast' },
];

export const MODE_OPTIONS = [
  { value: 'system', label: 'Match system' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const read = (key, options, fallback) => {
  try {
    const stored = window.localStorage.getItem(key);
    return options.some((option) => option.value === stored) ? stored : fallback;
  } catch {
    return fallback;
  }
};

function useStoredSetting(key, options, fallback) {
  const [value, setValue] = useState(() => read(key, options, fallback));

  const update = useCallback(
    (next) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Storage unavailable (private mode): the choice lasts for this visit only.
      }
    },
    [key]
  );

  return useMemo(() => [value, update], [value, update]);
}

const PaletteSettingContext = createContext(['default', () => {}]);
const ModeSettingContext = createContext(['system', () => {}]);

export function PaletteSettingProvider({ children }) {
  const palette = useStoredSetting('pds:palette', PALETTE_OPTIONS, 'default');
  const mode = useStoredSetting('pds:mode', MODE_OPTIONS, 'light');

  return (
    <PaletteSettingContext.Provider value={palette}>
      <ModeSettingContext.Provider value={mode}>{children}</ModeSettingContext.Provider>
    </PaletteSettingContext.Provider>
  );
}

// [paletteName, setPaletteName]
export const usePaletteSetting = () => useContext(PaletteSettingContext);

// [modeSetting, setModeSetting]: 'system' | 'light' | 'dark'
export const useModeSetting = () => useContext(ModeSettingContext);

// 'light' | 'dark', with "Match system" resolved from the OS setting (and following it live).
export function useResolvedMode() {
  const [mode] = useModeSetting();
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  return mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
}
