import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useNavigate } from 'react-router';

import { useGroupScope } from 'src/store/groups';
import { GroupScopeChip } from 'src/components/group/group-scope-chip';
import { ITEMS } from 'src/_mock/items';
import { itemPath } from 'src/layouts/nav-config';
import { ESTIMATE_CHANNELS, ESTIMATE_PERIODS, getEstimate } from 'src/_mock/estimate';
import { useColumnVisibility } from 'src/components/table/use-column-visibility';

import {
  monoSx,
  ROW_HEIGHT,
  headCellSx,
  filterItems,
  TableToolbar,
  ItemNameCell,
  ITEM_DETAIL_COLUMNS,
  PaginationActions,
  PaginationSelectIcon,
} from 'src/components/overview/items-table';

const CHECKBOX_WIDTH = 50;
const RANK_WIDTH = 50;
const RETURNS_WIDTH = 76;
const UNITS_WIDTH = 64;

// Columns menu: item details, Returns, then one entry per period (its Weekly + Phase pair).
const COLUMN_OPTIONS = [
  ...ITEM_DETAIL_COLUMNS,
  { id: 'returns', label: 'Returns' },
  ...ESTIMATE_PERIODS.map((period) => ({ id: period.id, label: period.label })),
];

const MIN_ITEM_WIDTH = 240;

const formatUnits = (value) => String(Math.round(value));
const formatReturns = (value) => `${value.toFixed(1)}%`;

// No estimate yet reads neutral; under half returned is good, otherwise a warning.
const returnsColor = (value) => {
  if (!value) return 'text.primary';
  return value < 50 ? 'success.darker' : 'warning.darker';
};

// ----------------------------------------------------------------------

function ChannelToggle({ value, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      onChange={(event, next) => next && onChange(next)}
      aria-label="Sales channel"
      sx={(theme) => ({
        ml: 1,
        p: 0.5,
        gap: 0.5,
        borderRadius: 1,
        border: `1px solid ${theme.palette.divider}`,
        '& .MuiToggleButton-root': {
          px: 1.5,
          height: 32,
          border: 0,
          borderRadius: '6px !important',
          textTransform: 'none',
          typography: 'body2',
          fontWeight: theme.typography.fontWeightSemiBold ?? 600,
          color: 'text.secondary',
          '&.Mui-selected': { color: 'text.primary', bgcolor: 'action.selected' },
        },
      })}
    >
      {ESTIMATE_CHANNELS.map((channel) => (
        <ToggleButton key={channel.id} value={channel.id}>
          {channel.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

// Fixed layout takes widths from the first row, where Rank and Item share a cell,
// so widths are set per column here instead.
function ColumnWidths({ showReturns, periods }) {
  return (
    <colgroup>
      <col style={{ width: CHECKBOX_WIDTH }} />
      <col style={{ width: RANK_WIDTH }} />
      <col />
      {showReturns && <col style={{ width: RETURNS_WIDTH }} />}
      {periods.flatMap((period) => [
        <col key={`${period.id}-weekly`} style={{ width: UNITS_WIDTH }} />,
        <col key={`${period.id}-phase`} style={{ width: UNITS_WIDTH }} />,
      ])}
    </colgroup>
  );
}

function HeadRows({ showReturns, periods }) {
  const unitColumns = periods.flatMap((period) => [
    { id: `${period.id}-weekly`, label: 'Weekly' },
    { id: `${period.id}-phase`, label: 'Phase' },
  ]);

  return (
    <TableHead>
      {/* Period groups */}
      <TableRow>
        <TableCell sx={headCellSx()} />
        <TableCell colSpan={2} sx={headCellSx()} />
        {showReturns && <TableCell sx={headCellSx()} />}
        {periods.map((period) => (
          <TableCell key={period.id} colSpan={2} align="center" scope="colgroup" sx={headCellSx()}>
            {period.label}
          </TableCell>
        ))}
      </TableRow>

      <TableRow>
        <TableCell sx={headCellSx()} />
        <TableCell sx={headCellSx()}>Rank</TableCell>
        <TableCell sx={headCellSx()}>Item</TableCell>
        {showReturns && (
          <TableCell align="right" sx={headCellSx()}>
            Returns
          </TableCell>
        )}
        {unitColumns.map((column) => (
          <TableCell key={column.id} align="right" sx={headCellSx()}>
            {column.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

function EstimateRow({ row, estimate, selected, onToggle, isVisible }) {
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

      {isVisible('returns') && (
        <TableCell align="right" sx={[{ p: 1, color: returnsColor(estimate.returns) }, monoSx]}>
          {formatReturns(estimate.returns)}
        </TableCell>
      )}

      {estimate.periods.flatMap(([weekly, phase], index) => (!isVisible(ESTIMATE_PERIODS[index].id) ? [] : [
        <TableCell key={`${index}-weekly`} align="right" sx={[{ p: 1 }, monoSx]}>
          {formatUnits(weekly)}
        </TableCell>,
        <TableCell key={`${index}-phase`} align="right" sx={[{ p: 1 }, monoSx]}>
          {formatUnits(phase)}
        </TableCell>,
      ]))}
    </TableRow>
  );
}

// ----------------------------------------------------------------------

export function EstimateView() {
  const [search, setSearch] = useState('');
  const [channel, setChannel] = useState('retail');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [selected, setSelected] = useState([]);

  const scoped = useGroupScope(ITEMS);
  const filtered = useMemo(() => filterItems(scoped, search), [scoped, search]);
  const pageRows = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const { isVisible, toggle: toggleColumn } = useColumnVisibility('estimate');
  const showReturns = isVisible('returns');
  const periods = ESTIMATE_PERIODS.filter((period) => isVisible(period.id));
  const columnCount = 3 + (showReturns ? 1 : 0) + periods.length * 2;
  const minWidth = CHECKBOX_WIDTH + RANK_WIDTH + MIN_ITEM_WIDTH + (showReturns ? RETURNS_WIDTH : 0) + periods.length * 2 * UNITS_WIDTH;

  const toggle = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Estimate
        </Typography>
        <Typography variant="body2" color="text.secondary">
          A brief description of the app including the primary functions.
        </Typography>
        <GroupScopeChip />
      </Box>

      <Card sx={{ overflow: 'hidden' }}>
        <TableToolbar
          search={search}
          onSearch={(value) => {
            setPage(0);
            setSearch(value);
          }}
          count={filtered.length}
          columns={{ options: COLUMN_OPTIONS, isVisible, onToggle: toggleColumn }}
          after={<ChannelToggle value={channel} onChange={setChannel} />}
        />

        <TableContainer>
          <Table
            aria-label={`${ESTIMATE_CHANNELS.find((c) => c.id === channel).label} estimates`}
            sx={{ minWidth, tableLayout: 'fixed' }}
          >
            <ColumnWidths showReturns={showReturns} periods={periods} />
            <HeadRows showReturns={showReturns} periods={periods} />
            <TableBody>
              {pageRows.map((row) => (
                <EstimateRow
                  key={row.id}
                  row={row}
                  estimate={getEstimate(row.id, channel)}
                  selected={selected.includes(row.id)}
                  onToggle={() => toggle(row.id)}
                  isVisible={isVisible}
                />
              ))}

              {!pageRows.length && (
                <TableRow>
                  <TableCell colSpan={columnCount} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    No items match “{search}”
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
          onPageChange={(event, next) => setPage(next)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
          ActionsComponent={PaginationActions}
          slotProps={{ select: { IconComponent: PaginationSelectIcon } }}
        />
      </Card>
    </Box>
  );
}
