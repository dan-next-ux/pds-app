import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import TableContainer from '@mui/material/TableContainer';

import { STATUS_BAR_WIDTH } from 'src/theme/core/components';
import { Iconify } from 'src/components/iconify/iconify';
import { FIELD_HEIGHT } from 'src/components/item/item-form';

import { SoftLabel } from './soft-label';
import {
  MODES,
  LEVELS,
  fixed,
  number,
  rateOf,
  setMode,
  fillRows,
  modeCells,
  currencySymbol,
  fieldIsPercent,
  confirmSupplier,
  COMPONENT_FIELDS,
  updateSupplierRow,
  TABLE_PRICING_FIELDS,
} from './costing-logic';

export const MODE_ICONS = { Sea: 'lucide:ship', Land: 'lucide:truck', Air: 'lucide:plane' };

const SUPPLIER_COL_WIDTH = 220;
const monoSx = (theme) => ({ fontFamily: theme.typography.fontMonoFamily, fontSize: 13, whiteSpace: 'nowrap' });
const selectionKey = (supplier, row) => `${supplier.key}:${row.id}`;

const PRICING_HEADERS = { sp: ['Price', '(£)'], vat: ['Vat', '(%)'], duty: ['Duty', '(%)'] };

function pricingHeader(state, field) {
  if (field !== 'fob') return PRICING_HEADERS[field];
  const currencies = Array.from(new Set(state.suppliers.map((supplier) => supplier.currency)));
  return ['Fob', `(${currencies.length === 1 ? currencySymbol(currencies[0]).trim() : 'local'})`];
}

function HeaderLabel({ label: [text, unit] }) {
  return (
    <>
      {text}
      {unit && (
        <Box component="span" sx={{ ml: 0.5, fontWeight: 400, color: 'text.secondary' }}>
          {unit}
        </Box>
      )}
    </>
  );
}

// Validity as in the prototype's inputs: >= 0, percentages <= 100.
const isValid = (field, text) => {
  if (text.trim() === '') return true;
  const value = number(text);
  return value !== null && value >= 0 && !(fieldIsPercent(field) && value > 100);
};

// Live-editing number cell: changes apply as you type; shows 2 decimals when not focused.
function CostInput({ field, value, onChange, label, required, disabled, onFocus, onBlur, onKeyDown, inputRef }) {
  const [draft, setDraft] = useState(null);
  const text = draft ?? (number(value) === null ? '' : fixed(value, 2));
  const error = !isValid(field, text) || (required && text.trim() === '');

  return (
    <InputBase
      inputRef={inputRef}
      value={text}
      disabled={disabled}
      error={error}
      onFocus={(event) => {
        setDraft(text);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setDraft(null);
        onBlur?.(event);
      }}
      onKeyDown={onKeyDown}
      onChange={(event) => {
        const next = event.target.value.replace(/[^\d.]/g, '');
        setDraft(next);
        if (isValid(field, next)) onChange(next);
      }}
      inputProps={{ inputMode: 'decimal', 'aria-label': label, 'aria-invalid': error || undefined }}
      sx={(theme) => ({
        width: 88,
        height: FIELD_HEIGHT,
        px: 1,
        borderRadius: 0.75,
        bgcolor: 'background.paper',
        border: `1px solid ${alpha(theme.palette.grey[500], 0.24)}`,
        '& input': { ...monoSx(theme), fontSize: 16, p: 0, height: FIELD_HEIGHT - 2, textAlign: 'right' },
        '&.Mui-focused': { borderColor: 'text.primary', boxShadow: `0 0 0 1px ${theme.palette.text.primary}` },
        '&.Mui-error, &.Mui-error.Mui-focused': {
          borderColor: 'text.primary',
          borderLeft: `${STATUS_BAR_WIDTH}px solid ${theme.palette.error.dark}`,
        },
        '&.Mui-disabled': { bgcolor: 'transparent', borderStyle: 'dashed' },
      })}
    />
  );
}

// Checkbox selecting a set of cost rows (all / some / none).
function SelectBox({ keys, selection, onToggle, label, disabled }) {
  const count = keys.filter((key) => selection.has(key)).length;
  return (
    <Checkbox
      size="small"
      disabled={disabled}
      checked={count > 0 && count === keys.length}
      indeterminate={count > 0 && count < keys.length}
      onChange={(event) => onToggle(keys, event.target.checked)}
      slotProps={{ input: { 'aria-label': label } }}
      sx={{ p: 0.5, mr: 0.5 }}
    />
  );
}

function SupplierCell({ supplier, showRate }) {
  const rate = fixed(rateOf(supplier), 2);
  const rateTitle = supplier.exchangeRateDate
    ? `GBP to ${supplier.currency} spot rate as at ${supplier.exchangeRateDate}`
    : `£1 = ${rate} ${supplier.currency}`;

  return (
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ typography: 'subtitle2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {supplier.name}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25 }}>
        {supplier.code && (
          <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
            {supplier.code}
          </Box>
        )}
        {showRate && (
          <Tooltip title={rateTitle}>
            <SoftLabel tabIndex={0}>{`${currencySymbol(supplier.currency).trim()}${rate}`}</SoftLabel>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
}

function ModeToggle({ mode, enabled, locked, onToggle }) {
  const title = locked ? 'At least one transport mode is required' : `${enabled ? 'Remove' : 'Add'} ${mode} for all suppliers`;
  return (
    <Tooltip title={title} describeChild>
      <Box component="label" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, cursor: locked ? 'default' : 'pointer' }}>
        <Checkbox
          size="small"
          checked={enabled}
          disabled={locked}
          onChange={(event) => onToggle(mode, event.target.checked)}
          slotProps={{ input: { 'aria-label': title } }}
          sx={{ p: 0.25 }}
        />
        <Iconify icon={MODE_ICONS[mode]} width={16} />
        {mode}
      </Box>
    </Tooltip>
  );
}

// ----------------------------------------------------------------------

// Pricing or Additional Costs grid. `apply(operation)` runs a costing-logic operation.
export function CostingGrid({ view, state, apply, groupBy, selection, onSelect }) {
  const pricing = view === 'pricing';
  const fields = pricing ? TABLE_PRICING_FIELDS : COMPONENT_FIELDS;
  const level = LEVELS[state.settings.cel] || LEVELS.IS;
  const bySupplier = groupBy === 'supplier';
  const shownModes = MODES.filter((mode) => mode !== 'Land' || state.modes.includes(mode));

  const entries = state.suppliers.flatMap((supplier) => state.rows.map(({ id }) => ({ supplier, row: supplier.rows[id] })));
  const groups = bySupplier
    ? state.suppliers.map((supplier) => entries.filter((entry) => entry.supplier === supplier))
    : state.rows.map((row) => entries.filter((entry) => entry.row.id === row.id));
  const single = entries.length <= 1;
  const keysOf = (list) => list.map((entry) => selectionKey(entry.supplier, entry.row));

  // Fill-for-selected-rows: snapshot on focus so clearing (or Escape) restores it.
  const snapshot = useRef(null);
  const [fillValues, setFillValues] = useState({});

  const fillField = (field, text) => {
    setFillValues((prev) => ({ ...prev, [field]: text }));
    if (!snapshot.current) return;
    const base = snapshot.current;
    apply(() => (text === '' ? base : fillRows(base, selection, field, text)));
  };

  const select = (list, label) => (
    <SelectBox keys={keysOf(list)} selection={selection} onToggle={onSelect} label={label} disabled={single} />
  );

  const label = ([field, name, unit]) => (pricing ? pricingHeader(state, field) : [name, unit ? `(${unit})` : '']);
  const headRows = pricing ? 2 : 1;
  const showFillRow = !single && selection.size > 0;

  // `bg` is a colour or a { bgcolor, backgroundImage } object (see rowBg).
  const background = (theme, bg) => (bg && typeof bg === 'object' ? bg : { bgcolor: bg ?? theme.palette.background.paper });
  const stickyLeft = (theme, bg) => ({
    position: 'sticky',
    left: 0,
    zIndex: 2,
    minWidth: SUPPLIER_COL_WIDTH,
    maxWidth: SUPPLIER_COL_WIDTH,
    ...background(theme, bg),
    boxShadow: `inset -1px 0 0 ${theme.palette.divider}, 6px 0 8px -6px ${theme.vars ? `rgba(${theme.vars.palette.grey['500Channel']} / 0.24)` : 'rgba(145 158 171 / 0.24)'}`,
  });
  const stickyRight = (theme, bg) => ({
    position: 'sticky',
    right: 0,
    zIndex: 2,
    ...background(theme, bg),
    boxShadow: `inset 1px 0 0 ${theme.palette.divider}, -6px 0 8px -6px ${theme.vars ? `rgba(${theme.vars.palette.grey['500Channel']} / 0.24)` : 'rgba(145 158 171 / 0.24)'}`,
  });
  const headBg = (theme) => theme.palette.background.neutral;

  return (
    <TableContainer sx={{ borderRadius: 1.5, border: (theme) => `1px solid ${theme.palette.divider}` }}>
      <Table size="small" sx={{ minWidth: 720, '& .MuiTableCell-root': { px: 1.25 } }} aria-label={pricing ? 'Pricing' : 'Additional costs'}>
        <TableHead>
          <TableRow>
            <TableCell rowSpan={headRows} sx={(theme) => stickyLeft(theme, headBg(theme))}>
              {!pricing || bySupplier ? (
                'Supplier'
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {select(entries, 'Select all cost rows')}
                  Supplier
                </Box>
              )}
            </TableCell>
            <TableCell rowSpan={headRows} sx={{ whiteSpace: 'nowrap' }}>
              {level}
            </TableCell>
            {fields.map((definition) => (
              <TableCell key={definition[0]} rowSpan={headRows} align="right" sx={{ whiteSpace: 'nowrap' }}>
                <HeaderLabel label={label(definition)} />
              </TableCell>
            ))}
            {pricing &&
              shownModes.map((mode) => {
                const enabled = state.modes.includes(mode);
                return (
                  <TableCell
                    key={mode}
                    colSpan={enabled ? 3 : 1}
                    rowSpan={enabled ? 1 : 2}
                    sx={(theme) => ({
                      whiteSpace: 'nowrap',
                      borderLeft: `1px solid ${theme.palette.divider}`,
                      ...(!enabled && { color: 'text.disabled' }),
                    })}
                  >
                    <ModeToggle
                      mode={mode}
                      enabled={enabled}
                      locked={enabled && state.modes.length === 1}
                      onToggle={(m, on) => apply((prev) => setMode(prev, m, on))}
                    />
                  </TableCell>
                );
              })}
            {pricing && (
              <TableCell rowSpan={2} sx={(theme) => stickyRight(theme, headBg(theme))}>
                Status
              </TableCell>
            )}
          </TableRow>

          {pricing && (
            <TableRow>
              {state.modes.map((mode) =>
                ['Total Cost', 'Margin', 'Freight Ins'].map((heading, index) => (
                  <TableCell
                    key={`${mode}-${heading}`}
                    align="right"
                    sx={(theme) => ({
                      whiteSpace: 'nowrap',
                      ...(index === 0 && { borderLeft: `1px solid ${theme.palette.divider}` }),
                    })}
                  >
                    <HeaderLabel label={index === 0 ? [heading, '(£)'] : [heading]} />
                  </TableCell>
                ))
              )}
            </TableRow>
          )}

          {showFillRow && (
            <TableRow>
              <TableCell sx={(theme) => ({ ...stickyLeft(theme, headBg(theme)), typography: 'caption', color: 'text.secondary' })}>
                Fill {selection.size} selected
              </TableCell>
              <TableCell />
              {fields.map(([field, name, , derived]) => (
                <TableCell key={field} align="right">
                  {!derived && (
                    <CostInput
                      field={field}
                      value={fillValues[field] ?? ''}
                      label={`Fill ${name} for selected rows`}
                      onFocus={() => {
                        snapshot.current = state;
                      }}
                      onBlur={() => {
                        snapshot.current = null;
                        setFillValues((prev) => ({ ...prev, [field]: '' }));
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') fillField(field, '');
                        if (event.key === 'Enter' || event.key === 'Escape') event.target.blur();
                      }}
                      onChange={(text) => fillField(field, text)}
                    />
                  )}
                </TableCell>
              ))}
              {pricing && state.modes.map((mode) => <TableCell key={mode} colSpan={3} />)}
              {pricing && shownModes.filter((mode) => !state.modes.includes(mode)).map((mode) => <TableCell key={mode} />)}
              {pricing && <TableCell sx={(theme) => stickyRight(theme, headBg(theme))} />}
            </TableRow>
          )}
        </TableHead>

        <TableBody>
          {groups.map((group, groupIndex) =>
            group.map(({ supplier, row }, index) => {
              const key = selectionKey(supplier, row);
              const alternate = pricing && (bySupplier ? index : state.suppliers.indexOf(supplier)) % 2 === 1;
              // Opaque base + selection tint, so sticky cells hide the columns scrolling under them.
              const rowBg = (theme) => ({
                bgcolor: alternate ? (theme.palette.mode === 'dark' ? theme.palette.background.neutral : theme.palette.grey[100]) : theme.palette.background.paper,
                backgroundImage: selection.has(key)
                  ? `linear-gradient(${alpha(theme.palette.primary.main, 0.08)}, ${alpha(theme.palette.primary.main, 0.08)})`
                  : 'none',
              });
              const groupStart = index === 0 && groupIndex > 0;

              return (
                <TableRow
                  key={key}
                  sx={(theme) => ({
                    ...rowBg(theme),
                    ...(groupStart && { '& > td, & > th': { borderTop: `1px solid ${theme.palette.divider}` } }),
                  })}
                >
                  {bySupplier ? (
                    index === 0 && (
                      <TableCell component="th" scope="rowgroup" rowSpan={group.length} sx={(theme) => stickyLeft(theme)}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {select(group, `Select all ${supplier.name} rows`)}
                          <SupplierCell supplier={supplier} showRate={pricing} />
                        </Box>
                      </TableCell>
                    )
                  ) : (
                    <TableCell component="th" scope="row" sx={(theme) => stickyLeft(theme, rowBg(theme))}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {select([{ supplier, row }], `Select ${supplier.name} ${row.label}`)}
                        <SupplierCell supplier={supplier} />
                      </Box>
                    </TableCell>
                  )}

                  {bySupplier ? (
                    <TableCell component="th" scope="row" sx={{ whiteSpace: 'nowrap' }}>
                      {state.settings.cel !== 'IS' && (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {select([{ supplier, row }], `Select ${supplier.name} ${row.label}`)}
                          {!single && row.label}
                        </Box>
                      )}
                    </TableCell>
                  ) : (
                    index === 0 && (
                      <TableCell component="th" scope="rowgroup" rowSpan={group.length} sx={{ whiteSpace: 'nowrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {select(group, `Select all ${row.label} rows`)}
                          {row.label}
                        </Box>
                      </TableCell>
                    )
                  )}

                  {fields.map(([field, name, unit, derived]) => (
                    <TableCell key={field} align="right" sx={derived ? monoSx : undefined}>
                      {derived ? (
                        fixed(row[field], 2)
                      ) : (
                        <CostInput
                          field={field}
                          value={row[field]}
                          required={pricing}
                          label={`${supplier.name} ${row.label} ${name}${unit ? ` (${unit})` : ''}`}
                          onChange={(text) => apply((prev) => updateSupplierRow(prev, supplier.key, row.id, field, text))}
                        />
                      )}
                    </TableCell>
                  ))}

                  {pricing &&
                    shownModes.map((mode) => {
                      if (!state.modes.includes(mode)) {
                        return (
                          <TableCell
                            key={mode}
                            sx={(theme) => ({ borderLeft: `1px solid ${theme.palette.divider}`, bgcolor: alpha(theme.palette.grey[500], 0.08) })}
                          />
                        );
                      }
                      const cells = modeCells(supplier, row, mode);
                      return [cells.total, cells.margin, cells.freight].map((value, cellIndex) => (
                        <TableCell
                          key={`${mode}-${cellIndex}`}
                          align="right"
                          sx={(theme) => ({
                            ...monoSx(theme),
                            ...(cellIndex === 0 && { borderLeft: `1px solid ${theme.palette.divider}`, fontWeight: 600 }),
                            ...(cellIndex > 0 && { color: 'text.secondary' }),
                          })}
                        >
                          {value}
                        </TableCell>
                      ));
                    })}

                  {pricing &&
                    (bySupplier ? (
                      index === 0 && (
                        <TableCell rowSpan={group.length} sx={(theme) => stickyRight(theme)}>
                          <Box component="label" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, whiteSpace: 'nowrap', typography: 'body2' }}>
                            <Checkbox
                              size="small"
                              checked={supplier.confirmed}
                              onChange={(event) => apply((prev) => confirmSupplier(prev, supplier.key, event.target.checked))}
                              slotProps={{ input: { 'aria-label': `Confirm all ${supplier.name} costs` } }}
                              sx={{ p: 0.25 }}
                            />
                            Confirmed
                          </Box>
                        </TableCell>
                      )
                    ) : (
                      <TableCell sx={(theme) => stickyRight(theme, rowBg(theme))}>
                        <SoftLabel color={supplier.confirmed ? 'success' : 'default'}>
                          {supplier.confirmed ? 'Confirmed' : 'Not confirmed'}
                        </SoftLabel>
                      </TableCell>
                    ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
