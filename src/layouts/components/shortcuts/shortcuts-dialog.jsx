import { useId, useRef, useState, useEffect, useLayoutEffect } from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import { alpha, useTheme } from '@mui/material/styles';

import { ITEMS } from 'src/_mock/items';
import { navData } from 'src/layouts/nav-config';
import { Iconify } from 'src/components/iconify/iconify';

import { IS_MAC, formatCombo, SHORTCUT_SECTIONS } from './shortcuts-data';

// ----------------------------------------------------------------------
// Motion, tuned to the reference recording: the search pill grows into the
// dialog with a small overshoot, then closes faster along the same path.

const OPEN_MS = 340;
const CLOSE_MS = 220;
const EASE_OPEN = 'cubic-bezier(0.3, 1.25, 0.5, 1)'; // springy, ~4% overshoot
const EASE_CLOSE = 'cubic-bezier(0.4, 0, 0.9, 0.5)'; // accelerate out
const EASE_FADE = 'cubic-bezier(0.2, 0, 0, 1)';

// Solid equivalent of the header pill (grey 8% over the neutral background),
// so the morphing surface starts out looking exactly like the pill.
// Key-pill fill: a light chip on light, a raised grey on dark.
const pillBg = (theme) => (theme.palette.mode === 'dark' ? theme.palette.grey[700] : '#ECEFF2');
const PILL_RADIUS = 10;
const DIALOG_RADIUS = 16;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const px = (value) => `${value}px`;

// ----------------------------------------------------------------------

function KeyLabel({ children }) {
  return (
    <Box
      component="kbd"
      sx={(theme) => ({
        height: 24,
        minWidth: 24,
        px: 0.75,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        borderRadius: 0.75,
        bgcolor: alpha(theme.palette.grey[500], 0.16),
        color: 'text.secondary',
        fontFamily: 'inherit',
        fontSize: theme.typography.pxToRem(12),
        fontWeight: theme.typography.fontWeightBold,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
      })}
    >
      {children}
    </Box>
  );
}

// One option in the list. The highlighted (`active`) row is what Enter runs.
// Shortcut rows show their key combos on the right; product and page rows show
// an icon on the left and a short hint (item id, "Page") on the right.
function PaletteRow({ id, entry, platform, active, onHover, onRun }) {
  const { item } = entry;
  const combos =
    entry.kind === 'shortcut' ? (platform === 'chromeos' && item.chromeos) || (IS_MAC && item.mac) || item.keys : null;
  const ref = useRef(null);

  // Keep the highlighted row in view as the arrow keys move through a long list.
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <Box
      ref={ref}
      id={id}
      role="option"
      aria-selected={active}
      onMouseMove={onHover}
      onClick={onRun}
      sx={{
        mx: -1,
        px: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        minHeight: 34,
        borderRadius: 1,
        cursor: 'pointer',
        ...(active && { bgcolor: 'action.selected' }),
      }}
    >
      {entry.icon && (
        <Box sx={{ display: 'inline-flex', color: 'text.secondary', flexShrink: 0 }}>
          <Iconify icon={entry.icon} width={18} />
        </Box>
      )}

      <Box sx={{ flex: '1 1 auto', minWidth: 0, display: 'flex', alignItems: 'baseline', gap: 1 }}>
        <Typography variant="body2" noWrap>
          {entry.label}
        </Typography>
        {entry.note && (
          <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
            {entry.note}
          </Typography>
        )}
      </Box>

      {combos ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          {combos.map((combo, index) => (
            <Box key={formatCombo(combo)} sx={{ display: 'contents' }}>
              {index > 0 && (
                <Box component="span" aria-hidden sx={{ fontSize: 16, color: 'text.primary', px: 0.25 }}>
                  /
                </Box>
              )}
              <KeyLabel>{formatCombo(combo)}</KeyLabel>
            </Box>
          ))}
        </Box>
      ) : (
        entry.hint && <KeyLabel>{entry.hint}</KeyLabel>
      )}
    </Box>
  );
}

// Decorative: the section groups already separate the list for assistive tech.
function SectionDivider() {
  return (
    <Box aria-hidden sx={{ py: 1 }}>
      <Divider />
    </Box>
  );
}

// ----------------------------------------------------------------------
// Palette entries. Every option is { kind, key, label, note?, hint?, icon?, item }.
// Products and pages only appear once the user types; shortcuts are always listed.

const MAX_PRODUCTS = 8;

const includes = (text, q) => (text || '').toLowerCase().includes(q);

const productEntries = (q) =>
  ITEMS.filter((item) => includes(item.name, q) || includes(item.id, q) || includes(item.colour, q))
    .slice(0, MAX_PRODUCTS)
    .map((item) => ({
      kind: 'product',
      key: `product-${item.id}`,
      label: item.name,
      note: item.colour,
      hint: item.id,
      icon: 'lucide:shirt',
      item,
    }));

const pageEntries = (q) =>
  navData
    .flatMap((group) => group.items)
    .filter((page) => includes(page.title, q))
    .map((page) => ({ kind: 'page', key: `page-${page.path}`, label: page.title, hint: 'Page', icon: page.icon, item: page }));

const shortcutEntries = (items, q) =>
  items
    .filter(
      (item) =>
        !q ||
        includes(item.label, q) ||
        includes(item.note, q) ||
        item.keys.some((combo) => includes(formatCombo(combo), q))
    )
    .map((item) => ({ kind: 'shortcut', key: `shortcut-${item.label}`, label: item.label, note: item.note, item }));

function buildSections(q) {
  const sections = q
    ? [
        { title: 'Products', items: productEntries(q) },
        { title: 'Pages', items: pageEntries(q) },
      ]
    : [];
  SHORTCUT_SECTIONS.forEach((section) => sections.push({ title: section.title, items: shortcutEntries(section.items, q) }));
  return sections.filter((section) => section.items.length);
}

function ShortcutsContent({ onRun, platform, onPlatformChange, inputRef, fieldRef }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = `${useId()}-shortcuts`;
  const optionId = (index) => `${listId}-${index}`;

  const sections = buildSections(query.trim().toLowerCase());

  // Every visible option in order; the highlight is an index into this.
  const options = sections.flatMap((section) => section.items);
  const active = options.length ? Math.min(activeIndex, options.length - 1) : -1;

  const handleQuery = (value) => {
    setQuery(value);
    setActiveIndex(0); // New results start with the top option highlighted.
  };

  // Combobox keys: arrows move the highlight (wrapping), Home / End jump, Enter runs it.
  const handleKeyDown = (event) => {
    if (!options.length) return;
    const last = options.length - 1;
    const moves = {
      ArrowDown: active >= last ? 0 : active + 1,
      ArrowUp: active <= 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActiveIndex(moves[event.key]);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      onRun(options[active]);
    }
  };

  return (
    <>
      <Box sx={{ px: 3, pt: 3, pb: 2, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto', minHeight: 0 }}>
        <TextField
          ref={fieldRef}
          inputRef={inputRef}
          fullWidth
          value={query}
          onChange={(event) => handleQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search products, pages or shortcuts"
          slotProps={{
            htmlInput: {
              'aria-label': 'Search products, pages and shortcuts',
              role: 'combobox',
              'aria-expanded': true,
              'aria-autocomplete': 'list',
              'aria-controls': listId,
              'aria-activedescendant': active >= 0 ? optionId(active) : undefined,
            },
            input: {
              startAdornment: (
                <InputAdornment position="start" sx={{ color: 'text.primary' }}>
                  <Iconify icon="lucide:search" width={24} />
                </InputAdornment>
              ),
            },
          }}
        />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="body2" id="shortcuts-platform-label">
              Platform
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Typography variant="body2" component="span">
                Windows
              </Typography>
              <Switch
                checked={platform === 'chromeos'}
                onChange={(event) => onPlatformChange(event.target.checked ? 'chromeos' : 'windows')}
                slotProps={{ input: { 'aria-labelledby': 'shortcuts-platform-label', 'aria-label': 'Use ChromeOS shortcuts' } }}
              />
              <Typography variant="body2" component="span">
                ChromeOS
              </Typography>
            </Box>
          </Box>

          <Box id={listId} role="listbox" aria-label="Results" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {sections.map((section) => (
              <Box
                key={section.title}
                role="group"
                aria-labelledby={`${listId}-${section.title}`}
                sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}
              >
                <SectionDivider />
                <Typography
                  id={`${listId}-${section.title}`}
                  variant="overline"
                  component="div"
                  role="presentation"
                  sx={{ color: 'text.secondary', mb: 0.5 }}
                >
                  {section.title}
                </Typography>
                {section.items.map((entry) => {
                  const index = options.indexOf(entry);
                  return (
                    <PaletteRow
                      key={entry.key}
                      id={optionId(index)}
                      entry={entry}
                      platform={platform}
                      active={index === active}
                      onHover={() => index !== active && setActiveIndex(index)}
                      onRun={() => onRun(entry)}
                    />
                  );
                })}
              </Box>
            ))}
          </Box>

          {!sections.length && (
            <>
              <SectionDivider />
              <Typography variant="body2" sx={{ color: 'text.secondary', py: 2, textAlign: 'center' }}>
                Nothing matches “{query}”
              </Typography>
            </>
          )}
        </Box>
      </Box>
    </>
  );
}

// ----------------------------------------------------------------------
// MorphLayer lives inside the Modal's portal so its refs exist on mount.
// A separate "surface" element animates its box (position, size, radius,
// colour, shadow) from the header pill to the dialog. The dialog content
// slides from the pill to its place while fading in. Once the animation is
// done the Paper takes over the background and the surface hides.

function MorphLayer({ open, anchorRef, onClose, onRun, onExited, platform, onPlatformChange }) {
  const theme = useTheme();
  const backdropRef = useRef(null);
  const surfaceRef = useRef(null);
  const paperRef = useRef(null);
  const contentRef = useRef(null);
  const fieldRef = useRef(null);
  const inputRef = useRef(null);
  const animations = useRef([]);

  const cancelAll = () => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  };

  const run = (element, keyframes, options) => {
    const animation = element.animate(keyframes, { fill: 'both', ...options });
    animations.current.push(animation);
    return animation;
  };

  const setSettled = (settled) => {
    paperRef.current.dataset.settled = String(settled);
    surfaceRef.current.style.visibility = settled ? 'hidden' : 'visible';
  };

  // Geometry of the pill and dialog, plus the offset that puts the dialog's
  // search field exactly where the pill is.
  const measure = () => {
    const to = paperRef.current.getBoundingClientRect();
    const field = fieldRef.current.getBoundingClientRect();
    const from = anchorRef.current?.getBoundingClientRect();
    if (!from || !from.width) return { to, from: null };

    const dx = from.left - field.left;
    const dy = from.top - field.top;

    // Clip the (translated) content to the pill's box, so at the start only the
    // dialog's search field shows, sitting exactly where the pill is. Every
    // value moves linearly in the same eased progress as the surface, so the
    // clip follows the surface's edges throughout.
    const inset = {
      top: from.top - (to.top + dy),
      right: to.left + dx + to.width - from.right,
      bottom: to.top + dy + to.height - from.bottom,
      left: from.left - (to.left + dx),
    };

    return {
      to,
      from,
      offset: `translate(${px(dx)}, ${px(dy)})`,
      clipPill: `inset(${px(inset.top)} ${px(inset.right)} ${px(inset.bottom)} ${px(inset.left)} round ${px(PILL_RADIUS)})`,
      clipDialog: `inset(0px 0px 0px 0px round ${px(DIALOG_RADIUS)})`,
    };
  };

  const surfaceFrame = (rect, isPill) => ({
    left: px(rect.left),
    top: px(rect.top),
    width: px(rect.width),
    height: px(rect.height),
    borderRadius: px(isPill ? PILL_RADIUS : DIALOG_RADIUS),
    backgroundColor: isPill ? pillBg(theme) : theme.palette.background.paper,
    boxShadow: isPill ? 'none' : theme.customShadows.dialog,
  });

  const animateOpen = () => {
    cancelAll();
    const { to, from, offset, clipPill, clipDialog } = measure();
    const focus = () => inputRef.current?.focus({ preventScroll: true });

    if (!from || prefersReducedMotion()) {
      setSettled(true);
      run(backdropRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      run(paperRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      focus();
      return;
    }

    setSettled(false);
    run(backdropRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: OPEN_MS * 0.8, easing: EASE_FADE });
    const morph = run(surfaceRef.current, [surfaceFrame(from, true), surfaceFrame(to, false)], {
      duration: OPEN_MS,
      easing: EASE_OPEN,
    });
    run(
      contentRef.current,
      [
        { transform: offset, clipPath: clipPill },
        { transform: 'none', clipPath: clipDialog },
      ],
      { duration: OPEN_MS, easing: EASE_OPEN }
    );
    // Quick crossfade from the pill's look to the dialog's search field.
    run(contentRef.current, [{ opacity: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 1 }], {
      duration: OPEN_MS,
      easing: EASE_FADE,
    });

    focus();
    // `finished` rejects if the animation is cancelled (e.g. closed mid-open).
    morph.finished
      .then(() => {
        setSettled(true);
        cancelAll();
      })
      .catch(() => {});
  };

  // Close: reverse the morph back into the pill, then unmount.
  const animateClose = () => {
    cancelAll();
    const { to, from, offset, clipPill, clipDialog } = measure();

    if (!from || prefersReducedMotion()) {
      const fade = run(paperRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
      run(backdropRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
      fade.finished.then(onExited).catch(() => {});
      return;
    }

    setSettled(false);
    run(backdropRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_MS, easing: EASE_FADE });
    const morph = run(surfaceRef.current, [surfaceFrame(to, false), surfaceFrame(from, true)], {
      duration: CLOSE_MS,
      easing: EASE_CLOSE,
    });
    run(
      contentRef.current,
      [
        { transform: 'none', clipPath: clipDialog },
        { transform: offset, clipPath: clipPill },
      ],
      { duration: CLOSE_MS, easing: EASE_CLOSE }
    );
    run(contentRef.current, [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], {
      duration: CLOSE_MS,
      easing: EASE_FADE,
    });

    morph.finished.then(onExited).catch(() => {});
  };

  // Mount = open. Runs before paint so the dialog never flashes at full size.
  useLayoutEffect(() => {
    animateOpen();
    return cancelAll;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Later changes: close, or re-open if toggled again while closing.
  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (open) animateOpen();
    else animateClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Box tabIndex={-1} sx={{ position: 'fixed', inset: 0, outline: 'none' }}>
      <Box
        ref={backdropRef}
        onClick={onClose}
        sx={{
          position: 'absolute',
          inset: 0,
          bgcolor: alpha('#161C24', 0.48),
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      />

      <Box ref={surfaceRef} aria-hidden sx={{ position: 'fixed', pointerEvents: 'none', visibility: 'hidden' }} />

      <Box
        sx={{
          position: 'relative',
          height: 1,
          px: 2,
          pt: 'max(32px, calc(50vh - 380px))',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          pointerEvents: 'none',
        }}
      >
        <Paper
          ref={paperRef}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          data-settled="false"
          sx={{
            pointerEvents: open ? 'auto' : 'none',
            width: 600,
            maxWidth: 1,
            maxHeight: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: px(DIALOG_RADIUS),
            bgcolor: 'transparent',
            boxShadow: 'none',
            '&[data-settled="true"]': {
              bgcolor: 'background.paper',
              boxShadow: theme.customShadows.dialog,
            },
          }}
        >
          <Box ref={contentRef} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <ShortcutsContent
              onRun={onRun}
              platform={platform}
              onPlatformChange={onPlatformChange}
              inputRef={inputRef}
              fieldRef={fieldRef}
            />
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export function ShortcutsDialog({ open, onClose, ...other }) {
  // The Modal stays open through the close animation; it provides the portal,
  // focus trap, Esc handling and scroll lock. Focus returns to the pill after.
  return (
    <Modal open hideBackdrop onClose={onClose} disableAutoFocus>
      <MorphLayer open={open} onClose={onClose} {...other} />
    </Modal>
  );
}
