import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

// Minimals-style soft label (tinted background, darker text in the same colour: 7:1+ for AAA).
export function SoftLabel({ color = 'default', startIcon, children, sx, ...other }) {
  return (
    <Box
      component="span"
      sx={[
        (theme) => {
          const palette = color === 'default' ? null : theme.palette[color];
          return {
            height: 24,
            px: 0.75,
            gap: 0.5,
            display: 'inline-flex',
            alignItems: 'center',
            flexShrink: 0,
            whiteSpace: 'nowrap',
            borderRadius: 0.75,
            ...theme.typography.caption,
            fontWeight: theme.typography.fontWeightBold,
            color: palette ? palette.darker : theme.palette.text.primary,
            bgcolor: palette ? alpha(palette.main, 0.16) : alpha(theme.palette.grey[500], 0.16),
          };
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {startIcon}
      {children}
    </Box>
  );
}
