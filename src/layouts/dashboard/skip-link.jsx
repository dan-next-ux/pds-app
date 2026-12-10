import Box from '@mui/material/Box';

import { darkFocusSurface } from 'src/theme/core/components';

export const MAIN_CONTENT_ID = 'main-content';

// "Skip to main content" (WCAG 2.4.1): the first focusable element on every page, off-screen
// until it takes focus. Activating it moves focus to <main> (tabIndex -1), so the next Tab
// lands on the page's first control rather than the sidebar and header.
export function SkipLink() {
  const skip = (event) => {
    const main = document.getElementById(MAIN_CONTENT_ID);
    if (!main) return;
    // Focus directly rather than following the hash, which the router would add to the URL.
    event.preventDefault();
    main.focus();
    main.scrollIntoView({ block: 'start' });
  };

  return (
    <Box
      component="a"
      href={`#${MAIN_CONTENT_ID}`}
      onClick={skip}
      sx={(theme) => ({
        position: 'fixed',
        top: 12,
        left: 12,
        zIndex: theme.zIndex.tooltip + 1,
        px: 2,
        py: 1.25,
        borderRadius: 1,
        bgcolor: 'common.white',
        color: 'text.primary',
        boxShadow: theme.customShadows.dropdown,
        typography: 'subtitle2',
        // It appears over the dark sidebar, so its focus ring is white.
        ...darkFocusSurface(theme),
        textDecoration: 'none',
        // Off-screen but still focusable; slides into view on focus.
        transform: 'translateY(calc(-100% - 24px))',
        '&:focus': { transform: 'none' },
        '@media (prefers-reduced-motion: no-preference)': { transition: 'transform 120ms ease-out' },
      })}
    >
      Skip to main content
    </Box>
  );
}
