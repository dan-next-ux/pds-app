import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router';

import { Iconify } from 'src/components/iconify/iconify';
import { COUNTRIES, SUPPLIER_OPTIONS } from 'src/_mock/suppliers';
import { newSupplier, useItemSuppliers } from 'src/store/item-suppliers';

import { ACTION_SIZE, CollapsibleCard, FieldRow, SelectField, fieldSx, toggleInSet } from 'src/components/item/item-form';

const COUNTRY_FIELDS = [
  { key: 'countryOfOrigin', label: 'Country of Origin' },
  { key: 'countryOfDispatch', label: 'Country of Dispatch' },
  { key: 'pointOfDespatch', label: 'Point of Despatch' },
  { key: 'originOfMaterials', label: 'Origin of Materials' },
];

const supplierOptions = SUPPLIER_OPTIONS.map((option) => ({ value: option.id, label: option.label }));
const countryOptions = COUNTRIES.map((country) => ({ value: country, label: country }));

function SupplierCard({ index, supplier, expanded, onToggle, onChange, onDelete }) {
  const baseId = useId();
  const details = SUPPLIER_OPTIONS.find((option) => option.id === supplier.supplierId);

  const set = (key) => (value) => onChange({ ...supplier, [key]: value });

  return (
    <CollapsibleCard
      overline={`Supplier ${index + 1}`}
      title={
        <>
          {details?.name ?? 'New supplier'}
          {details && (
            <Box component="span" sx={{ ml: 1, typography: 'body2', color: 'text.secondary' }}>
              {details.id} • {details.country}
            </Box>
          )}
        </>
      }
      expanded={expanded}
      onToggle={onToggle}
      actions={
        <IconButton
          aria-label={`Delete supplier ${index + 1}`}
          onClick={onDelete}
          sx={{
            width: ACTION_SIZE,
            height: ACTION_SIZE,
            p: 0,
            borderRadius: 1,
            color: 'error.dark',
            bgcolor: 'error.lighter',
            '&:hover': { bgcolor: 'error.light', color: 'error.darker' },
          }}
        >
          <Iconify icon="lucide:trash-2" width={18} />
        </IconButton>
      }
    >
      <FieldRow id={`${baseId}-supplier`} label="Supplier Name">
        <SelectField
          id={`${baseId}-supplier`}
          value={supplier.supplierId}
          options={supplierOptions}
          onChange={set('supplierId')}
        />
      </FieldRow>

      {COUNTRY_FIELDS.map((field) => (
        <FieldRow key={field.key} id={`${baseId}-${field.key}`} label={field.label}>
          <SelectField
            id={`${baseId}-${field.key}`}
            value={supplier[field.key]}
            options={countryOptions}
            onChange={set(field.key)}
          />
        </FieldRow>
      ))}

      <FieldRow id={`${baseId}-style`} label="Manufacturer’s Style Number">
        <TextField
          fullWidth
          id={`${baseId}-style`}
          value={supplier.styleNumber}
          onChange={(event) => set('styleNumber')(event.target.value)}
          placeholder="Enter style number"
          sx={[fieldSx, { '& .MuiOutlinedInput-root': { height: 38 } }]}
        />
      </FieldRow>
    </CollapsibleCard>
  );
}

// ----------------------------------------------------------------------

function SupplierList({ itemId }) {
  const [suppliers, update] = useItemSuppliers(itemId);
  const [expanded, setExpanded] = useState(() => new Set(suppliers.slice(0, 1).map((s) => s.key)));

  const toggle = (key) => setExpanded((prev) => toggleInSet(prev, key));

  const add = () => {
    const supplier = newSupplier();
    update((prev) => [...prev, supplier]);
    setExpanded((prev) => new Set(prev).add(supplier.key));
  };

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 1 }}>
        <Box sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
            Supplier
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage supplier details, manufacturer styles, and origin data.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={add}
          startIcon={<Iconify icon="lucide:plus" width={20} />}
          sx={{ mt: 1, bgcolor: 'text.primary', color: 'background.paper', '&:hover': { bgcolor: 'text.secondary' } }}
        >
          Add New Supplier
        </Button>
      </Box>

      {suppliers.map((supplier, index) => (
        <SupplierCard
          key={supplier.key}
          index={index}
          supplier={supplier}
          expanded={expanded.has(supplier.key)}
          onToggle={() => toggle(supplier.key)}
          onChange={(value) => update((prev) => prev.map((s) => (s.key === supplier.key ? value : s)))}
          onDelete={() => update((prev) => prev.filter((s) => s.key !== supplier.key))}
        />
      ))}

      {!suppliers.length && (
        <Typography variant="body2" color="text.secondary" sx={{ py: 5, textAlign: 'center' }}>
          No suppliers yet. Use “Add New Supplier” to add one.
        </Typography>
      )}
    </Box>
  );
}

export function SupplierView() {
  const { itemId } = useParams();

  // Keyed so switching item resets which cards are open.
  return <SupplierList key={itemId} itemId={itemId} />;
}
