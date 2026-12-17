import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, keyframes } from '@mui/material/styles';

import { CARTON_REASONS, CARTON_TYPE_OPTIONS } from 'src/_mock/packaging';
import { Iconify } from 'src/components/iconify/iconify';
import { NumberField, SelectField, fieldSx, compactFieldSx } from 'src/components/item/item-form';

import { CHANNELS, setCartonField, foldedCartonLabel, needsCartonReason, isNonStandardCarton } from './packaging-logic';

// Carton grid, laid out and behaving like the Carton Section prototype
// (github.com/dan-next-ux/PDS-Carton-Section; Figma nodes 902:35090 and 900:34493): one row per
// option, with Units and Carton Type for both Online and Retail. Ticking rows lets the shaded row
// under the headings fill them; a row's chevron opens its carton size under each channel.

const MAX_WIDTH = 1000;
const UNITS_WIDTH = 56;
const ICON_SIZE = 16;
const CELL_GAP = 4;

// Chevron | checkbox | option | Online | Retail. The Online cell stops 15px short of its
// column, as in the design.
const COLUMNS = `32px min-content 156px 372px minmax(0, 1fr)`;
const ONLINE_CELL_WIDTH = 357;

const CHANNEL_LABELS = { online: 'Online', retail: 'Retail' };

const toOptions = (options) => options.map((option) => ({ value: option, label: option }));
const CARTON_OPTIONS = toOptions(CARTON_TYPE_OPTIONS);

const SIZE_FIELDS = [
  ['cartonH', 'Height', 'cm'],
  ['cartonW', 'Width', 'cm'],
  ['cartonD', 'Depth', 'cm'],
  ['cartonWt', 'Weight', 'kg'],
];

// Option sort, as in the prototype (Zendesk Garden's sortable header): each click steps
// unsorted → ascending → descending → unsorted. Unsorted keeps the original order.
const SORT_NEXT = { none: 'asc', asc: 'desc', desc: 'none' };
const SORT_WORDS = { none: 'not sorted', asc: 'ascending', desc: 'descending' };

const sortOptions = (options, sort) => {
  if (sort === 'none') return options;
  const dir = sort === 'asc' ? 1 : -1;
  return [...options].sort((a, b) => dir * a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' }));
};

const readOnlySx = {
  '& .MuiOutlinedInput-root': { bgcolor: 'background.neutral' },
  '& .MuiInputBase-input': { color: 'text.secondary', WebkitTextFillColor: 'unset' },
};

const centerSx = { '& .MuiInputBase-input': { justifyContent: 'center', textAlign: 'center' } };

const headingSx = { typography: 'caption', fontWeight: 600, color: 'text.primary' };

const borderSx = (width = 1) => ({ borderBottom: `${width}px solid`, borderColor: 'divider' });

const channelCellSx = { display: 'flex', alignItems: 'center', gap: `${CELL_GAP}px`, pr: '4px', py: '2px', minWidth: 0 };

const onlineWidthSx = (channel) => channel === 'online' && { width: ONLINE_CELL_WIDTH };

// A bulk field glows green when it fills rows, red when it can't (nothing ticked, or not a
// whole number). Two identical keyframes, alternated, so a repeat flash restarts the animation.
const flashFrames = keyframes`
  25% { box-shadow: 0 0 0 2px var(--flash-colour); }
  100% { box-shadow: 0 0 0 2px transparent; }
`;
const flashFramesAgain = keyframes`
  25% { box-shadow: 0 0 0 2px var(--flash-colour); }
  100% { box-shadow: 0 0 0 2px transparent; }
`;

function useFlash() {
  const [flash, setFlash] = useState(null);
  const trigger = (ok) => setFlash((prev) => ({ ok, n: (prev?.n ?? 0) + 1 }));
  const sx =
    flash &&
    ((theme) => ({
      '& .MuiOutlinedInput-root': {
        '--flash-colour': alpha(flash.ok ? theme.palette.success.main : theme.palette.error.main, 0.45),
        animation: `${flash.n % 2 ? flashFrames : flashFramesAgain} 0.9s ease`,
      },
    }));
  return [sx, trigger];
}

function ReadOnlyText({ id, value, ariaLabel, sx }) {
  return (
    <TextField
      fullWidth
      id={id}
      value={value ?? ''}
      sx={[fieldSx, compactFieldSx, readOnlySx, ...(Array.isArray(sx) ? sx : [sx])]}
      slotProps={{ htmlInput: { readOnly: true, tabIndex: -1, 'aria-label': ariaLabel } }}
    />
  );
}

function SortIcon({ sort }) {
  // Sorted, the active direction keeps its colour and the other fades.
  const pathSx = (faded) => ({ color: faded ? 'text.disabled' : 'inherit', transition: 'color 100ms' });
  return (
    <Box
      component="svg"
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      sx={{ width: ICON_SIZE, height: ICON_SIZE, flexShrink: 0 }}
    >
      <Box component="path" d="M4.5 6L8 2.5 11.5 6" sx={pathSx(sort === 'desc')} />
      <Box component="path" d="M4.5 10L8 13.5 11.5 10" sx={pathSx(sort === 'asc')} />
    </Box>
  );
}

function OptionSortButton({ sort, onSort }) {
  const next = SORT_NEXT[sort];
  return (
    <ButtonBase
      onClick={onSort}
      aria-label={`Option, ${SORT_WORDS[sort]}. ${next === 'none' ? 'Clear sort' : `Sort ${SORT_WORDS[next]}`}`}
      title={next === 'none' ? 'Clear sort' : `Sort by option, ${SORT_WORDS[next]}`}
      sx={[
        headingSx,
        {
          gap: 0.5,
          borderRadius: 0.5,
          '& svg': { color: 'text.secondary' },
          '&:hover svg': { color: 'text.primary' },
          '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'text.primary', outlineOffset: 2 },
        },
      ]}
    >
      Option
      <SortIcon sort={sort} />
    </ButtonBase>
  );
}

// Height, width, depth and weight for one channel, under its Carton Type. A standard carton's
// size comes from its type (read-only); a non-standard one is keyed in, and some also need a reason.
function CartonSize({ option, channel, locked, update }) {
  const baseId = useId();
  const carton = option[channel];
  const editable = !locked && isNonStandardCarton(carton);
  const channelLabel = CHANNEL_LABELS[channel];
  const set = (key, value) => update((prev) => setCartonField(prev, option.id, channel, key, value));
  const reasonId = `${baseId}-reason`;
  const reasonLabel = CARTON_REASONS.find((reason) => reason.value === carton.cartonReason)?.label ?? '';

  const label = (id, children) => (
    <Typography component="label" htmlFor={id} sx={{ display: 'block', typography: 'caption', color: 'text.primary' }}>
      {children}
    </Typography>
  );

  return (
    <Box
      sx={{
        pl: `${UNITS_WIDTH + CELL_GAP}px`,
        pr: '4px',
        py: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        minWidth: 0,
      }}
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1 }}>
        {SIZE_FIELDS.map(([key, name, unit]) => {
          const id = `${baseId}-${key}`;
          const ariaLabel = `${channelLabel} ${name.toLowerCase()} (${unit}), ${option.label}`;
          return (
            <Box key={key} sx={{ minWidth: 0 }}>
              {label(
                id,
                <>
                  {name}{' '}
                  <Box component="i" sx={{ color: 'text.secondary' }}>
                    {unit}
                  </Box>
                </>
              )}
              {editable ? (
                <NumberField
                  stepper
                  id={id}
                  width="100%"
                  value={carton[key]}
                  sx={compactFieldSx}
                  inputProps={{ 'aria-label': ariaLabel }}
                  onCommit={(value) => set(key, value === '' ? '' : Number(value))}
                />
              ) : (
                <ReadOnlyText id={id} value={carton[key]} ariaLabel={ariaLabel} sx={centerSx} />
              )}
            </Box>
          );
        })}
      </Box>

      {needsCartonReason(carton) && (
        <Box>
          {label(reasonId, 'Reason')}
          {locked ? (
            <ReadOnlyText id={reasonId} value={reasonLabel} />
          ) : (
            <SelectField
              id={reasonId}
              ariaLabel={`${channelLabel} carton reason, ${option.label}`}
              placeholder="Select a reason"
              value={carton.cartonReason}
              options={CARTON_REASONS}
              onChange={(value) => set('cartonReason', value)}
            />
          )}
        </Box>
      )}
    </Box>
  );
}

// The shaded row's fields for one channel: whatever is entered goes to every ticked option.
// Units fill as you type; a carton type fills on picking, then the field empties again so the
// same type can go to a different set of rows.
function BulkFill({ channel, selectedIds, locked, hanging, onFill }) {
  const [units, setUnits] = useState('');
  const [unitsFlashSx, flashUnits] = useFlash();
  const [cartonFlashSx, flashCarton] = useFlash();
  const label = CHANNEL_LABELS[channel];

  const fillUnits = (raw) => {
    setUnits(raw);
    const text = raw.trim();
    if (!text) return;
    if (!/^\d+$/.test(text) || selectedIds.length === 0) {
      flashUnits(false);
      return;
    }
    onFill(channel, 'unitsCarton', Number(text));
  };

  const fillCarton = (value) => {
    if (!value || selectedIds.length === 0) {
      flashCarton(false);
      return;
    }
    onFill(channel, 'cartonType', value);
    flashCarton(true);
  };

  return (
    <Box sx={[channelCellSx, { bgcolor: 'background.neutral' }, borderSx(2), channel === 'online' && { pr: '19px' }]}>
      <TextField
        value={units}
        disabled={locked || hanging}
        onChange={(event) => fillUnits(event.target.value)}
        sx={[fieldSx, compactFieldSx, { width: UNITS_WIDTH, flexShrink: 0 }, unitsFlashSx]}
        slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': `Units (${label}) for ticked options` } }}
      />
      <SelectField
        placeholder=""
        value=""
        disabled={locked}
        ariaLabel={`Carton Type (${label}) for ticked options`}
        options={CARTON_OPTIONS}
        onChange={fillCarton}
        sx={[{ flex: '1 1 auto', minWidth: 0 }, cartonFlashSx]}
      />
    </Box>
  );
}

export function CartonTable({ state, update, locked, hanging }) {
  const [selected, setSelected] = useState(() => new Set());
  const [open, setOpen] = useState(() => new Set());
  const [sort, setSort] = useState('none');
  const baseId = useId();

  const options = state.cartons;
  const selectedIds = options.filter((option) => selected.has(option.id)).map((option) => option.id);
  const allSelected = selectedIds.length === options.length;

  const toggle = (setter, id) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Choosing a non-standard type opens its rows so the size (and reason) can be keyed in.
  const setCarton = (ids, channel, key, value) => {
    update((prev) => setCartonField(prev, ids, channel, key, value));
    if (key === 'cartonType' && isNonStandardCarton({ cartonType: value })) {
      setOpen((prev) => new Set([...prev, ...[ids].flat()]));
    }
  };

  const unitsField = (option, channel, ariaLabel) => {
    const readOnly = locked || hanging;
    return (
      <NumberField
        stepper
        width={UNITS_WIDTH}
        align="left"
        value={option[channel].unitsCarton}
        readOnly={readOnly}
        sx={[compactFieldSx, { flexShrink: 0 }, readOnly && readOnlySx]}
        inputProps={{ 'aria-label': ariaLabel, ...(readOnly && { tabIndex: -1 }) }}
        onCommit={(value) => setCarton(option.id, channel, 'unitsCarton', value === '' ? '' : Number(value))}
      />
    );
  };

  // Collapsed, the field shows the carton's size folded into its label.
  const cartonField = (option, channel, isOpen, ariaLabel) => {
    const carton = option[channel];
    return locked ? (
      <ReadOnlyText value={isOpen ? carton.cartonType : foldedCartonLabel(carton)} ariaLabel={ariaLabel} sx={{ flex: '1 1 auto' }} />
    ) : (
      <SelectField
        clearable
        placeholder=""
        ariaLabel={ariaLabel}
        value={carton.cartonType}
        options={CARTON_OPTIONS}
        displayLabel={isOpen ? undefined : () => foldedCartonLabel(carton)}
        onChange={(value) => setCarton(option.id, channel, 'cartonType', value)}
        sx={{ flex: '1 1 auto', minWidth: 0 }}
      />
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: COLUMNS, justifyContent: 'start', maxWidth: MAX_WIDTH, alignItems: 'stretch' }}>
        {/* Channel headings */}
        <Box aria-hidden sx={{ gridColumn: '1 / 4' }} />
        {CHANNELS.map((channel) => (
          <Box key={channel} aria-hidden sx={[headingSx, { py: 0.5 }]}>
            {CHANNEL_LABELS[channel]}
          </Box>
        ))}

        {/* Column headings */}
        <Box aria-hidden sx={{ gridColumn: '1 / 3' }} />
        <Box sx={{ display: 'flex', alignItems: 'flex-end', pb: '5px' }}>
          <OptionSortButton sort={sort} onSort={() => setSort(SORT_NEXT[sort])} />
        </Box>
        {CHANNELS.map((channel) => (
          <Box key={channel} aria-hidden sx={[headingSx, { display: 'flex', alignItems: 'flex-end', pb: '5px', pt: 1 }]}>
            <Box component="span" sx={{ width: UNITS_WIDTH + CELL_GAP, flexShrink: 0 }}>
              Units
            </Box>
            Carton Type
          </Box>
        ))}

        {/* Fill row */}
        <Box sx={[{ bgcolor: 'background.neutral' }, borderSx(2)]} />
        <Box sx={[{ bgcolor: 'background.neutral', display: 'flex', alignItems: 'center', pl: '4px', pr: 1 }, borderSx(2)]}>
          <Checkbox
            sx={{ p: 0.25 }}
            checked={allSelected}
            indeterminate={selectedIds.length > 0 && !allSelected}
            onChange={() => setSelected(allSelected ? new Set() : new Set(options.map((option) => option.id)))}
            slotProps={{ input: { 'aria-label': 'Tick all options' } }}
          />
        </Box>
        <Box sx={[{ bgcolor: 'background.neutral' }, borderSx(2)]} />
        {CHANNELS.map((channel) => (
          <BulkFill
            key={channel}
            channel={channel}
            selectedIds={selectedIds}
            locked={locked}
            hanging={hanging}
            onFill={(ch, key, value) => setCarton(selectedIds, ch, key, value)}
          />
        ))}

        {/* Option rows */}
        {sortOptions(options, sort).map((option) => {
          const isOpen = open.has(option.id);
          const panelId = `${baseId}-${option.id}-size`;
          return (
            <Box key={option.id} sx={{ display: 'contents' }}>
              <Box sx={[{ display: 'flex', alignItems: 'center', justifyContent: 'center' }, borderSx()]}>
                <IconButton
                  size="small"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? panelId : undefined}
                  aria-label={`${isOpen ? 'Hide' : 'Show'} carton size for ${option.label}`}
                  onClick={() => toggle(setOpen, option.id)}
                  sx={{ p: 0.5, color: 'text.primary' }}
                >
                  <Iconify
                    icon="lucide:chevron-down"
                    width={ICON_SIZE}
                    sx={{ transition: 'transform 200ms', transform: isOpen ? 'none' : 'rotate(-90deg)' }}
                  />
                </IconButton>
              </Box>
              <Box sx={[{ display: 'flex', alignItems: 'center', pl: '4px', pr: 1 }, borderSx()]}>
                <Checkbox
                  sx={{ p: 0.25 }}
                  checked={selected.has(option.id)}
                  onChange={() => toggle(setSelected, option.id)}
                  slotProps={{ input: { 'aria-label': `Tick ${option.label}` } }}
                />
              </Box>
              <Box sx={[{ display: 'flex', alignItems: 'center', typography: 'caption', fontWeight: 600, color: 'text.secondary' }, borderSx()]}>
                {option.label}
              </Box>
              {CHANNELS.map((channel) => {
                const label = `${option.label}, ${CHANNEL_LABELS[channel]}`;
                return (
                  <Box key={channel} sx={[channelCellSx, borderSx(), onlineWidthSx(channel)]}>
                    {unitsField(option, channel, `Units, ${label}`)}
                    {cartonField(option, channel, isOpen, `Carton Type, ${label}`)}
                  </Box>
                );
              })}

              {isOpen && (
                <Box id={panelId} role="group" aria-label={`Carton size for ${option.label}`} sx={{ display: 'contents' }}>
                  <Box sx={[{ gridColumn: '1 / 4' }, borderSx()]} />
                  {CHANNELS.map((channel) => (
                    <Box key={channel} sx={[borderSx(), onlineWidthSx(channel)]}>
                      <CartonSize option={option} channel={channel} locked={locked} update={update} />
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      {hanging && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Hanging items ship one per carton.
        </Typography>
      )}
    </Box>
  );
}
