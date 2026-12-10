// Detail views sit on a 12-column grid (MUI Grid, 24px gutters):
//   one focus          → full (12)
//   main + side panel  → main (8) + side (4)
//   three equal items  → third (4) each
// Splits apply from `lg` up; narrower screens stack everything full width.

export const PAGE_GRID_SPACING = 3;

export const SPAN = {
  full: 12,
  main: { xs: 12, lg: 8 },
  side: { xs: 12, lg: 4 },
  third: { xs: 12, lg: 4 },
};
