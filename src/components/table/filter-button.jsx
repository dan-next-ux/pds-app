import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Badge from '@mui/material/Badge';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';

import { Iconify } from 'src/components/iconify/iconify';

import { frostedPaperSx } from './columns-button';

// "Filter" toolbar button with a checklist of values for one field (e.g. Status).
// `options` are { value, label }; `selected` is the ticked values (none ticked = show all).
// Pass `label` (e.g. the field name) when a toolbar has several, so each button says what it filters.
export function FilterButton({ title, label = 'Filter', options, selected, onChange }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const popoverId = `${useId()}-filter`;

  const toggle = (value) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  return (
    <>
      <Button
        size="small"
        startIcon={
          <Badge color="error" variant="dot" invisible={!selected.length} sx={{ '& .MuiBadge-dot': { bgcolor: 'error.dark' } }}>
            <Iconify icon="ic:round-filter-list" width={18} />
          </Badge>
        }
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchorEl)}
        aria-controls={anchorEl ? popoverId : undefined}
        aria-label={selected.length ? `${label}, ${selected.length} applied` : label}
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        {label}
      </Button>

      <Popover
        id={popoverId}
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { role: 'dialog', 'aria-label': `Filter by ${title.toLowerCase()}`, sx: frostedPaperSx } }}
      >
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {options.map((option) => (
            <FormControlLabel
              key={option.value}
              label={option.label}
              control={<Checkbox checked={selected.includes(option.value)} onChange={() => toggle(option.value)} />}
              sx={{ m: 0, pr: 1, gap: 0.5, '& .MuiFormControlLabel-label': { typography: 'body2', whiteSpace: 'nowrap' } }}
            />
          ))}
        </Box>
      </Popover>
    </>
  );
}
