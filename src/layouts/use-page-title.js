import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router';

import { ITEMS } from 'src/_mock/items';

import { itemNavData, navData } from './nav-config';

// Browser tab title: "PDS - <section>", or "PDS - <item> - <tab>" inside an item.

const APP_NAME = 'PDS';

// Nav sections, plus pages reached from the header.
const sections = [...navData.flatMap((group) => group.items), { title: 'Settings', path: '/settings' }];

export function pageTitle(pathname) {
  const itemMatch = matchPath('/items/:itemId/:section?', pathname);
  if (itemMatch) {
    const item = ITEMS.find((i) => i.id === itemMatch.params.itemId);
    const tab = itemNavData.find((nav) => nav.path === itemMatch.params.section);
    return [APP_NAME, item?.name ?? itemMatch.params.itemId, tab?.title].filter(Boolean).join(' - ');
  }

  const section = sections.find((nav) => matchPath({ path: nav.path, end: true }, pathname));
  return section ? `${APP_NAME} - ${section.title}` : APP_NAME;
}

export function usePageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = pageTitle(pathname);
  }, [pathname]);
}
