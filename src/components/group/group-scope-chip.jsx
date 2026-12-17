import Chip from '@mui/material/Chip';

import { useGroups } from 'src/store/groups';
import { Iconify } from 'src/components/iconify/iconify';

// Shows which group (chosen in the nav) is narrowing this page's items; removing it shows all items.
export function GroupScopeChip() {
  const { activeGroup, setActiveGroup } = useGroups();
  if (!activeGroup) return null;

  const label = `Group: ${activeGroup.name}`;
  return (
    <Chip
      size="small"
      label={label}
      icon={<Iconify icon="lucide:group" width={16} />}
      onDelete={() => setActiveGroup(null)}
      deleteIcon={<Iconify icon="solar:close-circle-bold" width={16} aria-label={`Show all items, not just ${activeGroup.name}`} />}
      sx={{ alignSelf: 'flex-start' }}
    />
  );
}
