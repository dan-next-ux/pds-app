import { createContext, useContext, useMemo, useState } from 'react';

import { DEFAULT_COLLECTION } from './nav-config';

// The collection (season › category › subcategory) chosen in the nav, shared with pages.
const CollectionContext = createContext(null);

export function CollectionProvider({ children }) {
  const [collection, setCollection] = useState(DEFAULT_COLLECTION);
  const value = useMemo(() => [collection, setCollection], [collection]);
  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection() {
  const context = useContext(CollectionContext);
  if (!context) throw new Error('useCollection must be used inside CollectionProvider');
  return context;
}
