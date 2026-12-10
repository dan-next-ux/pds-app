import { alpha } from '@mui/material/styles';

import { grey, common } from './palette';

// Dark mode casts black shadows; grey ones would glow on dark surfaces.
export const buildCustomShadows = (mode = 'light') => {
  const color = mode === 'dark' ? common.black : grey[500];
  return {
    z1: `0 1px 2px 0 ${alpha(color, 0.16)}`,
    z4: `0 4px 8px 0 ${alpha(color, 0.16)}`,
    z8: `0 8px 16px 0 ${alpha(color, 0.16)}`,
    z12: `0 12px 24px -4px ${alpha(color, 0.16)}`,
    z16: `0 16px 32px -4px ${alpha(color, 0.16)}`,
    z20: `0 20px 40px -4px ${alpha(color, 0.16)}`,
    z24: `0 24px 48px 0 ${alpha(color, 0.16)}`,
    card: `0 0 2px 0 ${alpha(color, 0.2)}, 0 12px 24px -4px ${alpha(color, 0.12)}`,
    dropdown: `0 0 2px 0 ${alpha(color, 0.24)}, -20px 20px 40px -4px ${alpha(color, 0.24)}`,
    dialog: `-40px 40px 80px -8px ${alpha(common.black, 0.24)}`,
  };
};
