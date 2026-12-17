import { useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';

import { ITEMS, SUMMARY } from 'src/_mock/items';
import { itemPath } from 'src/layouts/nav-config';
import { SPAN, PAGE_GRID_SPACING } from 'src/layouts/page-grid';
import { useCollection } from 'src/layouts/collection-context';
import { useGroupScope } from 'src/store/groups';
import { GroupScopeChip } from 'src/components/group/group-scope-chip';

import { ItemsTable } from 'src/components/overview/items-table';
import { NextActionWidget } from 'src/components/overview/next-action-widget';
import { AverageMarginWidget } from 'src/components/overview/average-margin-widget';
import { OverviewStatusWidget } from 'src/components/overview/overview-status-widget';

export function OverviewView() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statuses, setStatuses] = useState([]);

  // A legend label shows only that status; clicking it again clears the filter.
  const showOnly = (key) => setStatuses((prev) => (prev.length === 1 && prev[0] === key ? [] : [key]));
  const [{ season }] = useCollection();

  const items = useGroupScope(ITEMS);
  const nextAction = items.find((item) => item.status === 'error');

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          {season}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Your {season} range at a glance. Open an item to complete its supplier, product, costing and style details.
        </Typography>
        <GroupScopeChip />
      </Box>

      <Grid container spacing={PAGE_GRID_SPACING}>
        <Grid size={SPAN.third}>
          <OverviewStatusWidget items={items} active={statuses} onSelect={showOnly} />
        </Grid>
        <Grid size={SPAN.third}>
          <AverageMarginWidget value={SUMMARY.averageMargin} delta={SUMMARY.marginVsTarget} />
        </Grid>
        <Grid size={SPAN.third}>
          <NextActionWidget item={nextAction} onGoToItem={(item) => navigate(itemPath(item.id, item.issueTab))} />
        </Grid>

        <Grid size={SPAN.full}>
          <ItemsTable items={items} search={search} onSearch={setSearch} statuses={statuses} onStatusesChange={setStatuses} />
        </Grid>
      </Grid>
    </Box>
  );
}
