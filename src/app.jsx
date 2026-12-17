import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { ThemeProvider } from 'src/theme/theme-provider';
import { itemNavData, navData } from 'src/layouts/nav-config';
import { DashboardLayout } from 'src/layouts/dashboard/layout';
import { OverviewView } from 'src/sections/overview/view/overview-view';
import { CreateView } from 'src/sections/create/view/create-view';
import { GroupView } from 'src/sections/group/view/group-view';
import { CompareView } from 'src/sections/compare/view/compare-view';
import { EstimateView } from 'src/sections/estimate/view/estimate-view';
import { SizeView } from 'src/sections/size/view/size-view';
import { AttributesView } from 'src/sections/attributes/view/attributes-view';
import { FabricView } from 'src/sections/fabric/view/fabric-view';
import { CostingView } from 'src/sections/costing/view/costing-view';
import { PackagingView } from 'src/sections/packaging/view/packaging-view';
import { StyleAdminView } from 'src/sections/style-admin/view/style-admin-view';
import { SetsView } from 'src/sections/sets/view/sets-view';
import { SupplierView } from 'src/sections/supplier/view/supplier-view';
import { SettingsView } from 'src/sections/settings/view/settings-view';
import { ItemPlaceholderView } from 'src/sections/item/view/item-placeholder-view';
import PlaceholderPage from 'src/pages/placeholder';

// Built screens; any other nav entry falls back to a placeholder.
const PAGES = {
  '/create': <CreateView />,
  '/group': <GroupView />,
  '/compare': <CompareView />,
  '/estimate': <EstimateView />,
  '/size': <SizeView />,
};

const otherPages = navData.flatMap((group) => group.items).filter((item) => item.path !== '/');

// Routes live under Vite's base path ("/" locally, "/pds-app/" on GitHub Pages).
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename={ROUTER_BASENAME}>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route index element={<OverviewView />} />
            {otherPages.map((item) => (
              <Route key={item.path} path={item.path} element={PAGES[item.path] ?? <PlaceholderPage title={item.title} />} />
            ))}

            <Route path="settings" element={<SettingsView />} />

            <Route path="items/:itemId">
              <Route index element={<Navigate to={itemNavData[0].path} replace />} />
              <Route path="supplier" element={<SupplierView />} />
              <Route path="attributes" element={<AttributesView />} />
              <Route path="sets-packs" element={<SetsView />} />
              <Route path="fabric-material" element={<FabricView />} />
              <Route path="packaging" element={<PackagingView />} />
              <Route path="costing" element={<CostingView />} />
              <Route path="style-admin" element={<StyleAdminView />} />
              <Route path=":section" element={<ItemPlaceholderView />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
