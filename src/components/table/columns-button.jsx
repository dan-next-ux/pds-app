import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { alpha } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify/iconify';

// Minimals' frosted paper: translucent with soft cyan/red glows in the corners.
// Shared by the toolbar popovers (Columns, Filter).
export const frostedPaperSx = (theme) => ({
  mt: 1,
  p: 2.5,
  backdropFilter: 'blur(20px)',
  bgcolor: alpha(theme.palette.background.paper, 0.9),
  backgroundImage: [
    `radial-gradient(circle at 100% 0%, ${alpha(theme.palette.info.light, 0.14)} 0%, transparent 35%)`,
    `radial-gradient(circle at 0% 100%, ${alpha(theme.palette.error.light, 0.12)} 0%, transparent 35%)`,
  ].join(', '),
});

// "Columns" toolbar button with a two-column checklist of the table's optional columns.
// `columns` are { id, label }; pair with useColumnVisibility.
export function ColumnsButton({ columns, isVisible, onToggle }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const popoverId = `${useId()}-columns`;

  return (
    <>
      <Button
        size="small"
        startIcon={<Iconify icon="ic:baseline-view-column" width={18} />}
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchorEl)}
        aria-controls={anchorEl ? popoverId : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        Columns
      </Button>

      <Popover
        id={popoverId}
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Show or hide columns',
            sx: frostedPaperSx,
          },
        }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', columnGap: 2, rowGap: 0.5 }}>
          {columns.map((column) => (
            <FormControlLabel
              key={column.id}
              label={column.label}
              control={<Checkbox checked={isVisible(column.id)} onChange={() => onToggle(column.id)} />}
              sx={{ m: 0, pr: 1, gap: 0.5, '& .MuiFormControlLabel-label': { typography: 'body2', whiteSpace: 'nowrap' } }}
            />
          ))}
        </Box>
      </Popover>
    </>
  );
}
