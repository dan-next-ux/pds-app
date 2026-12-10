import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router';

// Stand-in for the "N" brand mark. To use the exact Figma artwork, export the
// `Logo-N` layer as SVG into src/assets/logo.svg and render it here instead.

export function Logo({ sx, ...other }) {
  return (
    <Box
      component={RouterLink}
      to="/"
      aria-label="Home"
      sx={[
        {
          width: 40,
          height: 40,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          textDecoration: 'none',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Box
        sx={{
          width: 33,
          height: 33,
          borderRadius: '6px',
          bgcolor: 'common.black',
          border: '1px solid rgba(255,255,255,0.24)',
          color: 'common.white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: 26,
          lineHeight: 1,
          letterSpacing: '-0.02em',
        }}
      >
        N
      </Box>
    </Box>
  );
}
