import SvgIcon from '@mui/material/SvgIcon';

// Rounded-square checkbox icons in the Minimals style.

export function CheckboxIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3.75" y="3.75" width="16.5" height="16.5" rx="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </SvgIcon>
  );
}

export function CheckboxCheckedIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" />
      <path d="M8 12.2l2.6 2.6L16 9.4" fill="none" stroke="var(--checkbox-tick, #fff)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </SvgIcon>
  );
}

export function CheckboxIndeterminateIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" />
      <path d="M8 12h8" stroke="var(--checkbox-tick, #fff)" strokeWidth="2" strokeLinecap="round" />
    </SvgIcon>
  );
}

export const checkbox = {
  MuiCheckbox: {
    defaultProps: {
      size: 'small',
      icon: <CheckboxIcon />,
      checkedIcon: <CheckboxCheckedIcon />,
      indeterminateIcon: <CheckboxIndeterminateIcon />,
    },
    styleOverrides: {
      root: ({ theme, ownerState }) => ({
        padding: theme.spacing(1),
        color: theme.palette.text.secondary,
        // The tick takes the fill's contrast colour (dark on the white dark-mode accent).
        '--checkbox-tick': theme.palette[ownerState.color ?? 'primary']?.contrastText ?? theme.palette.common.white,
        '& svg': { fontSize: 20 },
      }),
    },
  },
};
