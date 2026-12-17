import { useId, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { useGroups, nextGroupName } from 'src/store/groups';

import { Iconify } from 'src/components/iconify/iconify';
import { FilterButton } from 'src/components/table/filter-button';

import {
  monoSx,
  ROW_HEIGHT,
  headCellSx,
  filterItems,
  ItemNameCell,
  TableToolbar,
  PaginationActions,
  PaginationSelectIcon,
} from 'src/components/overview/items-table';
import {
  STATUS,
  STATUS_ORDER,
  statusTitle,
  formatPrice,
  formatPercent,
  indicatorColor,
} from 'src/components/overview/status';

// ----------------------------------------------------------------------
// Filters. Each narrows the list; together they layer (AND across filters, OR within one).
// Ticking "Add shown" then puts everything that's left into the group.

const PRICE_BANDS = [
  { value: 'under-50', label: 'Under £50', test: (price) => price < 50 },
  { value: '50-99', label: '£50 to £99.99', test: (price) => price >= 50 && price < 100 },
  { value: '100-plus', label: '£100 and over', test: (price) => price >= 100 },
];

const MEMBERSHIP = [
  { value: 'in', label: 'In this group' },
  { value: 'out', label: 'Not in this group' },
];

const buildFilters = (items) => [
  {
    key: 'status',
    title: 'Status',
    options: STATUS_ORDER.map((key) => ({ value: key, label: statusTitle(key) })),
    test: (item, values) => values.includes(item.status),
  },
  {
    key: 'colour',
    title: 'Colour',
    options: [...new Set(items.map((item) => item.colour))].sort().map((colour) => ({ value: colour, label: colour })),
    test: (item, values) => values.includes(item.colour),
  },
  {
    key: 'price',
    title: 'Price',
    options: PRICE_BANDS,
    test: (item, values) => PRICE_BANDS.some((band) => values.includes(band.value) && band.test(item.retailPrice)),
  },
  {
    key: 'membership',
    title: 'Group',
    options: MEMBERSHIP,
    test: (item, values, inGroup) => values.includes(inGroup(item.id) ? 'in' : 'out'),
  },
];

const NO_FILTERS = { status: [], colour: [], price: [], membership: [] };

// One removable chip per applied value, plus Clear when there's more than one.
function AppliedFilters({ filters, values, onChange, onClear }) {
  const chips = filters.flatMap((filter) =>
    values[filter.key].map((value) => ({
      filter,
      value,
      label: `${filter.title}: ${filter.options.find((o) => o.value === value)?.label ?? value}`,
    }))
  );
  if (!chips.length) return null;

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
      {chips.map(({ filter, value, label }) => (
        <Chip
          key={`${filter.key}-${value}`}
          size="small"
          label={label}
          onDelete={() => onChange(filter.key, values[filter.key].filter((v) => v !== value))}
          deleteIcon={<Iconify icon="solar:close-circle-bold" width={16} aria-label={`Remove ${label} filter`} />}
        />
      ))}
      {chips.length > 1 && (
        <Button size="small" onClick={onClear} sx={{ color: 'error.darker' }}>
          Clear
        </Button>
      )}
    </Box>
  );
}

// ----------------------------------------------------------------------

const COLUMNS = [
  { id: 'checkbox', label: '', width: 50 },
  { id: 'rank', label: 'Rank', width: 50 },
  { id: 'name', label: 'Item' },
  { id: 'status', label: 'Status', width: 150 },
  { id: 'retailPrice', label: 'Retail Price', width: 130, align: 'right' },
  { id: 'margin', label: 'Margin', width: 110, align: 'right' },
];

function StatusCell({ status }) {
  return (
    <TableCell sx={{ px: 1.25, py: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, typography: 'body2' }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: indicatorColor(STATUS[status].color) }} />
        {statusTitle(status)}
      </Box>
    </TableCell>
  );
}

// The whole row toggles the item in or out of the group, like a checklist.
function GroupItemRow({ row, included, onToggle }) {
  return (
    <TableRow
      hover
      selected={included}
      onClick={onToggle}
      sx={{ height: ROW_HEIGHT, cursor: 'pointer', '&:nth-of-type(even)': { bgcolor: 'background.neutral' } }}
    >
      <TableCell padding="checkbox" sx={{ py: 0 }} onClick={(event) => event.stopPropagation()}>
        <Checkbox checked={included} onChange={onToggle} slotProps={{ input: { 'aria-label': `Include ${row.name}` } }} />
      </TableCell>
      <TableCell sx={{ px: 2, py: 0, typography: 'body2' }}>{row.rank}</TableCell>
      <ItemNameCell row={row} />
      <StatusCell status={row.status} />
      <TableCell align="right" sx={[{ p: 1 }, monoSx]}>
        {formatPrice(row.retailPrice)}
      </TableCell>
      <TableCell align="right" sx={[{ p: 1, color: 'warning.darker' }, monoSx]}>
        {formatPercent(row.margin)}
      </TableCell>
    </TableRow>
  );
}

// ----------------------------------------------------------------------

// Name, delete and the item checklist for one group. Mount with `key={group.id}` so filters reset per group.
export function GroupEditor({ group, items, autoFocusName, onDelete }) {
  const { groups, renameGroup, setItemsIncluded } = useGroups();
  const nameId = useId();

  const [search, setSearch] = useState('');
  const [values, setValues] = useState(NO_FILTERS);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filters = useMemo(() => buildFilters(items), [items]);
  const inGroup = (id) => group.itemIds.includes(id);

  const shown = filterItems(items, search).filter((item) =>
    filters.every((filter) => !values[filter.key].length || filter.test(item, values[filter.key], inGroup))
  );
  const pageRows = shown.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const shownIds = shown.map((item) => item.id);
  const shownIn = shownIds.filter(inGroup).length;
  const narrowed = Boolean(search.trim()) || filters.some((filter) => values[filter.key].length);

  const setFilter = (key, next) => {
    setValues((prev) => ({ ...prev, [key]: next }));
    setPage(0);
  };

  const duplicate = groups.some((g) => g.id !== group.id && g.name.trim().toLowerCase() === group.name.trim().toLowerCase());
  const nameProblem = !group.name.trim() ? 'Give the group a name' : duplicate ? 'Another group has this name' : null;

  return (
    <Card component="section" aria-label={`Edit group ${group.name}`} sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          id={nameId}
          label="Group name"
          value={group.name}
          autoFocus={autoFocusName}
          onFocus={(event) => autoFocusName && event.target.select()}
          onChange={(event) => renameGroup(group.id, event.target.value)}
          // A blank name can't be left behind: it falls back to the next free default.
          onBlur={() => !group.name.trim() && renameGroup(group.id, nextGroupName(groups))}
          color={nameProblem ? 'warning' : undefined}
          helperText={nameProblem}
          sx={{ width: 320, maxWidth: '100%' }}
        />

        <Typography variant="body2" sx={{ alignSelf: 'center', whiteSpace: 'nowrap' }} aria-live="polite">
          {group.itemIds.length}{' '}
          <Box component="span" sx={{ color: 'text.secondary' }}>
            of {items.length} items in this group
          </Box>
        </Typography>

        <Box sx={{ flex: '1 1 auto' }} />

        <Button
          size="small"
          startIcon={<Iconify icon="lucide:trash-2" width={18} />}
          onClick={onDelete}
          sx={{ alignSelf: 'center', color: 'error.darker' }}
        >
          Delete group
        </Button>
      </Box>

      <Divider />

      <TableToolbar
        search={search}
        onSearch={(value) => {
          setSearch(value);
          setPage(0);
        }}
        count={shown.length}
        applied={
          <AppliedFilters
            filters={filters}
            values={values}
            onChange={setFilter}
            onClear={() => {
              setValues(NO_FILTERS);
              setPage(0);
            }}
          />
        }
        before={filters.map((filter) => (
          <FilterButton
            key={filter.key}
            title={filter.title}
            label={filter.title}
            options={filter.options}
            selected={values[filter.key]}
            onChange={(next) => setFilter(filter.key, next)}
          />
        ))}
      />

      {/* Once the list is narrowed, everything it shows can go in or out of the group in one go. */}
      {narrowed && shown.length > 0 && (
        <Box sx={{ px: 2, pb: 1, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Button
            size="small"
            variant="outlined"
            disabled={shownIn === shown.length}
            startIcon={<Iconify icon="lucide:list-plus" width={18} />}
            onClick={() => setItemsIncluded(group.id, shownIds, true)}
          >
            Add {shown.length - shownIn} shown
          </Button>
          <Button
            size="small"
            variant="outlined"
            disabled={!shownIn}
            startIcon={<Iconify icon="lucide:list-minus" width={18} />}
            onClick={() => setItemsIncluded(group.id, shownIds, false)}
          >
            Remove {shownIn} shown
          </Button>
        </Box>
      )}

      <TableContainer>
        <Table sx={{ minWidth: 720, tableLayout: 'fixed' }}>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={[headCellSx(COLUMNS[0].width), { px: 0 }]}>
                <Checkbox
                  checked={shown.length > 0 && shownIn === shown.length}
                  indeterminate={shownIn > 0 && shownIn < shown.length}
                  disabled={!shown.length}
                  onChange={() => setItemsIncluded(group.id, shownIds, shownIn < shown.length)}
                  slotProps={{
                    input: {
                      // MUI only sets aria-checked="mixed"; the native property must match it.
                      ref: (el) => el && (el.indeterminate = shownIn > 0 && shownIn < shown.length),
                      'aria-label':
                        shownIn < shown.length ? `Include all ${shown.length} shown items` : `Remove all ${shown.length} shown items`,
                    },
                  }}
                />
              </TableCell>
              {COLUMNS.slice(1).map((col) => (
                <TableCell key={col.id} align={col.align} sx={headCellSx(col.width)}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {pageRows.map((row) => (
              <GroupItemRow
                key={row.id}
                row={row}
                included={inGroup(row.id)}
                onToggle={() => setItemsIncluded(group.id, [row.id], !inGroup(row.id))}
              />
            ))}

            {!pageRows.length && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  {search ? `No items match “${search}”` : 'No items match the filters'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={shown.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10, 25, 50]}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
        ActionsComponent={PaginationActions}
        slotProps={{ select: { IconComponent: PaginationSelectIcon } }}
      />
    </Card>
  );
}
