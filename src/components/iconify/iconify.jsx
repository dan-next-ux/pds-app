import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';

// Minimals-style Iconify wrapper. Icon names come from https://icon-sets.iconify.design
// (the Figma file uses the `lucide` and `eva` sets).

export function Iconify({ icon, width = 20, sx, ...other }) {
  return (
    <Box
      component={Icon}
      icon={icon}
      sx={[
        { width, height: width, flexShrink: 0, display: 'inline-flex' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    />
  );
}
