import { useId } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { Iconify } from 'src/components/iconify/iconify';

const itemCount = (n) => `${n} ${n === 1 ? 'item' : 'items'}`;

// The user's groups; picking one opens it in the editor.
export function GroupList({ groups, selectedId, onSelect, onCreate }) {
  const headingId = useId();

  return (
    <Card component="section" aria-labelledby={headingId} sx={{ p: 2, borderRadius: 3 }}>
      <Box sx={{ mb: 1.5, pl: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography id={headingId} variant="h6" component="h2" sx={{ flex: '1 1 auto', fontWeight: 500 }}>
          Groups
        </Typography>
        <Button size="small" startIcon={<Iconify icon="lucide:plus" width={18} />} onClick={onCreate}>
          New group
        </Button>
      </Box>

      {groups.length ? (
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {groups.map((group) => {
            const selected = group.id === selectedId;
            return (
              <li key={group.id}>
                <ListItemButton
                  selected={selected}
                  aria-current={selected ? 'true' : undefined}
                  onClick={() => onSelect(group.id)}
                  sx={{ px: 1, py: 0.75, gap: 1.5, borderRadius: 1 }}
                >
                  <Iconify icon="lucide:group" width={20} sx={{ color: 'text.secondary', flexShrink: 0 }} />
                  <Typography variant="body2" noWrap sx={{ flex: '1 1 auto', fontWeight: selected ? 600 : 400 }}>
                    {group.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                    {itemCount(group.itemIds.length)}
                  </Typography>
                </ListItemButton>
              </li>
            );
          })}
        </List>
      ) : (
        <Typography variant="body2" sx={{ px: 1, py: 2, color: 'text.secondary' }}>
          No groups yet. Create one, then tick the items it should hold.
        </Typography>
      )}
    </Card>
  );
}
