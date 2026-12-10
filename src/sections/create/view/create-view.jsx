import { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';

import { Iconify } from 'src/components/iconify/iconify';
import { SPAN, PAGE_GRID_SPACING } from 'src/layouts/page-grid';
import { BRANDS, GENDERS, DEPARTMENTS, PRODUCT_TYPES, CREATE_DEFAULTS } from 'src/_mock/create';

const MIN_ITEMS = 1;
const MAX_ITEMS = 99;

// Set by the current collection; shown for reference, not editable.
const FIXED_FIELDS = [
  { key: 'company', label: 'Company' },
  { key: 'partnerCode', label: 'Partner Code' },
  { key: 'season', label: 'Season' },
  { key: 'productGroup', label: 'Product Group' },
  { key: 'subGroup', label: 'Sub Group' },
];

const CHOICE_FIELDS = [
  { key: 'brand', label: 'Brand', options: BRANDS },
  { key: 'department', label: 'Department', options: DEPARTMENTS },
  { key: 'gender', label: 'Gender', options: GENDERS },
  { key: 'productType', label: 'Product Type', options: PRODUCT_TYPES },
];

const EMPTY_FORM = { quantity: '', brand: '', department: '', gender: '', productType: '' };

function SelectArrow(props) {
  return <Iconify icon="lucide:chevron-down" width={20} {...props} />;
}

const selectSlotProps = {
  select: { IconComponent: SelectArrow },
};

const selectSx = {
  '& .MuiSelect-icon': { right: 14, top: 'calc(50% - 10px)', color: 'text.primary' },
};

function FixedDetails() {
  return (
    <Card sx={{ p: 3, borderRadius: 3 }}>
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 500, flex: 1 }}>
          Item Details
        </Typography>
        <Iconify icon="lucide:lock" width={18} sx={{ color: 'text.secondary' }} />
      </Box>

      <Box component="dl" sx={{ m: 0 }}>
        {FIXED_FIELDS.map((field, index) => (
          <Box
            key={field.key}
            sx={(theme) => ({
              py: 1.5,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              borderTop: index ? `1px dashed ${theme.palette.divider}` : 'none',
            })}
          >
            <Box component="dt" sx={{ typography: 'body2', color: 'text.secondary' }}>
              {field.label}
            </Box>
            <Box component="dd" sx={{ m: 0, typography: 'subtitle2', textAlign: 'right' }}>
              {CREATE_DEFAULTS[field.key]}
            </Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
}

function validate(form) {
  const errors = {};
  const quantity = Number(form.quantity);

  if (!/^\d+$/.test(form.quantity) || quantity < MIN_ITEMS || quantity > MAX_ITEMS) {
    errors.quantity = `Enter a number between ${MIN_ITEMS} and ${MAX_ITEMS}`;
  }
  CHOICE_FIELDS.forEach(({ key, label }) => {
    if (!form[key]) errors[key] = `Select a ${label.toLowerCase()}`;
  });

  return errors;
}

export function CreateView() {
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState({ open: false, count: 0 });

  const errors = submitted ? validate(form) : {};

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(validate(form)).length) return;

    // TODO: call the create-items API.
    setToast({ open: true, count: Number(form.quantity) });
    setForm(EMPTY_FORM);
    setSubmitted(false);
  };

  return (
    <Box sx={{ px: 4, pb: 3, flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Create Item
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Create one or more items by selecting product details and specifying a quantity.
        </Typography>
      </Box>

      <Grid container spacing={PAGE_GRID_SPACING} sx={{ flex: '1 1 auto', alignItems: 'flex-start' }}>
        <Grid size={SPAN.main}>
          <Card
            component="form"
            noValidate
            onSubmit={handleSubmit}
            aria-label="New item details"
            sx={{
              p: 3,
              borderRadius: 3,
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              '& .MuiInputLabel-root:not(.Mui-error)': { color: 'text.primary' },
            }}
          >
            <Typography variant="h6" component="h2" sx={{ fontWeight: 500 }}>
              New Items
            </Typography>

            <TextField
              fullWidth
              label="Number of Items"
              value={form.quantity}
              onChange={set('quantity')}
              error={Boolean(errors.quantity)}
              helperText={
                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                  <Iconify icon="eva:info-fill" width={16} />
                  {errors.quantity ?? `Enter a number between ${MIN_ITEMS} and ${MAX_ITEMS}`}
                </Box>
              }
              slotProps={{
                htmlInput: { inputMode: 'numeric', pattern: '[0-9]*', maxLength: 2 },
                formHelperText: { sx: { mt: 1, typography: 'body2' } },
              }}
            />

            {CHOICE_FIELDS.map((field) => (
                <TextField
                  key={field.key}
                  select
                  fullWidth
                  label={field.label}
                  value={form[field.key]}
                  onChange={set(field.key)}
                  error={Boolean(errors[field.key])}
                  helperText={errors[field.key]}
                  slotProps={selectSlotProps}
                  sx={selectSx}
                >
                  {field.options.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              ))}

            {/* Primary action first, left-aligned; secondary actions follow it. */}
            <Box sx={{ pt: 2, display: 'flex', justifyContent: 'flex-start', gap: 1.5 }}>
              <Button
                type="submit"
                variant="contained"
                sx={{ bgcolor: 'text.primary', color: 'background.paper', '&:hover': { bgcolor: 'text.secondary' } }}
              >
                Create
              </Button>
              <Button variant="outlined" onClick={() => navigate('/')}>
                Cancel
              </Button>
            </Box>
          </Card>
        </Grid>

        <Grid size={SPAN.side}>
          <FixedDetails />
        </Grid>
      </Grid>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        message={`${toast.count} ${toast.count === 1 ? 'item' : 'items'} created`}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
