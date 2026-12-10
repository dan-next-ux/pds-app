import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify/iconify';

import { formatPercent } from './status';

export function AverageMarginWidget({ title = 'Average Margin', value, delta, sx }) {
  const above = delta >= 0;
  const color = above ? 'success' : 'error';

  return (
    <Card sx={[{ p: 3, display: 'flex', flexDirection: 'column' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="subtitle2">{title}</Typography>

      <Box sx={{ py: 1.5 }}>
        <Typography variant="h3" component="p">
          {formatPercent(value)}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box
          sx={(theme) => ({
            width: 24,
            height: 24,
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: `${color}.dark`,
            bgcolor: alpha(theme.palette[color].main, 0.16),
          })}
        >
          <Iconify icon={above ? 'eva:trending-up-fill' : 'eva:trending-down-fill'} width={16} />
        </Box>
        <Typography variant="subtitle2" component="span">
          {formatPercent(Math.abs(delta))}
        </Typography>
        <Typography variant="body2" component="span" color="text.secondary">
          {above ? 'above target' : 'below target'}
        </Typography>
      </Box>
    </Card>
  );
}
