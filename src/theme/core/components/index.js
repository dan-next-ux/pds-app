import { alpha } from '@mui/material/styles';

import { checkbox } from './checkbox';
import { pxToRem } from '../typography';

const COLORS = ['primary', 'secondary', 'info', 'success', 'warning', 'error'];

const card = {
  MuiPaper: {
    defaultProps: { elevation: 0 },
    styleOverrides: { root: { backgroundImage: 'none' } },
  },
  MuiCard: {
    styleOverrides: {
      root: ({ theme }) => ({
        position: 'relative',
        zIndex: 0,
        boxShadow: theme.customShadows.card,
        borderRadius: theme.shape.borderRadius * 2,
      }),
    },
  },
};

const button = {
  MuiButton: {
    defaultProps: { color: 'inherit', disableElevation: true },
    styleOverrides: {
      root: ({ theme, ownerState }) => {
        const inherit = ownerState.color === 'inherit';
        return {
          ...(ownerState.variant === 'outlined' &&
            inherit && {
              borderColor: alpha(theme.palette.grey[500], 0.32),
              '&:hover': {
                borderColor: 'currentColor',
                boxShadow: '0 0 0 0.75px currentColor',
                backgroundColor: theme.palette.action.hover,
              },
            }),
          ...(ownerState.variant === 'text' &&
            inherit && { '&:hover': { backgroundColor: theme.palette.action.hover } }),
        };
      },
      sizeSmall: ({ ownerState }) => ({
        minHeight: 30,
        fontSize: pxToRem(13),
        lineHeight: 22 / 13,
        padding: ownerState.variant === 'text' ? '4px 4px' : '4px 8px',
      }),
      sizeMedium: ({ ownerState }) => ({
        minHeight: 36,
        padding: ownerState.variant === 'text' ? '6px 8px' : '6px 12px',
      }),
      startIcon: { marginLeft: 0, marginRight: 8 },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        padding: theme.spacing(1),
        '&:hover': { backgroundColor: theme.palette.action.hover },
      }),
    },
  },
};

// Keyboard focus ring (WCAG 2.4.7 / 2.4.13): a solid 2px outline, 2px clear of the control,
// on everything that takes keyboard focus. Its colour comes from --focus-ring-color, so dark
// surfaces (the sidebar, its popovers) switch it to white; both give well over 3:1.
// It's an outline rather than a fill, so it never looks like a selected or active state.
export const FOCUS_RING_WIDTH = 2;

// Spread into the sx of a dark surface so focus rings inside it are white.
export const darkFocusSurface = (theme) => ({ '--focus-ring-color': theme.palette.common.white });

const focus = {
  MuiCssBaseline: {
    styleOverrides: (theme) => ({
      ':root': { '--focus-ring-color': theme.palette.text.primary },
      // `:root` raises specificity above MUI's own `outline: 0` on ButtonBase.
      ':root :focus-visible, :root .Mui-focusVisible': {
        outline: `${FOCUS_RING_WIDTH}px solid var(--focus-ring-color)`,
        outlineOffset: FOCUS_RING_WIDTH,
      },
      // Text fields and selects already show focus with their 2px dark border.
      ':root .MuiInputBase-root :focus-visible, :root .MuiInputBase-root.Mui-focusVisible': { outline: 'none' },
      // Borderless selects (rows per page) have no focus border, so they take the ring.
      ':root .MuiTablePagination-input:has(:focus-visible)': {
        borderRadius: 4,
        outline: `${FOCUS_RING_WIDTH}px solid var(--focus-ring-color)`,
        outlineOffset: FOCUS_RING_WIDTH,
      },
      // Rows sit flush inside clipped cards, so their ring is drawn inside the row.
      ':root tr:focus-visible, :root .MuiTableRow-root.Mui-focusVisible': { outlineOffset: -FOCUS_RING_WIDTH },
    }),
  },
};

// Error / warning fields keep a dark outline and carry the status colour as a thick bar on
// the left edge (the outline's left border, so it follows the rounded corners).
export const STATUS_BAR_WIDTH = 3;

export const statusOutlineSx = (theme, color) => ({
  borderColor: theme.palette.text.primary,
  borderLeftWidth: STATUS_BAR_WIDTH,
  // The dark shade: 3:1+ against white, as non-text indicators need (WCAG 1.4.11).
  borderLeftColor: theme.palette[color].dark,
});

// Which status a field shows: `error` wins; `color="warning"` marks a warning.
const fieldStatus = (ownerState) => {
  if (ownerState.error) return 'error';
  return ownerState.color === 'warning' ? 'warning' : null;
};

const input = {
  // Fields never grow past a readable width, even in full-width layouts.
  MuiTextField: {
    styleOverrides: {
      // Keep in step with FIELD_MAX_WIDTH in src/components/item/item-form.jsx.
      root: ({ theme, ownerState }) => {
        const status = fieldStatus(ownerState);
        return {
          maxWidth: '32rem',
          // The floating label and helper text take the status colour, focused or not. Text uses
          // the darker shade (7:1+); the bar on the field uses the dark shade (3:1+).
          ...(status && {
            '& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused, & .MuiFormHelperText-root': {
              color: theme.palette[status].darker,
            },
          }),
        };
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme, ownerState }) => {
        const status = fieldStatus(ownerState);
        return {
          borderRadius: theme.shape.borderRadius,
          [`&:hover .MuiOutlinedInput-notchedOutline`]: { borderColor: theme.palette.text.primary },
          [`&.Mui-focused .MuiOutlinedInput-notchedOutline`]: {
            borderWidth: 2,
            borderColor: theme.palette.text.primary,
          },
          ...(status && {
            // `&&` outranks MUI's own red `.Mui-error` outline.
            [`&& .MuiOutlinedInput-notchedOutline, &&:hover .MuiOutlinedInput-notchedOutline, &&.Mui-focused .MuiOutlinedInput-notchedOutline`]:
              statusOutlineSx(theme, status),
          }),
        };
      },
      // Every field is FIELD_HEIGHT (38px) tall: 24px of text + 7px above and below.
      // Keep in step with FIELD_HEIGHT in src/components/item/item-form.jsx.
      input: { padding: '7px 14px' },
      inputSizeSmall: { padding: '7px 14px' },
      multiline: { padding: '7px 14px' },
      inputMultiline: { padding: 0 },
      // High contrast gives fields a solid, visible boundary (WCAG 1.4.11).
      notchedOutline: ({ theme }) => ({
        borderColor: theme.palette.contrast.fieldBorder ?? alpha(theme.palette.grey[500], 0.2),
      }),
    },
  },
  MuiInputBase: {
    styleOverrides: {
      input: ({ theme }) => ({
        // Every text input and dropdown value is 16px.
        fontSize: pxToRem(16),
        lineHeight: 24 / 16,
        height: 24,
        '&::placeholder': { opacity: 1, color: theme.palette.text.secondary },
      }),
    },
  },
  // Floating labels rest centred in the 38px field, then float up onto the outline as usual.
  MuiInputLabel: {
    styleOverrides: {
      outlined: {
        '&:not(.MuiInputLabel-shrink)': { transform: 'translate(14px, 7px) scale(1)' },
      },
    },
  },
  MuiInputAdornment: {
    styleOverrides: {
      root: ({ theme }) => ({ color: theme.palette.text.secondary }),
      positionStart: { marginRight: 8 },
    },
  },
};

const menu = {
  // Primary action first and left-aligned, secondary actions to its right.
  MuiDialogActions: {
    styleOverrides: {
      root: ({ theme }) => ({
        justifyContent: 'flex-start',
        padding: theme.spacing(0, 3, 3),
        gap: theme.spacing(1.5),
        '& > :not(style) ~ :not(style)': { marginLeft: 0 }, // `gap` handles spacing
      }),
    },
  },
  MuiPopover: {
    styleOverrides: {
      paper: ({ theme }) => ({
        boxShadow: theme.customShadows.dropdown,
        borderRadius: theme.shape.borderRadius * 1.25,
        padding: theme.spacing(0.5),
      }),
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: ({ theme }) => ({
        ...theme.typography.body2,
        borderRadius: theme.shape.borderRadius * 0.75,
        padding: '6px 8px',
        '&:not(:last-of-type)': { marginBottom: 4 },
        '&.Mui-selected': {
          fontWeight: theme.typography.fontWeightSemiBold,
          backgroundColor: theme.palette.action.selected,
        },
      }),
    },
  },
};

const progress = {
  MuiLinearProgress: {
    styleOverrides: {
      root: ({ theme, ownerState }) => ({
        height: 8,
        borderRadius: 16,
        ...(COLORS.includes(ownerState.color) && {
          backgroundColor: alpha(theme.palette[ownerState.color].main, 0.24),
        }),
      }),
      // Default keeps the bright `main` bar; High contrast uses the dark shade (3:1+ on white).
      bar: ({ theme, ownerState }) => ({
        borderRadius: 16,
        ...(COLORS.includes(ownerState.color) && {
          backgroundColor: theme.palette[ownerState.color][theme.palette.contrast.indicator],
        }),
      }),
    },
  },
};

// Minimals tabs: the selected tab and indicator use text.primary.
const tabs = {
  MuiTabs: {
    styleOverrides: { indicator: ({ theme }) => ({ backgroundColor: theme.palette.text.primary }) },
  },
  MuiTab: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.palette.text.secondary,
        '&.Mui-selected': { color: theme.palette.text.primary },
      }),
    },
  },
};

const table = {
  MuiTableCell: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderBottomStyle: 'dashed',
        borderBottomColor: theme.palette.divider,
      }),
      head: ({ theme }) => ({
        ...theme.typography.subtitle2,
        lineHeight: 24 / 14,
        color: theme.palette.text.secondary,
        backgroundColor: theme.palette.background.neutral,
        borderBottomStyle: 'solid',
      }),
      paddingCheckbox: { paddingLeft: 8 },
    },
  },
  MuiTablePagination: {
    styleOverrides: {
      root: { width: '100%' },
      toolbar: ({ theme }) => ({
        minHeight: 'auto',
        padding: '10px 8px 10px 16px',
        gap: 20,
        [theme.breakpoints.up('sm')]: { minHeight: 'auto', paddingLeft: 16, paddingRight: 8 },
      }),
      spacer: { display: 'none' },
      selectLabel: ({ theme }) => ({ ...theme.typography.body2, flex: '1 1 auto', textAlign: 'right' }),
      displayedRows: ({ theme }) => ({ ...theme.typography.body2 }),
      input: { marginLeft: 0, marginRight: 0, fontSize: pxToRem(14) },
      select: { paddingLeft: 0, paddingTop: 0, paddingBottom: 0, height: 22, lineHeight: '22px' },
      selectIcon: { right: 0, top: 'calc(50% - 8px)' },
      actions: { marginLeft: 0 },
    },
  },
};

// Compact Minimals-style switch (Figma: 25 × 16 track, 12px thumb).
const switches = {
  MuiSwitch: {
    defaultProps: { disableRipple: true },
    styleOverrides: {
      root: { width: 25, height: 24, padding: '4px 0', overflow: 'visible' },
      switchBase: ({ theme }) => ({
        top: 6,
        left: 2,
        padding: 0,
        '&.Mui-checked': {
          transform: 'translateX(9px)',
          color: theme.palette.common.white,
          // Thumb contrasts with the checked track (black track + white thumb; inverted in dark mode).
          '& .MuiSwitch-thumb': { color: theme.palette.primary.contrastText },
          '& + .MuiSwitch-track': { opacity: 1 },
        },
        '&.Mui-focusVisible + .MuiSwitch-track': {
          outline: `2px solid ${alpha(theme.palette.grey[500], 0.48)}`,
          outlineOffset: 2,
        },
      }),
      thumb: { width: 12, height: 12, boxShadow: 'none', color: '#FFFFFF' },
      track: ({ theme }) => ({
        borderRadius: 8,
        opacity: 1,
        backgroundColor: alpha(theme.palette.grey[500], 0.48),
      }),
    },
  },
};

export const components = {
  ...focus,
  ...switches,
  ...card,
  ...button,
  ...input,
  ...menu,
  ...progress,
  ...table,
  ...tabs,
  ...checkbox,
};
