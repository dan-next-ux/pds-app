import { useEffect, useState } from 'react';

// Show/hide state for a table's optional columns, kept in localStorage per table so it
// survives visits. Hidden ids are stored (not visible ones) so columns added later
// start visible.

const storageKey = (tableId) => `pds:table-columns:${tableId}`;

function readHidden(tableId) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey(tableId)));
    return new Set(Array.isArray(stored) ? stored : []);
  } catch {
    return new Set();
  }
}

export function useColumnVisibility(tableId) {
  const [hidden, setHidden] = useState(() => readHidden(tableId));

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey(tableId), JSON.stringify([...hidden]));
    } catch {
      // Storage unavailable (private mode, quota): visibility just won't persist.
    }
  }, [tableId, hidden]);

  const isVisible = (id) => !hidden.has(id);

  const toggle = (id) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return { isVisible, toggle };
}
