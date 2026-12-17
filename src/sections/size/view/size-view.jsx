import { useId, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { useGroupScope } from 'src/store/groups';
import { GroupScopeChip } from 'src/components/group/group-scope-chip';
import { ITEMS } from 'src/_mock/items';
import { SIZE_PLANS, SIZE_RANGES, SIZE_ITEM_DATA } from 'src/_mock/size';
import { SPAN, PAGE_GRID_SPACING } from 'src/layouts/page-grid';
import { Iconify } from 'src/components/iconify/iconify';
import { SoftLabel } from 'src/components/costing/soft-label';
import { useColumnVisibility } from 'src/components/table/use-column-visibility';
import { NumberField, SelectField, labelIdFor } from 'src/components/item/item-form';
import {
  ROW_HEIGHT,
  headCellSx,
  filterItems,
  TableToolbar,
  ItemNameCell,
  PaginationActions,
  ITEM_DETAIL_COLUMNS,
  PaginationSelectIcon,
} from 'src/components/overview/items-table';

import {
  setPlan,
  CHANNELS,
  getRange,
  setRange,
  itemCurve,
  curveTotal,
  rangeSizes,
  AD_HOC_PLAN,
  setSizeValue,
} from 'src/components/size/size-logic';

const CHECKBOX_WIDTH = 50;
const RANK_WIDTH = 50;

// Columns menu: the shared item details, then this table's own columns.
const COLUMN_OPTIONS = [
  ...ITEM_DETAIL_COLUMNS,
  { id: 'range', label: 'Size range' },
  { id: 'plans', label: 'Size plans' },
];

const RANGE_OPTIONS = SIZE_RANGES.map((range) => ({ value: range.code, label: `${range.code} ${range.label}` }));

const planOptions = (channel, current) => [
  ...(current === AD_HOC_PLAN ? [{ value: AD_HOC_PLAN, label: AD_HOC_PLAN }] : []),
  ...SIZE_PLANS[channel].map((plan) => ({ value: plan.name, label: plan.name })),
];

// The Overview items with their size data.
const INITIAL_ITEMS = ITEMS.map((item) => ({ range: '', retailPlan: '', onlinePlan: '', ...item, ...SIZE_ITEM_DATA[item.id] }));

// The shared name / id / colour search, plus range and plan names.
const filterSizeItems = (items, search) => {
  const query = search.trim().toLowerCase();
  const byItem = new Set(filterItems(items, search));
  return items.filter(
    (item) => byItem.has(item) || [item.range, item.retailPlan, item.onlinePlan].some((f) => f.toLowerCase().includes(query))
  );
};

// ----------------------------------------------------------------------
// Left: the same Checkbox / Rank / Item columns as the Overview and Estimate tables,
// then the size range (code + truncated description) and both plans stacked.

// Two 20px lines keep the stacked plans within ROW_HEIGHT, like the Item cell.
const PLAN_LINE_HEIGHT = '20px';

function RangeCell({ item }) {
  const range = getRange(item.range);
  if (!range) return <Typography variant="body2" color="text.secondary">Not set</Typography>;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <SoftLabel>{range.code}</SoftLabel>
      <Tooltip title={range.label} placement="top-start">
        <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>
          {range.label}
        </Typography>
      </Tooltip>
    </Box>
  );
}

function PlansCell({ item }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: 1, alignItems: 'center' }}>
      {CHANNELS.map((channel) => (
        <Box key={channel.id} sx={{ display: 'contents' }}>
          <Box component="span" sx={{ typography: 'caption', lineHeight: PLAN_LINE_HEIGHT, color: 'text.secondary' }}>
            {channel.label}
          </Box>
          <Typography
            variant="body2"
            noWrap
            sx={{ lineHeight: PLAN_LINE_HEIGHT, color: item[channel.planKey] ? 'text.primary' : 'text.secondary' }}
          >
            {item[channel.planKey] || 'Not set'}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function SizeRow({ row, current, onSelect, checked, onCheck, isVisible }) {
  return (
    <TableRow
      hover
      selected={current || checked}
      aria-selected={current}
      tabIndex={0}
      onClick={() => onSelect(row.id)}
      onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && (event.preventDefault(), onSelect(row.id))}
      sx={{ height: ROW_HEIGHT, cursor: 'pointer', '&:nth-of-type(even):not(.Mui-selected)': { bgcolor: 'background.neutral' } }}
    >
      <TableCell padding="checkbox" sx={{ py: 0 }} onClick={(event) => event.stopPropagation()}>
        <Checkbox checked={checked} onChange={onCheck} slotProps={{ input: { 'aria-label': `Select ${row.name}` } }} />
      </TableCell>

      <TableCell sx={{ px: 2, py: 0, typography: 'body2' }}>{row.rank}</TableCell>

      <ItemNameCell row={row} isVisible={isVisible} />

      {isVisible('range') && (
        <TableCell sx={{ p: 1 }}>
          <RangeCell item={row} />
        </TableCell>
      )}
      {isVisible('plans') && (
        <TableCell sx={{ p: 1, py: '2px' }}>
          <PlansCell item={row} />
        </TableCell>
      )}
    </TableRow>
  );
}

function SizeTable({ rows, search, currentId, onSelect, checked, onCheck, isVisible }) {
  const columnCount = 3 + (isVisible('range') ? 1 : 0) + (isVisible('plans') ? 1 : 0);

  return (
    <TableContainer>
      <Table aria-label="Item size plans" sx={{ minWidth: 640, tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            <TableCell sx={headCellSx(CHECKBOX_WIDTH)} />
            <TableCell sx={headCellSx(RANK_WIDTH)}>Rank</TableCell>
            <TableCell sx={headCellSx()}>Item</TableCell>
            {isVisible('range') && <TableCell sx={headCellSx('30%')}>Size Range</TableCell>}
            {isVisible('plans') && <TableCell sx={headCellSx('30%')}>Size Plan</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <SizeRow
              key={row.id}
              row={row}
              current={row.id === currentId}
              onSelect={onSelect}
              checked={checked.includes(row.id)}
              onCheck={() => onCheck(row.id)}
              isVisible={isVisible}
            />
          ))}

          {!rows.length && (
            <TableRow>
              <TableCell colSpan={columnCount} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                No items match “{search}”
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// ----------------------------------------------------------------------
// Right: everything editable for the selected item, so the list stays narrow.

function ViewToggle({ value, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      onChange={(event, next) => next && onChange(next)}
      aria-label="Sizes to show"
      sx={(theme) => ({
        p: 0.5,
        gap: 0.5,
        borderRadius: 1,
        border: `1px solid ${theme.palette.divider}`,
        '& .MuiToggleButton-root': {
          px: 1.5,
          height: 28,
          border: 0,
          borderRadius: '6px !important',
          textTransform: 'none',
          typography: 'body2',
          fontWeight: 600,
          color: 'text.secondary',
          '&.Mui-selected': { color: 'text.primary', bgcolor: 'action.selected' },
        },
      })}
    >
      <ToggleButton value="planned">Planned</ToggleButton>
      <ToggleButton value="all">All</ToggleButton>
    </ToggleButtonGroup>
  );
}

function SizeCurve({ item, onChange }) {
  const [show, setShow] = useState('all');
  const sizes = rangeSizes(getRange(item.range));
  const curves = Object.fromEntries(CHANNELS.map((c) => [c.id, itemCurve(item, c.id, sizes)]));
  const visible = show === 'all' ? sizes : sizes.filter((s) => CHANNELS.some((c) => curves[c.id][s.id] > 0));
  const gridSx = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 96px 96px', columnGap: 2, alignItems: 'center', px: 3 };

  return (
    <>
      <Box sx={{ px: 3, pt: 2, pb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle1" component="h3">
          Size Curve
        </Typography>
        <ViewToggle value={show} onChange={setShow} />
      </Box>

      <Box role="table" aria-label={`Size curve for ${item.name}`}>
        <Box role="row" sx={[gridSx, { py: 1, bgcolor: 'background.neutral', typography: 'subtitle2', color: 'text.secondary' }]}>
          <span role="columnheader">Size</span>
          {CHANNELS.map((c) => (
            <Box key={c.id} role="columnheader" sx={{ textAlign: 'right', pr: 1.5 }}>
              {c.label} %
            </Box>
          ))}
        </Box>

        {/* Only the size rows scroll, so the headings and total stay in view. */}
        <Box role="rowgroup" sx={{ maxHeight: 'calc(100vh - 620px)', minHeight: 160, overflowY: 'auto', py: 0.5 }}>
          {visible.map((size) => (
            <Box key={size.id} role="row" sx={[gridSx, { py: 0.25 }]}>
              <Box role="rowheader" sx={{ typography: 'body2' }}>
                {size.label}
              </Box>
              {CHANNELS.map((c) => (
                <Box key={c.id} role="cell">
                  <NumberField
                    decimal
                    width="100%"
                    align="right"
                    value={curves[c.id][size.id]}
                    onCommit={(value) => onChange((prev) => setSizeValue(prev, c.id, sizes, size.id, value))}
                    inputProps={{ 'aria-label': `${size.label}, ${c.label} %` }}
                    sx={{ '& .MuiInputBase-input': { fontSize: 14 } }}
                  />
                </Box>
              ))}
            </Box>
          ))}

          {!visible.length && (
            <Typography variant="body2" color="text.secondary" sx={{ px: 3, py: 3, textAlign: 'center' }}>
              {sizes.length ? 'No sizes are planned yet. Choose a size plan or switch to All.' : 'Choose a size range to see its sizes.'}
            </Typography>
          )}
        </Box>

        <Box role="row" sx={[gridSx, { py: 1.5, borderTop: (theme) => `1px solid ${theme.palette.divider}`, typography: 'subtitle2' }]}>
          <span role="rowheader">Total %</span>
          {CHANNELS.map((c) => {
            const total = curveTotal(curves[c.id]);
            const ok = total === 100 || total === 0;
            return (
              <Box key={c.id} role="cell" sx={{ textAlign: 'right', pr: 1.5, color: ok ? 'text.primary' : 'error.darker' }}>
                {total.toFixed(1)}
                {!ok && (
                  <Box component="span" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                    , must total 100
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      </Box>
    </>
  );
}

// Label above the field: the 4-column panel is too narrow for side-by-side labels.
function StackedField({ id, label, children }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <Typography component="label" id={labelIdFor(id)} htmlFor={id} variant="subtitle2" color="text.secondary">
        {label}
      </Typography>
      {children}
    </Box>
  );
}

function ItemPanel({ item, onChange }) {
  const ids = { range: useId(), retail: useId(), online: useId() };

  if (!item) {
    return (
      <Card sx={{ p: 4, borderRadius: 3, textAlign: 'center', color: 'text.secondary' }}>
        <Iconify icon="lucide:ruler" width={32} sx={{ mb: 1, color: 'text.disabled' }} />
        <Typography variant="body2">Select an item to edit its size range and plans.</Typography>
      </Card>
    );
  }

  return (
    <Card sx={{ borderRadius: 3 }}>
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 500 }} noWrap>
          {item.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {item.id} • {item.colour}
        </Typography>
      </Box>

      <Box sx={{ px: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <StackedField id={ids.range} label="Size Range">
          <SelectField
            id={ids.range}
            value={item.range}
            options={RANGE_OPTIONS}
            onChange={(value) => onChange((prev) => setRange(prev, value))}
          />
        </StackedField>
        {CHANNELS.map((c) => (
          <StackedField key={c.id} id={ids[c.id]} label={`${c.label} Plan`}>
            <SelectField
              clearable
              id={ids[c.id]}
              value={item[c.planKey]}
              options={planOptions(c.id, item[c.planKey])}
              onChange={(value) => onChange((prev) => setPlan(prev, c.id, value))}
            />
          </StackedField>
        ))}
      </Box>

      <SizeCurve key={item.id} item={item} onChange={onChange} />
    </Card>
  );
}

// ----------------------------------------------------------------------

export function SizeView() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [currentId, setCurrentId] = useState(INITIAL_ITEMS.find((item) => item.range)?.id ?? null);
  const [checked, setChecked] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const { isVisible, toggle } = useColumnVisibility('size');

  const scoped = useGroupScope(items);
  const filtered = useMemo(() => filterSizeItems(scoped, search), [scoped, search]);
  const pageRows = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const current = items.find((item) => item.id === currentId) ?? null;

  const updateCurrent = (updater) => setItems((prev) => prev.map((item) => (item.id === currentId ? updater(item) : item)));
  const toggleChecked = (id) => setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Size
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Set each item’s size range and how its stock is spread across sizes for retail and online.
        </Typography>
        <GroupScopeChip />
      </Box>

      <Grid container spacing={PAGE_GRID_SPACING} sx={{ alignItems: 'flex-start' }}>
        <Grid size={SPAN.main} component={Card} sx={{ minWidth: 0, overflow: 'hidden' }}>
          <TableToolbar
            search={search}
            onSearch={(value) => {
              setPage(0);
              setSearch(value);
            }}
            count={filtered.length}
            columns={{ options: COLUMN_OPTIONS, isVisible, onToggle: toggle }}
          />
          <SizeTable
            rows={pageRows}
            search={search}
            currentId={currentId}
            onSelect={setCurrentId}
            checked={checked}
            onCheck={toggleChecked}
            isVisible={isVisible}
          />
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
            onPageChange={(event, next) => setPage(next)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
            ActionsComponent={PaginationActions}
            slotProps={{ select: { IconComponent: PaginationSelectIcon } }}
          />
        </Grid>

        <Grid size={SPAN.side} sx={{ position: { lg: 'sticky' }, top: 88 }}>
          <ItemPanel item={current} onChange={updateCurrent} />
        </Grid>
      </Grid>
    </Box>
  );
}
