export const STATUS = {
  error: { label: 'error', color: 'error' },
  missing: { label: 'missing data', color: 'warning' },
  complete: { label: 'complete', color: 'success' },
};

export const STATUS_ORDER = ['error', 'missing', 'complete'];

// Capitalised status name for filters and chips: "Error", "Missing data", "Complete".
export const statusTitle = (key) => STATUS[key].label.replace(/^./, (c) => c.toUpperCase());

// Fill for status bars and dots: bright `main` shades on the Default palette, dark shades on High contrast.
export const indicatorColor = (color) => (theme) => theme.palette[color][theme.palette.contrast.indicator];

export const formatPrice = (value) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);

export const formatPercent = (value) => `${value.toFixed(1)}%`;
