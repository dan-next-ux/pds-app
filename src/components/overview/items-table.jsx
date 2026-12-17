import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import { Link as RouterLink, useNavigate } from 'react-router';

import { itemPath } from 'src/layouts/nav-config';
import { useAttributeProgress } from 'src/store/item-attributes';

import { Iconify } from 'src/components/iconify/iconify';
import { ColumnsButton } from 'src/components/table/columns-button';
import { useColumnVisibility } from 'src/components/table/use-column-visibility';

import { FilterButton } from 'src/components/table/filter-button';

import { STATUS, STATUS_ORDER, statusTitle, formatPrice, formatPercent } from './status';

const STATUS_OPTIONS = STATUS_ORDER.map((key) => ({ value: key, label: statusTitle(key) }));

// One removable chip per active status, plus Clear when there's more than one.
function StatusChips({ statuses, onChange }) {
  if (!statuses.length) return null;

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
      {statuses.map((key) => (
        <Chip
          key={key}
          size="small"
          label={`Status: ${statusTitle(key)}`}
          onDelete={() => onChange(statuses.filter((s) => s !== key))}
          deleteIcon={<Iconify icon="solar:close-circle-bold" width={16} aria-label={`Remove ${statusTitle(key)} filter`} />}
        />
      ))}
      {statuses.length > 1 && (
        <Button size="small" onClick={() => onChange([])} sx={{ color: 'error.darker' }}>
          Clear
        </Button>
      )}
    </Box>
  );
}

export const ROW_HEIGHT = 44;

// Optional parts of the Item cell's second line, shown in every items table's Columns menu.
export const ITEM_DETAIL_COLUMNS = [
  { id: 'itemNumber', label: 'Item number' },
  { id: 'itemColour', label: 'Item colour' },
  { id: 'itemPrice', label: 'Item price' },
];

// `hideable` columns appear in the Columns menu; the rest always show.
const COLUMNS = [
  { id: 'checkbox', label: '', width: 50 },
  { id: 'rank', label: 'Rank', width: 50 },
  { id: 'name', label: 'Item' },
  { id: 'retailPrice', label: 'Retail Price', menuLabel: 'Retail price', width: 150, align: 'right', hideable: true },
  { id: 'margin', label: 'Margin', width: 150, align: 'right', hideable: true },
  { id: 'progress', label: 'Progress', width: 150, align: 'right', hideable: true },
];

const COLUMN_OPTIONS = [
  ...ITEM_DETAIL_COLUMNS,
  ...COLUMNS.filter((col) => col.hideable).map((col) => ({ id: col.id, label: col.menuLabel ?? col.label })),
];

export const monoSx = (theme) => ({
  fontFamily: theme.typography.fontMonoFamily,
  fontSize: 14,
  lineHeight: '22px',
  whiteSpace: 'nowrap',
});

// ----------------------------------------------------------------------

// `before` / `after` add actions either side of Columns. `columns` is
// { options, isVisible, onToggle } for the Columns menu. `applied` shows active-filter
// chips after the result count.
export function TableToolbar({ search, onSearch, count, columns, before, after, applied }) {
  return (
    <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
      <TextField
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Search..."
        sx={{ width: 240, minWidth: 200 }}
        slotProps={{
          htmlInput: { 'aria-label': 'Search items' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" width={24} />
              </InputAdornment>
            ),
          },
        }}
      />

      <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
        {count}{' '}
        <Box component="span" sx={{ color: 'text.secondary' }}>
          items found
        </Box>
      </Typography>

      {applied}

      <Box sx={{ flex: '1 1 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1 }}>
        {before}
        {columns && <ColumnsButton columns={columns.options} isVisible={columns.isVisible} onToggle={columns.onToggle} />}
        {after}
      </Box>
    </Box>
  );
}

// Header cell with a DataGrid-style column separator on its right edge.
export const headCellSx = (width) => (theme) => ({
  width,
  height: ROW_HEIGHT,
  py: 0,
  px: 1.25,
  position: 'relative',
  whiteSpace: 'nowrap',
  '&::after': {
    content: '""',
    position: 'absolute',
    right: 0,
    top: 'calc(50% - 8px)',
    width: '1px',
    height: 16,
    bgcolor: theme.palette.divider,
  },
});

function HeadCells({ columns }) {
  return (
    <TableHead>
      <TableRow>
        {columns.map((col) => (
          <TableCell key={col.id} align={col.align} sx={headCellSx(col.width)}>
            {col.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

// Item name (links to the item) over "id • colour • price"; each detail can be hidden.
export function ItemNameCell({ row, isVisible = () => true }) {
  const details = [
    isVisible('itemNumber') && row.id,
    isVisible('itemColour') && row.colour,
    isVisible('itemPrice') && formatPrice(row.retailPrice),
  ].filter(Boolean);

  return (
    <TableCell sx={{ p: 1, py: '2px' }}>
      <Typography
        variant="body2"
        noWrap
        component={RouterLink}
        to={itemPath(row.id)}
        onClick={(event) => event.stopPropagation()}
        sx={{ mb: '-4px', display: 'block', color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
      >
        {row.name}
      </Typography>
      {details.length > 0 && (
        <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
          {details.join(' • ')}
        </Typography>
      )}
    </TableCell>
  );
}

// Share of the item's required attributes that are filled in; follows edits on the Attributes tab.
function AttributeProgress({ row }) {
  const { missing, total, percent } = useAttributeProgress(row.id);

  return (
    <LinearProgress
      variant="determinate"
      value={percent}
      color={STATUS[row.status].color}
      aria-label={`${row.name} attributes`}
      aria-valuetext={missing ? `${percent}%, ${missing} of ${total} required attributes missing` : 'All required attributes complete'}
    />
  );
}

function ItemRow({ row, selected, onToggle, isVisible }) {
  const navigate = useNavigate();

  return (
    <TableRow
      hover
      selected={selected}
      onClick={() => navigate(itemPath(row.id))}
      sx={{ height: ROW_HEIGHT, cursor: 'pointer', '&:nth-of-type(even)': { bgcolor: 'background.neutral' } }}
    >
      <TableCell padding="checkbox" sx={{ py: 0 }} onClick={(event) => event.stopPropagation()}>
        <Checkbox checked={selected} onChange={onToggle} slotProps={{ input: { 'aria-label': `Select ${row.name}` } }} />
      </TableCell>

      <TableCell sx={{ px: 2, py: 0, typography: 'body2' }}>{row.rank}</TableCell>

      <ItemNameCell row={row} isVisible={isVisible} />

      {isVisible('retailPrice') && (
        <TableCell align="right" sx={[{ p: 1 }, monoSx]}>
          {formatPrice(row.retailPrice)}
        </TableCell>
      )}

      {isVisible('margin') && (
        <TableCell align="right" sx={[{ p: 1, color: 'warning.darker' }, monoSx]}>
          {formatPercent(row.margin)}
        </TableCell>
      )}

      {isVisible('progress') && (
        <TableCell sx={{ px: 2, py: 0 }}>
          <AttributeProgress row={row} />
        </TableCell>
      )}
    </TableRow>
  );
}

export function PaginationActions({ count, page, rowsPerPage, onPageChange }) {
  const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);

  return (
    <Box sx={{ display: 'flex', flexShrink: 0 }}>
      <IconButton
        aria-label="Previous page"
        disabled={page === 0}
        onClick={(event) => onPageChange(event, page - 1)}
        sx={{ color: 'text.primary' }}
      >
        <Iconify icon="eva:arrow-ios-back-fill" width={20} />
      </IconButton>
      <IconButton
        aria-label="Next page"
        disabled={page >= lastPage}
        onClick={(event) => onPageChange(event, page + 1)}
        sx={{ color: 'text.primary' }}
      >
        <Iconify icon="eva:arrow-ios-forward-fill" width={20} />
      </IconButton>
    </Box>
  );
}

export function PaginationSelectIcon(props) {
  return <Iconify icon="eva:arrow-ios-downward-fill" width={16} {...props} />;
}

// ----------------------------------------------------------------------

// Case-insensitive match on name, id or colour.
export function filterItems(items, search) {
  const query = search.trim().toLowerCase();
  if (!query) return items;
  return items.filter((item) => [item.name, item.id, item.colour].some((field) => field.toLowerCase().includes(query)));
}

// Compare needs exactly this many ticked items.
const COMPARE_COUNT = 2;

export const comparePath = (ids) => `/compare?items=${ids.map(encodeURIComponent).join(',')}`;

// `statuses` filters to items with those statuses (none = all); the Overview widget can set it too.
export function ItemsTable({ items, search, onSearch, statuses = [], onStatusesChange, sx }) {
  const navigate = useNavigate();
  const [toastOpen, setToastOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [pageStatuses, setPageStatuses] = useState(statuses);

  // A new filter (from here or the widget) starts back on the first page.
  if (pageStatuses !== statuses) {
    setPageStatuses(statuses);
    setPage(0);
  }
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [selected, setSelected] = useState([]);

  const { isVisible, toggle: toggleColumn } = useColumnVisibility('overview-items');
  const visibleColumns = COLUMNS.filter((col) => !col.hideable || isVisible(col.id));

  const filtered = useMemo(
    () => filterItems(items, search).filter((item) => !statuses.length || statuses.includes(item.status)),
    [items, search, statuses]
  );

  const pageRows = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSearch = (value) => {
    setPage(0);
    onSearch(value);
  };

  const handleCompare = () => {
    if (selected.length === COMPARE_COUNT) navigate(comparePath(selected));
    else setToastOpen(true);
  };

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Card sx={[{ overflow: 'hidden' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <TableToolbar
        search={search}
        onSearch={handleSearch}
        count={filtered.length}
        columns={{ options: COLUMN_OPTIONS, isVisible, onToggle: toggleColumn }}
        applied={onStatusesChange && <StatusChips statuses={statuses} onChange={onStatusesChange} />}
        before={
          <>
            <Button size="small" startIcon={<Iconify icon="lucide:scale" width={18} />} onClick={handleCompare}>
              Compare
            </Button>
            {onStatusesChange && (
              <FilterButton title="Status" options={STATUS_OPTIONS} selected={statuses} onChange={onStatusesChange} />
            )}
          </>
        }
      />

      <TableContainer>
        <Table sx={{ minWidth: 720, tableLayout: 'fixed' }}>
          <HeadCells columns={visibleColumns} />
          <TableBody>
            {pageRows.map((row) => (
              <ItemRow
                key={row.id}
                row={row}
                selected={selected.includes(row.id)}
                onToggle={() => toggle(row.id)}
                isVisible={isVisible}
              />
            ))}

            {!pageRows.length && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  {search ? `No items match “${search}”` : 'No items match the filters'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
        ActionsComponent={PaginationActions}
        slotProps={{ select: { IconComponent: PaginationSelectIcon } }}
      />

      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        message="Select 2 items to compare"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Card>
  );
}
