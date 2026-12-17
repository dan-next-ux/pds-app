import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import { itemNavData, itemPath } from '../nav-config';
import { MAIN_CONTENT_ID } from './skip-link';
import { IS_MAC } from '../components/shortcuts/shortcuts-data';

// Ctrl + Up / Down (Cmd + Up / Down on a Mac) moves to the previous / next section of the open item.
// Focus then goes to <main> (as the skip link does), so the next Tab lands on
// the section's first control and Tab / Shift + Tab walk through its fields.
// Stops at the first and last section rather than wrapping.
export function useItemSectionKeys({ itemId, section, disabled }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!itemId || disabled) return undefined;

    const handleKeyDown = (event) => {
      const modifier = IS_MAC ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      if (!modifier || event.altKey || event.shiftKey) return;
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      // In multi-line text the combo moves the caret to the start / end; leave it alone there.
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      // A component (open menu, listbox) has already used the key.
      if (event.defaultPrevented) return;

      event.preventDefault();
      const index = itemNavData.findIndex((entry) => entry.path === section);
      const next = index + (event.key === 'ArrowDown' ? 1 : -1);
      if (index === -1 || next < 0 || next >= itemNavData.length) return;

      navigate(itemPath(itemId, itemNavData[next].path));
      const main = document.getElementById(MAIN_CONTENT_ID);
      main?.focus({ preventScroll: true });
      main?.scrollIntoView({ block: 'start' });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [itemId, section, disabled, navigate]);
}
