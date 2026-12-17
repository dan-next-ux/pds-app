import { useId } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import { SPAN, PAGE_GRID_SPACING } from 'src/layouts/page-grid';
import { FieldRow, SelectField } from 'src/components/item/item-form';
import { MODE_OPTIONS, PALETTE_OPTIONS, useModeSetting, usePaletteSetting } from 'src/theme/palette-setting';

const PALETTE_HINTS = {
  default: 'The standard PDS colours.',
  'high-contrast': 'Darker progress bars and avatars, and solid borders on fields and dividers.',
};

const MODE_HINTS = {
  system: 'Follows your device’s light or dark setting.',
  light: 'Dark text on light surfaces.',
  dark: 'Light text on dark surfaces, easier on the eyes in low light.',
};

// Hint line under a field, lined up with the field rather than its label.
function FieldHint({ id, children }) {
  return (
    <Typography id={id} variant="body2" color="text.secondary" sx={{ mt: 0.5, ml: { sm: '236px' } }}>
      {children}
    </Typography>
  );
}

export function SettingsView() {
  const [paletteName, setPaletteName] = usePaletteSetting();
  const [mode, setMode] = useModeSetting();
  const paletteId = useId();
  const modeId = useId();
  const hintId = `${paletteId}-hint`;

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Choose how PDS looks. Changes apply straight away and are kept on this device.
        </Typography>
      </Box>

      <Grid container spacing={PAGE_GRID_SPACING}>
        <Grid size={SPAN.main}>
          <Card component="section" aria-labelledby={`${paletteId}-heading`} sx={{ p: 3, borderRadius: 3 }}>
            <Typography id={`${paletteId}-heading`} variant="h6" component="h2" sx={{ fontWeight: 500, mb: 2 }}>
              Appearance
            </Typography>

            <FieldRow id={modeId} label="Mode" labelWidth={220}>
              <SelectField id={modeId} value={mode} options={MODE_OPTIONS} onChange={setMode} describedBy={`${modeId}-hint`} />
            </FieldRow>
            <FieldHint id={`${modeId}-hint`}>{MODE_HINTS[mode]}</FieldHint>

            <Box sx={{ mt: 2 }} />

            <FieldRow id={paletteId} label="Palette" labelWidth={220}>
              <SelectField
                id={paletteId}
                value={paletteName}
                options={PALETTE_OPTIONS}
                onChange={setPaletteName}
                describedBy={hintId}
              />
            </FieldRow>
            <FieldHint id={hintId}>{PALETTE_HINTS[paletteName]}</FieldHint>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
