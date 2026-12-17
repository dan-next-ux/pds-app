import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router';

import { itemPath } from 'src/layouts/nav-config';

import { STATUS } from './status';

function StatusDot({ color }) {
  return (
    <Box
      sx={(theme) => ({
        position: 'relative',
        width: 20,
        height: 20,
        flexShrink: 0,
        borderRadius: '50%',
        bgcolor: alpha(theme.palette[color].main, 0.08),
        border: `1px solid ${alpha(theme.palette.grey[500], 0.08)}`,
        boxShadow: theme.customShadows.z1,
      })}
    >
      <Box sx={{ position: 'absolute', inset: '15%', borderRadius: '50%', bgcolor: `${color}.dark` }} />
    </Box>
  );
}

export function NextActionWidget({ title = 'Next Action', item, onGoToItem, sx }) {
  return (
    <Card sx={[{ p: 3, height: 166, display: 'flex', flexDirection: 'column' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="subtitle2">{title}</Typography>

      {item ? (
        <Box sx={{ py: 1, display: 'flex', gap: 1 }}>
          <Box sx={{ py: '2px' }}>
            <StatusDot color={STATUS[item.status].color} />
          </Box>
          <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
            <Typography variant="body1">{item.name}</Typography>
            {item.issueTab ? (
              // Links straight to the tab where the issue is fixed.
              <Link
                component={RouterLink}
                to={itemPath(item.id, item.issueTab)}
                variant="body1"
                color="text.secondary"
                underline="always"
                sx={{ display: 'block', width: 'fit-content', '&:hover': { color: 'text.primary' } }}
              >
                {item.issue}
              </Link>
            ) : (
              <Typography variant="body1" color="text.secondary">
                {item.issue}
              </Typography>
            )}
            <Button variant="outlined" sx={{ mt: 1 }} onClick={() => onGoToItem?.(item)}>
              Go to item
            </Button>
          </Box>
        </Box>
      ) : (
        <Typography variant="body1" color="text.secondary" sx={{ py: 1 }}>
          Nothing needs attention.
        </Typography>
      )}
    </Card>
  );
}
