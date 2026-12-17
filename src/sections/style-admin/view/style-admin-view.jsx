import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink, useParams } from 'react-router';

import { ITEMS } from 'src/_mock/items';
import { itemPath } from 'src/layouts/nav-config';
import { Iconify } from 'src/components/iconify/iconify';
import { useItemStyleAdmin } from 'src/store/item-style-admin';
import { formatPrice } from 'src/components/overview/status';
import { useCompositionSummary } from 'src/store/item-fabric';
import { CollapsibleCard, FieldRow, SelectField, fieldSx, toggleInSet } from 'src/components/item/item-form';
import {
  WASH_OPTIONS,
  FILTER_OPTIONS,
  COLOUR_OPTIONS,
  DATA_COMPLETE_REQUIRED,
  PRODUCT_INFORMATION_OPTIONS,
} from 'src/_mock/style-admin';

import { isMissing, missingFields } from 'src/components/style-admin/style-admin-logic';

const LABEL_WIDTH = 260;
const FITS = ['Regular Fit', 'Slim Fit', 'Skinny Fit'];

const SECTIONS = ['core', 'associated', 'copy', 'sizes', 'filters', 'measurements', 'publication'];

// Required fields (those Data Complete checks) per section, for the header counts.
const REQUIRED_BY_SECTION = {
  core: ['desc', 'productName', 'copyHeader', 'selectedColour'],
  copy: ['primFeat1', 'prodInfo1', 'prodInfo2'],
  filters: ['filtDept', 'filtGender', 'filtProdType', 'filtColor', 'filtColor2', 'filtBrand'],
  measurements: ['measNeck'],
};
const REQUIRED_KEYS = new Set(DATA_COMPLETE_REQUIRED.map((field) => field.key));

// Required for Data Complete but still empty: shown as a warning on the field.
const needsValue = (field, value) => REQUIRED_KEYS.has(field) && isMissing(value);

const missingIn = (state, section) => (REQUIRED_BY_SECTION[section] ?? []).filter((key) => isMissing(state[key])).length;

const toOptions = (values) => values.map((value) => ({ value, label: value }));

const formatDate = (iso) =>
  iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '';

const visuallyHidden = {
  position: 'absolute',
  // Pixel strings: in `sx`, a bare 1 means 100%.
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

const readOnlySx = {
  '& .MuiOutlinedInput-root': { bgcolor: 'background.neutral' },
  '& .MuiInputBase-input': { color: 'text.secondary', cursor: 'default' },
};

// ----------------------------------------------------------------------

function MissingChip({ count }) {
  if (!count) return null;

  return (
    <Box
      component="span"
      sx={(theme) => ({
        ml: 1,
        px: 0.75,
        height: 24,
        display: 'inline-flex',
        alignItems: 'center',
        verticalAlign: 'middle',
        borderRadius: 0.75,
        bgcolor: 'warning.lighter',
        color: 'warning.darker',
        ...theme.typography.caption,
        fontWeight: theme.typography.fontWeightBold,
      })}
    >
      {count}
      <Box component="span" sx={visuallyHidden}>
        {` required ${count === 1 ? 'field' : 'fields'} missing`}
      </Box>
    </Box>
  );
}

// "S" marks a style-level field (shared by every colour of the style), as in the prototype.
function StyleLevelMark() {
  return (
    <Tooltip title="Style-level field: shared by every colour of this style">
      <Box
        component="span"
        aria-label="Style-level field"
        sx={(theme) => ({
          ml: 1,
          width: 18,
          height: 18,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          verticalAlign: 'middle',
          borderRadius: '50%',
          bgcolor: alpha(theme.palette.grey[500], 0.16),
          color: 'text.secondary',
          fontSize: 10,
          fontWeight: theme.typography.fontWeightBold,
        })}
      >
        S
      </Box>
    </Tooltip>
  );
}

function Label({ text, field, styleLevel }) {
  return (
    <>
      {text}
      {REQUIRED_KEYS.has(field) && (
        <Box component="span" aria-hidden sx={{ color: 'warning.darker', ml: 0.25 }}>
          *
        </Box>
      )}
      {styleLevel && <StyleLevelMark />}
    </>
  );
}

function TextRow({ label, field, styleLevel, value, onChange, readOnly, inputMode, placeholder }) {
  const id = useId();

  return (
    <FieldRow id={id} label={<Label text={label} field={field} styleLevel={styleLevel} />} labelWidth={LABEL_WIDTH}>
      <TextField
        fullWidth
        id={id}
        value={value ?? ''}
        placeholder={placeholder}
        color={needsValue(field, value) && !readOnly ? 'warning' : undefined}
        onChange={readOnly ? undefined : (event) => onChange(event.target.value)}
        sx={[fieldSx, readOnly && readOnlySx]}
        slotProps={{ htmlInput: { readOnly, tabIndex: readOnly ? -1 : undefined, inputMode } }}
      />
    </FieldRow>
  );
}

function SelectRow({ label, field, value, options, onChange, placeholder }) {
  const id = useId();

  return (
    <FieldRow id={id} label={label === '' ? '' : <Label text={label} field={field} />} labelWidth={LABEL_WIDTH}>
      <SelectField
        clearable
        id={id}
        value={value ?? ''}
        options={toOptions(options)}
        onChange={onChange}
        placeholder={placeholder}
        warning={needsValue(field, value)}
      />
    </FieldRow>
  );
}

// ----------------------------------------------------------------------

const tableSx = (theme) => ({
  '& th': { ...theme.typography.subtitle2, color: 'text.secondary', bgcolor: 'background.neutral', py: 1, px: 2 },
  '& td': { typography: 'body2', py: 1, px: 2 },
});

// Colours × fits grid. Other cells are sibling items you can jump to.
function AssociatedItems({ itemId, state }) {
  const others = ITEMS.filter((item) => item.id !== itemId).map((item) => item.id);
  let next = 0;
  const nextId = () => others[next++ % others.length];

  const disabledAction = (icon, label) => (
    <Tooltip title={`${label} isn’t available in this app yet`}>
      <span>
        <Button size="small" variant="outlined" disabled startIcon={<Iconify icon={icon} width={16} />}>
          {label}
        </Button>
      </span>
    </Tooltip>
  );

  return (
    <Box sx={{ pl: `${LABEL_WIDTH + 16}px`, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={(theme) => ({ border: `1px solid ${theme.palette.divider}`, borderRadius: 1, overflow: 'hidden' })}>
        <Table size="small" sx={tableSx}>
          <TableHead>
            <TableRow>
              <TableCell>Colour</TableCell>
              {FITS.map((fit) => (
                <TableCell key={fit}>{fit}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {state.colours.slice(0, 4).map((colour) => (
              <TableRow key={colour}>
                <TableCell>{colour}</TableCell>
                {FITS.map((fit, fitIndex) => {
                  const selected = colour === state.selectedColour && fitIndex === 0;
                  if (selected) {
                    return (
                      <TableCell
                        key={fit}
                        aria-current="true"
                        sx={(theme) => ({ bgcolor: alpha(theme.palette.grey[500], 0.16), fontWeight: 600 })}
                      >
                        {itemId}
                      </TableCell>
                    );
                  }
                  const target = nextId();
                  return (
                    <TableCell key={fit} sx={{ p: '0 !important' }}>
                      <ButtonBase
                        component={RouterLink}
                        to={itemPath(target, 'style-admin')}
                        title={`Switch to ${target}`}
                        sx={(theme) => ({
                          width: 1,
                          px: 2,
                          py: 1,
                          justifyContent: 'flex-start',
                          typography: 'body2',
                          '&:hover': { bgcolor: theme.palette.action.hover },
                        })}
                      >
                        {target}
                      </ButtonBase>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, typography: 'caption', color: 'text.secondary' }}>
        {[
          { label: 'Selected Item', color: (theme) => alpha(theme.palette.grey[500], 0.32) },
          { label: 'Future season only', color: 'success.light' },
          { label: 'Duplicate colour on selected item', color: 'warning.light' },
        ].map((entry) => (
          <Box key={entry.label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: entry.color }} />
            {entry.label}
          </Box>
        ))}
      </Box>

      <Box sx={{ display: 'flex', gap: 1 }}>
        {disabledAction('lucide:settings', 'Manage Styles')}
        {disabledAction('lucide:link', 'Coord Management')}
      </Box>
    </Box>
  );
}

function SizesPrices({ state }) {
  return (
    <>
      <FieldRow label="Size/Prices" labelWidth={LABEL_WIDTH}>
        <Box sx={(theme) => ({ border: `1px solid ${theme.palette.divider}`, borderRadius: 1, overflow: 'hidden' })}>
          <Table size="small" sx={tableSx}>
            <TableHead>
              <TableRow>
                <TableCell>Sizes</TableCell>
                <TableCell sx={{ width: 150 }}>Sell Price</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell sx={{ lineHeight: 1.5 }}>{state.sizesPrices}</TableCell>
                <TableCell sx={(theme) => ({ fontFamily: theme.typography.fontMonoFamily })}>
                  {state.price != null ? formatPrice(state.price) : '—'}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      </FieldRow>

      <FieldRow label="Logos" labelWidth={LABEL_WIDTH}>
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          {['t', 'c'].map((logo) => (
            <Box
              key={logo}
              sx={(theme) => ({
                width: 22,
                height: 22,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 0.5,
                border: `1px solid ${theme.palette.text.secondary}`,
                fontFamily: theme.typography.fontMonoFamily,
                fontWeight: 700,
                fontSize: 13,
              })}
            >
              {logo}
            </Box>
          ))}
        </Box>
      </FieldRow>
    </>
  );
}

function Composition({ itemId }) {
  const summary = useCompositionSummary(itemId);
  const id = useId();

  return (
    <FieldRow id={id} label="Composition" labelWidth={LABEL_WIDTH}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <TextField
          fullWidth
          id={id}
          value={summary}
          placeholder="No composition yet"
          sx={[fieldSx, readOnlySx]}
          slotProps={{ htmlInput: { readOnly: true, tabIndex: -1 } }}
        />
        {!summary && (
          <Link
            component={RouterLink}
            to={itemPath(itemId, 'fabric-material')}
            variant="body2"
            sx={{ whiteSpace: 'nowrap', color: 'text.primary', fontWeight: 600, textDecorationColor: 'currentColor' }}
          >
            Set on Fabric &amp; Material
          </Link>
        )}
      </Box>
    </FieldRow>
  );
}

function ApprovalRow({ label, approval }) {
  return (
    <FieldRow label={label} labelWidth={LABEL_WIDTH}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Checkbox checked disabled sx={{ ml: -1 }} slotProps={{ input: { 'aria-label': `${label}: approved` } }} />
        {approval?.name && (
          <Typography variant="body2" sx={{ display: 'flex', gap: 1.25 }}>
            <Box component="span" sx={{ color: 'text.secondary' }}>
              {approval.name}
            </Box>
            <Box component="span" sx={{ color: 'text.secondary' }}>
              {formatDate(approval.date)}
            </Box>
          </Typography>
        )}
      </Box>
    </FieldRow>
  );
}

// Data Complete can only be ticked once every required field has a value;
// otherwise the missing fields are listed, as in the prototype.
function DataComplete({ state, set }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [infoEl, setInfoEl] = useState(null);
  const missing = missingFields(state);
  const checkboxId = useId();

  const handleChange = (event) => {
    if (event.target.checked && missing.length) {
      setAnchorEl(infoEl);
      return;
    }
    set('dataComplete')(event.target.checked);
  };

  return (
    <FieldRow id={checkboxId} label="Data Complete" labelWidth={LABEL_WIDTH}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Checkbox id={checkboxId} checked={state.dataComplete} onChange={handleChange} sx={{ ml: -1 }} />
        <IconButton
          ref={setInfoEl}
          size="small"
          aria-label="Show required fields"
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{ color: 'text.secondary' }}
        >
          <Iconify icon="eva:info-fill" width={18} />
        </IconButton>
      </Box>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 2, maxWidth: 320 } } }}
      >
        {missing.length ? (
          <>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Missing fields
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2.5, typography: 'body2', color: 'text.secondary' }}>
              {missing.map((field) => (
                <li key={field.key}>{field.label}</li>
              ))}
            </Box>
          </>
        ) : (
          <Typography variant="body2">All required editable fields have data. You can tick Data Complete.</Typography>
        )}
      </Popover>
    </FieldRow>
  );
}

// ----------------------------------------------------------------------

function StyleAdminForm({ itemId }) {
  const [state, update] = useItemStyleAdmin(itemId);
  const [expanded, setExpanded] = useState(() => new Set(SECTIONS));

  const set = (key) => (value) => update((prev) => ({ ...prev, [key]: value }));
  const card = (key) => ({ expanded: expanded.has(key), onToggle: () => setExpanded((prev) => toggleInSet(prev, key)) });
  const title = (text, section) => (
    <>
      {text}
      <MissingChip count={missingIn(state, section)} />
    </>
  );

  const colourOptions = [...state.colours.filter((c) => !COLOUR_OPTIONS.includes(c)), ...COLOUR_OPTIONS];

  return (
    <Box sx={{ px: 4, pb: 5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Typography variant="h4" component="h1" sx={{ color: 'text.heading' }}>
          Style Admin
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage e-commerce selling data. Fields marked * are required for Data Complete.
        </Typography>
      </Box>

      <CollapsibleCard title={title('Style Details', 'core')} {...card('core')}>
        <TextRow label="Item Description" field="desc" value={state.desc} onChange={set('desc')} />
        <TextRow label="Style Number" styleLevel readOnly value={state.styleNumber} />
        <TextRow
          label="Product Name"
          field="productName"
          styleLevel
          value={state.productName}
          onChange={set('productName')}
        />
        <TextRow label="Copy Brand" styleLevel readOnly value={state.copyBrand} />
        <TextRow
          label="Copy Header"
          field="copyHeader"
          styleLevel
          value={state.copyHeader}
          onChange={set('copyHeader')}
        />
        <SelectRow
          label="Colour"
          field="selectedColour"
          value={state.selectedColour}
          options={colourOptions}
          onChange={set('selectedColour')}
        />
        <TextRow label="Copy Colour" readOnly value={state.selectedColour} />
      </CollapsibleCard>

      <CollapsibleCard title="Associated Items" {...card('associated')}>
        <AssociatedItems itemId={itemId} state={state} />
      </CollapsibleCard>

      <CollapsibleCard title={title('Product Copy & Composition', 'copy')} {...card('copy')}>
        <TextRow
          label="Primary Copy Feature"
          field="primFeat1"
          value={state.primFeat1}
          onChange={set('primFeat1')}
        />
        <SelectRow
          label="Product Information"
          field="prodInfo1"
          value={state.prodInfo1}
          options={PRODUCT_INFORMATION_OPTIONS.filter((option) => option !== state.prodInfo2)}
          onChange={set('prodInfo1')}
        />
        <SelectRow
          label=""
          value={state.prodInfo2}
          options={PRODUCT_INFORMATION_OPTIONS.filter((option) => option !== state.prodInfo1)}
          onChange={set('prodInfo2')}
          placeholder="Select if appropriate…"
        />
        <SelectRow
          label="Washing Instructions"
          field="washInst"
          value={state.washInst}
          options={WASH_OPTIONS}
          onChange={set('washInst')}
        />
        <Composition itemId={itemId} />
      </CollapsibleCard>

      <CollapsibleCard title="Sizes, Prices & Logos" {...card('sizes')}>
        <SizesPrices state={state} />
      </CollapsibleCard>

      <CollapsibleCard title={title('Search Filters', 'filters')} {...card('filters')}>
        {[
          ['Department', 'filtDept'],
          ['Gender', 'filtGender'],
          ['Product Type', 'filtProdType'],
          ['International Fabric Type', 'filtIntFab'],
          ['Colour', 'filtColor'],
          ['Colour 2', 'filtColor2', 'Select if appropriate…'],
          ['Additional Sizes', 'filtAddSize1', 'Select if appropriate…'],
          ['Additional Sizes 2', 'filtAddSize2', 'Select if appropriate…'],
          ['Brand', 'filtBrand'],
        ].map(([label, key, placeholder]) => (
          <SelectRow
            key={key}
            label={label}
            field={key}
            value={state[key]}
            options={FILTER_OPTIONS[key]}
            onChange={set(key)}
            placeholder={placeholder}
          />
        ))}
      </CollapsibleCard>

      <CollapsibleCard title={title('Measurements', 'measurements')} {...card('measurements')}>
        <TextRow
          label="Standard Side Neck To Hem (cm)"
          field="measNeck"
          inputMode="decimal"
          value={state.measNeck}
          onChange={(value) => set('measNeck')(value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1'))}
        />
      </CollapsibleCard>

      <CollapsibleCard title="Publication & Approvals" {...card('publication')}>
        <FieldRow label="Publication Start" labelWidth={LABEL_WIDTH}>
          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 34 }}>
            {formatDate(state.publication?.date)}
            {state.publication?.range && (
              <>
                <Iconify icon="lucide:calendar" width={16} sx={{ color: 'text.secondary' }} />
                <Box component="span" sx={{ color: 'text.secondary' }}>
                  {state.publication.range}
                </Box>
              </>
            )}
          </Typography>
        </FieldRow>
        <ApprovalRow label="Merchandiser Approval" approval={state.approvals?.merchandiser} />
        <ApprovalRow label="Buyer Approval" approval={state.approvals?.buyer} />
        <DataComplete state={state} set={set} />
      </CollapsibleCard>
    </Box>
  );
}

export function StyleAdminView() {
  const { itemId } = useParams();

  // Keyed so switching item resets which sections are open.
  return <StyleAdminForm key={itemId} itemId={itemId} />;
}
