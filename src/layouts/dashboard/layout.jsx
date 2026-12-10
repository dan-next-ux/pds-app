import Box from '@mui/material/Box';
import { Outlet } from 'react-router';

import { GroupsProvider } from 'src/store/groups';
import { ItemDataProvider } from 'src/store/item-data-provider';

import { Header } from './header';
import { SkipLink, MAIN_CONTENT_ID } from './skip-link';
import { NavVertical } from './nav-vertical';
import { navData } from '../nav-config';
import { usePageTitle } from '../use-page-title';
import { CollectionProvider } from '../collection-context';
import { ShortcutsProvider } from '../components/shortcuts/shortcuts-provider';

export function DashboardLayout() {
  usePageTitle();

  return (
    <ShortcutsProvider>
      <CollectionProvider>
        <ItemDataProvider>
          <GroupsProvider>
            <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.neutral' }}>
              <SkipLink />
              <NavVertical data={navData} />

              <Box sx={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                {/* Header sits outside <main> so it's the page banner and "skip" passes it too. */}
                <Header />
                <Box
                  component="main"
                  id={MAIN_CONTENT_ID}
                  tabIndex={-1}
                  // Focus only arrives here from the skip link; the content itself shows where you are.
                  sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', outline: 'none !important' }}
                >
                  <Outlet />
                </Box>
              </Box>
            </Box>
          </GroupsProvider>
        </ItemDataProvider>
      </CollectionProvider>
    </ShortcutsProvider>
  );
}
