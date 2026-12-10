import { useMemo, useState, useContext, createContext } from 'react';

// Session store of per-item data for one item screen. `load(itemId)` supplies the
// starting value (mock data today, an API later) until the item is first edited.
export function createItemStore(name, load) {
  const Context = createContext(null);

  function Provider({ children }) {
    const [byItem, setByItem] = useState({});

    const value = useMemo(
      () => ({
        byItem,
        update: (itemId, updater) =>
          setByItem((prev) => ({ ...prev, [itemId]: updater(prev[itemId] ?? load(itemId)) })),
      }),
      [byItem]
    );

    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  function useItemData(itemId) {
    const context = useContext(Context);
    if (!context) throw new Error(`${name} data used outside its provider`);

    const { byItem, update } = context;
    const value = useMemo(() => byItem[itemId] ?? load(itemId), [byItem, itemId]);

    return [value, (updater) => update(itemId, updater)];
  }

  return [Provider, useItemData];
}
