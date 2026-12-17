import { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import { useSearchParams } from 'react-router';

import { ITEMS } from 'src/_mock/items';
import { useGroups, nextGroupName } from 'src/store/groups';
import { SPAN, PAGE_GRID_SPACING } from 'src/layouts/page-grid';

import { Iconify } from 'src/components/iconify/iconify';

import { GroupList } from 'src/components/group/group-list';
import { GroupEditor } from 'src/components/group/group-editor';

// The open group's items fill the main column; the list of groups sits beside it on the right.
// The open group is in the URL (?group=<id>) so other screens can link straight to it.
export function GroupView() {
  const { groups, createGroup, deleteGroup, restoreGroup } = useGroups();
  const [searchParams, setSearchParams] = useSearchParams();
  const [createdId, setCreatedId] = useState(null);
  const [deleted, setDeleted] = useState(null); // { group, index } while Undo is offered

  const selected = groups.find((g) => g.id === searchParams.get('group')) ?? groups[0];

  const open = (id) => setSearchParams(id ? { group: id } : {}, { replace: true });

  const handleCreate = () => {
    const id = createGroup(nextGroupName(groups));
    setCreatedId(id);
    open(id);
  };

  const handleDelete = () => {
    const index = groups.indexOf(selected);
    deleteGroup(selected.id);
    setDeleted({ group: selected, index });
    const next = groups[index + 1] ?? groups[index - 1];
    open(next?.id);
  };

  const handleUndo = () => {
    restoreGroup(deleted.group, deleted.index);
    open(deleted.group.id);
    setDeleted(null);
  };

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Group
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Make named groups of items to work with across PDS. Tick items one by one, or layer filters and add everything
          they show.
        </Typography>
      </Box>

      <Grid container spacing={PAGE_GRID_SPACING}>
        <Grid size={SPAN.main}>
          {selected ? (
            <GroupEditor
              key={selected.id}
              group={selected}
              items={ITEMS}
              autoFocusName={selected.id === createdId}
              onDelete={handleDelete}
            />
          ) : (
            <Card
              sx={{ p: 5, borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textAlign: 'center' }}
            >
              <Iconify icon="lucide:group" width={40} sx={{ color: 'text.secondary' }} />
              <Box>
                <Typography variant="h6" component="h2" sx={{ fontWeight: 500 }}>
                  No group open
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create a group, then tick the items it should hold.
                </Typography>
              </Box>
              <Button variant="contained" startIcon={<Iconify icon="lucide:plus" width={18} />} onClick={handleCreate}>
                New group
              </Button>
            </Card>
          )}
        </Grid>

        <Grid size={SPAN.side}>
          <GroupList groups={groups} selectedId={selected?.id} onSelect={open} onCreate={handleCreate} />
        </Grid>
      </Grid>

      <Snackbar
        open={Boolean(deleted)}
        autoHideDuration={6000}
        onClose={(event, reason) => reason !== 'clickaway' && setDeleted(null)}
        message={deleted && `“${deleted.group.name}” deleted`}
        action={
          <Button size="small" color="inherit" onClick={handleUndo}>
            Undo
          </Button>
        }
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
