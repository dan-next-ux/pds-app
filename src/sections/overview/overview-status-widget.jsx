import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { STATUS, STATUS_ORDER, indicatorColor } from './status';

// With `onSelect`, each legend entry is a button that filters the items table to that status;
// `active` is the table's current status filter.
export function OverviewStatusWidget({ title = 'Overview', items, active = [], onSelect, sx }) {
  const counts = STATUS_ORDER.map((key) => ({
    key,
    ...STATUS[key],
    value: items.filter((item) => item.status === key).length,
  }));

  return (
    <Card sx={[{ p: 3, height: 166, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="subtitle2">{title}</Typography>

      <Box sx={{ py: 1.5 }}>
        <Box
          role="img"
          aria-label={counts.map((c) => `${c.value} ${c.label}`).join(', ')}
          sx={{ display: 'flex', height: 16, borderRadius: 0.5, overflow: 'hidden' }}
        >
          {counts
            .filter((c) => c.value > 0)
            .map((c) => (
              <Box key={c.key} sx={{ flex: `${c.value} 1 0`, bgcolor: indicatorColor(c.color) }} />
            ))}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        {counts.map((c) => {
          const pressed = active.length === 1 && active[0] === c.key;
          return (
            <ButtonBase
              key={c.key}
              disabled={!onSelect}
              aria-pressed={onSelect ? pressed : undefined}
              aria-label={`${c.value} ${c.label}. Show only ${c.label} items`}
              onClick={() => onSelect(c.key)}
              sx={{
                mx: -0.75,
                px: 0.75,
                py: 0.25,
                gap: 1,
                borderRadius: 0.75,
                bgcolor: pressed ? 'action.selected' : 'transparent',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: indicatorColor(c.color) }} />
              <Box sx={{ display: 'flex', gap: '2px', whiteSpace: 'nowrap' }}>
                <Typography variant="subtitle2" component="span">
                  {c.value}
                </Typography>
                <Typography variant="body2" component="span" color="text.secondary">
                  {c.label}
                </Typography>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Card>
  );
}
