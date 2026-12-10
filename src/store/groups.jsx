import { useMemo, useState, useEffect, useContext, useCallback, createContext } from 'react';

// Named, user-made groups of items, built on the Group screen and shared with every other screen
// through `useGroups()`. Kept on this device until there's an API.
// A group is { id, name, itemIds }.

const STORAGE_KEY = 'pds:groups';
const ACTIVE_KEY = 'pds:active-group';

const readActive = () => {
  try {
    return window.localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
};

const read = () => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

const newId = () => `grp-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// "New group", then "New group 2", "New group 3"… skipping names already taken.
export const nextGroupName = (groups, base = 'New group') => {
  const names = new Set(groups.map((group) => group.name.trim().toLowerCase()));
  let n = 1;
  while (names.has((n === 1 ? base : `${base} ${n}`).toLowerCase())) n += 1;
  return n === 1 ? base : `${base} ${n}`;
};

const GroupsContext = createContext(null);

export function GroupsProvider({ children }) {
  const [groups, setGroups] = useState(read);
  // The group chosen in the nav (beside the collection); null = all items.
  const [activeId, setActiveId] = useState(readActive);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
      if (activeId) window.localStorage.setItem(ACTIVE_KEY, activeId);
      else window.localStorage.removeItem(ACTIVE_KEY);
    } catch {
      // Storage unavailable (private mode): groups last for this visit only.
    }
  }, [groups, activeId]);

  const update = useCallback((id, change) => setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, ...change(g) } : g))), []);

  const actions = useMemo(
    () => ({
      // Returns the new group's id.
      createGroup: (name, itemIds = []) => {
        const group = { id: newId(), name, itemIds };
        setGroups((prev) => [...prev, group]);
        return group.id;
      },
      renameGroup: (id, name) => update(id, () => ({ name })),
      setGroupItems: (id, itemIds) => update(id, () => ({ itemIds })),
      // Adds when `include` is true, removes otherwise; keeps the group's existing order.
      setItemsIncluded: (id, itemIds, include) =>
        update(id, (g) => ({
          itemIds: include
            ? [...g.itemIds, ...itemIds.filter((itemId) => !g.itemIds.includes(itemId))]
            : g.itemIds.filter((itemId) => !itemIds.includes(itemId)),
        })),
      deleteGroup: (id) => setGroups((prev) => prev.filter((g) => g.id !== id)),
      setActiveGroup: (id) => setActiveId(id || null),
      // Puts a deleted group back where it was (Undo).
      restoreGroup: (group, index) =>
        setGroups((prev) => [...prev.slice(0, index), group, ...prev.slice(index)]),
    }),
    [update]
  );

  // A deleted group stops scoping screens (and comes back with Undo).
  const activeGroup = groups.find((g) => g.id === activeId) ?? null;

  const value = useMemo(() => ({ groups, activeGroup, ...actions }), [groups, activeGroup, actions]);
  return <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>;
}

export function useGroups() {
  const context = useContext(GroupsContext);
  if (!context) throw new Error('useGroups must be used inside GroupsProvider');
  return context;
}

// `items` narrowed to the active group, or all of them when no group is chosen.
export function useGroupScope(items) {
  const { activeGroup } = useGroups();
  return useMemo(
    () => (activeGroup ? items.filter((item) => activeGroup.itemIds.includes(item.id)) : items),
    [items, activeGroup]
  );
}
