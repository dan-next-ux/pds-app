import { useId, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useNavigate, useParams } from 'react-router';

import { itemPath } from 'src/layouts/nav-config';
import { Iconify } from 'src/components/iconify/iconify';
import { CollapsibleCard, FieldRow, SelectField, fieldSx, toggleInSet } from 'src/components/item/item-form';

import { useCosting } from 'src/components/costing/use-costing';
import { CostingGrid } from 'src/components/costing/costing-grid';
import { PriceComparison } from 'src/components/costing/price-comparison';
import { LEVELS, fixed, number, updateSetting } from 'src/components/costing/costing-logic';

const LEVEL_OPTIONS = Object.entries(LEVELS).map(([value, label]) => ({ value, label }));

function PageHeader() {
  return (
    <Typography variant="h4" component="h1" sx={{ color: 'text.heading', mb: 1 }}>
      Costing
    </Typography>
  );
}

// Shown when the item has no suppliers yet (prototype: "No suppliers loaded").
function NoSuppliers({ onGoToSupplier }) {
  return (
    <Card sx={{ borderRadius: 3, py: 8, px: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, textAlign: 'center' }}>
      <Iconify icon="lucide:factory" width={56} sx={{ color: 'text.disabled' }} />
      <Typography variant="h6">No suppliers loaded</Typography>
      <Typography variant="body2" color="text.secondary">
        Add a supplier on the Supplier tab to start costing this item.
      </Typography>
      <Button variant="outlined" sx={{ mt: 1 }} onClick={onGoToSupplier} startIcon={<Iconify icon="lucide:factory" width={18} />}>
        Supplier
      </Button>
    </Card>
  );
}

function ReadOnlyField({ id, value }) {
  return (
    <TextField
      id={id}
      value={value}
      fullWidth
      slotProps={{ htmlInput: { readOnly: true, tabIndex: -1, 'aria-readonly': true } }}
      sx={[fieldSx, { '& .MuiOutlinedInput-root': { bgcolor: 'background.neutral' } }]}
    />
  );
}

function BreakdownToolbar({ view, onView, groupBy, onGroupBy, level, groupingDisabledReason }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 2 }}>
      <Tabs value={view} onChange={(event, next) => onView(next)} aria-label="Cost breakdown views" sx={{ flex: '1 1 auto', minHeight: 40 }}>
        <Tab value="pricing" label="Pricing" sx={{ minHeight: 40 }} />
        <Tab value="components" label="Additional Costs" sx={{ minHeight: 40 }} />
      </Tabs>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Group by
        </Typography>
        <Tooltip title={groupingDisabledReason ?? ''}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={groupBy}
            onChange={(event, next) => next && onGroupBy(next)}
            aria-label="Group costs by"
            disabled={Boolean(groupingDisabledReason)}
          >
            <ToggleButton value="supplier" sx={{ gap: 0.75, px: 1.5 }}>
              <Iconify icon="lucide:factory" width={16} />
              Supplier
            </ToggleButton>
            <ToggleButton value="size" sx={{ gap: 0.75, px: 1.5 }}>
              <Iconify icon="lucide:ruler" width={16} />
              {level}
            </ToggleButton>
          </ToggleButtonGroup>
        </Tooltip>
      </Box>
    </Box>
  );
}

function CostingForm({ itemId }) {
  const navigate = useNavigate();
  const ids = useId();
  const breakdownRef = useRef(null);
  const [state, apply] = useCosting(itemId);

  const [expanded, setExpanded] = useState(() => new Set(['settings', 'breakdown', 'comparison']));
  const [view, setView] = useState('pricing');
  const [groupChoice, setGroupChoice] = useState('supplier');
  const [selection, setSelection] = useState(() => new Set());

  const toggle = (key) => () => setExpanded((prev) => toggleInSet(prev, key));
  const goToSupplier = () => navigate(itemPath(itemId, 'supplier'));

  if (!state.suppliers.length) {
    return (
      <Box sx={{ px: 4, pb: 5 }}>
        <PageHeader />
        <NoSuppliers onGoToSupplier={goToSupplier} />
      </Box>
    );
  }

  const level = LEVELS[state.settings.cel] || LEVELS.IS;
  const rowCount = state.suppliers.length * state.rows.length;
  const groupingDisabledReason =
    state.settings.cel === 'IS' ? 'Grouping is unavailable at Item level' : rowCount <= 1 ? 'Only one row' : null;
  const groupBy = groupingDisabledReason ? 'supplier' : groupChoice;

  // Drop selections for rows that no longer exist.
  const validKeys = new Set(state.suppliers.flatMap((supplier) => state.rows.map((row) => `${supplier.key}:${row.id}`)));
  const activeSelection = new Set([...selection].filter((key) => validKeys.has(key)));

  const onSelect = (keys, checked) =>
    setSelection((prev) => {
      const next = new Set(prev);
      keys.forEach((key) => (checked ? next.add(key) : next.delete(key)));
      return next;
    });

  const viewBreakdown = () => {
    setExpanded((prev) => new Set(prev).add('breakdown'));
    breakdownRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <PageHeader />

      <CollapsibleCard title="Costing Settings" expanded={expanded.has('settings')} onToggle={toggle('settings')}>
        <FieldRow id={`${ids}-cel`} label="Cost Entry Level">
          <SelectField
            id={`${ids}-cel`}
            value={state.settings.cel}
            options={LEVEL_OPTIONS}
            onChange={(value) => apply((prev) => updateSetting(prev, 'cel', value))}
          />
        </FieldRow>
        <FieldRow id={`${ids}-outlet`} label="Outlet Type">
          <ReadOnlyField id={`${ids}-outlet`} value={state.settings.outlet} />
        </FieldRow>
        <FieldRow id={`${ids}-slip`} label="Margin Slippage (%)">
          <ReadOnlyField id={`${ids}-slip`} value={number(state.settings.marginSlip) === null ? '' : fixed(state.settings.marginSlip, 2)} />
        </FieldRow>
      </CollapsibleCard>

      <Box ref={breakdownRef} sx={{ scrollMarginTop: 80 }}>
        <CollapsibleCard fullWidth title="Cost Breakdown" expanded={expanded.has('breakdown')} onToggle={toggle('breakdown')}>
          <BreakdownToolbar
            view={view}
            onView={setView}
            groupBy={groupBy}
            onGroupBy={setGroupChoice}
            level={level}
            groupingDisabledReason={groupingDisabledReason}
          />
          <Box role="tabpanel" aria-label={view === 'pricing' ? 'Pricing' : 'Additional Costs'}>
            <CostingGrid
              key={view}
              view={view}
              state={state}
              apply={apply}
              groupBy={groupBy}
              selection={activeSelection}
              onSelect={onSelect}
            />
          </Box>
        </CollapsibleCard>
      </Box>

      <CollapsibleCard title="Price Comparison" expanded={expanded.has('comparison')} onToggle={toggle('comparison')}>
        <PriceComparison state={state} apply={apply} onViewBreakdown={viewBreakdown} onChangeSupplier={goToSupplier} />
      </CollapsibleCard>
    </Box>
  );
}

export function CostingView() {
  const { itemId } = useParams();

  // Keyed so switching item resets view state (open sections, tab, selection).
  return <CostingForm key={itemId} itemId={itemId} />;
}
