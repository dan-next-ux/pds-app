import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Collapse from '@mui/material/Collapse';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify/iconify';

// Shared building blocks for the item detail screens (Supplier, Attributes, …).

// Every text field and dropdown is this tall (the theme's default outlined field matches).
export const FIELD_HEIGHT = 38;
export const ACTION_SIZE = 32;

// Width of the label column on every item screen, so fields line up from tab to tab.
export const LABEL_WIDTH = 280;

// Matches the theme's MuiTextField max width. Grid columns that hold a field use it so
// anything after the field (%, actions) sits beside it rather than across a gap.
export const FIELD_MAX_WIDTH = '32rem';

// Vertical space between form rows (theme spacing units: 0.5 = 4px). Rows are exactly
// FIELD_HEIGHT tall, so this is the whole gap between fields.
export const FIELD_GAP = 0.5;

export const fieldSx = (theme) => ({
  '& .MuiOutlinedInput-root': { height: FIELD_HEIGHT, bgcolor: 'background.paper' },
  '& .MuiInputBase-input': {
    py: 0,
    px: 2,
    height: FIELD_HEIGHT,
    lineHeight: `${FIELD_HEIGHT}px`,
    display: 'flex',
    alignItems: 'center',
    fontSize: 16,
    fontWeight: theme.typography.fontWeightMedium,
    color: 'text.primary',
  },
  '& .MuiSelect-select': { pr: '40px !important' },
  '& .MuiSelect-icon': { right: 12, top: `calc(50% - 9px)`, color: 'text.primary' },
});

// Compact field sizing, first used by the Carton grid and now by every dropdown: FIELD_HEIGHT tall
// like every other field, with semibold values (16px, like every field), a 16px chevron 8px in from the right. Also suits dense number / text
// fields (an end adornment such as NumberField's stepper gets a tighter right edge).
export const COMPACT_HEIGHT = FIELD_HEIGHT;
const COMPACT_ICON = 16;

export const compactFieldSx = (theme) => ({
  '& .MuiOutlinedInput-root': { height: COMPACT_HEIGHT },
  '& .MuiInputBase-adornedEnd': { pr: '4px' },
  '& .MuiInputBase-input': {
    height: COMPACT_HEIGHT,
    lineHeight: `${COMPACT_HEIGHT}px`,
    px: 1,
    fontSize: 16,
    fontWeight: theme.typography.fontWeightSemiBold,
  },
  '& .MuiInputBase-adornedEnd .MuiInputBase-input': { pr: '4px' },
  '& .MuiSelect-select': { pl: 1.5, pr: '30px !important' },
  '& .MuiSelect-icon': { right: 8, top: `calc(50% - ${COMPACT_ICON / 2}px)`, width: COMPACT_ICON, height: COMPACT_ICON },
});

// Blue values mean "AI populated" (inferred from other data on the page), so only
// fields flagged `aiPopulated` get them.
const aiPopulatedSx = { '& .MuiInputBase-input': { color: 'info.darker' } };

function SelectArrow(props) {
  return <Iconify icon="lucide:chevron-down" width={COMPACT_ICON} {...props} />;
}

// MUI's select is a div[role=combobox], which <label htmlFor> can't name, so FieldRow
// gives its label this id and SelectField points aria-labelledby at it.
export const labelIdFor = (id) => `${id}-label`;

export function FieldRow({ id, label, hint, labelWidth = LABEL_WIDTH, children }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minHeight: FIELD_HEIGHT }}>
      <Box sx={{ width: labelWidth, flexShrink: 0 }}>
        <Typography component="label" id={id && labelIdFor(id)} htmlFor={id} variant="body1" sx={{ display: 'block', whiteSpace: 'nowrap' }}>
          {label}
          {hint && (
            <Box component="span" sx={{ ml: 0.75, typography: 'caption', color: 'text.secondary' }}>
              {hint}
            </Box>
          )}
        </Typography>
      </Box>
      <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

// `options` are { value, label, disabled? }. With `clearable`, a "-- Select --" entry resets the value.
// Inside a FieldRow the row's label names it; elsewhere pass `ariaLabel`. `describedBy` links hint text.
// `error` / `warning` show the theme's status bar on the field's left edge.
// `displayLabel(value)` changes what the closed field shows, leaving the menu's labels as they are.
export function SelectField({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select…',
  clearable,
  error,
  warning,
  disabled,
  aiPopulated,
  ariaLabel,
  describedBy,
  displayLabel,
  sx,
}) {
  return (
    <TextField
      select
      fullWidth
      id={id}
      value={value}
      error={error}
      color={warning ? 'warning' : undefined}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      sx={[fieldSx, compactFieldSx, aiPopulated && aiPopulatedSx, ...(Array.isArray(sx) ? sx : [sx])]}
      slotProps={{
        select: {
          IconComponent: SelectArrow,
          displayEmpty: true,
          ...(!ariaLabel && id && { labelId: labelIdFor(id) }),
          SelectDisplayProps: {
            ...(ariaLabel && { 'aria-label': ariaLabel }),
            ...(describedBy && { 'aria-describedby': describedBy }),
          },
          renderValue: (selected) =>
            selected ? (
              // The select is a flex box, so ellipsis needs its own block.
              <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {displayLabel?.(selected) ?? options.find((option) => option.value === selected)?.label ?? selected}
              </Box>
            ) : (
              <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                {placeholder}
              </Box>
            ),
        },
      }}
    >
      {clearable && (
        <MenuItem value="" sx={{ color: 'text.secondary' }}>
          -- Select --
        </MenuItem>
      )}
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

// Whole-number (or, with `decimal`, one-decimal-point) input that commits on blur or Enter, like the prototype, so rules that
// reshape other fields don't run on every keystroke.
// Keeps digits and, for decimals, the first point.
const cleanNumber = (raw, decimal) => {
  if (!decimal) return raw.replace(/\D/g, '');
  const [whole, ...rest] = raw.replace(/[^\d.]/g, '').split('.');
  return rest.length ? `${whole}.${rest.join('')}` : whole;
};

// Text field for whole numbers (or `decimal`s). Commits on blur or Enter. Up / Down arrow keys
// change the value by 1 (never below `min`, nor above `max` when given) and save straight away,
// unless `readOnly`. `stepper` adds an up/down icon at the end that does the same with the mouse:
// its top half adds one, its bottom half takes one off.
export function NumberField({
  id,
  value,
  onCommit,
  width = 120,
  align = 'center',
  decimal,
  disabled,
  readOnly,
  error,
  warning,
  inputProps,
  aiPopulated,
  min = 0,
  max,
  stepper,
  sx,
}) {
  const text = value === '' || value == null ? '' : String(value);
  const [draft, setDraft] = useState(text);
  const [synced, setSynced] = useState(text);

  if (text !== synced) {
    setSynced(text);
    setDraft(text);
  }

  const commit = () => {
    if (draft !== text) onCommit(draft);
    setDraft(text); // Rejected input snaps back; accepted input arrives through `value`.
  };

  const step = (delta) => {
    const current = draft === '' ? null : Number(draft);
    // From empty, Up starts at `min` + 1 and Down does nothing.
    if (current === null && delta < 0) return;
    // Rounded so decimals don't pick up floating-point noise (12.1 + 1 = 13.1, not 13.099…).
    const raw = current === null ? min + delta : Math.round((current + delta) * 100) / 100;
    const next = String(Math.min(max ?? Infinity, Math.max(min, raw)));
    if (next === draft) return;
    setDraft(next);
    onCommit(next);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') event.target.blur();
    if (readOnly) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault(); // Don't move the caret to the start / end.
      step(event.key === 'ArrowUp' ? 1 : -1);
    }
  };

  return (
    <TextField
      id={id}
      value={draft}
      disabled={disabled}
      error={error}
      color={warning ? 'warning' : undefined}
      onChange={(event) => setDraft(cleanNumber(event.target.value, decimal))}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      sx={[
        fieldSx,
        { width, '& .MuiInputBase-input': { justifyContent: align, textAlign: align } },
        aiPopulated && aiPopulatedSx,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      slotProps={{
        htmlInput: { inputMode: decimal ? 'decimal' : 'numeric', readOnly, ...inputProps },
        ...(stepper &&
          !readOnly &&
          !disabled && {
            input: {
              endAdornment: (
                <Box
                  component="button"
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  title="Top half adds one, bottom half takes one off"
                  // Keep focus (and any typed draft) in the input.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    step(event.clientY - rect.top < rect.height / 2 ? 1 : -1);
                  }}
                  sx={{
                    p: 0,
                    border: 0,
                    bgcolor: 'transparent',
                    display: 'flex',
                    flexShrink: 0,
                    cursor: 'pointer',
                    color: 'text.secondary',
                    '&:hover': { color: 'text.primary' },
                  }}
                >
                  <Iconify icon="lucide:chevrons-up-down" width={16} />
                </Box>
              ),
            },
          }),
      }}
    />
  );
}

// Card with an overline + title header, optional actions, and a collapsible body.
// The body keeps a right gutter under the chevron; `fullWidth` drops it for wide tables.
// `header` renders above the title row (e.g. Compare's item columns).
// The whole title row toggles; the chevron stays the focusable, labelled control and its
// click bubbles up to the row. Clicks in `actions` don't toggle.
export function CollapsibleCard({ overline, title, actions, expanded, onToggle, fullWidth, header, children }) {
  const bodyId = `${useId()}-body`;

  return (
    <Card sx={{ borderRadius: 3 }}>
      {header}
      <Box
        onClick={onToggle}
        sx={{ p: 3, pb: expanded ? 2 : 3, display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', userSelect: 'none' }}
      >
        <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
          {overline && (
            <Typography variant="body2" color="text.secondary">
              {overline}
            </Typography>
          )}
          <Typography variant="h6" component="h2" sx={{ fontWeight: 500 }}>
            {title}
          </Typography>
        </Box>

        {actions && (
          <Box onClick={(event) => event.stopPropagation()} sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'default' }}>
            {actions}
          </Box>
        )}

        <IconButton
          aria-label={expanded ? 'Collapse section' : 'Expand section'}
          aria-expanded={expanded}
          aria-controls={bodyId}
          sx={{ width: ACTION_SIZE, height: ACTION_SIZE, p: 0, color: 'text.primary' }}
        >
          <Iconify
            icon="lucide:chevron-up"
            width={20}
            sx={{ transition: 'transform 200ms', transform: expanded ? 'none' : 'rotate(180deg)' }}
          />
        </IconButton>
      </Box>

      <Collapse in={expanded} id={bodyId}>
        <Box sx={{ pl: 3, pr: fullWidth ? 3 : `${24 + ACTION_SIZE + 8}px`, pb: 5, display: 'flex', flexDirection: 'column', gap: FIELD_GAP }}>
          {children}
        </Box>
      </Collapse>
    </Card>
  );
}

// Expanded/collapsed bookkeeping for a list of cards.
export function toggleInSet(set, key) {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}
