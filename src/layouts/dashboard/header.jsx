import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink, useLocation } from 'react-router';

import { Iconify } from 'src/components/iconify/iconify';

import { useShortcuts } from '../components/shortcuts/shortcuts-provider';

export const HEADER_HEIGHT = 64;

function SearchButton() {
  const { anchorRef, active, openShortcuts } = useShortcuts();

  return (
    <ButtonBase
      ref={anchorRef}
      onClick={openShortcuts}
      aria-label="Search (Alt + K)"
      aria-haspopup="dialog"
      aria-expanded={active}
      sx={(theme) => ({
        height: 36,
        pr: 1,
        gap: 4,
        borderRadius: 1.25,
        bgcolor: alpha(theme.palette.grey[500], 0.08),
        '&:hover': { bgcolor: alpha(theme.palette.grey[500], 0.16) },
        // While the dialog is up, the pill "is" the dialog, so hide the original.
        // It fades back in as the dialog lands on it.
        opacity: active ? 0 : 1,
        transition: active ? 'none' : 'opacity 120ms ease-out',
      })}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Box sx={{ p: 1, display: 'inline-flex', color: 'text.secondary' }}>
          <Iconify icon="eva:search-fill" width={20} />
        </Box>
        <Box component="span" sx={{ typography: 'body1', color: 'text.secondary' }}>
          Search
        </Box>
      </Box>
      <Box
        component="kbd"
        sx={(theme) => ({
          height: 24,
          px: 0.75,
          display: 'inline-flex',
          alignItems: 'center',
          borderRadius: 0.75,
          bgcolor: 'background.paper',
          boxShadow: theme.customShadows.z1,
          fontFamily: 'inherit',
          ...theme.typography.caption,
          fontWeight: theme.typography.fontWeightMedium,
          color: 'text.primary',
        })}
      >
        Alt + K
      </Box>
    </ButtonBase>
  );
}

// Google Form for feedback on the app; opens in a new tab.
const FEEDBACK_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSdHJLkH2El_wEEV_N7g4kZYU7AC25RocS_vjSA272cgIREyzA/viewform';

export function Header() {
  const { pathname } = useLocation();

  return (
    <Box
      component="header"
      sx={(theme) => ({
        position: 'sticky',
        top: 0,
        zIndex: theme.zIndex.appBar,
        height: HEADER_HEIGHT,
        px: 2,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backdropFilter: 'blur(6px)',
        bgcolor: alpha(theme.palette.background.neutral, 0.8),
      })}
    >
      {/* Left slot (workspace switcher / breadcrumbs) — empty in this design */}
      <Box />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <SearchButton />

        <Tooltip title="Give feedback">
          <IconButton
            component="a"
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Give feedback (opens in a new tab)"
            sx={{ color: 'text.primary' }}
          >
            <Iconify icon="lucide:message-square-text" width={24} />
          </IconButton>
        </Tooltip>

        <IconButton
          component={RouterLink}
          to="/settings"
          aria-label="Settings"
          aria-current={pathname === '/settings' ? 'page' : undefined}
          sx={{ color: 'text.primary', ...(pathname === '/settings' && { bgcolor: 'action.selected' }) }}
        >
          <Iconify icon="lucide:settings" width={24} />
        </IconButton>

        <IconButton aria-label="Account" sx={{ p: 0 }}>
          <Box sx={{ p: '2px', borderRadius: '50%', border: '1px solid #9F9F9F', display: 'inline-flex' }}>
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: 'transparent',
                color: 'text.secondary',
                typography: 'subtitle2',
              }}
            >
              AB
            </Avatar>
          </Box>
        </IconButton>
      </Box>
    </Box>
  );
}
