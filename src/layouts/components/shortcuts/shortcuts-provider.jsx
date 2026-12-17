import { useRef, useMemo, useState, useEffect, useContext, useCallback, createContext } from 'react';

import Snackbar from '@mui/material/Snackbar';
import { useNavigate } from 'react-router';

import { itemPath } from 'src/layouts/nav-config';

import { ShortcutsDialog } from './shortcuts-dialog';

const ShortcutsContext = createContext(null);

export function useShortcuts() {
  const context = useContext(ShortcutsContext);
  if (!context) throw new Error('useShortcuts must be used inside <ShortcutsProvider>');
  return context;
}

const isChromeOS = () => typeof navigator !== 'undefined' && /\bCrOS\b/.test(navigator.userAgent);

export function ShortcutsProvider({ children }) {
  // `open` is the requested state; `present` stays true until the close animation finishes.
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [platform, setPlatform] = useState(isChromeOS() ? 'chromeos' : 'windows');

  // The header search pill: the dialog morphs out of (and back into) this element.
  const anchorRef = useRef(null);

  const openShortcuts = useCallback(() => {
    setOpen(true);
    setPresent(true);
  }, []);

  const closeShortcuts = useCallback(() => setOpen(false), []);

  // Picking an entry (Enter or click) closes the palette. Products open the item,
  // pages navigate, and shortcuts confirm what was run with a toast.
  // The label outlives `toastOpen` so the toast keeps its text while it animates out.
  const navigate = useNavigate();
  const [ranLabel, setRanLabel] = useState('');
  const [toastOpen, setToastOpen] = useState(false);
  const runEntry = useCallback(
    (entry) => {
      setOpen(false);
      if (entry.kind === 'product') navigate(itemPath(entry.item.id));
      else if (entry.kind === 'page') navigate(entry.item.path);
      else {
        setRanLabel(entry.label);
        setToastOpen(true);
      }
    },
    [navigate]
  );

  // Alt + K toggles the dialog from anywhere. `code` is used because on macOS
  // Option + K types "˚" rather than "k".
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.code === 'KeyK') {
        event.preventDefault();
        if (open) closeShortcuts();
        else openShortcuts();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, openShortcuts, closeShortcuts]);

  const value = useMemo(
    () => ({ open, active: present, anchorRef, openShortcuts, closeShortcuts, platform, setPlatform }),
    [open, present, openShortcuts, closeShortcuts, platform]
  );

  return (
    <ShortcutsContext.Provider value={value}>
      {children}
      {present && (
        <ShortcutsDialog
          open={open}
          anchorRef={anchorRef}
          onClose={closeShortcuts}
          onRun={runEntry}
          onExited={() => setPresent(false)}
          platform={platform}
          onPlatformChange={setPlatform}
        />
      )}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={(event, reason) => reason !== 'clickaway' && setToastOpen(false)}
        message={ranLabel}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </ShortcutsContext.Provider>
  );
}
